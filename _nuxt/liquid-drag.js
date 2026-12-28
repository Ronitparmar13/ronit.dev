const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;
uniform sampler2D titleA, titleB, imageA, imageB;
uniform vec3 bgA, bgB;
uniform vec2 sizes;
uniform bool rotateImages;
uniform vec3 layoutA, layoutB;
uniform vec3 effects;
uniform float aspect, progress, velocity, pointerY;

float bell(float x) { return exp(-x * x); }
vec3 layer(sampler2D tex, vec2 p, float split, vec3 base) {
  vec2 dx = dFdx(p), dy = dFdy(p);
  vec4 c = textureGrad(tex, p, dx, dy);
  if (split < 0.00005) return c.rgb + base * (1.0 - c.a);
  vec4 r = textureGrad(tex, p - vec2(split, 0.0), dx, dy);
  vec4 b = textureGrad(tex, p + vec2(split, 0.0), dx, dy);
  return vec3(r.r, c.g, b.b) + base * (1.0 - vec3(r.a, c.a, b.a));
}
vec3 slide(vec2 p, float offset, vec3 bg, sampler2D title, sampler2D product, vec3 metrics, float split) {
  float scale = min(1.0, aspect / 1.9);
  float unit = min(1.0, aspect * 0.8);
  vec2 light = (p - vec2(0.5 - offset * 0.2, 0.30)) * vec2(aspect, 1.0);
  vec3 color = bg + 0.094 * exp(-2.55 * dot(light, light));
  vec2 t = (p - vec2(0.5 - offset * 0.2422, 0.205 + 0.05 * (1.0 - scale) + 0.084 * abs(offset))) * vec2(aspect, 1.0);
  t.y += 0.07 * offset * t.x;
  float textWidth = min(0.26 * scale * metrics.x, 0.82 * aspect) * sizes.x;
  vec2 q = t / max(0.001, textWidth) * vec2(1.0, metrics.y) + 0.5;
  color = layer(title, q, split / max(0.001, textWidth), color);
  vec2 i = (p - vec2(0.5 - offset * 0.26, 0.59 + 0.02 * (1.0 - scale))) * vec2(aspect, 1.0);
  if (rotateImages) {
    float a = offset * 0.52;
    i = mat2(cos(a), -0.74 * sin(a), 1.35 * sin(a), cos(a)) * i;
  }
  float side = max(0.001, 1.094 * unit * sizes.y * metrics.z);
  return layer(product, i / side + 0.5, split / side, color);
}
void main() {
  float amount = smoothstep(0.0, 0.18, min(progress, 1.0 - progress));
  float speed = clamp(velocity, -3.0, 3.0);
  float y = uv.y - pointerY;
  float bow = bell(y * 3.45);
  float curl = cos(uv.y * 6.28 - 0.45) * 0.017;
  float edge = 1.125 - 1.25 * progress + amount * (curl + 0.035 * speed - 0.185 * tanh(speed * 0.62) * bow);
  float d = uv.x - edge;
  float w = 1.0 + 0.08 * sin(uv.y * 5.4 - progress * 4.0) - 0.16 * bow;
  float x = d / w;
  float lens = bell(x * (14.0 + 2.0 * bow));
  float band = bell(x * 6.2);
  vec2 p = uv;
  p.x += (x * 1.22 * lens - 0.004 * sin(x * 48.0) * band + 0.012 * speed * band) * amount * effects.x;
  p.y += (y * 0.023 * lens + 0.013 * sin(uv.y * 7.5 + x * 21.0) * band) * amount * effects.x;
  float split = (0.006 * lens + 0.0018 * band) * effects.y * amount;
  float mixEdge = smoothstep(-0.014, 0.014, d);
  vec3 color;
  if (mixEdge < 1.0) color = slide(p, progress, bgA, titleA, imageA, layoutA, split);
  if (mixEdge > 0.0) {
    vec3 other = slide(p, progress - 1.0, bgB, titleB, imageB, layoutB, split);
    color = mixEdge == 1.0 ? other : mix(color, other, mixEdge);
  }
  float ridge = x + 0.023 * cos(uv.y * 6.28) + 0.008 + 0.008 * sin(uv.y * 14.0);
  float glint = smoothstep(-1.25, 1.25, speed);
  float gleam = 0.19 * bell(ridge * 63.0) + 0.095 * bell(ridge * 34.0);
  gleam += mix(0.23, 0.035, glint) * bell((ridge + 0.083) * 90.0);
  gleam += mix(0.052, 0.223, glint) * bell((ridge - 0.134) * 92.0);
  gleam += 0.075 * bell((ridge - 0.207) * 52.0) + 0.061 * bell((ridge + 0.174) * 44.0);
  color += amount * effects.z * (gleam * (1.0 - color * 0.62) + 0.13 * band * (0.53 - color));
  fragColor = vec4(color, 1.0);
}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'Liquid drag shader failed to compile.');
  }
  return shader;
}

function makeRenderer(canvas, items, refresh, options) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertex);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || 'Liquid drag shader failed to link.');
  }

  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const locations = {};
  for (const name of ['aspect', 'progress', 'velocity', 'pointerY', 'bgA', 'bgB', 'layoutA', 'layoutB', 'sizes', 'rotateImages', 'effects']) {
    locations[name] = gl.getUniformLocation(program, name);
  }
  for (const [name, unit] of [['titleA', 0], ['imageA', 1], ['titleB', 2], ['imageB', 3]]) {
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }

  const buffer = document.createElement('canvas');
  const ctx = buffer.getContext('2d');
  const swatch = document.createElement('canvas');
  swatch.width = swatch.height = 1;
  const swatchCtx = swatch.getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const fontFamily = options.fontFamily || 'Inter, Helvetica Neue, Arial, sans-serif';
  const fontWeight = options.fontWeight || 500;

  function makeTexture() {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return texture;
  }

  function upload(texture) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  function makeTitle(entry, item) {
    buffer.width = 1536;
    buffer.height = 512;
    ctx.clearRect(0, 0, buffer.width, buffer.height);
    ctx.font = `${fontWeight} 200px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = item.color || '#f2f3f5';
    ctx.letterSpacing = '-8px';
    const width = ctx.measureText(item.title).width;
    const fullWidth = Math.max(730, width + 96);
    const scale = buffer.width / fullWidth;
    ctx.translate(buffer.width / 2, buffer.height / 2);
    ctx.scale(scale, scale);
    ctx.fillText(item.title, 0, 0);
    entry.metrics = [fullWidth / 200, buffer.width / buffer.height, item.imageScale ?? 1];
    upload(entry.title);

    swatchCtx.fillStyle = item.background || '#0c0d0f';
    swatchCtx.fillRect(0, 0, 1, 1);
    entry.bg = Array.from(swatchCtx.getImageData(0, 0, 1, 1).data.slice(0, 3), value => value / 255);
  }

  function load(index) {
    const cached = cache.get(index);
    if (cached) return cached;
    const item = items[index];
    const entry = { title: makeTexture(), product: makeTexture(), image: new Image(), bg: [], metrics: [], ready: false };
    cache.set(index, entry);
    makeTitle(entry, item);
    entry.image.decoding = 'async';
    entry.image.onload = () => {
      const side = 1024;
      buffer.width = buffer.height = side;
      ctx.clearRect(0, 0, side, side);
      const scale = (0.8 * side) / Math.max(entry.image.naturalWidth, entry.image.naturalHeight * 1.5);
      const width = entry.image.naturalWidth * scale;
      const height = entry.image.naturalHeight * scale;
      const x = (side - width) / 2;
      const y = (side - height) / 2;
      ctx.shadowColor = 'rgba(0,0,0,.3)';
      ctx.shadowBlur = side * 0.045;
      ctx.shadowOffsetY = side * 0.025;
      ctx.drawImage(entry.image, x, y, width, height);
      upload(entry.product);
      entry.ready = true;
      refresh();
    };
    entry.image.onerror = () => {
      entry.failed = true;
      refresh();
    };
    entry.image.src = item.image;
    return entry;
  }

  function remove(entry, index) {
    if (entry.image) {
      entry.image.onload = null;
      entry.image.onerror = null;
    }
    gl.deleteTexture(entry.title);
    gl.deleteTexture(entry.product);
    cache.delete(index);
  }

  function bind(entry, start) {
    gl.activeTexture(gl.TEXTURE0 + start);
    gl.bindTexture(gl.TEXTURE_2D, entry.title);
    gl.activeTexture(gl.TEXTURE0 + start + 1);
    gl.bindTexture(gl.TEXTURE_2D, entry.product);
  }

  return {
    draw(position, speed, pointerY, canvasWidth, canvasHeight) {
      const base = Math.floor(position);
      const progress = position - base;
      const at = value => (value % items.length + items.length) % items.length;
      const aIndex = at(base);
      const bIndex = at(base + 1);
      const a = load(aIndex);
      const b = progress ? load(bIndex) : a;
      if (!progress && a.ready) {
        load(bIndex);
        load(at(base - 1));
      }
      if (!progress) {
        for (const [index, entry] of cache) {
          if (index !== aIndex && index !== bIndex && index !== at(base - 1)) remove(entry, index);
        }
      }
      if (!a.ready || !b.ready) return false;
      gl.useProgram(program);
      bind(a, 0);
      bind(b, 2);
      gl.uniform3fv(locations.bgA, a.bg);
      gl.uniform3fv(locations.bgB, b.bg);
      gl.uniform3fv(locations.layoutA, a.metrics);
      gl.uniform3fv(locations.layoutB, b.metrics);
      gl.uniform2f(locations.sizes, options.titleSize || 1, options.imageSize || 1);
      gl.uniform1i(locations.rotateImages, options.rotateImages ? 1 : 0);
      gl.uniform3f(locations.effects, options.distortion ?? 1, options.dispersion ?? 0.9, options.shine ?? 1);
      gl.uniform1f(locations.aspect, canvasWidth / canvasHeight);
      gl.uniform1f(locations.progress, progress);
      gl.uniform1f(locations.velocity, speed);
      gl.uniform1f(locations.pointerY, pointerY);
      gl.viewport(0, 0, canvasWidth, canvasHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose() {
      cache.forEach(remove);
      gl.deleteProgram(program);
    }
  };
}

export function mountLiquidDrag(root, canvas, items, callbacks = {}) {
  if (!root || !canvas || !items?.length) return { go() {}, destroy() {} };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const at = value => (value % items.length + items.length) % items.length;
  let frame = 0;
  let last = 0;
  let selected = 0;
  let position = 0;
  let target = 0;
  let velocity = 0;
  let pointerY = 0.5;
  let drag = null;
  let tween = null;
  let readyReported = false;
  let renderer = null;

  function refresh() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  try {
    renderer = makeRenderer(canvas, items, refresh, callbacks);
  } catch (error) {
    console.error('Liquid project carousel could not start:', error);
    renderer = null;
  }

  function animate(to, release) {
    const lead = target - position;
    target = to;
    const next = at(target);
    const distance = Math.min(1, Math.abs(target - position));
    const duration = Math.max(0, callbacks.duration ?? 0.85) * (release ? 800 : 1000 * Math.sqrt(distance));
    tween = {
      from: position,
      to: target,
      start: performance.now(),
      length: position === target ? 0 : duration,
      momentum: release && distance > 0 ? clamp((1.38 * lead) / (target - position), 0, 1) : null
    };
    if (next !== selected) {
      selected = next;
      callbacks.onIndexChange?.(next);
    }
    refresh();
  }

  function go(step) {
    if (items.length < 2 || drag) return;
    pointerY = 0.5;
    const next = (tween?.to ?? selected) + step;
    if (Math.abs(next - position) > 2) return;
    animate(next, false);
  }

  function tick(now) {
    frame = 0;
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    const before = position;
    if (drag && renderer && !reducedMotion.matches) {
      const offset = position - target;
      const decay = Math.exp(-20 * dt);
      const travel = (velocity + 20 * offset) * dt;
      position = target + (offset + travel) * decay;
      velocity = (velocity - 20 * travel) * decay;
      if (Math.abs(target - position) < 0.0001 && Math.abs(velocity) < 0.001) {
        position = target;
        velocity = 0;
      }
    } else if (tween) {
      const t = !renderer || reducedMotion.matches || tween.length <= 0 ? 1 : clamp((now - tween.start) / tween.length, 0, 1);
      let ease = t * t * (3 - 2 * t);
      if (tween.momentum !== null) {
        const slope = 1 - tween.momentum;
        ease = (1 - (1 + 7 * t * slope) * Math.exp(-7 * t)) / (1 - (1 + 7 * slope) * Math.exp(-7));
      }
      position = tween.from + (tween.to - tween.from) * ease;
      velocity += ((position - before) / dt - velocity) * (1 - Math.exp(-dt / 0.035));
      if (t === 1) {
        selected = position = target = at(tween.to);
        tween = null;
        velocity = 0;
      }
    }

    const width = root.clientWidth;
    const height = root.clientHeight;
    if (width && height && renderer) {
      const dpr = Math.min(window.devicePixelRatio || 1, callbacks.maxDpr || 2, Math.sqrt(2400000 / (width * height)));
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const ready = renderer.draw(position, velocity, pointerY, canvas.width, canvas.height);
      if (ready && !readyReported) {
        readyReported = true;
        callbacks.onReady?.(true);
      } else if (!ready && readyReported) {
        readyReported = false;
        callbacks.onReady?.(false);
      }
    }
    if (tween || (drag && renderer && !reducedMotion.matches && (position !== target || Math.abs(velocity) > 0.001))) refresh();
  }

  function down(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    const bounds = root.getBoundingClientRect();
    root.setPointerCapture(event.pointerId);
    root.style.cursor = 'grabbing';
    root.focus({ preventScroll: true });
    drag = { id: event.pointerId, x: event.clientX, origin: position, time: event.timeStamp, speed: 0, bounds, moved: false };
    tween = null;
    velocity = 0;
    target = position;
    pointerY = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
  }

  function move(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const deltaX = event.clientX - drag.x;
    if (Math.abs(deltaX) > 5) drag.moved = true;
    const delta = (-deltaX * (callbacks.dragSensitivity || 1)) / drag.bounds.width;
    const value = clamp(drag.origin + delta, Math.ceil(drag.origin) - 1, Math.floor(drag.origin) + 1);
    const next = value;
    const speed = ((next - target) * 1000) / Math.max(8, event.timeStamp - drag.time);
    drag.speed = 0.4 * drag.speed + 0.6 * speed;
    drag.time = event.timeStamp;
    pointerY = clamp((event.clientY - drag.bounds.top) / drag.bounds.height, 0, 1);
    target = next;
    refresh();
  }

  function up(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const state = drag;
    const delta = target - state.origin;
    const flick = event.timeStamp - state.time < 100 && Math.abs(state.speed) > 0.55 && Math.abs(delta) > 0.025;
    const advance = event.type === 'pointerup' && (Math.abs(delta) > 0.15 || flick);
    const to = advance ? (delta > 0 ? Math.floor(state.origin) + 1 : Math.ceil(state.origin) - 1) : Math.round(state.origin);
    drag = null;
    root.style.cursor = 'grab';
    if (!state.moved && !event.target.closest('button')) callbacks.onSelect?.(selected);
    animate(to, true);
  }

  function keydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      go(event.key === 'ArrowRight' ? 1 : -1);
    }
  }

  function contextLost(event) {
    event.preventDefault();
    renderer?.dispose();
    renderer = null;
    callbacks.onReady?.(false);
    readyReported = false;
  }

  function contextRestored() {
    try {
      renderer = makeRenderer(canvas, items, refresh, callbacks);
    } catch (error) {
      console.error('Liquid project carousel could not restart:', error);
      renderer = null;
    }
    refresh();
  }

  const observer = new ResizeObserver(refresh);
  observer.observe(root);
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.addEventListener('lostpointercapture', up);
  root.addEventListener('keydown', keydown);
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  root.style.cursor = 'grab';
  refresh();

  return {
    go,
    destroy() {
      if (drag) root.style.cursor = 'grab';
      observer.disconnect();
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', up);
      root.removeEventListener('lostpointercapture', up);
      root.removeEventListener('keydown', keydown);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      cancelAnimationFrame(frame);
      renderer?.dispose();
      renderer = null;
    }
  };
}
