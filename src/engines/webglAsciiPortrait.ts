import {
  ASCII_GLYPH_RAMP,
  PORTRAIT_CROP_CENTER_X,
  PORTRAIT_CROP_TOP_OFFSET,
  PORTRAIT_CROP_ZOOM,
  createFallbackPortraitCanvas,
  getSourceDimensions,
  render2DPortraitFallback,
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

const ATLAS_COLS = ASCII_GLYPH_RAMP.length;
const ATLAS_ROWS = 1;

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

void main() {
  // Integer-snapped ~8x10 (desktop) / ~7x9 (mobile) physical pixel grid (zero Moire)
  vec2 cellCoord = floor(gl_FragCoord.xy / u_cellSize);
  vec2 cellStepUV = u_cellSize / max(u_resolution, vec2(1.0));
  vec2 cellCenterScreenUV = (cellCoord + 0.5) * cellStepUV;
  vec2 localUV = fract(gl_FragCoord.xy / u_cellSize);

  vec2 cellPhotoUV = getSubjectUV(cellCenterScreenUV, u_resolution, u_imgSize);
  vec3 cellRgb = texture(u_photoTex, cellPhotoUV).rgb;
  float centerLuma = dot(cellRgb, vec3(0.2126, 0.7152, 0.0722));

  // Elliptical vignette centered on Om's face & upper chest (v_uv.y ~ 0.64 bottom-up)
  vec2 vigDelta = vec2((cellCenterScreenUV.x - 0.5) / 0.45, (cellCenterScreenUV.y - 0.64) / 0.56);
  float vigDist = length(vigDelta);
  float subjectMask = 1.0 - smoothstep(0.52, 1.20, vigDist);

  // Suppress dark studio background clutter cleanly so #050507 void breathes between characters
  float fgSignal = centerLuma * mix(0.28, 1.0, subjectMask);
  float fgMask = smoothstep(0.035, 0.10, fgSignal);

  // Editorial luminance curve preserving dark hair/blazer detail + bright skin highlights
  float lifted = pow(max(centerLuma, 0.001), 0.72);
  float sCurve = lifted * lifted * (3.0 - 2.0 * lifted);
  float shapedLum = clamp(mix(lifted, sCurve, 0.45) * mix(0.45, 1.0, subjectMask), 0.0, 1.0);

  // Map luminance to curated 10-glyph structural ramp (" .:-=+*#%@")
  float glyphIdx = floor(shapedLum * (u_glyphCount - 0.001));
  glyphIdx = clamp(glyphIdx, 0.0, u_glyphCount - 1.0);

  // Enforce ~12% dark padding inside each cell and sample single-row crisp atlas
  float inCellBounds =
    step(0.10, localUV.x) * step(localUV.x, 0.90) *
    step(0.08, localUV.y) * step(localUV.y, 0.92);

  float innerX = clamp((localUV.x - 0.10) / 0.80, 0.0, 1.0);
  float innerY = clamp((localUV.y - 0.08) / 0.84, 0.0, 1.0);
  float padAtlasX = mix(0.08, 0.92, innerX);
  float padAtlasY = mix(0.06, 0.94, innerY);
  vec2 atlasUV = vec2((glyphIdx + padAtlasX) / u_atlasCols, padAtlasY);

  float rawAlpha = texture(u_atlasTex, atlasUV).r * inCellBounds;
  // Crisp alpha thresholding eliminates muddy bilinear blur around character strokes
  float glyphAlpha = smoothstep(0.22, 0.56, rawAlpha);

  // Editorial True-Color Grading: preserve natural skin tones, hair, and outfit colors
  float targetLuma = clamp(shapedLum + 0.09, 0.0, 1.0);
  vec3 graded = cellRgb * (targetLuma / max(centerLuma, 0.04));
  float gradedLuma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
  vec3 saturated = mix(vec3(gradedLuma), graded, 1.08);
  // Subtle shadow floor on dark hair/blazer so dim colored glyphs stay readable on #050507
  vec3 glyphColor = clamp(max(saturated, vec3(0.11, 0.11, 0.14) * fgMask), 0.0, 1.0);

  vec3 bgVoid = vec3(0.0196, 0.0196, 0.0275);
  vec3 asciiColor = mix(bgVoid, glyphColor, glyphAlpha * fgMask);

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
  const cellW = 72;
  const cellH = 90;
  const atlas = document.createElement('canvas');
  atlas.width = ATLAS_COLS * cellW;
  atlas.height = ATLAS_ROWS * cellH;
  const ctx = atlas.getContext('2d');
  if (!ctx) return atlas;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, atlas.width, atlas.height);

  ctx.font = '700 62px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';

  for (let i = 0; i < ASCII_GLYPH_RAMP.length; i++) {
    const ch = ASCII_GLYPH_RAMP[i] ?? ' ';
    ctx.fillText(ch, (i + 0.5) * cellW, cellH * 0.53);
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
    // Single-row high-DPI atlas with LINEAR prevents cross-column mipmap bleed
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };

  const getAdaptiveDpr = () => {
    if (typeof window === 'undefined') return 1;
    const isCoarseOrLowEnd =
      window.matchMedia('(pointer: coarse)').matches ||
      (typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4);
    return Math.min(window.devicePixelRatio || 1, isCoarseOrLowEnd ? 1.5 : 2.0);
  };

  const syncCanvasSize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = getAdaptiveDpr();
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

  const drawFrame = () => {
    if (destroyed) return;
    rafId = null;

    if (useFallback) {
      syncCanvasSize();
      render2DPortraitFallback(canvas, source, mode);
      return;
    }

    if (!gl || !program || !vao) return;
    syncCanvasSize();

    const lerpRate = isReducedMotion ? 1 : 0.16;
    currentMouseX += (targetMouseX - currentMouseX) * lerpRate;
    currentMouseY += (targetMouseY - currentMouseY) * lerpRate;
    currentHover += (targetHover - currentHover) * lerpRate;
    currentModeMix += (targetModeMix - currentModeMix) * lerpRate;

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

    const dpr = getAdaptiveDpr();
    const rect = canvas.getBoundingClientRect();
    const isMobile = rect.width < 460;
    const cellW = Math.max(6, Math.round((isMobile ? 7 : 8) * dpr));
    const cellH = Math.max(8, Math.round((isMobile ? 9 : 10) * dpr));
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
    gl.uniform1f(uniforms.u_glyphCount ?? null, ASCII_GLYPH_RAMP.length);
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
    render2DPortraitFallback(canvas, source, mode);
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
        render2DPortraitFallback(canvas, source, mode);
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
      render2DPortraitFallback(canvas, source, mode);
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
      render2DPortraitFallback(canvas, source, mode);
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
        render2DPortraitFallback(canvas, source, mode);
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
