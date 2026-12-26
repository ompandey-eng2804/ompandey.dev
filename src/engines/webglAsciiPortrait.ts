import {
  PORTRAIT_CROP_CENTER_X,
  PORTRAIT_CROP_TOP_OFFSET,
  PORTRAIT_CROP_ZOOM,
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

// Rich classic ASCII candidate set; programmatically measured and downsampled to 64 evenly calibrated tonal slots (0..63)
const CLASSIC_ASCII_CANDIDATES =
  " .`'-:_~^,;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";
const TONAL_SLOT_COUNT = 64;
const EDGE_GLYPHS = ['-', '|', '/', '\\'] as const;
const ATLAS_COLS = TONAL_SLOT_COUNT + EDGE_GLYPHS.length; // 68 total slots (0..63 tonal, 64..67 directional Sobel edges)
const ATLAS_ROWS = 1;
const ATLAS_CELL_W = 32;
const ATLAS_CELL_H = 48;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function getStudioPortraitDpr(): number {
  if (typeof window === 'undefined') return 1;
  const isCoarseOrLowEnd =
    window.matchMedia('(pointer: coarse)').matches ||
    (typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4);
  return Math.min(window.devicePixelRatio || 1, isCoarseOrLowEnd ? 1.75 : 2.0);
}

/**
 * High-definition monospace grid pitch:
 * - Desktop: ~140 columns (cellW_css ≈ width / 140, cellH_css = cellW_css * 1.65)
 * - Mobile (< 640px): ~92 columns
 * Snapped strictly to integer device pixels.
 */
function computeStudioCellSize(
  canvasPixelWidth: number,
  cssWidth: number,
  dpr: number,
): { cellW: number; cellH: number } {
  const isMobile =
    typeof window !== 'undefined' ? window.innerWidth < 640 : cssWidth < 420;
  const targetCols = isMobile ? 92 : 140;
  const cellWCss = cssWidth / targetCols;
  const cellHCss = cellWCss * 1.65;
  const maxCellW = Math.max(4, Math.floor(canvasPixelWidth / (isMobile ? 84 : 124)));
  const cellW = Math.max(4, Math.min(Math.round(cellWCss * dpr), maxCellW));
  const cellH = Math.max(7, Math.round(cellHCss * dpr));
  return { cellW, cellH };
}

/**
 * Measures actual rasterized ink coverage (Medium 500 weight monospace) on an offscreen canvas
 * and sorts/selects slots 1..63 strictly by ascending measured ink weight, keeping ' ' at slot 0
 * and appending Sobel directional edge glyphs at slots 64..67.
 */
function buildCalibratedGlyphRamp(): string[] {
  const uniqueChars = Array.from(new Set(CLASSIC_ASCII_CANDIDATES.slice(1)));
  if (typeof document === 'undefined') {
    const fallback63 = uniqueChars.slice(0, TONAL_SLOT_COUNT - 1);
    return [' ', ...fallback63, ...EDGE_GLYPHS];
  }

  const measureSize = 40;
  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = measureSize;
  measureCanvas.height = measureSize;
  const ctx = measureCanvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    const fallback63 = uniqueChars.slice(0, TONAL_SLOT_COUNT - 1);
    return [' ', ...fallback63, ...EDGE_GLYPHS];
  }

  ctx.font = '500 32px "JetBrains Mono", "Consolas", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const measured: Array<{ ch: string; ink: number }> = [];
  for (const ch of uniqueChars) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, measureSize, measureSize);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(ch, measureSize * 0.5, measureSize * 0.52);

    const data = ctx.getImageData(0, 0, measureSize, measureSize).data;
    let inkSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      inkSum += data[i] ?? 0;
    }
    measured.push({ ch, ink: inkSum });
  }

  measured.sort((a, b) => a.ink - b.ink);

  // Uniformly sample 63 characters across sorted ink coverage so there are zero tonal jumps
  const selected63: string[] = [];
  const totalMeasured = measured.length;
  for (let i = 0; i < TONAL_SLOT_COUNT - 1; i++) {
    const idx = Math.min(
      totalMeasured - 1,
      Math.round((i / Math.max(1, TONAL_SLOT_COUNT - 2)) * (totalMeasured - 1)),
    );
    selected63.push(measured[idx]?.ch ?? '.');
  }

  return [' ', ...selected63, ...EDGE_GLYPHS];
}

function createGlyphAtlasCanvas(glyphRamp: readonly string[]): HTMLCanvasElement {
  const atlas = document.createElement('canvas');
  atlas.width = ATLAS_COLS * ATLAS_CELL_W;
  atlas.height = ATLAS_ROWS * ATLAS_CELL_H;
  const ctx = atlas.getContext('2d');
  if (!ctx) return atlas;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, atlas.width, atlas.height);

  // Crisp Medium 500 monospace without bloated bold weight
  ctx.font = '500 38px "JetBrains Mono", "Consolas", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';

  for (let i = 0; i < glyphRamp.length; i++) {
    const ch = glyphRamp[i] ?? ' ';
    ctx.fillText(ch, (i + 0.5) * ATLAS_CELL_W, ATLAS_CELL_H * 0.52);
  }

  return atlas;
}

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

  const torsoProgress = clamp01(uvYBottomUp / 0.56);
  const torsoCenter = 0.49 + 0.015 * torsoProgress;
  const torsoHalfW = 0.37 - 0.08 * smoothstep(0.16, 0.56, uvYBottomUp);
  const dTorso = Math.abs(uvX - torsoCenter) / torsoHalfW;
  const torsoYMask = 1 - smoothstep(0.49, 0.60, uvYBottomUp);
  const torsoMask = (1 - smoothstep(0.80, 1.03, dTorso)) * torsoYMask;

  let mask = Math.max(headMask, neckMask, torsoMask);
  const lowerHalf = 1 - smoothstep(0.43, 0.50, uvYBottomUp);
  const brightGround = smoothstep(0.20, 0.30, rawLuma);
  mask *= 1 - lowerHalf * brightGround;

  return clamp01(mask);
}

/**
 * High-definition 2D Canvas fallback mirrored to the 140/92-col Sobel-aware color pipeline.
 */
function renderStudio2DFallback(
  canvas: HTMLCanvasElement,
  source: PortraitSource,
  mode: 'ascii' | 'photo',
  glyphRamp: readonly string[],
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

  const dpr = getStudioPortraitDpr();
  const cssWidth = cw / dpr;
  const { cellW, cellH } = computeStudioCellSize(cw, cssWidth, dpr);
  const cols = Math.max(1, Math.floor(cw / cellW));
  const rows = Math.max(1, Math.floor(ch / cellH));

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols * 2;
  sampleCanvas.height = rows * 2;
  const sampleCtx = sampleCanvas.getContext('2d');
  if (!sampleCtx) return;

  sampleCtx.drawImage(source, sx, sy, sw, sh, 0, 0, cols * 2, rows * 2);
  const pixels = sampleCtx.getImageData(0, 0, cols * 2, rows * 2).data;
  const rowStride = cols * 2;

  const cellR = new Float32Array(cols * rows);
  const cellG = new Float32Array(cols * rows);
  const cellB = new Float32Array(cols * rows);
  const cellLuma = new Float32Array(cols * rows);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const sx0 = col * 2;
      const sy0 = row * 2;
      const i0 = (sy0 * rowStride + sx0) * 4;
      const i1 = (sy0 * rowStride + sx0 + 1) * 4;
      const i2 = ((sy0 + 1) * rowStride + sx0) * 4;
      const i3 = ((sy0 + 1) * rowStride + sx0 + 1) * 4;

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

  const fontPx = Math.max(6, Math.round(cellH * 0.92));
  ctx.font = `500 ${fontPx}px "JetBrains Mono", "Consolas", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const sampleLumaAt = (rIdx: number, cIdx: number) =>
    cellLuma[Math.min(rows - 1, Math.max(0, rIdx)) * cols + Math.min(cols - 1, Math.max(0, cIdx))] ?? 0;

  for (let row = 0; row < rows; row++) {
    const uvYBottomUp = 1 - (row + 0.5) / rows;
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      const luma = cellLuma[idx] ?? 0;
      const uvX = (col + 0.5) / cols;
      const subjectMask = evaluateSubjectSilhouette(uvX, uvYBottomUp, luma);
      if (subjectMask < 0.06) continue;

      const tl = sampleLumaAt(row - 1, col - 1);
      const tc = sampleLumaAt(row - 1, col);
      const tr = sampleLumaAt(row - 1, col + 1);
      const ml = sampleLumaAt(row, col - 1);
      const mr = sampleLumaAt(row, col + 1);
      const bl = sampleLumaAt(row + 1, col - 1);
      const bc = sampleLumaAt(row + 1, col);
      const br = sampleLumaAt(row + 1, col + 1);

      const gx = tr + 2 * mr + br - (tl + 2 * ml + bl);
      const gyUp = tl + 2 * tc + tr - (bl + 2 * bc + br);
      const edgeMag = Math.hypot(gx, gyUp);

      const localAvg = (tl + tc + tr + ml + luma + mr + bl + bc + br) / 9;
      const tonal = clamp01(Math.pow(Math.max(0, luma), 0.72));
      const microTone = clamp01(tonal + (luma - localAvg) * 0.25);
      const displayDensity = (0.12 + 0.84 * microTone) * subjectMask;

      let slotIdx: number;
      if (edgeMag > 1.1) {
        const theta = Math.atan2(gyUp, gx);
        const absAngle = Math.abs(theta);
        if (absAngle < Math.PI * 0.125 || absAngle > Math.PI * 0.875) {
          slotIdx = TONAL_SLOT_COUNT + 1; // '|'
        } else if (absAngle > Math.PI * 0.375 && absAngle < Math.PI * 0.625) {
          slotIdx = TONAL_SLOT_COUNT; // '-'
        } else if (gx * gyUp > 0) {
          slotIdx = TONAL_SLOT_COUNT + 3; // '\'
        } else {
          slotIdx = TONAL_SLOT_COUNT + 2; // '/'
        }
      } else {
        slotIdx = Math.min(
          TONAL_SLOT_COUNT - 1,
          Math.max(1, Math.floor(displayDensity * (TONAL_SLOT_COUNT - 0.001))),
        );
      }

      const glyph = glyphRamp[slotIdx] ?? ' ';
      if (glyph === ' ') continue;

      const r = Math.pow(Math.max(cellR[idx] ?? 0, 0.001), 0.84);
      const g = Math.pow(Math.max(cellG[idx] ?? 0, 0.001), 0.84);
      const b = Math.pow(Math.max(cellB[idx] ?? 0, 0.001), 0.84);
      const natLuma = 0.2126 * r + 0.7152 * g + 0.0722 * b;

      const satR = natLuma + (r - natLuma) * 0.88;
      const satG = natLuma + (g - natLuma) * 0.88;
      const satB = natLuma + (b - natLuma) * 0.88;

      const neutralBlend = smoothstep(0.02, 0.16, luma);
      const mrColor = 0.32 + (satR - 0.32) * neutralBlend;
      const mgColor = 0.35 + (satG - 0.35) * neutralBlend;
      const mbColor = 0.42 + (satB - 0.42) * neutralBlend;

      const scale = 0.54 + 0.52 * tonal;
      const outR = Math.round(clamp01(mrColor * scale) * 255);
      const outG = Math.round(clamp01(mgColor * scale) * 255);
      const outB = Math.round(clamp01(mbColor * scale) * 255);

      ctx.fillStyle = `rgb(${outR}, ${outG}, ${outB})`;
      ctx.fillText(glyph, (col + 0.5) * cellW, (row + 0.52) * cellH);
    }
  }
}

const VERTEX_SHADER_SOURCE = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_pos;
out vec2 v_uv;

void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_photoTex;
uniform sampler2D u_atlasTex;
uniform vec2 u_resolution;
uniform vec2 u_imgSize;
uniform vec2 u_mouse;
uniform vec2 u_cellSize;
uniform float u_hover;
uniform float u_modeMix;
uniform float u_atlasCols;
uniform float u_tonalCount;
uniform float u_cropZoom;
uniform float u_cropCenterX;
uniform float u_cropTopOffset;

// Tight chest-up subject framing locked identically for both ASCII and Photo modes.
// Input uv.y is WebGL bottom-up (0 = bottom, 1 = top); UNPACK_FLIP_Y_WEBGL = true matches this.
vec2 getSubjectUV(vec2 uv, vec2 res, vec2 imgSize) {
  float canvasAspect = res.x / max(res.y, 1.0);
  float imageAspect = imgSize.x / max(imgSize.y, 1.0);

  float normW = 1.0;
  float normH = 1.0;
  if (canvasAspect > imageAspect) {
    normW = 1.0 / u_cropZoom;
    normH = (imageAspect / canvasAspect) / u_cropZoom;
  } else {
    normW = (canvasAspect / imageAspect) / u_cropZoom;
    normH = 1.0 / u_cropZoom;
  }

  float xMin = clamp(u_cropCenterX - normW * 0.5, 0.0, 1.0 - normW);
  float yMax = clamp(1.0 - u_cropTopOffset, normH, 1.0);
  float yMin = yMax - normH;

  return clamp(vec2(mix(xMin, xMin + normW, uv.x), mix(yMin, yMax, uv.y)), 0.0, 1.0);
}

// 4-tap (2x2) box-filtered cell sample eliminates single-pixel aliasing
vec4 sampleCellBox(vec2 centerScreenUV, vec2 stepUV) {
  vec2 q = stepUV * 0.25;
  vec4 s0 = texture(u_photoTex, getSubjectUV(centerScreenUV + vec2(-q.x, -q.y), u_resolution, u_imgSize));
  vec4 s1 = texture(u_photoTex, getSubjectUV(centerScreenUV + vec2( q.x, -q.y), u_resolution, u_imgSize));
  vec4 s2 = texture(u_photoTex, getSubjectUV(centerScreenUV + vec2(-q.x,  q.y), u_resolution, u_imgSize));
  vec4 s3 = texture(u_photoTex, getSubjectUV(centerScreenUV + vec2( q.x,  q.y), u_resolution, u_imgSize));
  return (s0 + s1 + s2 + s3) * 0.25;
}

float sampleCellLuma(vec2 centerScreenUV, vec2 stepUV) {
  vec3 c = sampleCellBox(centerScreenUV, stepUV).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

// Smooth anatomical subject mask separating Om from dark night foliage & bright ground corners
float getSubjectMask(vec2 screenUV, float rawLuma, float texAlpha) {
  vec2 headDelta = vec2((screenUV.x - 0.495) / 0.175, (screenUV.y - 0.75) / 0.19);
  float dHead = length(headDelta);
  float headBase = 1.0 - smoothstep(0.76, 1.08, dHead);
  float headRimSuppression =
    1.0 - smoothstep(0.62, 0.98, dHead) * (1.0 - smoothstep(0.018, 0.052, rawLuma));
  float headMask = headBase * headRimSuppression;

  vec2 neckDelta = vec2((screenUV.x - 0.505) / 0.145, (screenUV.y - 0.57) / 0.115);
  float neckMask = 1.0 - smoothstep(0.72, 1.05, length(neckDelta));

  float torsoProgress = clamp(screenUV.y / 0.56, 0.0, 1.0);
  float torsoCenter = mix(0.49, 0.505, torsoProgress);
  float torsoHalfW = mix(0.37, 0.29, smoothstep(0.16, 0.56, screenUV.y));
  float dTorso = abs(screenUV.x - torsoCenter) / torsoHalfW;
  float torsoYMask = 1.0 - smoothstep(0.49, 0.60, screenUV.y);
  float torsoMask = (1.0 - smoothstep(0.80, 1.03, dTorso)) * torsoYMask;

  float mask = max(max(headMask, neckMask), torsoMask) * smoothstep(0.05, 0.20, texAlpha);

  // Clean separation for lower-corner pavement & right-side railing outside core dark jacket
  float lowerHalf = 1.0 - smoothstep(0.43, 0.50, screenUV.y);
  float brightGround = smoothstep(0.20, 0.30, rawLuma);
  mask *= 1.0 - lowerHalf * brightGround;

  return clamp(mask, 0.0, 1.0);
}

// Box-filtered single-cell atlas sample (prevents downsampling stroke loss with zero neighbor bleed)
float sampleAtlasGlyph(float slotIndex, vec2 localUV) {
  float minX = (slotIndex + 0.08) / u_atlasCols;
  float maxX = (slotIndex + 0.92) / u_atlasCols;
  float cx = mix(minX, maxX, localUV.x);
  float cy = mix(0.08, 0.92, localUV.y);

  float dx = (maxX - minX) * 0.14;
  float dy = 0.84 * 0.14;

  float a0 = texture(u_atlasTex, vec2(clamp(cx - dx, minX, maxX), clamp(cy - dy, 0.04, 0.96))).r;
  float a1 = texture(u_atlasTex, vec2(clamp(cx + dx, minX, maxX), clamp(cy - dy, 0.04, 0.96))).r;
  float a2 = texture(u_atlasTex, vec2(clamp(cx - dx, minX, maxX), clamp(cy + dy, 0.04, 0.96))).r;
  float a3 = texture(u_atlasTex, vec2(clamp(cx + dx, minX, maxX), clamp(cy + dy, 0.04, 0.96))).r;

  float avgAlpha = (a0 + a1 + a2 + a3) * 0.25;
  return smoothstep(0.06, 0.48, avgAlpha);
}

void main() {
  // High-definition integer-snapped cell grid (~140 cols desktop, ~92 cols mobile)
  vec2 cellCoord = floor(gl_FragCoord.xy / u_cellSize);
  vec2 cellStepUV = u_cellSize / max(u_resolution, vec2(1.0));
  vec2 cellCenterScreenUV = (cellCoord + 0.5) * cellStepUV;
  vec2 localUV = fract(gl_FragCoord.xy / u_cellSize);

  vec4 avgSample = sampleCellBox(cellCenterScreenUV, cellStepUV);
  vec3 cellRGB = avgSample.rgb;
  float luma = dot(cellRGB, vec3(0.2126, 0.7152, 0.0722));

  float subjectMask = getSubjectMask(cellCenterScreenUV, luma, avgSample.a);

  // 3x3 Sobel luminance stencil for anatomical & clothing structural edges (+y = up in WebGL UV)
  float tl = sampleCellLuma(cellCenterScreenUV + vec2(-cellStepUV.x,  cellStepUV.y), cellStepUV);
  float tc = sampleCellLuma(cellCenterScreenUV + vec2( 0.0,           cellStepUV.y), cellStepUV);
  float tr = sampleCellLuma(cellCenterScreenUV + vec2( cellStepUV.x,  cellStepUV.y), cellStepUV);
  float ml = sampleCellLuma(cellCenterScreenUV + vec2(-cellStepUV.x,  0.0),          cellStepUV);
  float mr = sampleCellLuma(cellCenterScreenUV + vec2( cellStepUV.x,  0.0),          cellStepUV);
  float bl = sampleCellLuma(cellCenterScreenUV + vec2(-cellStepUV.x, -cellStepUV.y), cellStepUV);
  float bc = sampleCellLuma(cellCenterScreenUV + vec2( 0.0,          -cellStepUV.y), cellStepUV);
  float br = sampleCellLuma(cellCenterScreenUV + vec2( cellStepUV.x, -cellStepUV.y), cellStepUV);

  float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
  float gyUp = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);
  float edgeMag = length(vec2(gx, gyUp));

  // Silky perceptual tone curve with gentle micro-local fold/feature contrast (NO skull-mask clipping)
  float localAvg = (tl + tc + tr + ml + luma + mr + bl + bc + br) / 9.0;
  float tonal = clamp(pow(max(luma, 0.0), 0.72), 0.0, 1.0);
  float microTone = clamp(tonal + (luma - localAvg) * 0.25, 0.0, 1.0);
  float displayDensity = clamp(mix(0.12, 0.96, microTone) * subjectMask, 0.0, 1.0);

  // Tonal glyph index across auto-calibrated 64-character ramp (1..63 inside subject)
  float tonalSlot = clamp(floor(displayDensity * (u_tonalCount - 0.001)), 1.0, u_tonalCount - 1.0);

  // Directional Sobel edge glyph (64='-', 65='|', 66='/', 67='\') ONLY on genuine sharp boundaries (unnormalized edgeMag > 1.10)
  float theta = atan(gyUp, gx);
  float absAngle = abs(theta);
  float isVertical = max(1.0 - step(0.3927, absAngle), step(2.7489, absAngle)); // |gx| dominant -> '|'
  float isHorizontal = step(1.1781, absAngle) * (1.0 - step(1.9635, absAngle)); // |gy| dominant -> '-'
  float isBackslash = step(0.0, gx * gyUp); // tangent points top-left <-> bottom-right ('\')
  float diagSlot = mix(u_tonalCount + 2.0, u_tonalCount + 3.0, isBackslash);
  float edgeSlot = mix(diagSlot, u_tonalCount, isHorizontal);
  edgeSlot = mix(edgeSlot, u_tonalCount + 1.0, isVertical);

  float useEdge = step(1.10, edgeMag) * step(0.10, subjectMask);
  float glyphSlot = mix(tonalSlot, edgeSlot, useEdge);

  float glyphAlpha = sampleAtlasGlyph(glyphSlot, localUV);

  // True Photographic Color Fidelity (moderated natural skin tone + dimensional dark fabric lift)
  vec3 naturalColor = pow(max(cellRGB, vec3(0.001)), vec3(0.84));
  float natLuma = dot(naturalColor, vec3(0.2126, 0.7152, 0.0722));
  vec3 moderatedColor = mix(vec3(natLuma), naturalColor, 0.88);
  vec3 liftedFabric = mix(vec3(0.32, 0.35, 0.42), moderatedColor, smoothstep(0.02, 0.16, luma));
  vec3 finalGlyphColor = liftedFabric * mix(0.54, 1.06, tonal);

  vec3 bgVoid = vec3(0.0196, 0.0196, 0.0275);
  vec3 asciiColor = mix(bgVoid, finalGlyphColor, glyphAlpha * subjectMask);

  // Exact pixel-locked true-color photo sample
  vec2 exactPhotoUV = getSubjectUV(v_uv, u_resolution, u_imgSize);
  vec3 photoColor = texture(u_photoTex, exactPhotoUV).rgb;

  // Precision Reveal Lens:
  // - In ASCII mode (u_modeMix = 0): base is colorful ASCII, hovering reveals PHOTO
  // - In PHOTO mode (u_modeMix = 1): base is PHOTO, hovering reveals colorful ASCII underneath
  vec2 aspectScale = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  vec2 delta = (v_uv - u_mouse) * aspectScale;
  float dist = length(delta);

  float lensRadius = 0.24 * u_hover;
  float revealMask = (1.0 - smoothstep(lensRadius - 0.055, lensRadius + 0.012, dist)) * smoothstep(0.02, 0.15, u_hover);

  float photoTarget = mix(revealMask, 1.0 - revealMask, u_modeMix);
  vec3 composed = mix(asciiColor, photoColor, clamp(photoTarget, 0.0, 1.0));

  // Razor-sharp 1px hairline reticle + 4 cardinal micro crosshair ticks (zero blur/bloom)
  vec3 acidLime = vec3(0.784, 1.0, 0.0);
  float pxUnit = 1.0 / min(u_resolution.x, u_resolution.y);
  float ringThickness = pxUnit * 1.1;
  float ringStroke = 1.0 - smoothstep(0.0, ringThickness, abs(dist - lensRadius));

  float onHorizontalAxis = step(abs(delta.y), pxUnit * 1.1) * step(lensRadius - pxUnit * 7.0, abs(delta.x)) * step(abs(delta.x), lensRadius + pxUnit * 7.0);
  float onVerticalAxis = step(abs(delta.x), pxUnit * 1.1) * step(lensRadius - pxUnit * 7.0, abs(delta.y)) * step(abs(delta.y), lensRadius + pxUnit * 7.0);
  float reticleMask = clamp(ringStroke + onHorizontalAxis + onVerticalAxis, 0.0, 1.0) * smoothstep(0.15, 0.5, u_hover);

  composed = mix(composed, acidLime, reticleMask * 0.55);

  outColor = vec4(composed, 1.0);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function mountAsciiPortraitEngine(options: AsciiPortraitOptions): AsciiPortraitController {
  const { canvas, imageSrc, initialMode, reducedMotion, onEngineChange } = options;

  let destroyed = false;
  let mode: 'ascii' | 'photo' = initialMode;
  let isReducedMotion = reducedMotion;
  let isVisible = true;
  let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
  let useFallback = false;

  let glyphRamp = buildCalibratedGlyphRamp();
  let source: PortraitSource = createFallbackPortraitCanvas(800, 1000);
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;
  let currentMouseX = 0.5;
  let currentMouseY = 0.5;
  let targetHover = 0;
  let currentHover = 0;
  let targetModeMix = initialMode === 'photo' ? 1 : 0;
  let currentModeMix = initialMode === 'photo' ? 1 : 0;
  let rafId: number | null = null;
  let lastFrameTime = typeof performance !== 'undefined' ? performance.now() : 0;

  let gl: WebGL2RenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let vbo: WebGLBuffer | null = null;
  let photoTex: WebGLTexture | null = null;
  let atlasTex: WebGLTexture | null = null;

  const uniforms: Record<string, WebGLUniformLocation | null> = {};

  const uploadSourceTexture = () => {
    if (!gl || !photoTex || useFallback) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, photoTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };

  const uploadAtlasTexture = () => {
    if (!gl || !atlasTex || useFallback) return;
    glyphRamp = buildCalibratedGlyphRamp();
    const atlasCanvas = createGlyphAtlasCanvas(glyphRamp);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };

  const syncCanvasSize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = getStudioPortraitDpr();
    const nextW = Math.max(1, Math.round(rect.width * dpr));
    const nextH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    if (gl && !useFallback) {
      gl.viewport(0, 0, nextW, nextH);
    }
  };

  const drawFrame = (now?: number) => {
    if (destroyed) return;
    rafId = null;

    if (useFallback) {
      syncCanvasSize();
      renderStudio2DFallback(canvas, source, mode, glyphRamp);
      return;
    }

    if (!gl || !program || !vao) return;
    syncCanvasSize();

    const currentTime = typeof now === 'number' ? now : performance.now();
    const dt = lastFrameTime > 0 ? Math.min(0.08, Math.max(0.001, (currentTime - lastFrameTime) / 1000)) : 1 / 60;
    lastFrameTime = currentTime;

    const hoverAlpha = isReducedMotion ? 1 : 1 - Math.exp(-16 * dt);
    const modeAlpha = isReducedMotion ? 1 : 1 - Math.exp(-15 * dt);
    currentMouseX += (targetMouseX - currentMouseX) * hoverAlpha;
    currentMouseY += (targetMouseY - currentMouseY) * hoverAlpha;
    currentHover += (targetHover - currentHover) * hoverAlpha;
    currentModeMix += (targetModeMix - currentModeMix) * modeAlpha;

    const isSettled =
      isReducedMotion ||
      (Math.abs(targetHover - currentHover) < 0.001 &&
        Math.abs(targetMouseX - currentMouseX) < 0.001 &&
        Math.abs(targetMouseY - currentMouseY) < 0.001 &&
        Math.abs(targetModeMix - currentModeMix) < 0.001);

    if (isSettled) {
      currentMouseX = targetMouseX;
      currentMouseY = targetMouseY;
      currentHover = targetHover;
      currentModeMix = targetModeMix;
    }

    const dpr = getStudioPortraitDpr();
    const rect = canvas.getBoundingClientRect();
    const { cellW, cellH } = computeStudioCellSize(canvas.width, rect.width, dpr);
    const { width: imgW, height: imgH } = getSourceDimensions(source);

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.uniform1i(uniforms.u_photoTex ?? null, 0);
    gl.uniform1i(uniforms.u_atlasTex ?? null, 1);
    gl.uniform2f(uniforms.u_resolution ?? null, canvas.width, canvas.height);
    gl.uniform2f(uniforms.u_imgSize ?? null, imgW, imgH);
    gl.uniform2f(uniforms.u_mouse ?? null, currentMouseX, currentMouseY);
    gl.uniform2f(uniforms.u_cellSize ?? null, cellW, cellH);
    gl.uniform1f(uniforms.u_hover ?? null, currentHover);
    gl.uniform1f(uniforms.u_modeMix ?? null, currentModeMix);
    gl.uniform1f(uniforms.u_atlasCols ?? null, ATLAS_COLS);
    gl.uniform1f(uniforms.u_tonalCount ?? null, TONAL_SLOT_COUNT);
    gl.uniform1f(uniforms.u_cropZoom ?? null, PORTRAIT_CROP_ZOOM);
    gl.uniform1f(uniforms.u_cropCenterX ?? null, PORTRAIT_CROP_CENTER_X);
    gl.uniform1f(uniforms.u_cropTopOffset ?? null, PORTRAIT_CROP_TOP_OFFSET);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (isVisible && isTabVisible && !isSettled) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  };

  const scheduleDraw = () => {
    if (destroyed || rafId !== null) return;
    if (!isVisible || !isTabVisible) return;
    lastFrameTime = typeof performance !== 'undefined' ? performance.now() : 0;
    rafId = window.requestAnimationFrame(drawFrame);
  };

  const initWebGL2 = (): boolean => {
    const context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });

    if (!context) return false;
    const prog = createProgram(context);
    if (!prog) return false;

    const vertexArray = context.createVertexArray();
    const buffer = context.createBuffer();
    const pTex = context.createTexture();
    const aTex = context.createTexture();

    if (!vertexArray || !buffer || !pTex || !aTex) {
      return false;
    }

    gl = context;
    program = prog;
    vao = vertexArray;
    vbo = buffer;
    photoTex = pTex;
    atlasTex = aTex;

    context.bindVertexArray(vao);
    context.bindBuffer(context.ARRAY_BUFFER, vbo);
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    context.bufferData(context.ARRAY_BUFFER, quad, context.STATIC_DRAW);
    context.enableVertexAttribArray(0);
    context.vertexAttribPointer(0, 2, context.FLOAT, false, 0, 0);

    const uniformNames = [
      'u_photoTex',
      'u_atlasTex',
      'u_resolution',
      'u_imgSize',
      'u_mouse',
      'u_cellSize',
      'u_hover',
      'u_modeMix',
      'u_atlasCols',
      'u_tonalCount',
      'u_cropZoom',
      'u_cropCenterX',
      'u_cropTopOffset',
    ];
    for (const name of uniformNames) {
      uniforms[name] = context.getUniformLocation(program, name);
    }

    uploadAtlasTexture();
    uploadSourceTexture();
    return true;
  };

  const activateFallback = () => {
    useFallback = true;
    onEngineChange?.('fallback');
    syncCanvasSize();
    renderStudio2DFallback(canvas, source, mode, glyphRamp);
  };

  if (initWebGL2()) {
    onEngineChange?.('webgl2');
    scheduleDraw();
  } else {
    activateFallback();
  }

  if (typeof document !== 'undefined' && 'fonts' in document) {
    void document.fonts.ready.then(() => {
      if (destroyed) return;
      if (useFallback) {
        glyphRamp = buildCalibratedGlyphRamp();
        renderStudio2DFallback(canvas, source, mode, glyphRamp);
      } else {
        uploadAtlasTexture();
        scheduleDraw();
      }
    });
  }

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (destroyed || img.naturalWidth === 0) return;
    source = img;
    if (useFallback) {
      renderStudio2DFallback(canvas, source, mode, glyphRamp);
    } else {
      uploadSourceTexture();
      scheduleDraw();
    }
  };
  img.onerror = () => {
    // Keep clean offscreen fallback portrait without console errors
  };
  img.src = imageSrc;

  const handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || useFallback) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    targetMouseX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    targetMouseY = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    targetHover = 1;
    scheduleDraw();
  };

  const handlePointerLeave = () => {
    targetHover = 0;
    scheduleDraw();
  };

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    activateFallback();
  };

  const handleContextRestored = () => {
    if (destroyed) return;
    useFallback = false;
    if (initWebGL2()) {
      onEngineChange?.('webgl2');
      scheduleDraw();
    } else {
      activateFallback();
    }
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

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const resizeObserver = new ResizeObserver(() => {
    if (destroyed) return;
    syncCanvasSize();
    if (useFallback) {
      renderStudio2DFallback(canvas, source, mode, glyphRamp);
    } else {
      scheduleDraw();
    }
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
      targetModeMix = nextMode === 'photo' ? 1 : 0;
      if (useFallback) {
        renderStudio2DFallback(canvas, source, mode, glyphRamp);
      } else {
        scheduleDraw();
      }
    },
    setReducedMotion: (reduced) => {
      isReducedMotion = reduced;
      scheduleDraw();
    },
    destroy: () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      if (gl) {
        if (photoTex) gl.deleteTexture(photoTex);
        if (atlasTex) gl.deleteTexture(atlasTex);
        if (vbo) gl.deleteBuffer(vbo);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    },
  };
}
