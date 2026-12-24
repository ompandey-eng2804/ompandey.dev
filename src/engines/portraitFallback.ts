export type PortraitSource = HTMLImageElement | HTMLCanvasElement;

// 69-step density ramp ordered cleanly from sparse darkness to dense bright ink
export const ASCII_GLYPH_RAMP =
  " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

export const PORTRAIT_CROP_ZOOM = 1.38;
export const PORTRAIT_CROP_CENTER_X = 0.515;
// In image-top coordinates (0 = top, 1 = bottom), start crop at ~21% down to trim overhead foliage
export const PORTRAIT_CROP_TOP_OFFSET = 0.21;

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
  rimGrad.addColorStop(0, '#e4e4e7');
  rimGrad.addColorStop(0.45, '#8e8e9b');
  rimGrad.addColorStop(1, '#2a2a32');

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

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssWidth = cw / dpr;
  const baseCssCell = cssWidth < 460 ? 4 : 5;
  const cellPx = Math.max(4, Math.round(baseCssCell * dpr));
  const cols = Math.max(1, Math.floor(cw / cellPx));
  const rows = Math.max(1, Math.floor(ch / cellPx));

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols;
  sampleCanvas.height = rows;
  const sampleCtx = sampleCanvas.getContext('2d');
  if (!sampleCtx) return;

  sampleCtx.drawImage(source, sx, sy, sw, sh, 0, 0, cols, rows);
  const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;

  ctx.font = `500 ${cellPx}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = (row * cols + col) * 4;
      const r = pixels[idx] ?? 0;
      const g = pixels[idx + 1] ?? 0;
      const b = pixels[idx + 2] ?? 0;

      // Elliptical vignette centered on face/upper torso
      const ux = (col / cols - 0.5) / 0.44;
      const uy = (row / rows - 0.38) / 0.56;
      const vDist = Math.sqrt(ux * ux + uy * uy);
      const vignette = 1 - Math.min(1, Math.max(0, (vDist - 0.55) / 0.72));
      const vigGain = 0.35 + 0.65 * vignette;

      const rawLum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const lifted = Math.pow(Math.min(1, Math.max(0, rawLum)), 0.56) * vigGain;
      if (lifted < 0.04) continue;

      const glyphIdx = Math.min(
        ASCII_GLYPH_RAMP.length - 1,
        Math.floor(lifted * ASCII_GLYPH_RAMP.length),
      );
      const glyph = ASCII_GLYPH_RAMP[glyphIdx] ?? ' ';
      if (glyph === ' ') continue;

      const monoR = Math.round(42 + lifted * 202);
      const monoG = Math.round(42 + lifted * 202);
      const monoB = Math.round(50 + lifted * 195);
      const mixR = Math.round(monoR * 0.8 + r * 0.2);
      const mixG = Math.round(monoG * 0.8 + g * 0.2);
      const mixB = Math.round(monoB * 0.8 + b * 0.2);

      if (lifted > 0.9 && vignette > 0.6) {
        ctx.fillStyle = 'rgba(200, 255, 0, 0.85)';
      } else {
        ctx.fillStyle = `rgb(${mixR}, ${mixG}, ${mixB})`;
      }

      ctx.fillText(glyph, (col + 0.5) * cellPx, (row + 0.5) * cellPx);
    }
  }
}
