import {
  computeSubjectCropRect,
  createFallbackPortraitCanvas,
  getSourceDimensions,
  type PortraitSource,
} from './portraitFallback';

export type EngineRendererKind = 'webgl2' | 'fallback';

export interface AsciiPortraitController {
  setMode: (mode: 'ascii' | 'photo') => void;
  setReducedMotion: (reduced: boolean) => void;
  destroy: () => void;
}

export interface AsciiPortraitOptions {
  canvas: HTMLCanvasElement;
  imageSrc: string;
  initialMode: 'ascii' | 'photo';
  reducedMotion: boolean;
  onEngineChange?: (kind: EngineRendererKind) => void;
}

const ASCII_RAMP = ' .,:;-~=+*x#%8@';
const INTRO_RADIAL_DURATION_MS = 850;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function getBackingDpr(cssWidth: number): number {
  if (typeof window === 'undefined') return 2;
  const isLowEndOrCoarse =
    window.matchMedia('(pointer: coarse)').matches ||
    (typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4);
  if (isLowEndOrCoarse || (window.innerWidth < 640 && cssWidth < 460)) {
    return Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 1.75);
  }
  return 2.0;
}

/**
 * Dual-buffer native High-DPI 2D subpixel ASCII + 60fps compositor.
 */
export function mountAsciiPortraitEngine(options: AsciiPortraitOptions): AsciiPortraitController {
  const { canvas, imageSrc, initialMode, reducedMotion, onEngineChange } = options;

  let destroyed = false;
  let mode: 'ascii' | 'photo' = initialMode;
  let isReducedMotion = reducedMotion;
  let isVisible = true;
  let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;

  let source: PortraitSource = createFallbackPortraitCanvas(800, 1000);
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;
  let currentMouseX = 0.5;
  let currentMouseY = 0.5;
  let targetHover = 0;
  let currentHover = 0;
  let targetModeMix = initialMode === 'photo' ? 1 : 0;
  let currentModeMix = initialMode === 'photo' ? 1 : 0;
  let introStartTime = typeof performance !== 'undefined' ? performance.now() : 0;
  let introCompleted = reducedMotion;
  let rafId: number | null = null;
  let resizeTimerId: number | null = null;
  let lastFrameTime = typeof performance !== 'undefined' ? performance.now() : 0;

  const mainCtx = canvas.getContext('2d', { alpha: false, desynchronized: false });
  const photoBuffer = document.createElement('canvas');
  const asciiBuffer = document.createElement('canvas');
  const sampleScratch = document.createElement('canvas');

  let cachedW = 0;
  let cachedH = 0;

  const syncCanvasDimensions = (): { cw: number; ch: number; cssW: number; resized: boolean } => {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || 520);
    const cssH = Math.max(1, rect.height || 650);
    const dpr = getBackingDpr(cssW);
    const nextW = Math.max(2, Math.round(cssW * dpr));
    const nextH = Math.max(2, Math.round(cssH * dpr));
    const resized = nextW !== cachedW || nextH !== cachedH;

    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    if (photoBuffer.width !== nextW || photoBuffer.height !== nextH) {
      photoBuffer.width = nextW;
      photoBuffer.height = nextH;
    }
    if (asciiBuffer.width !== nextW || asciiBuffer.height !== nextH) {
      asciiBuffer.width = nextW;
      asciiBuffer.height = nextH;
    }

    cachedW = nextW;
    cachedH = nextH;
    return { cw: nextW, ch: nextH, cssW, resized };
  };

  const rebuildBuffers = () => {
    if (destroyed) return;
    const { cw, ch, cssW } = syncCanvasDimensions();
    const { width: iw, height: ih } = getSourceDimensions(source);
    const { sx, sy, sw, sh } = computeSubjectCropRect(cw, ch, iw, ih);

    // 1. Photo Buffer
    const pCtx = photoBuffer.getContext('2d', { alpha: false });
    if (pCtx) {
      pCtx.fillStyle = '#050507';
      pCtx.fillRect(0, 0, cw, ch);
      pCtx.imageSmoothingEnabled = true;
      pCtx.imageSmoothingQuality = 'high';
      pCtx.drawImage(source, sx, sy, sw, sh, 0, 0, cw, ch);
    }

    // 2. Native High-DPI Subpixel ASCII Buffer
    const aCtx = asciiBuffer.getContext('2d', { alpha: false });
    if (!aCtx) return;

    aCtx.fillStyle = '#050507';
    aCtx.fillRect(0, 0, cw, ch);

    const isDesktop =
      typeof window !== 'undefined' ? window.innerWidth >= 640 : cssW >= 460;
    const targetCols = isDesktop ? 118 : 76;
    const cellW = cw / targetCols;
    const cellH = cellW * 1.28;
    const cols = targetCols;
    const rows = Math.max(1, Math.ceil(ch / cellH));

    // 2x2 box-filtered sampling grid
    const sampleW = cols * 2;
    const sampleH = rows * 2;
    if (sampleScratch.width !== sampleW || sampleScratch.height !== sampleH) {
      sampleScratch.width = sampleW;
      sampleScratch.height = sampleH;
    }
    const sCtx = sampleScratch.getContext('2d', { willReadFrequently: true });
    if (!sCtx) return;

    sCtx.clearRect(0, 0, sampleW, sampleH);
    sCtx.imageSmoothingEnabled = true;
    sCtx.imageSmoothingQuality = 'high';
    sCtx.drawImage(source, sx, sy, sw, sh, 0, 0, sampleW, sampleH);

    const pixels = sCtx.getImageData(0, 0, sampleW, sampleH).data;
    const totalCells = cols * rows;
    const cellR = new Float32Array(totalCells);
    const cellG = new Float32Array(totalCells);
    const cellB = new Float32Array(totalCells);
    const cellLuma = new Float32Array(totalCells);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const sx0 = col * 2;
        const sy0 = row * 2;
        const i0 = (sy0 * sampleW + sx0) * 4;
        const i1 = (sy0 * sampleW + sx0 + 1) * 4;
        const i2 = ((sy0 + 1) * sampleW + sx0) * 4;
        const i3 = ((sy0 + 1) * sampleW + sx0 + 1) * 4;

        const r = ((pixels[i0] ?? 0) + (pixels[i1] ?? 0) + (pixels[i2] ?? 0) + (pixels[i3] ?? 0)) / (4 * 255);
        const g = ((pixels[i0 + 1] ?? 0) + (pixels[i1 + 1] ?? 0) + (pixels[i2 + 1] ?? 0) + (pixels[i3 + 1] ?? 0)) / (4 * 255);
        const b = ((pixels[i0 + 2] ?? 0) + (pixels[i1 + 2] ?? 0) + (pixels[i2 + 2] ?? 0) + (pixels[i3 + 2] ?? 0)) / (4 * 255);

        const idx = row * cols + col;
        cellR[idx] = r;
        cellG[idx] = g;
        cellB[idx] = b;
        cellLuma[idx] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
    }

    const fontPx = Math.max(6.5, cellH * 1.15);
    aCtx.font = `600 ${fontPx.toFixed(1)}px "JetBrains Mono", "Consolas", ui-monospace, monospace`;
    aCtx.textAlign = 'center';
    aCtx.textBaseline = 'middle';

    for (let row = 0; row < rows; row++) {
      const uvY = ((row + 0.5) * cellH) / ch;
      for (let col = 0; col < cols; col++) {
        const idx = row * cols + col;
        const luma = cellLuma[idx] ?? 0;

        const nUp = cellLuma[Math.max(0, row - 1) * cols + col] ?? luma;
        const nDown = cellLuma[Math.min(rows - 1, row + 1) * cols + col] ?? luma;
        const nLeft = cellLuma[row * cols + Math.max(0, col - 1)] ?? luma;
        const nRight = cellLuma[row * cols + Math.min(cols - 1, col + 1)] ?? luma;
        const avgN = (nUp + nDown + nLeft + nRight) * 0.25;

        const detailLuma = clamp01(luma + (luma - avgN) * 0.42);

        // Clean pitch-dark studio background cutoff (keeps dark backdrop clean matte #050507)
        if (luma < 0.042 && detailLuma < 0.055) continue;

        const uvX = ((col + 0.5) * cellW) / cw;
        const minEdge = Math.min(uvX, 1 - uvX, uvY, 1 - uvY);
        const edgeFade = smoothstep(0.0, 0.07, minEdge);
        if (edgeFade < 0.01) continue;

        const stretched = clamp01((detailLuma - 0.035) / 0.84);
        const tonal = Math.pow(stretched, 0.76) * edgeFade;
        const rampIdx = Math.min(
          ASCII_RAMP.length - 1,
          Math.max(1, Math.floor(tonal * (ASCII_RAMP.length - 0.001))),
        );
        const chGlyph = ASCII_RAMP[rampIdx] ?? '.';
        if (chGlyph === ' ') continue;

        const r = cellR[idx] ?? 0;
        const g = cellG[idx] ?? 0;
        const b = cellB[idx] ?? 0;

        const lr = Math.pow(Math.max(r, 0.002), 0.84);
        const lg = Math.pow(Math.max(g, 0.002), 0.84);
        const lb = Math.pow(Math.max(b, 0.002), 0.84);

        const satLuma = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
        const sr = satLuma + (lr - satLuma) * 0.94;
        const sg = satLuma + (lg - satLuma) * 0.94;
        const sb = satLuma + (lb - satLuma) * 0.94;

        const boost = (1.12 + 0.18 * tonal) * edgeFade;
        let vR = sr * boost;
        let vG = sg * boost;
        let vB = sb * boost;

        // Subtle highlight lift ONLY on real blazer/collar/hair edges so structure pops cleanly
        if (detailLuma > luma + 0.006) {
          const edgeFloor = 0.14 * edgeFade;
          const peak = Math.max(vR, vG, vB);
          if (peak > 0.001 && peak < edgeFloor) {
            const mul = edgeFloor / peak;
            vR *= mul;
            vG *= mul;
            vB *= mul;
          }
          vR = Math.max(vR, edgeFloor * 0.92);
          vG = Math.max(vG, edgeFloor * 0.94);
          vB = Math.max(vB, edgeFloor * 0.98);
        }

        const outR = Math.round(clamp01(vR) * 255);
        const outG = Math.round(clamp01(vG) * 255);
        const outB = Math.round(clamp01(vB) * 255);

        aCtx.fillStyle = `rgb(${outR}, ${outG}, ${outB})`;
        aCtx.fillText(chGlyph, (col + 0.5) * cellW, (row + 0.52) * cellH);
      }
    }
  };

  const compositePortrait = (
    ctx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    cssW: number,
  ) => {
    // Base buffer blend
    if (currentModeMix <= 0.001) {
      ctx.drawImage(asciiBuffer, 0, 0);
    } else if (currentModeMix >= 0.999) {
      ctx.drawImage(photoBuffer, 0, 0);
    } else {
      ctx.drawImage(asciiBuffer, 0, 0);
      ctx.save();
      ctx.globalAlpha = currentModeMix;
      ctx.drawImage(photoBuffer, 0, 0);
      ctx.restore();
    }

    // Hover Reveal Lens
    if (currentHover > 0.01) {
      const cx = currentMouseX * cw;
      const cy = (1 - currentMouseY) * ch;
      const radius = 0.24 * currentHover * Math.min(cw, ch);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      if (currentModeMix < 0.001) {
        ctx.drawImage(photoBuffer, 0, 0);
      } else if (currentModeMix > 0.999) {
        ctx.drawImage(asciiBuffer, 0, 0);
      } else {
        ctx.drawImage(asciiBuffer, 0, 0);
        ctx.globalAlpha = 1 - currentModeMix;
        ctx.drawImage(photoBuffer, 0, 0);
      }
      ctx.restore();

      // Razor-sharp 1px Acid Lime reticle + 4 cardinal 7px micro tick marks
      const hoverAlpha = smoothstep(0.15, 0.5, currentHover);
      if (hoverAlpha > 0.01) {
        const pxScale = cw / Math.max(cssW, 1);
        const tickHalf = 7 * pxScale;
        ctx.save();
        ctx.strokeStyle = `rgba(200, 255, 0, ${(0.55 * hoverAlpha).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, Math.round(pxScale));
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        // Horizontal ticks
        ctx.moveTo(cx - radius - tickHalf, cy);
        ctx.lineTo(cx - radius + tickHalf, cy);
        ctx.moveTo(cx + radius - tickHalf, cy);
        ctx.lineTo(cx + radius + tickHalf, cy);
        // Vertical ticks
        ctx.moveTo(cx, cy - radius - tickHalf);
        ctx.lineTo(cx, cy - radius + tickHalf);
        ctx.moveTo(cx, cy + radius - tickHalf);
        ctx.lineTo(cx, cy + radius + tickHalf);
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  const drawFrame = (now?: number) => {
    if (destroyed) return;
    rafId = null;

    if (!mainCtx) return;

    const { cw, ch, cssW, resized } = syncCanvasDimensions();
    if (resized) {
      rebuildBuffers();
    }

    const currentTime = typeof now === 'number' ? now : performance.now();
    const dt =
      lastFrameTime > 0
        ? Math.min(0.08, Math.max(0.001, (currentTime - lastFrameTime) / 1000))
        : 1 / 60;
    lastFrameTime = currentTime;

    const introElapsed = Math.max(0, currentTime - introStartTime);
    const introProgress = isReducedMotion
      ? 1
      : clamp01(introElapsed / INTRO_RADIAL_DURATION_MS);
    if (introProgress >= 1) {
      introCompleted = true;
    }

    const hoverAlpha = isReducedMotion ? 1 : 1 - Math.exp(-16 * dt);
    const modeAlpha = isReducedMotion ? 1 : 1 - Math.exp(-15 * dt);
    currentMouseX += (targetMouseX - currentMouseX) * hoverAlpha;
    currentMouseY += (targetMouseY - currentMouseY) * hoverAlpha;
    currentHover += (targetHover - currentHover) * hoverAlpha;
    currentModeMix += (targetModeMix - currentModeMix) * modeAlpha;

    const isMotionSettled =
      isReducedMotion ||
      (Math.abs(targetHover - currentHover) < 0.001 &&
        Math.abs(targetMouseX - currentMouseX) < 0.001 &&
        Math.abs(targetMouseY - currentMouseY) < 0.001 &&
        Math.abs(targetModeMix - currentModeMix) < 0.001);

    if (isMotionSettled) {
      currentMouseX = targetMouseX;
      currentMouseY = targetMouseY;
      currentHover = targetHover;
      currentModeMix = targetModeMix;
    }

    mainCtx.fillStyle = '#050507';
    mainCtx.fillRect(0, 0, cw, ch);

    if (!introCompleted) {
      const revealRadius = easeOutCubic(introProgress) * Math.hypot(cw * 0.5, ch * 0.5);
      mainCtx.save();
      mainCtx.beginPath();
      mainCtx.arc(cw * 0.5, ch * 0.5, revealRadius, 0, Math.PI * 2);
      mainCtx.clip();
      compositePortrait(mainCtx, cw, ch, cssW);
      mainCtx.restore();
    } else {
      compositePortrait(mainCtx, cw, ch, cssW);
    }

    const shouldContinue = isVisible && isTabVisible && (!introCompleted || !isMotionSettled);
    if (shouldContinue) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  };

  const scheduleDraw = () => {
    if (destroyed || rafId !== null) return;
    if (!isVisible || !isTabVisible) return;
    lastFrameTime = typeof performance !== 'undefined' ? performance.now() : 0;
    rafId = window.requestAnimationFrame(drawFrame);
  };

  if (mainCtx) {
    onEngineChange?.('webgl2');
    rebuildBuffers();
    scheduleDraw();
  } else {
    onEngineChange?.('fallback');
  }

  if (typeof document !== 'undefined' && 'fonts' in document) {
    void document.fonts.ready.then(() => {
      if (destroyed) return;
      rebuildBuffers();
      scheduleDraw();
    });
  }

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (destroyed || img.naturalWidth === 0) return;
    source = img;
    if (!isReducedMotion && !introCompleted) {
      introStartTime = typeof performance !== 'undefined' ? performance.now() : 0;
    }
    rebuildBuffers();
    scheduleDraw();
  };
  img.onerror = () => {
    // Keep clean offscreen fallback portrait without console errors
  };
  img.src = imageSrc;

  const handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    targetMouseX = clamp01((e.clientX - rect.left) / rect.width);
    targetMouseY = clamp01(1 - (e.clientY - rect.top) / rect.height);
    targetHover = 1;
    scheduleDraw();
  };

  const handlePointerLeave = () => {
    targetHover = 0;
    scheduleDraw();
  };

  const handleVisibilityChange = () => {
    isTabVisible = !document.hidden;
    if (isTabVisible && isVisible) {
      scheduleDraw();
    } else if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
  canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const resizeObserver = new ResizeObserver(() => {
    if (destroyed) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || 520);
    const cssH = Math.max(1, rect.height || 650);
    const dpr = getBackingDpr(cssW);
    const nextW = Math.max(2, Math.round(cssW * dpr));
    const nextH = Math.max(2, Math.round(cssH * dpr));

    // Ignore minor height-only fluctuations (e.g., mobile browser address-bar show/hide)
    if (Math.abs(nextW - cachedW) < 2 && Math.abs(nextH - cachedH) < 40) {
      return;
    }

    if (resizeTimerId !== null) {
      window.clearTimeout(resizeTimerId);
    }
    resizeTimerId = window.setTimeout(() => {
      resizeTimerId = null;
      if (destroyed) return;
      rebuildBuffers();
      scheduleDraw();
    }, 135);
  });
  resizeObserver.observe(canvas);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = entry ? entry.isIntersecting : true;
      if (isVisible && isTabVisible) {
        scheduleDraw();
      } else if (!isVisible && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    { threshold: 0.05 },
  );
  intersectionObserver.observe(canvas);

  return {
    setMode: (nextMode) => {
      mode = nextMode;
      targetModeMix = mode === 'photo' ? 1 : 0;
      scheduleDraw();
    },
    setReducedMotion: (reduced) => {
      isReducedMotion = reduced;
      if (reduced) introCompleted = true;
      scheduleDraw();
    },
    destroy: () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (resizeTimerId !== null) {
        window.clearTimeout(resizeTimerId);
        resizeTimerId = null;
      }
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    },
  };
}
