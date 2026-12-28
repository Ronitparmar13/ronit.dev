const THEMES = {
  dark: {
    '--falling-text-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
    '--falling-text-tile-edge': 'rgba(255, 255, 255, 0.07)',
    '--falling-text-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--falling-text-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
    '--falling-text-tile-ink': '#f4f4f5'
  },
  light: {
    '--falling-text-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
    '--falling-text-tile-edge': 'rgba(24, 24, 27, 0.08)',
    '--falling-text-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--falling-text-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.25)',
    '--falling-text-tile-ink': '#27272a'
  }
};

const STEP = 1000 / 120;
const WALL = 400;
const SPRING =
  'linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const readableOn = color => {
  let hex = String(color || '').trim().replace('#', '');
  if (hex.length === 3) hex = hex.replace(/./g, c => c + c);
  if (!/^[0-9a-f]{6}$/i.test(hex)) return '#ffffff';
  const [r, g, b] = [0, 2, 4].map(index => {
    const c = parseInt(hex.slice(index, index + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#18181b' : '#ffffff';
};

const springEase = () =>
  typeof CSS !== 'undefined' && CSS.supports?.('transition-timing-function', 'linear(0, 1)')
    ? SPRING
    : 'cubic-bezier(0.34, 1.4, 0.64, 1)';

let matterPromise = null;
function loadMatter() {
  if (typeof window !== 'undefined' && window.Matter) return Promise.resolve(window.Matter);
  if (matterPromise) return matterPromise;
  matterPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/_nuxt/matter.min.js';
    script.async = true;
    script.onload = () => {
      if (window.Matter) resolve(window.Matter);
      else reject(new Error('Matter global missing after load'));
    };
    script.onerror = err => {
      matterPromise = null;
      reject(err);
    };
    document.head.appendChild(script);
  });
  return matterPromise;
}

/**
 * Pure vanilla port of FallingText powered by locally vendored matter-js 0.20.0.
 * Supports triggerTarget so hovering anywhere inside a parent card triggers the drop
 * while keeping physics bodies bounded inside `host`.
 */
export function mountFallingText(host, opts = {}) {
  if (!host) return () => {};

  const text = String(opts.text ?? '');
  const highlightWords = Array.isArray(opts.highlightWords) ? opts.highlightWords : [];
  const highlightClass = opts.highlightClass ?? 'highlighted';
  const trigger = opts.trigger ?? 'hover';
  const variant = opts.variant ?? 'text';
  const split = opts.split ?? 'words';
  const gravity = opts.gravity ?? 1;
  const bounciness = opts.bounciness ?? 0.3;
  const scatter = opts.scatter ?? 0.55;
  const stagger = opts.stagger ?? 0.028;
  const order = opts.order ?? 'random';
  const draggable = opts.draggable !== false;
  const mouseConstraintStiffness = opts.mouseConstraintStiffness ?? 0.2;
  const cursorPush = opts.cursorPush ?? 0.6;
  const restoreDelay = opts.restoreDelay ?? 1.6;
  const fontSize = opts.fontSize ?? '';
  const accentColor = opts.accentColor ?? '#f5f6f7';
  const theme = opts.theme ?? 'dark';
  const backgroundColor = opts.backgroundColor ?? 'transparent';
  const wireframes = Boolean(opts.wireframes);
  const triggerTarget = opts.triggerTarget || null;

  const container = document.createElement('div');
  container.className = `falling-text${wireframes ? ' falling-text--wireframes' : ''}`;
  container.dataset.trigger = trigger;
  if (draggable) container.dataset.draggable = '';
  const themeVars = THEMES[theme] ?? THEMES.dark;
  for (const [k, v] of Object.entries(themeVars)) container.style.setProperty(k, v);
  container.style.setProperty('--falling-text-accent', accentColor);
  container.style.setProperty('--falling-text-accent-ink', readableOn(accentColor));
  container.style.background = backgroundColor;
  if (fontSize) container.style.fontSize = fontSize;

  const block = document.createElement('div');
  block.className = 'falling-text__text';

  const pieceClass = `falling-text__piece${variant === 'tiles' ? ' falling-text__piece--tile' : ''}`;
  const groups = text
    .split(/\s+/)
    .filter(Boolean)
    .map(word => ({
      word,
      highlighted: highlightWords.some(entry => entry && word.startsWith(entry))
    }));

  groups.forEach((group, index) => {
    if (index > 0) block.appendChild(document.createTextNode(' '));
    if (split === 'letters') {
      const wrap = document.createElement('span');
      wrap.className = 'falling-text__group';
      for (const letter of Array.from(group.word)) {
        const span = document.createElement('span');
        span.className = `${pieceClass}${group.highlighted ? ` ${highlightClass}` : ''}`;
        span.dataset.piece = '';
        if (group.highlighted) span.dataset.highlight = '';
        span.textContent = letter;
        wrap.appendChild(span);
      }
      block.appendChild(wrap);
    } else {
      const span = document.createElement('span');
      span.className = `${pieceClass}${group.highlighted ? ` ${highlightClass}` : ''}`;
      span.dataset.piece = '';
      if (group.highlighted) span.dataset.highlight = '';
      span.textContent = group.word;
      block.appendChild(span);
    }
  });

  container.appendChild(block);
  host.innerHTML = '';
  host.appendChild(container);

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let Matter = window.Matter || null;
  let phase = 'idle';
  let engine = null;
  let pieces = [];
  let walls = [];
  let drag = null;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let accumulator = 0;
  let quietSince = null;
  let inside = false;
  let visible = true;
  let armed = true;
  let lastBounciness = null;
  let pendingFall = false;
  let destroyed = false;
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, time: 0 };

  const enterHost = triggerTarget || container;

  const local = event => {
    const box = container.getBoundingClientRect();
    return { x: event.clientX - box.left - container.clientLeft, y: event.clientY - box.top - container.clientTop };
  };

  const placeWalls = () => {
    if (!engine || !Matter) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const [floor, left, right, ceiling] = walls;
    Matter.Body.setPosition(floor, { x: width / 2, y: height + WALL / 2 });
    Matter.Body.setPosition(left, { x: -WALL / 2, y: height / 2 });
    Matter.Body.setPosition(right, { x: width + WALL / 2, y: height / 2 });
    Matter.Body.setPosition(ceiling, { x: width / 2, y: -WALL / 2 });
    pieces.forEach(piece => Matter.Sleeping.set(piece.body, false));
  };

  const draw = alpha => {
    for (const piece of pieces) {
      const { body } = piece;
      const x = piece.px + (body.position.x - piece.px) * alpha;
      const y = piece.py + (body.position.y - piece.py) * alpha;
      const angle = piece.pa + (body.angle - piece.pa) * alpha;
      if (Math.abs(x - piece.dx) < 0.01 && Math.abs(y - piece.dy) < 0.01 && Math.abs(angle - piece.da) < 0.0001) {
        continue;
      }
      piece.dx = x;
      piece.dy = y;
      piece.da = angle;
      piece.element.style.transform = `translate3d(${(x - piece.w / 2).toFixed(2)}px, ${(y - piece.h / 2).toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad)`;
    }
  };

  const release = piece => {
    piece.released = true;
    Matter.Body.setStatic(piece.body, false);
    Matter.Sleeping.set(piece.body, false);
    const kick = clamp(scatter, 0, 1) * (piece.knocked ? 0.4 : 1);
    Matter.Body.setVelocity(piece.body, { x: (Math.random() - 0.5) * 6 * kick, y: -Math.random() * 2.5 * kick });
    Matter.Body.setAngularVelocity(piece.body, (Math.random() - 0.5) * 0.12 * kick);
  };

  const reset = (rearm = true) => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (engine && Matter) {
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
    }
    engine = null;
    for (const piece of pieces) {
      piece.element.getAnimations().forEach(animation => animation.cancel());
      piece.element.style.position = '';
      piece.element.style.left = '';
      piece.element.style.top = '';
      piece.element.style.width = '';
      piece.element.style.height = '';
      piece.element.style.margin = '';
      piece.element.style.transform = '';
    }
    pieces = [];
    walls = [];
    drag = null;
    block.style.minHeight = '';
    phase = 'idle';
    pendingFall = false;
    delete container.dataset.phase;
    delete container.dataset.dragging;
    if (rearm) armed = true;
  };

  const restore = () => {
    if (phase !== 'falling' || !Matter) return;
    phase = 'restoring';
    container.dataset.phase = 'restoring';
    if (drag && engine) {
      Matter.Composite.remove(engine.world, drag.constraint);
      drag = null;
    }
    cancelAnimationFrame(raf);
    raf = 0;
    const easing = springEase();
    const sorted = [...pieces].sort((a, b) => a.body.position.y - b.body.position.y);
    const animations = sorted.map((piece, index) => {
      const angle = Math.atan2(Math.sin(piece.body.angle), Math.cos(piece.body.angle));
      const from = `translate3d(${(piece.body.position.x - piece.w / 2).toFixed(2)}px, ${(piece.body.position.y - piece.h / 2).toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad)`;
      const to = `translate3d(${piece.x0}px, ${piece.y0}px, 0) rotate(0rad)`;
      piece.element.style.transform = to;
      return piece.element.animate([{ transform: from }, { transform: to }], {
        duration: 760,
        delay: Math.min(index * 14, 360),
        easing,
        fill: 'backwards'
      });
    });
    Promise.all(animations.map(animation => animation.finished.catch(() => null))).then(() => {
      if (destroyed || phase !== 'restoring') return;
      reset();
    });
  };

  const frame = now => {
    raf = 0;
    if (destroyed || !engine || !visible || !Matter) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    clock += dt;
    engine.gravity.y = clamp(gravity, -3, 4) * 1.4;
    const bounce = clamp(bounciness, 0, 1);
    if (bounce !== lastBounciness) {
      lastBounciness = bounce;
      pieces.forEach(piece => {
        piece.body.restitution = bounce;
      });
    }
    for (const piece of pieces) if (!piece.released && (clock >= piece.at || piece.knocked)) release(piece);
    accumulator += dt * 1000;
    while (accumulator >= STEP) {
      for (const piece of pieces) {
        piece.px = piece.body.position.x;
        piece.py = piece.body.position.y;
        piece.pa = piece.body.angle;
      }
      Matter.Engine.update(engine, STEP);
      accumulator -= STEP;
    }
    draw(accumulator / STEP);
    const settled = pieces.every(piece => piece.released && (piece.body.isSleeping || piece.body.speed < 0.05));
    if (restoreDelay > 0 && settled && !inside && !drag) {
      quietSince ??= now;
      if (now - quietSince > restoreDelay * 1000) {
        restore();
        return;
      }
    } else quietSince = null;
    raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (!raf && engine && visible && !destroyed) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };

  const fall = () => {
    if (destroyed || phase !== 'idle' || reduced) return;
    if (!Matter) {
      pendingFall = true;
      loadMatter()
        .then(M => {
          if (destroyed) return;
          Matter = M;
          if (pendingFall && inside) {
            pendingFall = false;
            fall();
          }
        })
        .catch(() => {
          pendingFall = false;
        });
      return;
    }
    const elements = [...block.querySelectorAll('[data-piece]')];
    if (!elements.length) return;
    const box = container.getBoundingClientRect();
    const originX = box.left + container.clientLeft;
    const originY = box.top + container.clientTop;
    const rects = elements.map(element => {
      const rect = element.getBoundingClientRect();
      return { x: rect.left - originX, y: rect.top - originY, w: rect.width, h: rect.height };
    });
    block.style.minHeight = `${block.offsetHeight}px`;
    const world = Matter.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    world.gravity.y = clamp(gravity, -3, 4) * 1.4;
    walls = [
      Matter.Bodies.rectangle(0, 0, 10000, WALL, { isStatic: true, friction: 0.8 }),
      Matter.Bodies.rectangle(0, 0, WALL, 10000, { isStatic: true, friction: 0.3 }),
      Matter.Bodies.rectangle(0, 0, WALL, 10000, { isStatic: true, friction: 0.3 }),
      Matter.Bodies.rectangle(0, 0, 10000, WALL, { isStatic: true, friction: 0.3 })
    ];
    const count = rects.length;
    const center = rects.reduce((sum, rect) => sum + rect.x + rect.w / 2, 0) / count;
    const span = Math.max(1, ...rects.map(rect => Math.abs(rect.x + rect.w / 2 - center)));
    const shuffled = rects.map((_, index) => index).sort(() => Math.random() - 0.5);
    pieces = elements.map((element, index) => {
      const rect = rects[index];
      const radius = Math.max(0, Math.min(variant === 'tiles' ? rect.h * 0.28 : 4, rect.w / 2 - 1, rect.h / 2 - 1));
      const body = Matter.Bodies.rectangle(
        rect.x + rect.w / 2,
        rect.y + rect.h / 2,
        Math.max(2, rect.w - 1),
        Math.max(2, rect.h - 1),
        {
          chamfer: radius > 0.5 ? { radius } : undefined,
          restitution: clamp(bounciness, 0, 1),
          friction: 0.4,
          frictionStatic: 0.8,
          frictionAir: 0.012,
          density: 0.0015,
          slop: 0.02
        }
      );
      Matter.Body.setStatic(body, true);
      const rank =
        order === 'random'
          ? shuffled.indexOf(index)
          : order === 'center'
            ? (Math.abs(rect.x + rect.w / 2 - center) / span) * (count - 1)
            : index;
      element.style.position = 'absolute';
      element.style.left = '0';
      element.style.top = '0';
      element.style.width = `${rect.w}px`;
      element.style.height = `${rect.h}px`;
      element.style.margin = '0';
      element.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0)`;
      return {
        element,
        body,
        w: rect.w,
        h: rect.h,
        x0: rect.x,
        y0: rect.y,
        px: body.position.x,
        py: body.position.y,
        pa: 0,
        dx: body.position.x,
        dy: body.position.y,
        da: 0,
        at: order === 'together' ? 0 : rank * Math.max(0, stagger),
        released: false
      };
    });
    Matter.Composite.add(world.world, [...walls, ...pieces.map(piece => piece.body)]);
    const byBody = new Map(pieces.map(piece => [piece.body, piece]));
    Matter.Events.on(world, 'collisionStart', event => {
      const down = Math.sign(world.gravity.y) || 1;
      for (const pair of event.pairs) {
        const a = byBody.get(pair.bodyA);
        const b = byBody.get(pair.bodyB);
        if (!a || !b || a.released === b.released) continue;
        const [moving, still] = a.released ? [a, b] : [b, a];
        if ((still.body.position.y - moving.body.position.y) * down > still.h * 0.25) still.knocked = true;
      }
    });
    engine = world;
    placeWalls();
    phase = 'falling';
    container.dataset.phase = 'falling';
    clock = 0;
    accumulator = 0;
    quietSince = null;
    lastBounciness = clamp(bounciness, 0, 1);
    wake();
  };

  const onEnter = () => {
    inside = true;
    if (trigger === 'hover') fall();
  };

  const onLeave = () => {
    inside = false;
    pendingFall = false;
  };

  const onClick = () => {
    if (trigger === 'click') fall();
  };

  const onDown = event => {
    if (!engine || !Matter || phase !== 'falling' || !draggable || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }
    const point = local(event);
    const bodies = pieces.filter(piece => piece.released).map(piece => piece.body);
    const hit = Matter.Query.point(bodies, point)[0];
    if (!hit) return;
    event.preventDefault();
    container.setPointerCapture?.(event.pointerId);
    Matter.Sleeping.set(hit, false);
    const constraint = Matter.Constraint.create({
      pointA: point,
      bodyB: hit,
      pointB: { x: point.x - hit.position.x, y: point.y - hit.position.y },
      stiffness: clamp(mouseConstraintStiffness, 0.01, 1),
      damping: 0.08,
      length: 0
    });
    Matter.Composite.add(engine.world, constraint);
    drag = { constraint, id: event.pointerId };
    container.dataset.dragging = '';
    wake();
  };

  const onMove = event => {
    const point = local(event);
    const now = performance.now();
    const dt = Math.max(1, now - pointer.time);
    if (pointer.time && dt < 120) {
      const blend = Math.min(1, dt / 40);
      pointer.vx += ((point.x - pointer.x) / dt - pointer.vx) * blend;
      pointer.vy += ((point.y - pointer.y) / dt - pointer.vy) * blend;
    } else {
      pointer.vx = 0;
      pointer.vy = 0;
    }
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.time = now;
    inside = true;
    if (phase === 'idle' && trigger === 'hover') fall();
    if (phase !== 'falling' || !Matter) return;
    if (drag && event.pointerId === drag.id) {
      drag.constraint.pointA = point;
      return;
    }
    const push = clamp(cursorPush, 0, 2);
    const spd = Math.hypot(pointer.vx, pointer.vy);
    if (!push || spd < 0.35) return;
    let touched = false;
    for (const piece of pieces) {
      if (!piece.released) continue;
      const { body } = piece;
      const reach = Math.max(piece.w, piece.h) / 2 + 18;
      const distance = Math.hypot(body.position.x - point.x, body.position.y - point.y);
      if (distance > reach) continue;
      if (now - (piece.pushed || 0) < 60) continue;
      piece.pushed = now;
      const falloff = 1 - (distance / reach) ** 2;
      const kick = Math.min(20, spd * push * falloff * 16);
      Matter.Sleeping.set(body, false);
      Matter.Body.setVelocity(body, {
        x: body.velocity.x + (pointer.vx / spd) * kick,
        y: body.velocity.y + (pointer.vy / spd) * kick - kick * 0.7
      });
      Matter.Body.setAngularVelocity(body, body.angularVelocity + (Math.random() - 0.5) * 0.06 * push);
      touched = true;
    }
    if (touched) wake();
  };

  const onUp = event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (engine && Matter) Matter.Composite.remove(engine.world, drag.constraint);
    drag = null;
    delete container.dataset.dragging;
  };

  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(
          entries => {
            const entry = entries[entries.length - 1];
            visible = entry.isIntersecting;
            if (visible) {
              if (!Matter) loadMatter().then(M => { if (!destroyed) Matter = M; }).catch(() => {});
              wake();
            }
            if (trigger !== 'scroll') return;
            if (entry.intersectionRatio >= 0.3) {
              if (armed) {
                armed = false;
                fall();
              }
            } else if (phase === 'idle') armed = true;
          },
          { threshold: [0, 0.3] }
        );
  observer?.observe(container);

  const resizeObserver = new ResizeObserver(() => {
    if (phase === 'falling') {
      placeWalls();
      wake();
    }
  });
  resizeObserver.observe(container);

  enterHost.addEventListener('pointerenter', onEnter);
  enterHost.addEventListener('pointerleave', onLeave);
  container.addEventListener('click', onClick);
  container.addEventListener('pointerdown', onDown);
  enterHost.addEventListener('pointermove', onMove);
  container.addEventListener('pointerup', onUp);
  container.addEventListener('pointercancel', onUp);

  loadMatter().then(M => { if (!destroyed) Matter = M; }).catch(() => {});

  if (trigger === 'auto') {
    const ready = document.fonts?.ready ?? Promise.resolve();
    ready.then(() => {
      if (!destroyed) requestAnimationFrame(() => !destroyed && fall());
    });
  }

  return () => {
    destroyed = true;
    observer?.disconnect();
    resizeObserver.disconnect();
    enterHost.removeEventListener('pointerenter', onEnter);
    enterHost.removeEventListener('pointerleave', onLeave);
    container.removeEventListener('click', onClick);
    container.removeEventListener('pointerdown', onDown);
    enterHost.removeEventListener('pointermove', onMove);
    container.removeEventListener('pointerup', onUp);
    container.removeEventListener('pointercancel', onUp);
    phase = 'idle';
    reset(false);
    if (container.parentNode === host) host.removeChild(container);
  };
}
