const DEFAULT_SRC = '/Resources/dither-center.jpg';
const ORDERED = { bayer: 0, noise: 1, lines: 2 };

const KERNELS = {
  atkinson: [
    [1, 0, 1 / 8],
    [2, 0, 1 / 8],
    [-1, 1, 1 / 8],
    [0, 1, 1 / 8],
    [1, 1, 1 / 8],
    [0, 2, 1 / 8]
  ],
  floyd: [
    [1, 0, 7 / 16],
    [-1, 1, 3 / 16],
    [0, 1, 5 / 16],
    [1, 1, 1 / 16]
  ]
};

const MASK_SCALE = 0.5;
const MAX_BURSTS = 4;
const BURST_SECONDS = 1.2;
const HOLD = 1.6;
const INTRO_MS = 1100;

const hexToRgb = hex => {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.replace(/./g, c => c + c);
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const fitScale = (w, h, iw, ih, contain) => {
  const ratio = w / h / (iw / ih);
  if (contain) return ratio > 1 ? [ratio, 1] : [1, 1 / ratio];
  return ratio > 1 ? [1, 1 / ratio] : [ratio, 1];
};

const wanderAt = (t, w, h) => [
  w * (0.5 + 0.33 * Math.sin(t * 0.53) + 0.08 * Math.sin(t * 1.31 + 0.6)),
  h * (0.5 + 0.28 * Math.sin(t * 0.71 + 1.1) + 0.07 * Math.cos(t * 1.57))
];

const measureEdge = (context, image) => {
  const size = 32;
  context.canvas.width = size;
  context.canvas.height = size;
  context.drawImage(image, 0, 0, size, size);
  const data = context.getImageData(0, 0, size, size).data;
  const sum = [0, 0, 0];
  const squares = [0, 0, 0];
  let count = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) continue;
      for (let c = 0; c < 3; c++) {
        const v = data[(y * size + x) * 4 + c] / 255;
        sum[c] += v;
        squares[c] += v * v;
      }
      count++;
    }
  }
  const matte = [sum[0] / count, sum[1] / count, sum[2] / count];
  const spread =
    matte.reduce((total, mean, c) => total + Math.sqrt(Math.max(0, squares[c] / count - mean * mean)), 0) / 3;
  return { matte, plain: spread < 0.06 };
};

// Flood-fill only exterior near-black border pixels so dark shadows inside the bust stay opaque
const buildSilhouette = (image, threshold = 16) => {
  const sw = 256;
  const sh = Math.max(1, Math.round((sw * image.naturalHeight) / Math.max(1, image.naturalWidth)));
  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, sw, sh);
  const src = ctx.getImageData(0, 0, sw, sh).data;
  const n = sw * sh;
  const outside = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const isBg = idx => {
    const o = idx * 4;
    return Math.max(src[o], src[o + 1], src[o + 2]) <= threshold;
  };
  const push = idx => {
    if (outside[idx] || !isBg(idx)) return;
    outside[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < sw; x++) {
    push(x);
    push((sh - 1) * sw + x);
  }
  for (let y = 1; y < sh - 1; y++) {
    push(y * sw);
    push(y * sw + (sw - 1));
  }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % sw;
    const y = (idx - x) / sw;
    if (x > 0) push(idx - 1);
    if (x < sw - 1) push(idx + 1);
    if (y > 0) push(idx - sw);
    if (y < sh - 1) push(idx + sw);
  }

  // Slight 3x3 smoothing pass for clean anti-aliased edge
  const raw = new Uint8Array(n);
  for (let i = 0; i < n; i++) raw[i] = outside[i] ? 0 : 255;
  const out = new Uint8Array(n * 4);
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      let sum = 0;
      let cnt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= sh) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= sw) continue;
          sum += raw[ny * sw + nx];
          cnt++;
        }
      }
      const v = Math.round(sum / cnt);
      const o = (y * sw + x) * 4;
      out[o] = v;
      out[o + 1] = v;
      out[o + 2] = v;
      out[o + 3] = 255;
    }
  }
  return { data: out, width: sw, height: sh };
};

let blueNoise = null;

const getBlueNoise = () => {
  if (blueNoise) return blueNoise;
  const size = 64;
  const n = size * size;
  const wrap = size - 1;
  const taps = [];
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) taps.push(dx, dy, Math.exp(-(dx * dx + dy * dy) / 4.5));
  }
  const energy = new Float32Array(n);
  const on = new Uint8Array(n);
  const splat = (i, sign) => {
    const x = i % size;
    const y = (i - x) / size;
    for (let k = 0; k < taps.length; k += 3) {
      energy[((y + taps[k + 1]) & wrap) * size + ((x + taps[k]) & wrap)] += sign * taps[k + 2];
    }
  };
  const find = (state, highest) => {
    let best = 0;
    let value = highest ? -Infinity : Infinity;
    for (let i = 0; i < n; i++) {
      if (on[i] !== state) continue;
      if (highest ? energy[i] > value : energy[i] < value) {
        value = energy[i];
        best = i;
      }
    }
    return best;
  };
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const initial = Math.round(n * 0.1);
  for (let placed = 0; placed < initial; ) {
    const i = Math.floor(random() * n);
    if (on[i]) continue;
    on[i] = 1;
    splat(i, 1);
    placed++;
  }
  for (let guard = 0; guard < n; guard++) {
    const cluster = find(1, true);
    on[cluster] = 0;
    splat(cluster, -1);
    const gap = find(0, false);
    on[gap] = 1;
    splat(gap, 1);
    if (gap === cluster) break;
  }
  const seedOn = on.slice();
  const seedEnergy = energy.slice();
  const rank = new Uint16Array(n);
  for (let r = initial - 1; r >= 0; r--) {
    const cluster = find(1, true);
    on[cluster] = 0;
    splat(cluster, -1);
    rank[cluster] = r;
  }
  on.set(seedOn);
  energy.set(seedEnergy);
  for (let r = initial; r < n; r++) {
    const gap = find(0, false);
    on[gap] = 1;
    splat(gap, 1);
    rank[gap] = r;
  }
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = Math.floor((rank[i] / n) * 256);
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  blueNoise = data;
  return data;
};

const diffuse = (pixels, cols, rows, kernel, levels, rgb, grade) => {
  const channels = rgb ? 3 : 1;
  const values = new Float32Array(cols * rows * channels);
  for (let i = 0; i < cols * rows; i++) {
    const r = pixels[i * 4] / 255;
    const g = pixels[i * 4 + 1] / 255;
    const b = pixels[i * 4 + 2] / 255;
    if (rgb) {
      values[i * 3] = grade(r);
      values[i * 3 + 1] = grade(g);
      values[i * 3 + 2] = grade(b);
    } else {
      values[i] = grade(0.2126 * r + 0.7152 * g + 0.0722 * b);
    }
  }
  const steps = levels - 1;
  const out = new Uint8Array(cols * rows * 4);
  for (let y = 0; y < rows; y++) {
    const dir = y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir > 0 ? i : cols - 1 - i;
      const p = y * cols + x;
      for (let c = 0; c < channels; c++) {
        const old = values[p * channels + c];
        const q = Math.min(steps, Math.max(0, Math.round(old * steps))) / steps;
        const err = old - q;
        const byte = Math.round(q * 255);
        if (rgb) out[p * 4 + c] = byte;
        else out[p * 4] = out[p * 4 + 1] = out[p * 4 + 2] = byte;
        for (let k = 0; k < kernel.length; k++) {
          const nx = x + kernel[k][0] * dir;
          const ny = y + kernel[k][1];
          if (nx < 0 || nx >= cols || ny >= rows) continue;
          values[(ny * cols + nx) * channels + c] += err * kernel[k][2];
        }
      }
      out[p * 4 + 3] = 255;
    }
  }
  return out;
};

const VERTEX = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const MASK_FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D tPrev;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
uniform float uHold;

in vec2 vUv;
out vec4 fragColor;

float strokeDistance(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float trail = max(texture(tPrev, vUv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0) * uHold;
  float d = strokeDistance(p, uFrom, uTo);
  trail = max(trail, clamp((uRadius - d) / band, 0.0, 1.0) * uStrength);
  fragColor = vec4(trail, 0.0, 0.0, 1.0);
}`;

const VIEW_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D tImage;
uniform sampler2D tMask;
uniform sampler2D tNoise;
uniform sampler2D tDiffused;
uniform sampler2D tSilhouette;
uniform float uAlphaMask;
uniform vec2 uResolution;
uniform vec2 uCover;
uniform float uLod;
uniform float uCell;
uniform int uPattern;
uniform int uPalette;
uniform float uLevels;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uRimColor;
uniform float uRim;
uniform float uContrast;
uniform float uBrightness;
uniform float uReverse;
uniform float uIntro;
uniform float uHold;
uniform vec3 uMatte;
uniform float uKey;
uniform vec2 uSize;
uniform vec4 uBursts[4];
uniform float uBurstWidth;

in vec2 vUv;
out vec4 fragColor;

float bayer(vec2 cell) {
  ivec2 p = ivec2(mod(cell, 8.0));
  int v = p.x ^ p.y;
  int m = ((v & 1) << 5) | ((p.y & 1) << 4) | ((v & 2) << 2) | ((p.y & 2) << 1) | ((v & 4) >> 1) | ((p.y & 4) >> 2);
  return (float(m) + 0.5) / 64.0;
}

float blueNoise(vec2 cell) {
  return (texelFetch(tNoise, ivec2(mod(cell, 64.0)), 0).r * 255.0 + 0.5) / 256.0;
}

float engraving(vec2 cell) {
  float period = 6.0;
  float f = (mod(cell.x + cell.y, period) + 0.5) / period;
  return clamp(abs(f * 2.0 - 1.0) + (bayer(cell) - 0.5) * (2.0 / period), 0.0, 1.0);
}

vec2 imageUv(vec2 uv) {
  return (uv - 0.5) * uCover + 0.5;
}

float within(vec2 p) {
  vec2 s = step(vec2(0.0), p) * step(p, vec2(1.0));
  return s.x * s.y;
}

vec3 grade(vec3 c) {
  return pow(clamp((c - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0), vec3(1.6));
}

float shockwave(vec2 p) {
  float value = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 burst = uBursts[i];
    if (burst.w <= 0.0) continue;
    float offset = distance(p, burst.xy) - burst.z;
    float edge = offset > 0.0 ? offset / (uBurstWidth * 0.35) : -offset / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * burst.w);
  }
  return value;
}

vec3 toned(vec3 c) {
  return uPalette == 1 ? grade(c) : grade(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))));
}

vec3 quantize(vec3 v, float t) {
  float steps = max(uLevels - 1.0, 1.0);
  vec3 s = v * steps;
  vec3 base = floor(s);
  return min(base + step(vec3(t), s - base), vec3(steps)) / steps;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 cell = floor(px / uCell);
  vec2 center = (cell + 0.5) * uCell;
  vec2 cellUv = vec2(center.x / uResolution.x, 1.0 - center.y / uResolution.y);

  vec2 sampleUv = imageUv(cellUv);
  float framed = within(sampleUv);
  vec3 level;
  if (uPattern == 3) {
    level = texelFetch(tDiffused, ivec2(cell), 0).rgb;
  } else {
    vec3 c = mix(uMatte, textureLod(tImage, sampleUv, uLod).rgb, framed);
    float t = uPattern == 1 ? blueNoise(cell) : (uPattern == 2 ? engraving(cell) : bayer(cell));
    level = quantize(toned(c), t);
  }

  vec3 color = mix(uInk, mix(uInk, uPaper, level), max(framed, uKey));
  vec3 backdrop = mix(uInk, uPaper, toned(uMatte));
  vec2 photoUv = imageUv(vUv);
  vec3 raw = texture(tImage, photoUv).rgb;
  float plain = uKey * (1.0 - smoothstep(0.05, 0.22, distance(raw, uMatte)));
  vec3 photo = mix(mix(uInk, backdrop, uKey), mix(raw, backdrop, plain), within(photoUv));

  vec2 point = vec2(cellUv.x, 1.0 - cellUv.y) * uSize;
  float mask = max(clamp(texture(tMask, cellUv).r * uHold, 0.0, 1.0), shockwave(point));
  float shown = mix(mask, 1.0 - mask, uReverse);
  float order = bayer(cell.yx);
  float low = order * (1.0 - uRim);
  color = mix(color, uRimColor, step(low, shown) * step(0.001, uRim));
  color = mix(color, photo, step(low + uRim, shown));

  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  float spread = length((cellUv - 0.5) * aspect) / length(aspect * 0.5);
  float appear = step(spread * 0.72 + bayer(cell + vec2(3.0, 5.0)) * 0.28, uIntro * 1.001);
  vec3 outRgb = mix(uInk, color, appear);

  float outA = 1.0;
  if (uAlphaMask > 0.5) {
    float sil = texture(tSilhouette, photoUv).r * within(photoUv);
    outA = sil * appear;
  }
  fragColor = vec4(outRgb, outA);
}`;

const compileShader = (gl, type, source) => {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
};

const createProgram = (gl, fragSource) => {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'position');
  gl.bindAttribLocation(program, 1, 'uv');
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name.replace('[0]', '')] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
};

/**
 * Pure vanilla WebGL2 DitherVeil controller driven synchronously by the Three.js spiral loop.
 */
export function createDitherVeil(opts = {}) {
  const s = {
    src: opts.src || DEFAULT_SRC,
    fit: opts.fit || 'contain',
    pattern: opts.pattern || 'floyd',
    pixelSize: opts.pixelSize ?? 2,
    levels: opts.levels ?? 2,
    palette: opts.palette || 'duotone',
    inkColor: opts.inkColor || '#120f17',
    paperColor: opts.paperColor || '#f4f1ea',
    contrast: opts.contrast ?? 1.15,
    brightness: opts.brightness ?? 0,
    revealRadius: opts.revealRadius ?? 150,
    softness: opts.softness ?? 0.6,
    linger: opts.linger ?? 1.0,
    rimColor: opts.rimColor || '#a78bfa',
    rim: opts.rim ?? 0.08,
    reverse: Boolean(opts.reverse),
    wander: Boolean(opts.wander),
    clickBurst: opts.clickBurst !== false,
    alphaMask: opts.alphaMask !== false,
    width: Math.max(64, Math.round(opts.width || 640)),
    height: Math.max(64, Math.round(opts.height || 886)),
    dpr: Math.min(opts.dpr || window.devicePixelRatio || 1, 2)
  };

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(s.width * s.dpr);
  canvas.height = Math.round(s.height * s.dpr);

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true
  });
  if (!gl) return null;

  const floatMask = Boolean(gl.getExtension('EXT_color_buffer_float'));

  // Fullscreen triangle (identical UV mapping to ogl Triangle)
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const makeTex = (minF, magF) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minF);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magF);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    return t;
  };

  const imageTex = makeTex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
  const noiseTex = makeTex(gl.NEAREST, gl.NEAREST);
  const diffusedTex = makeTex(gl.NEAREST, gl.NEAREST);
  const silhouetteTex = makeTex(gl.LINEAR, gl.LINEAR);

  const createMask = (w, h) => {
    const tex = makeTex(gl.LINEAR, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (floatMask) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, width: w, height: h };
  };

  const destroyMask = m => {
    gl.deleteFramebuffer(m.fb);
    gl.deleteTexture(m.tex);
  };

  const mw = Math.max(2, Math.round(s.width * MASK_SCALE));
  const mh = Math.max(2, Math.round(s.height * MASK_SCALE));
  let masks = [createMask(mw, mh), createMask(mw, mh)];

  const maskProg = createProgram(gl, MASK_FRAGMENT);
  const viewProg = createProgram(gl, VIEW_FRAGMENT);
  if (!maskProg || !viewProg) return null;

  const sampler = document.createElement('canvas');
  const samplerCtx = sampler.getContext('2d', { willReadFrequently: true });

  const state = {
    image: null,
    ready: false,
    introStart: 0,
    matte: [0, 0, 0],
    key: 0,
    diffusedKey: '',
    diffusionBlocked: false,
    last: performance.now(),
    presence: 0,
    drift: 0,
    pointer: { x: s.width / 2, y: s.height / 2, inside: false, fresh: true },
    brush: { x: s.width / 2, y: s.height / 2, px: s.width / 2, py: s.height / 2 },
    bursts: [],
    burstData: new Float32Array(MAX_BURSTS * 4),
    cover: [1, 1],
    screenRect: { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight },
    active: true,
    disposed: false
  };

  const inkRgb = hexToRgb(s.inkColor);
  const paperRgb = hexToRgb(s.paperColor);
  const rimRgb = hexToRgb(s.rimColor);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => {
    if (state.disposed) return;
    state.image = img;
    gl.bindTexture(gl.TEXTURE_2D, imageTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);

    try {
      if (samplerCtx) {
        const edge = measureEdge(samplerCtx, img);
        state.matte = edge.matte;
        state.key = edge.plain ? 1 : 0;
      }
      const sil = buildSilhouette(img, 16);
      if (sil) {
        gl.bindTexture(gl.TEXTURE_2D, silhouetteTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sil.width, sil.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, sil.data);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      }
    } catch (err) {
      console.warn('DitherVeil silhouette skipped:', err);
    }

    state.introStart = performance.now();
    state.ready = true;
    // Trigger one gentle opening ripple after image finishes loading
    state.bursts.push({ x: s.width * 0.52, y: s.height * 0.42, start: state.introStart + 350 });
  };
  img.src = s.src;

  const updateDiffusion = cell => {
    if (!state.image || !samplerCtx) return;
    const cols = Math.ceil(canvas.width / cell);
    const rows = Math.ceil(canvas.height / cell);
    const key = [s.pattern, s.levels, s.palette, s.contrast, s.brightness, s.fit, cols, rows, canvas.width, canvas.height].join('|');
    if (key === state.diffusedKey) return;
    state.diffusedKey = key;

    const [cx, cy] = state.cover;
    const iw = state.image.naturalWidth;
    const ih = state.image.naturalHeight;
    sampler.width = cols;
    sampler.height = rows;
    samplerCtx.imageSmoothingEnabled = true;
    samplerCtx.imageSmoothingQuality = 'high';
    const [mr, mg, mb] = state.matte;
    samplerCtx.fillStyle = `rgb(${mr * 255}, ${mg * 255}, ${mb * 255})`;
    samplerCtx.fillRect(0, 0, cols, rows);

    const sx = (0.5 - 0.5 * cx) * iw;
    const sy = (0.5 - 0.5 * cy) * ih;
    const sw = ((cols * cell) / canvas.width) * cx * iw;
    const sh = ((rows * cell) / canvas.height) * cy * ih;
    const x0 = Math.max(sx, 0);
    const y0 = Math.max(sy, 0);
    const x1 = Math.min(sx + sw, iw);
    const y1 = Math.min(sy + sh, ih);
    if (x1 > x0 && y1 > y0) {
      samplerCtx.drawImage(
        state.image,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        ((x0 - sx) / sw) * cols,
        ((y0 - sy) / sh) * rows,
        ((x1 - x0) / sw) * cols,
        ((y1 - y0) / sh) * rows
      );
    }
    const grade = v => Math.pow(Math.min(1, Math.max(0, (v - 0.5) * s.contrast + 0.5 + s.brightness)), 1.6);
    const pixels = samplerCtx.getImageData(0, 0, cols, rows).data;
    const diffused = diffuse(pixels, cols, rows, KERNELS[s.pattern], s.levels, s.palette === 'rgb', grade);
    gl.bindTexture(gl.TEXTURE_2D, diffusedTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, diffused);
  };

  const toLocal = (clientX, clientY) => {
    const r = state.screenRect;
    const nx = (clientX - r.left) / Math.max(1, r.width);
    const ny = (clientY - r.top) / Math.max(1, r.height);
    const inside = nx >= -0.08 && nx <= 1.08 && ny >= -0.08 && ny <= 1.08;
    return { x: nx * s.width, y: ny * s.height, inside };
  };

  const onMove = e => {
    if (!state.active) return;
    const spot = toLocal(e.clientX, e.clientY);
    state.pointer.x = spot.x;
    state.pointer.y = spot.y;
    if (spot.inside && !state.pointer.inside) state.pointer.fresh = true;
    state.pointer.inside = spot.inside;
  };

  const onLeave = () => {
    state.pointer.inside = false;
  };

  const onDown = e => {
    if (!state.active || !s.clickBurst || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.target instanceof Element && e.target.closest('a, button, nav, .switch, .showreel-thumbnail, [role="button"]')) return;
    const spot = toLocal(e.clientX, e.clientY);
    if (!spot.inside) return;
    state.pointer.x = spot.x;
    state.pointer.y = spot.y;
    state.pointer.inside = true;
    state.bursts.push({ x: spot.x, y: spot.y, start: performance.now() });
    if (state.bursts.length > MAX_BURSTS) state.bursts.shift();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);

  const render = (now = performance.now()) => {
    if (state.disposed) return false;
    const dt = Math.min(0.05, Math.max(0, (now - state.last) / 1000));
    state.last = now;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const wanderOn = s.wander && !reducedMotion;
    let targetX = state.pointer.x;
    let targetY = state.pointer.y;
    if (!state.pointer.inside && wanderOn) {
      state.drift = Math.min(1, state.drift + dt / 1.2);
      const [wx, wy] = wanderAt(now / 1000, s.width, s.height);
      const k = state.drift * state.drift * (3 - 2 * state.drift);
      targetX += (wx - targetX) * k;
      targetY += (wy - targetY) * k;
    } else {
      state.drift = 0;
    }

    state.presence += ((state.pointer.inside || wanderOn ? 1 : 0) - state.presence) * (1 - Math.exp(-dt / 0.16));
    if (state.pointer.fresh) {
      state.brush.x = state.brush.px = targetX;
      state.brush.y = state.brush.py = targetY;
      state.pointer.fresh = false;
    } else {
      const follow = 1 - Math.exp(-dt / 0.035);
      state.brush.x += (targetX - state.brush.x) * follow;
      state.brush.y += (targetY - state.brush.y) * follow;
    }

    const burstWidth = Math.max(60, s.revealRadius * 0.9);
    state.burstData.fill(0);
    for (let i = state.bursts.length - 1; i >= 0; i--) {
      if ((now - state.bursts[i].start) / 1000 >= BURST_SECONDS) state.bursts.splice(i, 1);
    }
    state.bursts.forEach((b, i) => {
      const age = (now - b.start) / 1000;
      if (age < 0) return;
      const k = Math.max(0, age / BURST_SECONDS);
      const reach = Math.hypot(Math.max(b.x, s.width - b.x), Math.max(b.y, s.height - b.y)) + burstWidth;
      state.burstData[i * 4] = b.x;
      state.burstData[i * 4 + 1] = b.y;
      state.burstData[i * 4 + 2] = reach * Math.sin((k * Math.PI) / 2);
      state.burstData[i * 4 + 3] = 1 - k * k * k;
    });

    // Pass 1: trail mask ping-pong
    const minFade = floatMask ? 0 : 1.5 / 255;
    const fade = s.linger > 0 ? dt / s.linger : 1;
    const mu = maskProg.uniforms;
    gl.bindFramebuffer(gl.FRAMEBUFFER, masks[1].fb);
    gl.viewport(0, 0, masks[1].width, masks[1].height);
    gl.useProgram(maskProg.program);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, masks[0].tex);
    gl.uniform1i(mu.tPrev, 0);
    gl.uniform2f(mu.uSize, s.width, s.height);
    gl.uniform2f(mu.uFrom, state.brush.px, state.brush.py);
    gl.uniform2f(mu.uTo, state.brush.x, state.brush.y);
    gl.uniform1f(mu.uRadius, s.revealRadius * (0.45 + 0.55 * state.presence));
    gl.uniform1f(mu.uSoftness, s.softness);
    gl.uniform1f(mu.uStrength, state.presence);
    gl.uniform1f(mu.uFade, Math.max(fade, minFade));
    gl.uniform1f(mu.uHold, HOLD);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    masks.reverse();
    state.brush.px = state.brush.x;
    state.brush.py = state.brush.y;

    // Pass 2: dithered bust view
    const cell = Math.max(1, Math.round(s.pixelSize * s.dpr));
    if (state.image) {
      state.cover = fitScale(canvas.width, canvas.height, state.image.naturalWidth, state.image.naturalHeight, s.fit === 'contain');
    }
    let patternIndex = ORDERED[s.pattern] ?? 0;
    if (KERNELS[s.pattern]) {
      patternIndex = 0;
      if (state.image && !state.diffusionBlocked) {
        try {
          updateDiffusion(cell);
          patternIndex = 3;
        } catch {
          state.diffusionBlocked = true;
        }
      }
    }
    if (patternIndex === 1 && !state.blueReady) {
      state.blueReady = true;
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, getBlueNoise());
    }

    const vu = viewProg.uniforms;
    const texelsPerPixel = state.image ? (state.cover[0] * state.image.naturalWidth) / canvas.width : 1;
    const intro = state.image ? Math.min(1, Math.max(0, (now - state.introStart) / INTRO_MS)) : 0;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(viewProg.program);
    gl.bindVertexArray(vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, imageTex);
    gl.uniform1i(vu.tImage, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, masks[0].tex);
    gl.uniform1i(vu.tMask, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.uniform1i(vu.tNoise, 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, diffusedTex);
    gl.uniform1i(vu.tDiffused, 3);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, silhouetteTex);
    gl.uniform1i(vu.tSilhouette, 4);

    gl.uniform1f(vu.uAlphaMask, s.alphaMask ? 1 : 0);
    gl.uniform2f(vu.uResolution, canvas.width, canvas.height);
    gl.uniform2f(vu.uCover, state.cover[0], state.cover[1]);
    gl.uniform1f(vu.uLod, Math.log2(Math.max(cell * texelsPerPixel, 1)));
    gl.uniform1f(vu.uCell, cell);
    gl.uniform1i(vu.uPattern, patternIndex);
    gl.uniform1i(vu.uPalette, s.palette === 'rgb' ? 1 : 0);
    gl.uniform1f(vu.uLevels, Math.max(2, Math.round(s.levels)));
    gl.uniform3f(vu.uInk, inkRgb[0], inkRgb[1], inkRgb[2]);
    gl.uniform3f(vu.uPaper, paperRgb[0], paperRgb[1], paperRgb[2]);
    gl.uniform3f(vu.uRimColor, rimRgb[0], rimRgb[1], rimRgb[2]);
    gl.uniform1f(vu.uRim, Math.min(Math.max(s.rim, 0), 0.95));
    gl.uniform1f(vu.uContrast, s.contrast);
    gl.uniform1f(vu.uBrightness, s.brightness);
    gl.uniform1f(vu.uReverse, s.reverse ? 1 : 0);
    gl.uniform1f(vu.uIntro, 1 - Math.pow(1 - intro, 2));
    gl.uniform1f(vu.uHold, HOLD);
    gl.uniform3f(vu.uMatte, state.matte[0], state.matte[1], state.matte[2]);
    gl.uniform1f(vu.uKey, state.key);
    gl.uniform2f(vu.uSize, s.width, s.height);
    gl.uniform4fv(vu.uBursts, state.burstData);
    gl.uniform1f(vu.uBurstWidth, burstWidth);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    return state.ready;
  };

  return {
    canvas,
    render,
    setScreenRect(rect) {
      state.screenRect = rect;
    },
    setActive(flag) {
      state.active = Boolean(flag);
      if (!state.active) state.pointer.inside = false;
    },
    isReady() {
      return state.ready;
    },
    dispose() {
      state.disposed = true;
      img.onload = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      if (!gl.isContextLost()) {
        masks.forEach(destroyMask);
        gl.deleteTexture(imageTex);
        gl.deleteTexture(noiseTex);
        gl.deleteTexture(diffusedTex);
        gl.deleteTexture(silhouetteTex);
        gl.deleteProgram(maskProg.program);
        gl.deleteProgram(viewProg.program);
        gl.deleteBuffer(posBuf);
        gl.deleteBuffer(uvBuf);
        gl.deleteVertexArray(vao);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }
  };
}
