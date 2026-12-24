export type PortraitSource = HTMLImageElement | HTMLCanvasElement;

export const ASCII_GLYPH_RAMP = ' .:-=+*#%@';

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
 * Generates an offscreen monochrome portrait silhouette texture if `/portrait/om.png`
 * is missing or fails to decode, preventing runtime errors or blank frames.
 */
export function createFallbackPortraitCanvas(width = 800, height = 1000): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, width, height);

  // Subtle studio radial vignette
  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.36,
    width * 0.08,
    width * 0.5,
    height * 0.45,
    width * 0.72,
  );
  bgGrad.addColorStop(0, '#2a2a34');
  bgGrad.addColorStop(0.55, '#111118');
  bgGrad.addColorStop(1, '#050507');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Studio rim-lit head and shoulders silhouette
  const rimGrad = ctx.createLinearGradient(width * 0.25, height * 0.16, width * 0.78, height * 0.85);
  rimGrad.addColorStop(0, '#e4e4e7');
  rimGrad.addColorStop(0.42, '#8a8a93');
  rimGrad.addColorStop(1, '#1a1a22');

  ctx.fillStyle = rimGrad;
  // Head
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.34, width * 0.175, height * 0.21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders
  ctx.beginPath();
  ctx.moveTo(width * 0.14, height);
  ctx.quadraticCurveTo(width * 0.18, height * 0.62, width * 0.5, height * 0.6);
  ctx.quadraticCurveTo(width * 0.82, height * 0.62, width * 0.86, height);
  ctx.closePath();
  ctx.fill();

  // Fine tactical cross-lines
  ctx.strokeStyle = 'rgba(200, 255, 0, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width * 0.1, height * 0.34);
  ctx.lineTo(width * 0.22, height * 0.34);
  ctx.moveTo(width * 0.78, height * 0.34);
  ctx.lineTo(width * 0.9, height * 0.34);
  ctx.stroke();

  return canvas;
}

/**
 * Renders either clean cover-cropped photo or monochrome + Acid Lime ASCII grid
 * onto a standard 2D canvas as a fallback when WebGL2 is unavailable or context is lost.
 */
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
  const canvasAspect = cw / ch;
  const imageAspect = iw / ih;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (canvasAspect > imageAspect) {
    sh = iw / canvasAspect;
    sy = (ih - sh) * 0.25;
  } else {
    sw = ih * canvasAspect;
    sx = (iw - sw) * 0.5;
  }

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, cw, ch);

  if (mode === 'photo') {
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, cw, ch);
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cellPx = Math.max(7, Math.round(9 * dpr));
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
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const shaped = Math.min(1, Math.max(0, (lum - 0.08) / 0.84));
      if (shaped < 0.04) continue;

      const glyphIdx = Math.min(
        ASCII_GLYPH_RAMP.length - 1,
        Math.floor(shaped * ASCII_GLYPH_RAMP.length),
      );
      const glyph = ASCII_GLYPH_RAMP[glyphIdx] ?? ' ';
      if (glyph === ' ') continue;

      if (shaped > 0.88) {
        ctx.fillStyle = '#C8FF00';
      } else {
        const shade = Math.round(138 + shaped * 90);
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${Math.min(244, shade + 6)})`;
      }

      ctx.fillText(glyph, (col + 0.5) * cellPx, (row + 0.5) * cellPx);
    }
  }
}
