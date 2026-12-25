import {
  PORTRAIT_CROP_CENTER_X,
  PORTRAIT_CROP_TOP_OFFSET,
  PORTRAIT_CROP_ZOOM,
  computeSubjectCropRect,
  createFallbackPortraitCanvas,
  getAdaptivePortraitDpr,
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

// 16-character density ramp ordered strictly by visual ink weight
const ASCII_DENSITY_RAMP = ' .,:;-~=+*#%@MWB';
const ATLAS_COLS = ASCII_DENSITY_RAMP.length;
const ATLAS_ROWS = 1;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * High-definition monospace grid pitch (~92-104 cols desktop, ~68-76 cols mobile)
 * with authentic ~0.60 monospace width/height ratio.
 */
function computeHighDefCellSize(
  canvasPixelWidth: number,
  cssWidth: number,
  dpr: number,
): { cellW: number; cellH: number } {
  const isMobile = cssWidth < 460;
  const targetCols = isMobile ? 72 : 98;
  const rawCssW = cssWidth / targetCols;
  const clampedCssW = isMobile
    ? Math.min(5.0, Math.max(4.2, rawCssW))
    : Math.min(5.4, Math.max(4.6, rawCssW));
  const cellW = Math.max(4, Math.min(Math.round(clampedCssW * dpr), Math.floor(canvasPixelWidth / 64)));
  const cellH = Math.max(7, Math.round(cellW / 0.6));
  return { cellW, cellH };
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
 * 2D Canvas fallback synchronized with the WebGL2 unsharp-masked color ASCII pipeline.
 */
function renderDense2DFallback(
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
  const { cellW, cellH } = computeHighDefCellSize(cw, cssWidth, dpr);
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
      cellLuma[idx] = 0.299 * r + 0.587 * g + 0.114 * b;
    }
  }

  const fontPx = Math.round(cellH * 1.06);
  ctx.font = `700 ${fontPx}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let row = 0; row < rows; row++) {
    const uvYBottomUp = 1 - (row + 0.5) / rows;
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      const centerLuma = cellLuma[idx] ?? 0;
      const uvX = (col + 0.5) / cols;
      const subjectMask = evaluateSubjectSilhouette(uvX, uvYBottomUp, centerLuma);
      if (subjectMask < 0.08) continue;

      const nUp = cellLuma[Math.max(0, row - 1) * cols + col] ?? centerLuma;
      const nDown = cellLuma[Math.min(rows - 1, row + 1) * cols + col] ?? centerLuma;
      const nLeft = cellLuma[row * cols + Math.max(0, col - 1)] ?? centerLuma;
      const nRight = cellLuma[row * cols + Math.min(cols - 1, col + 1)] ?? centerLuma;
      const surroundLuma = (nUp + nDown + nLeft + nRight) * 0.25;

      const sharpLuma = clamp01(centerLuma + (centerLuma - surroundLuma) * 1.35);
      const contrastFace = sharpLuma * 0.45 + smoothstep(0.14, 0.88, sharpLuma) * 0.55;
      const faceBlend = smoothstep(0.16, 0.24, sharpLuma);
      const faceTone = sharpLuma * (1 - faceBlend) + contrastFace * faceBlend;

      const shadowBase = 0.23 + (0.38 - 0.23) * smoothstep(0.02, 0.22, centerLuma);
      const shadowTone = Math.min(0.46, Math.max(0.20, shadowBase + (centerLuma - surroundLuma) * 1.15));

      const isShadowRegion = 1 - Math.max(smoothstep(0.16, 0.24, centerLuma), smoothstep(0.20, 0.28, surroundLuma));
      const displayLuma = clamp01(faceTone * (1 - isShadowRegion) + shadowTone * isShadowRegion) * subjectMask;

      const glyphIdx = Math.min(
        ASCII_DENSITY_RAMP.length - 1,
        Math.max(1, Math.floor(displayLuma * (ASCII_DENSITY_RAMP.length - 0.001))),
      );
      const glyph = ASCII_DENSITY_RAMP[glyphIdx] ?? ' ';
      if (glyph === ' ') continue;

      const r = cellR[idx] ?? 0;
      const g = cellG[idx] ?? 0;
      const b = cellB[idx] ?? 0;

      const satR = centerLuma + (r - centerLuma) * 0.85;
      const satG = centerLuma + (g - centerLuma) * 0.85;
      const satB = centerLuma + (b - centerLuma) * 0.85;

      const slateBlend = smoothstep(0.06, 0.28, centerLuma);
      const sr = 0.5 + (satR - 0.5) * slateBlend;
      const sg = 0.54 + (satG - 0.54) * slateBlend;
      const sb = 0.62 + (satB - 0.62) * slateBlend;

      const peak = Math.max(sr, sg, sb, 0.34);
      const scale = (0.45 + 0.7 * displayLuma) / peak;

      const outR = Math.round(clamp01(sr * scale) * 255);
      const outG = Math.round(clamp01(sg * scale) * 255);
      const outB = Math.round(clamp01(sb * scale) * 255);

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
uniform float u_glyphCount;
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

// 2x2 (4-tap) box-filtered cell sample eliminates single-pixel aliasing & corner speckles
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
  return dot(c, vec3(0.299, 0.587, 0.114));
}

// Clean anatomical silhouette mask separating Om (head, hair, neck, quilted jacket)
// from night foliage halo around hair, lower-corner/under-arm pavement, and right-side railing.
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

  // Lower half contains only dark jacket & burgundy shirt (hands in pockets),
  // so brighter concrete pavement & white railing separate cleanly.
  float lowerHalf = 1.0 - smoothstep(0.43, 0.50, screenUV.y);
  float brightGround = smoothstep(0.20, 0.30, rawLuma);
  mask *= 1.0 - lowerHalf * brightGround;

  return clamp(mask, 0.0, 1.0);
}

void main() {
  // High-definition integer-snapped cell grid (~98 cols desktop, ~72 cols mobile)
  vec2 cellCoord = floor(gl_FragCoord.xy / u_cellSize);
  vec2 cellStepUV = u_cellSize / max(u_resolution, vec2(1.0));
  vec2 cellCenterScreenUV = (cellCoord + 0.5) * cellStepUV;
  vec2 localUV = fract(gl_FragCoord.xy / u_cellSize);

  vec4 avgSample = sampleCellBox(cellCenterScreenUV, cellStepUV);
  vec3 avgColor = avgSample.rgb;
  float centerLuma = dot(avgColor, vec3(0.299, 0.587, 0.114));

  float subjectMask = getSubjectMask(cellCenterScreenUV, centerLuma, avgSample.a);

  // Local unsharp masking on luminance makes eyes, eyebrows, nose bridge, and lips razor-sharp
  float nUp    = sampleCellLuma(cellCenterScreenUV + vec2(0.0,  cellStepUV.y), cellStepUV);
  float nDown  = sampleCellLuma(cellCenterScreenUV + vec2(0.0, -cellStepUV.y), cellStepUV);
  float nLeft  = sampleCellLuma(cellCenterScreenUV + vec2(-cellStepUV.x, 0.0), cellStepUV);
  float nRight = sampleCellLuma(cellCenterScreenUV + vec2( cellStepUV.x, 0.0), cellStepUV);
  float surroundLuma = (nUp + nDown + nLeft + nRight) * 0.25;

  float sharpLuma = clamp(centerLuma + (centerLuma - surroundLuma) * 1.35, 0.0, 1.0);

  // Split tone curve:
  // 1. Facial midtones/highlights (> 0.18) grade smoothly across '= + * # % @' without clipping to solid 'B' blocks
  float contrastFace = mix(sharpLuma, smoothstep(0.14, 0.88, sharpLuma), 0.55);
  float faceTone = mix(sharpLuma, contrastFace, smoothstep(0.16, 0.24, sharpLuma));

  // 2. Dark jacket/hair shadows (when both center & surround <= 0.22) lift cleanly to 0.22-0.38 with fold texture
  float shadowBase = mix(0.23, 0.38, smoothstep(0.02, 0.22, centerLuma));
  float shadowTone = clamp(shadowBase + (centerLuma - surroundLuma) * 1.15, 0.20, 0.46);

  float isShadowRegion = 1.0 - max(smoothstep(0.16, 0.24, centerLuma), smoothstep(0.20, 0.28, surroundLuma));
  float displayLuma = clamp(mix(faceTone, shadowTone, isShadowRegion) * subjectMask, 0.0, 1.0);

  // Map strictly by visual ink weight (" .,:;-~=+*#%@MWB")
  float glyphIdx = floor(displayLuma * (u_glyphCount - 0.001));
  glyphIdx = clamp(glyphIdx, 0.0, u_glyphCount - 1.0);

  // Tight glyph box crop eliminates black vertical scanline gaps (~85% cell height fill)
  float padAtlasX = mix(0.08, 0.92, localUV.x);
  float padAtlasY = mix(0.14, 0.86, localUV.y);
  vec2 atlasUV = vec2((glyphIdx + padAtlasX) / u_atlasCols, padAtlasY);

  float rawAlpha = texture(u_atlasTex, atlasUV).r;
  float glyphAlpha = smoothstep(0.16, 0.44, rawAlpha);

  // Rich Natural Editorial Color Output (~0.85 skin saturation, crisp cool slate shadows)
  vec3 saturatedColor = mix(vec3(centerLuma), avgColor, 0.85);
  vec3 coolSlate = vec3(0.50, 0.54, 0.62);
  vec3 gradedColor = mix(coolSlate, saturatedColor, smoothstep(0.06, 0.28, centerLuma));
  float gradedPeak = max(max(gradedColor.r, gradedColor.g), max(gradedColor.b, 0.34));
  vec3 balancedHue = gradedColor / gradedPeak;
  vec3 finalCellColor = balancedHue * mix(0.45, 1.15, displayLuma);

  vec3 bgVoid = vec3(0.0196, 0.0196, 0.0275);
  vec3 asciiColor = mix(bgVoid, finalCellColor, glyphAlpha * smoothstep(0.04, 0.16, subjectMask));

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

function createGlyphAtlasCanvas(): HTMLCanvasElement {
  // 40x64 slot matches true 0.625 monospace aspect; 700 54px fills ~81% width & ~85% height after shader crop
  const cellW = 40;
  const cellH = 64;
  const atlas = document.createElement('canvas');
  atlas.width = ATLAS_COLS * cellW;
  atlas.height = ATLAS_ROWS * cellH;
  const ctx = atlas.getContext('2d');
  if (!ctx) return atlas;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, atlas.width, atlas.height);

  ctx.font = '700 54px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';

  for (let i = 0; i < ASCII_DENSITY_RAMP.length; i++) {
    const ch = ASCII_DENSITY_RAMP[i] ?? ' ';
    ctx.fillText(ch, (i + 0.5) * cellW, cellH * 0.52);
  }

  return atlas;
}

export function mountAsciiPortraitEngine(options: AsciiPortraitOptions): AsciiPortraitController {
  const { canvas, imageSrc, initialMode, reducedMotion, onEngineChange } = options;

  let destroyed = false;
  let mode: 'ascii' | 'photo' = initialMode;
  let isReducedMotion = reducedMotion;
  let isVisible = true;
  let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
  let useFallback = false;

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
    const atlasCanvas = createGlyphAtlasCanvas();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };

  const syncCanvasSize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = getAdaptivePortraitDpr();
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
      renderDense2DFallback(canvas, source, mode);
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

    const dpr = getAdaptivePortraitDpr();
    const rect = canvas.getBoundingClientRect();
    const { cellW, cellH } = computeHighDefCellSize(canvas.width, rect.width, dpr);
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
    gl.uniform1f(uniforms.u_glyphCount ?? null, ASCII_DENSITY_RAMP.length);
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
      'u_glyphCount',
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
    renderDense2DFallback(canvas, source, mode);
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
        renderDense2DFallback(canvas, source, mode);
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
      renderDense2DFallback(canvas, source, mode);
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
      renderDense2DFallback(canvas, source, mode);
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
        renderDense2DFallback(canvas, source, mode);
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
