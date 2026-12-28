const RIPPLE_LIFE = 1.3;
const MAX_RIPPLES = 6;
const WAVE_PERIOD = 3.2;
const PULSE_PERIOD = 2.8;
const PULSE_DEPTH = 0.42;

const dist = (a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const clamp01 = value => Math.min(1, Math.max(0, value));

const getIdlePressure = (mode, position, clock, spread) => {
  if (mode === 'wave') {
    const crest = 0.5 + 0.5 * Math.cos(Math.PI * 2 * (position / spread - clock / WAVE_PERIOD));
    return crest * crest;
  }
  if (mode === 'pulse') {
    const lag = Math.abs(position - 0.5) * 0.4;
    const breath = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (clock / PULSE_PERIOD - lag));
    return PULSE_DEPTH * breath * breath * (3 - 2 * breath);
  }
  return 0;
};

const getRipplePressure = (ripples, point, now, span) => {
  const band = Math.max(span * 0.14, 32);
  let total = 0;
  for (const ripple of ripples) {
    const age = (now - ripple.start) / 1000;
    if (age <= 0 || age >= RIPPLE_LIFE) continue;
    const offset = (dist(ripple, point) - age * span * 1.25) / band;
    if (offset <= -1 || offset >= 1) continue;
    const fade = 1 - age / RIPPLE_LIFE;
    const swell = (1 - offset * offset) ** 2 * fade * fade * Math.min(1, age / 0.06);
    total = 1 - (1 - total) * (1 - swell);
  }
  return total;
};

/**
 * Pure vanilla port of TextPressure (CodePen JuanFuentes/full/rgXKGQ)
 * supporting single-line or multi-line ("\n") variable-font pressure,
 * idle wave/pulse breathing, click ripples, and Roboto Flex wdth/wght/slnt axes.
 */
export function mountTextPressure(container, opts = {}) {
  if (!container) return () => {};

  const s = {
    text: String(opts.text ?? 'RONIT\nPARMAR'),
    fontFamily: opts.fontFamily || "'Roboto Flex', sans-serif",
    width: opts.width !== false,
    weight: opts.weight !== false,
    italic: opts.italic !== false,
    alpha: Boolean(opts.alpha),
    flex: opts.flex !== false,
    stroke: Boolean(opts.stroke),
    radius: opts.radius ?? 0.5,
    smoothing: opts.smoothing ?? 0.45,
    idle: opts.idle || 'wave',
    idleSpeed: opts.idleSpeed ?? 0.7,
    clickRipple: opts.clickRipple !== false,
    textColor: opts.textColor || '#f5f6f7',
    pressureColor: opts.pressureColor || '#ffffff',
    strokeColor: opts.strokeColor || '#c3c8cd',
    strokeWidth: opts.strokeWidth ?? 2,
    minFontSize: opts.minFontSize ?? 36
  };

  const lines = s.text.split('\n');
  const longestLine = Math.max(...lines.map(l => Array.from(l).length), 1);

  const root = document.createElement('div');
  root.className = 'text-pressure-wrap';
  root.setAttribute('aria-label', lines.join(' '));

  const title = document.createElement('h1');
  title.className = `text-pressure-title${s.stroke ? ' is-stroke' : ''}`;
  title.style.fontFamily = s.fontFamily;
  title.style.textTransform = 'uppercase';
  title.style.lineHeight = '0.9';
  title.style.margin = '0';
  title.style.textAlign = 'center';
  title.style.userSelect = 'none';
  title.style.fontWeight = '100';
  title.style.width = '100%';
  title.style.color = s.textColor;
  title.style.setProperty('--text-pressure-stroke-width', `${s.strokeWidth}px`);
  title.style.setProperty('--text-pressure-stroke-color', s.strokeColor);

  const spans = [];
  lines.forEach(lineText => {
    const row = document.createElement('span');
    row.className = 'text-pressure-line';
    row.style.display = s.flex ? 'flex' : 'block';
    if (s.flex) row.style.justifyContent = 'space-between';
    row.style.width = '100%';
    row.style.whiteSpace = 'nowrap';

    for (const ch of Array.from(lineText)) {
      const sp = document.createElement('span');
      sp.className = 'text-pressure-char';
      sp.textContent = ch === ' ' ? '\u00a0' : ch;
      sp.setAttribute('data-char', ch);
      sp.setAttribute('aria-hidden', 'true');
      sp.style.display = 'inline-block';
      sp.style.willChange = 'font-variation-settings, color';
      row.appendChild(sp);
      spans.push(sp);
    }
    title.appendChild(row);
  });

  root.appendChild(title);
  container.innerHTML = '';
  container.appendChild(root);

  const mouse = { x: 0, y: 0 };
  const cursor = { x: 0, y: 0, seen: false };
  const ripples = [];
  const applied = [];
  let visible = true;
  let disposed = false;
  let rafId = 0;
  let last = 0;
  let idleFrames = 0;
  let clock = 0;
  let engage = s.idle === 'wave' || s.idle === 'pulse' ? 0 : 1;
  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  const resize = () => {
    const rect = container.getBoundingClientRect();
    const cw = Math.max(1, rect.width);
    const ch = Math.max(1, rect.height || window.innerHeight * 0.56);
    const widthFit = (cw / Math.max(longestLine, 1)) * 1.18;
    const heightFit = (ch / Math.max(lines.length, 1)) * 0.92;
    const nextSize = Math.max(Math.min(widthFit, heightFit, 232), s.minFontSize);
    title.style.fontSize = `${nextSize.toFixed(1)}px`;
    wake();
  };

  const tick = now => {
    rafId = 0;
    if (disposed) return;
    const elapsed = last ? Math.min(now - last, 64) : 1000 / 60;
    last = now;

    const idleMode = (s.idle === 'wave' || s.idle === 'pulse') && !motionQuery?.matches ? s.idle : 'none';
    const lag = 1000 * s.smoothing * s.smoothing;
    const follow = lag > 1 ? 1 - Math.exp(-elapsed / lag) : 1;
    mouse.x += (cursor.x - mouse.x) * follow;
    mouse.y += (cursor.y - mouse.y) * follow;

    let present = 1;
    if (idleMode !== 'none') {
      const box = container.getBoundingClientRect();
      const inside = cursor.x >= box.left && cursor.x <= box.right && cursor.y >= box.top && cursor.y <= box.bottom;
      present = cursor.seen && inside ? 1 : 0;
    }
    engage += (present - engage) * (1 - Math.exp(-elapsed / 320));
    if (Math.abs(present - engage) < 0.002) engage = present;
    const idling = idleMode !== 'none' && engage < 1;
    if (idling) clock += (elapsed / 1000) * s.idleSpeed;

    while (ripples.length && now - ripples[0].start > RIPPLE_LIFE * 1000) ripples.shift();

    const titleRect = title.getBoundingClientRect();
    const maxDist = Math.max(titleRect.width * s.radius, 1);
    const spread = Math.max(s.radius * 2, 0.2);

    let changed = false;
    spans.forEach((span, i) => {
      const rect = span.getBoundingClientRect();
      const center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };

      let pressure = clamp01(1 - dist(mouse, center) / maxDist);
      if (idling) {
        const position = (center.x - titleRect.left) / Math.max(titleRect.width, 1);
        const resting = getIdlePressure(idleMode, position, clock, spread);
        pressure = resting + (pressure - resting) * engage;
      }
      if (ripples.length) {
        const swell = getRipplePressure(ripples, center, now, titleRect.width);
        pressure = 1 - (1 - pressure) * (1 - swell);
      }

      const wdth = s.width ? Math.floor(25 + 126 * pressure) : 100;
      const wght = s.weight ? Math.floor(150 + 820 * pressure) : 400;
      const slnt = s.italic ? (-10 * pressure).toFixed(1) : '0';
      const alphaVal = s.alpha ? pressure.toFixed(2) : '';
      const tint = Math.round((1 - (1 - pressure) * (1 - pressure)) * 100);
      const color = s.pressureColor
        ? `color-mix(in oklab, ${s.pressureColor} ${tint}%, ${s.textColor})`
        : '';
      const settings = `'wght' ${wght}, 'wdth' ${wdth}, 'slnt' ${slnt}`;
      const prev = applied[i];

      if (!prev || prev.settings !== settings || prev.alphaVal !== alphaVal || prev.color !== color) {
        span.style.fontVariationSettings = settings;
        span.style.opacity = alphaVal;
        span.style.color = color;
        applied[i] = { settings, alphaVal, color };
        changed = true;
      }
    });

    const moving = Math.abs(cursor.x - mouse.x) > 0.1 || Math.abs(cursor.y - mouse.y) > 0.1;
    const animating = moving || idling || engage !== present || ripples.length > 0;
    idleFrames = animating ? 0 : idleFrames + 1;

    if (animating || (changed && idleFrames < 60)) rafId = requestAnimationFrame(tick);
    else last = 0;
  };

  const wake = () => {
    if (!disposed && !rafId && visible) rafId = requestAnimationFrame(tick);
  };

  const track = (x, y) => {
    cursor.x = x;
    cursor.y = y;
    cursor.seen = true;
    wake();
  };
  const onMove = e => track(e.clientX, e.clientY);
  const onTouch = e => {
    const t = e.touches?.[0];
    if (t) track(t.clientX, t.clientY);
  };
  const onLeave = () => {
    cursor.seen = false;
    wake();
  };
  const onPress = e => {
    if (!s.clickRipple) return;
    if (e.target instanceof Element && e.target.closest('a, button, nav, .switch')) return;
    ripples.push({ x: e.clientX, y: e.clientY, start: performance.now() });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
    wake();
  };

  const hostSection = container.closest('section') || container;
  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('touchend', onLeave, { passive: true });
  window.addEventListener('touchcancel', onLeave, { passive: true });
  window.addEventListener('scroll', wake, { passive: true, capture: true });
  document.documentElement.addEventListener('mouseleave', onLeave);
  document.fonts?.addEventListener?.('loadingdone', resize);
  hostSection.addEventListener('pointerdown', onPress);

  const initialRect = container.getBoundingClientRect();
  mouse.x = cursor.x = initialRect.left + initialRect.width / 2;
  mouse.y = cursor.y = initialRect.top + initialRect.height / 2;

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  io.observe(container);

  resize();
  wake();

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('touchstart', onTouch);
    window.removeEventListener('touchmove', onTouch);
    window.removeEventListener('touchend', onLeave);
    window.removeEventListener('touchcancel', onLeave);
    window.removeEventListener('scroll', wake, { capture: true });
    document.documentElement.removeEventListener('mouseleave', onLeave);
    document.fonts?.removeEventListener?.('loadingdone', resize);
    hostSection.removeEventListener('pointerdown', onPress);
    if (root.parentNode === container) container.removeChild(root);
  };
}
