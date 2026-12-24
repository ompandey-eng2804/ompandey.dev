import {
  ASCII_GLYPH_RAMP,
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
uniform float u_cellPx;
uniform float u_hover;
uniform float u_modeMix;
uniform float u_time;
uniform float u_reducedMotion;
uniform float u_atlasCols;
uniform float u_glyphCount;

vec2 getCoverUV(vec2 uv, vec2 res, vec2 imgSize) {
  float canvasAspect = res.x / max(res.y, 1.0);
  float imageAspect = imgSize.x / max(imgSize.y, 1.0);
  vec2 outUV = uv;
  if (canvasAspect > imageAspect) {
    float visibleRatioY = imageAspect / canvasAspect;
    float topCrop = (1.0 - visibleRatioY) * 0.25;
    float yMax = 1.0 - topCrop;
    float yMin = yMax - visibleRatioY;
    outUV.y = mix(yMin, yMax, uv.y);
  } else {
    float visibleRatioX = canvasAspect / imageAspect;
    float xPad = (1.0 - visibleRatioX) * 0.5;
    outUV.x = mix(xPad, 1.0 - xPad, uv.x);
  }
  return clamp(outUV, 0.0, 1.0);
}

void main() {
  // Integer-snapped cell coordinates eliminate Moire shimmer on HiDPI panels
  vec2 cellCoord = floor(gl_FragCoord.xy / u_cellPx);
  vec2 cellCenterScreenUV = ((cellCoord + 0.5) * u_cellPx) / max(u_resolution, vec2(1.0));
  vec2 localUV = fract(gl_FragCoord.xy / u_cellPx);

  vec2 cellPhotoUV = getCoverUV(cellCenterScreenUV, u_resolution, u_imgSize);
  vec3 cellRgb = texture(u_photoTex, cellPhotoUV).rgb;
  float lum = dot(cellRgb, vec3(0.2126, 0.7152, 0.0722));
  float shapedLum = pow(clamp((lum - 0.07) / 0.85, 0.0, 1.0), 0.92);

  float glyphIdx = floor(shapedLum * (u_glyphCount - 0.001));
  float atlasU = (glyphIdx + clamp(localUV.x, 0.02, 0.98)) / u_atlasCols;
  float atlasV = clamp(localUV.y, 0.02, 0.98);
  float glyphAlpha = texture(u_atlasTex, vec2(atlasU, atlasV)).r;

  vec3 bgVoid = vec3(0.0196, 0.0196, 0.0275);
  vec3 coolSilver = vec3(0.541, 0.541, 0.576);
  vec3 offWhite = vec3(0.894, 0.894, 0.906);
  vec3 acidLime = vec3(0.784, 1.0, 0.0);

  vec3 monoChar = mix(coolSilver, offWhite, shapedLum);
  // Surgical Acid Lime highlight tint strictly on top ~12% luminance edges
  float limeHighlight = smoothstep(0.86, 0.98, shapedLum) * 0.62;
  vec3 charColor = mix(monoChar, acidLime, limeHighlight);
  vec3 asciiColor = mix(bgVoid, charColor, glyphAlpha * (0.22 + 0.78 * shapedLum));

  // True-color photo sample
  vec2 exactPhotoUV = getCoverUV(v_uv, u_resolution, u_imgSize);
  vec3 photoColor = texture(u_photoTex, exactPhotoUV).rgb;

  // Aspect-corrected radial GPU lens with subtle concentric Acid Lime ripple edge
  vec2 aspectVec = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  float dist = length((v_uv - u_mouse) * aspectVec);
  float rippleWave = sin(dist * 44.0 - u_time * 3.2) * 0.011 * (1.0 - u_reducedMotion);
  float lensRadius = 0.28 * u_hover;
  float innerMask = 1.0 - smoothstep(lensRadius - 0.08 + rippleWave, lensRadius + 0.015 + rippleWave, dist);
  float revealMask = clamp(innerMask * u_hover, 0.0, 1.0);

  float edgeBand =
    smoothstep(lensRadius - 0.022 + rippleWave, lensRadius + rippleWave, dist) *
    (1.0 - smoothstep(lensRadius + rippleWave, lensRadius + 0.024 + rippleWave, dist)) *
    u_hover *
    (1.0 - u_modeMix);

  float blend = clamp(max(revealMask, u_modeMix), 0.0, 1.0);
  vec3 composed = mix(asciiColor, photoColor, blend);
  composed = mix(composed, acidLime, clamp(edgeBand * 0.55, 0.0, 0.55));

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
  const cols = 16;
  const cell = 64;
  const atlas = document.createElement('canvas');
  atlas.width = cols * cell;
  atlas.height = cell;
  const ctx = atlas.getContext('2d');
  if (!ctx) return atlas;

  ctx.clearRect(0, 0, atlas.width, atlas.height);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, atlas.width, atlas.height);

  ctx.font = '500 44px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';

  for (let i = 0; i < ASCII_GLYPH_RAMP.length; i++) {
    const ch = ASCII_GLYPH_RAMP[i] ?? ' ';
    ctx.fillText(ch, (i + 0.5) * cell, cell * 0.52);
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
  let startTime = performance.now();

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
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };

  const syncCanvasSize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

  const drawFrame = (now: number) => {
    if (destroyed) return;
    rafId = null;

    if (useFallback) {
      syncCanvasSize();
      render2DPortraitFallback(canvas, source, mode);
      return;
    }

    if (!gl || !program || !vao) return;
    syncCanvasSize();

    const lerpRate = isReducedMotion ? 1 : 0.14;
    currentMouseX += (targetMouseX - currentMouseX) * lerpRate;
    currentMouseY += (targetMouseY - currentMouseY) * lerpRate;
    currentHover += (targetHover - currentHover) * lerpRate;
    currentModeMix += (targetModeMix - currentModeMix) * lerpRate;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cellPx = Math.max(6, Math.round(8 * dpr));
    const { width: imgW, height: imgH } = getSourceDimensions(source);

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.uniform1i(uniforms.u_photoTex ?? null, 0);
    gl.uniform1i(uniforms.u_atlasTex ?? null, 1);
    gl.uniform2f(uniforms.u_resolution ?? null, canvas.width, canvas.height);
    gl.uniform2f(uniforms.u_imgSize ?? null, imgW, imgH);
    gl.uniform2f(uniforms.u_mouse ?? null, currentMouseX, currentMouseY);
    gl.uniform1f(uniforms.u_cellPx ?? null, cellPx);
    gl.uniform1f(uniforms.u_hover ?? null, currentHover);
    gl.uniform1f(uniforms.u_modeMix ?? null, currentModeMix);
    gl.uniform1f(uniforms.u_time ?? null, (now - startTime) * 0.001);
    gl.uniform1f(uniforms.u_reducedMotion ?? null, isReducedMotion ? 1 : 0);
    gl.uniform1f(uniforms.u_atlasCols ?? null, 16);
    gl.uniform1f(uniforms.u_glyphCount ?? null, ASCII_GLYPH_RAMP.length);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    const needsMoreFrames =
      !isReducedMotion &&
      (currentHover > 0.005 ||
        targetHover > 0.005 ||
        Math.abs(targetModeMix - currentModeMix) > 0.005);

    if (isVisible && isTabVisible && (needsMoreFrames || currentModeMix < 0.995)) {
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
      'u_cellPx',
      'u_hover',
      'u_modeMix',
      'u_time',
      'u_reducedMotion',
      'u_atlasCols',
      'u_glyphCount',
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

  // Refresh glyph atlas once JetBrains Mono finishes loading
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

  // Load real studio portrait asynchronously without blocking initial paint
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
    // Keep clean offscreen fallback portrait without throwing errors
  };
  img.src = imageSrc;

  // Pointer interactions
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
      startTime = performance.now();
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
