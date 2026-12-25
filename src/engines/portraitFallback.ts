export type PortraitSource = HTMLImageElement | HTMLCanvasElement;

// Curated 10-step structural glyph density ramp (void space -> dense ink)
export const ASCII_GLYPH_RAMP = ' .:-=+*#%@';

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

  const isCoarseOrLowEnd =
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches ||
      (typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4));
  const dpr = Math.min(window.devicePixelRatio || 1, isCoarseOrLowEnd ? 1.5 : 2.0);

  const cssWidth = cw / dpr;
  const isMobile = cssWidth < 460;
  const cellW = Math.max(6, Math.round((isMobile ? 7 : 8) * dpr));
  const cellH = Math.max(8, Math.round((isMobile ? 9 : 10) * dpr));
  const cols = Math.max(1, Math.floor(cw / cellW));
  const rows = Math.max(1, Math.floor(ch / cellH));

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols;
  sampleCanvas.height = rows;
  const sampleCtx = sampleCanvas.getContext('2d');
  if (!sampleCtx) return;

  sampleCtx.drawImage(source, sx, sy, sw, sh, 0, 0, cols, rows);
  const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;

  const fontPx = Math.round(cellH * 0.88);
  ctx.font = `700 ${fontPx}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = (row * cols + col) * 4;
      const r = (pixels[idx] ?? 0) / 255;
      const g = (pixels[idx + 1] ?? 0) / 255;
      const b = (pixels[idx + 2] ?? 0) / 255;

      // Elliptical subject mask centered on Om's face & upper chest
      const ux = (col / cols - 0.5) / 0.45;
      const uy = (row / rows - 0.36) / 0.56;
      const vDist = Math.sqrt(ux * ux + uy * uy);
      const subjectMask = 1 - Math.min(1, Math.max(0, (vDist - 0.52) / 0.68));

      const rawLum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const fgSignal = rawLum * (0.28 + 0.72 * subjectMask);
      if (fgSignal < 0.035) continue;

      const lifted = Math.pow(Math.min(1, Math.max(0.001, rawLum)), 0.72);
      const sCurve = lifted * lifted * (3 - 2 * lifted);
      const shapedLum = Math.min(1, Math.max(0, (lifted * 0.55 + sCurve * 0.45) * (0.45 + 0.55 * subjectMask)));

      const glyphIdx = Math.min(
        ASCII_GLYPH_RAMP.length - 1,
        Math.max(1, Math.floor(shapedLum * (ASCII_GLYPH_RAMP.length - 0.01))),
      );
      const glyph = ASCII_GLYPH_RAMP[glyphIdx] ?? ' ';
      if (glyph === ' ') continue;

      // True-color editorial grading (1.08x saturation + shadow floor for hair/blazer)
      const gain = (shapedLum + 0.09) / Math.max(rawLum, 0.04);
      const gR = Math.min(1, r * gain);
      const gG = Math.min(1, g * gain);
      const gB = Math.min(1, b * gain);
      const gLum = 0.2126 * gR + 0.7152 * gG + 0.0722 * gB;

      const sat = 1.08;
      const outR = Math.round(Math.min(1, Math.max(0.11, gLum + (gR - gLum) * sat)) * 255);
      const outG = Math.round(Math.min(1, Math.max(0.11, gLum + (gG - gLum) * sat)) * 255);
      const outB = Math.round(Math.min(1, Math.max(0.14, gLum + (gB - gLum) * sat)) * 255);

      ctx.fillStyle = `rgb(${outR}, ${outG}, ${outB})`;
      ctx.fillText(glyph, (col + 0.5) * cellW, (row + 0.52) * cellH);
    }
  }
}
