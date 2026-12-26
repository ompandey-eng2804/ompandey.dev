export type PortraitSource = HTMLImageElement | HTMLCanvasElement;

// Optically centered, zero-descender 12-character ASCII ramp
export const ASCII_GLYPH_RAMP = ' .,:;-=+*#%@';

export const PORTRAIT_CROP_ZOOM = 1.06;
export const PORTRAIT_CROP_CENTER_X = 0.495;
// Start at top edge (0.0) so full hair, natural headroom, forehead, and upper jacket remain visible
export const PORTRAIT_CROP_TOP_OFFSET = 0.0;

export function getSourceDimensions(source: PortraitSource): { width: number; height: number } {
  if (source instanceof HTMLImageElement) {
    return {
      width: Math.max(1, source.naturalWidth || source.width),
      height: Math.max(1, source.naturalHeight || source.height),
    };
  }
  return {
    width: Math.max(1, source.width),
    height: Math.max(1, source.height),
  };
}

/**
 * Shared chest-up subject crop rectangle in source pixel coordinates.
 * Matches the WebGL2 shader UV transform pixel-for-pixel.
 */
export function computeSubjectCropRect(
  cw: number,
  ch: number,
  iw: number,
  ih: number,
): { sx: number; sy: number; sw: number; sh: number } {
  const canvasAspect = cw / Math.max(ch, 1);
  const imageAspect = iw / Math.max(ih, 1);

  let normW = 1;
  let normH = 1;
  if (canvasAspect > imageAspect) {
    normW = 1 / PORTRAIT_CROP_ZOOM;
    normH = (imageAspect / canvasAspect) / PORTRAIT_CROP_ZOOM;
  } else {
    normW = (canvasAspect / imageAspect) / PORTRAIT_CROP_ZOOM;
    normH = 1 / PORTRAIT_CROP_ZOOM;
  }

  const normX = Math.min(1 - normW, Math.max(0, PORTRAIT_CROP_CENTER_X - normW * 0.5));
  const normY = Math.min(1 - normH, Math.max(0, PORTRAIT_CROP_TOP_OFFSET));

  return {
    sx: normX * iw,
    sy: normY * ih,
    sw: normW * iw,
    sh: normH * ih,
  };
}

export function getAdaptivePortraitDpr(): number {
  if (typeof window === 'undefined') return 1;
  const isCoarseOrLowEnd =
    window.matchMedia('(pointer: coarse)').matches ||
    (typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4);
  return Math.min(window.devicePixelRatio || 1, isCoarseOrLowEnd ? 1.5 : 2.0);
}

/**
 * Computes integer device-pixel cell pitch targeting 86 columns on desktop
 * and 60 columns on mobile (< 640px) with 1.6 monospace aspect ratio.
 */
export function computeAsciiCellSize(
  canvasPixelWidth: number,
  cssWidth: number,
  dpr: number,
): { cellW: number; cellH: number } {
  const isMobile =
    typeof window !== 'undefined' ? window.innerWidth < 640 : cssWidth < 420;
  const targetCols = isMobile ? 60 : 86;
  const cellWCss = cssWidth / targetCols;
  const cellHCss = cellWCss * 1.6;
  const maxCellW = Math.max(6, Math.floor(canvasPixelWidth / (isMobile ? 48 : 64)));
  const cellW = Math.max(6, Math.min(Math.round(cellWCss * dpr), maxCellW));
  const cellH = Math.max(10, Math.round(cellHCss * dpr));
  return { cellW, cellH };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Clean subject silhouette mask (head/hair + neck + quilted jacket/shoulders) in bottom-up UV,
 * excluding night foliage halo around hair, lower-corner/under-arm pavement, and right white railing.
 */
function evaluateSubjectSilhouette(uvX: number, uvYBottomUp: number, rawLuma: number): number {
  const hx = (uvX - 0.495) / 0.175;
  const hy = (uvYBottomUp - 0.75) / 0.19;
  const dHead = Math.sqrt(hx * hx + hy * hy);
  const headBase = 1 - smoothstep(0.76, 1.08, dHead);
  const headRimSuppression =
    1 - smoothstep(0.62, 0.98, dHead) * (1 - smoothstep(0.018, 0.052, rawLuma));
  const headMask = headBase * headRimSuppression;

  const nx = (uvX - 0.505) / 0.145;
  const ny = (uvYBottomUp - 0.57) / 0.115;
  const neckMask = 1 - smoothstep(0.72, 1.05, Math.sqrt(nx * nx + ny * ny));

  const torsoProgress = Math.min(1, Math.max(0, uvYBottomUp / 0.56));
  const torsoCenter = 0.49 + 0.015 * torsoProgress;
  const torsoHalfW = 0.37 - 0.08 * smoothstep(0.16, 0.56, uvYBottomUp);
  const dTorso = Math.abs(uvX - torsoCenter) / torsoHalfW;
  const torsoYMask = 1 - smoothstep(0.49, 0.60, uvYBottomUp);
  const torsoMask = (1 - smoothstep(0.80, 1.03, dTorso)) * torsoYMask;

  let mask = Math.max(headMask, neckMask, torsoMask);

  // Lower half contains only dark jacket & burgundy shirt (hands in pockets),
  // so brighter concrete pavement (under-arm gap / corners) & white railing separate cleanly.
  const lowerHalf = 1 - smoothstep(0.43, 0.50, uvYBottomUp);
  const brightGround = smoothstep(0.20, 0.30, rawLuma);
  mask *= 1 - lowerHalf * brightGround;

  return Math.min(1, Math.max(0, mask));
}

export function createFallbackPortraitCanvas(width = 800, height = 1000): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, width, height);

  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    width * 0.08,
    width * 0.5,
    height * 0.48,
    width * 0.7,
  );
  bgGrad.addColorStop(0, '#2a2a34');
  bgGrad.addColorStop(0.55, '#111118');
  bgGrad.addColorStop(1, '#050507');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const rimGrad = ctx.createLinearGradient(width * 0.25, height * 0.18, width * 0.78, height * 0.85);
  rimGrad.addColorStop(0, '#d8c5b4');
  rimGrad.addColorStop(0.45, '#7e6f68');
  rimGrad.addColorStop(1, '#26262f');

  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.36, width * 0.17, height * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width * 0.14, height);
  ctx.quadraticCurveTo(width * 0.18, height * 0.63, width * 0.5, height * 0.61);
  ctx.quadraticCurveTo(width * 0.82, height * 0.63, width * 0.86, height);
  ctx.closePath();
  ctx.fill();

  return canvas;
}

export function render2DPortraitFallback(
  canvas: HTMLCanvasElement,
  source: PortraitSource,
  mode: 'ascii' | 'photo',
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width: cw, height: ch } = canvas;
  if (cw <= 0 || ch <= 0) return;

  const { width: iw, height: ih } = getSourceDimensions(source);
  const { sx, sy, sw, sh } = computeSubjectCropRect(cw, ch, iw, ih);

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, cw, ch);

  if (mode === 'photo') {
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, cw, ch);
    return;
  }

  const dpr = getAdaptivePortraitDpr();
  const cssWidth = cw / dpr;
  const { cellW, cellH } = computeAsciiCellSize(cw, cssWidth, dpr);
  const cols = Math.max(1, Math.floor(cw / cellW));
  const rows = Math.max(1, Math.floor(ch / cellH));

  // 2x sample resolution enables smooth 2x2 (4-tap) box averaging per cell
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols * 2;
  sampleCanvas.height = rows * 2;
  const sampleCtx = sampleCanvas.getContext('2d');
  if (!sampleCtx) return;

  sampleCtx.drawImage(source, sx, sy, sw, sh, 0, 0, cols * 2, rows * 2);
  const pixels = sampleCtx.getImageData(0, 0, cols * 2, rows * 2).data;

  const fontPx = Math.round(cellH * 0.92);
  ctx.font = `600 ${fontPx}px "JetBrains Mono", "Consolas", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const rowStride = cols * 2;
  const bgVoidR = 0.0196;
  const bgVoidG = 0.0196;
  const bgVoidB = 0.0275;

  for (let row = 0; row < rows; row++) {
    const uvYBottomUp = 1 - (row + 0.5) / rows;
    for (let col = 0; col < cols; col++) {
      const uvX = (col + 0.5) / cols;

      // 2x2 (4-tap) box average inside cell
      const sx0 = col * 2;
      const sy0 = row * 2;
      const i0 = (sy0 * rowStride + sx0) * 4;
      const i1 = (sy0 * rowStride + sx0 + 1) * 4;
      const i2 = ((sy0 + 1) * rowStride + sx0) * 4;
      const i3 = ((sy0 + 1) * rowStride + sx0 + 1) * 4;

      const r = ((pixels[i0] ?? 0) + (pixels[i1] ?? 0) + (pixels[i2] ?? 0) + (pixels[i3] ?? 0)) / (4 * 255);
      const g = ((pixels[i0 + 1] ?? 0) + (pixels[i1 + 1] ?? 0) + (pixels[i2 + 1] ?? 0) + (pixels[i3 + 1] ?? 0)) / (4 * 255);
      const b = ((pixels[i0 + 2] ?? 0) + (pixels[i1 + 2] ?? 0) + (pixels[i2 + 2] ?? 0) + (pixels[i3 + 2] ?? 0)) / (4 * 255);

      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const subjectMask = evaluateSubjectSilhouette(uvX, uvYBottomUp, luma);
      if (subjectMask < 0.04) continue;

      const tonal = Math.min(1, Math.max(0, Math.pow(Math.max(luma, 0), 0.76)));
      const glyphIdx = Math.floor(
        Math.min(
          ASCII_GLYPH_RAMP.length - 1,
          Math.max(2, 2 + tonal * (ASCII_GLYPH_RAMP.length - 2.01)),
        ),
      );
      const glyph = ASCII_GLYPH_RAMP[glyphIdx] ?? ',';

      const ptR = Math.pow(Math.max(r, 0.008), 0.78);
      const ptG = Math.pow(Math.max(g, 0.008), 0.78);
      const ptB = Math.pow(Math.max(b, 0.008), 0.78);
      const tintLuma = 0.2126 * ptR + 0.7152 * ptG + 0.0722 * ptB;

      const natR = Math.max(tintLuma + (ptR - tintLuma) * 0.92, 0.1 * subjectMask);
      const natG = Math.max(tintLuma + (ptG - tintLuma) * 0.92, 0.11 * subjectMask);
      const natB = Math.max(tintLuma + (ptB - tintLuma) * 0.92, 0.13 * subjectMask);

      // Hybrid cell-underlay composite (28% photo cell underlay + 118% true-color glyph)
      const baseR = Math.round((bgVoidR + (natR * 0.28 - bgVoidR) * subjectMask) * 255);
      const baseG = Math.round((bgVoidG + (natG * 0.28 - bgVoidG) * subjectMask) * 255);
      const baseB = Math.round((bgVoidB + (natB * 0.28 - bgVoidB) * subjectMask) * 255);
      ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
      ctx.fillRect(col * cellW, row * cellH, cellW, cellH);

      const inkR = Math.min(1, Math.max(0, natR * 1.18 + 0.025));
      const inkG = Math.min(1, Math.max(0, natG * 1.18 + 0.025));
      const inkB = Math.min(1, Math.max(0, natB * 1.18 + 0.025));

      ctx.globalAlpha = subjectMask;
      ctx.fillStyle = `rgb(${Math.round(inkR * 255)}, ${Math.round(inkG * 255)}, ${Math.round(inkB * 255)})`;
      ctx.fillText(glyph, (col + 0.5) * cellW, (row + 0.52) * cellH);
      ctx.globalAlpha = 1;
    }
  }
}
