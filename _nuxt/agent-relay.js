const SVG_NS = 'http://www.w3.org/2000/svg';
const SEGMENTS = [0.36, 0.22, 0.11, 0.04];

function elSvg(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  return node;
}

function createMarkSvg(index) {
  const svg = elSvg('svg', {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    width: '22',
    height: '22',
    'aria-hidden': 'true'
  });
  if (index % 3 === 0) {
    for (let i = 0; i < 10; i++) {
      svg.appendChild(
        elSvg('rect', {
          x: '10.65',
          y: '1',
          width: '2.7',
          height: '7.9',
          rx: '1.35',
          transform: `rotate(${i * 36} 12 12)`
        })
      );
    }
  } else if (index % 3 === 1) {
    svg.appendChild(
      elSvg('path', {
        d: 'M12 12A10 10 0 0 1 2 2h10zm0 0a10 10 0 0 1 10-10v10zm0 0a10 10 0 0 1 10 10H12zm0 0A10 10 0 0 1 2 22V12z'
      })
    );
  } else {
    svg.appendChild(
      elSvg('path', {
        d: 'm1 18 7-13h4l-7 13zm6 0 7-13h4l-7 13zm6 0 5.2-9.6L23 18z'
      })
    );
  }
  return svg;
}

/**
 * Pure vanilla port of AgentRelay with animated 4-segment SVG comet pulse,
 * rotating hub icon, target pop spring, and full arrow-key radio navigation.
 */
export function mountAgentRelay(container, opts = {}) {
  const agents = Array.isArray(opts.agents) ? opts.agents : [];
  if (!container || !agents.length) return { select() {}, destroy() {} };

  const label = opts.label ?? 'Router';
  const spacing = Math.max(0, opts.spacing ?? 12);
  const duration = opts.duration ?? 720;
  const showTasks = opts.showTasks !== false;
  const colored = opts.colored !== false;
  const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

  const height = showTasks ? 56 : 46;
  const step = height + spacing;
  const total = agents.length * step - spacing;
  const wirePath = i => {
    const y = i * step + height / 2;
    return `M0 ${total / 2} C68 ${total / 2} 52 ${y} 120 ${y}`;
  };

  let activeIndex = Math.max(0, Math.min(agents.length - 1, opts.initialIndex ?? 0));
  let runningAnims = [];

  const cancelAnims = () => {
    runningAnims.forEach(a => a.cancel());
    runningAnims = [];
  };

  // Root
  const root = document.createElement('div');
  root.className = 'agent-relay';
  root.setAttribute('role', 'radiogroup');
  root.setAttribute('aria-label', 'Architecture stages');

  // Source Hub
  const source = document.createElement('div');
  source.className = 'agent-relay__source';
  const hubSvg = elSvg('svg', {
    viewBox: '0 0 28 28',
    width: '28',
    height: '28',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'aria-hidden': 'true'
  });
  for (const angle of [0, 90, 180, 270]) {
    hubSvg.appendChild(
      elSvg('path', {
        d: 'M14 14C14 3 19 1 22 4C26 8 20 14 14 14Z',
        transform: `rotate(${angle} 14 14)`
      })
    );
  }
  source.appendChild(hubSvg);
  if (label) {
    const lbl = document.createElement('span');
    lbl.className = 'agent-relay__label';
    lbl.textContent = label;
    source.appendChild(lbl);
  }

  // Wires SVG
  const wiresSvg = elSvg('svg', {
    class: 'agent-relay__wires',
    viewBox: `0 0 120 ${total}`,
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    fill: 'none'
  });
  wiresSvg.style.height = `${total}px`;

  agents.forEach((_, i) => {
    wiresSvg.appendChild(
      elSvg('path', {
        d: wirePath(i),
        stroke: 'currentColor',
        opacity: '.16',
        'stroke-width': '1.4',
        'vector-effect': 'non-scaling-stroke'
      })
    );
  });

  const activeGroup = elSvg('g', {
    stroke: 'var(--ar-tint)',
    'stroke-width': '1.6',
    'stroke-linecap': 'round'
  });
  const baseActiveWire = elSvg('path', {
    d: wirePath(activeIndex),
    opacity: '.82',
    'vector-effect': 'non-scaling-stroke'
  });
  const pulseGroup = elSvg('g');
  const pulsePaths = SEGMENTS.map((len, i) => {
    const p = elSvg('path', {
      d: wirePath(activeIndex),
      pathLength: '1',
      stroke: i === 3 ? 'white' : undefined,
      'stroke-opacity': String(i === 3 ? 0.9 : 0.34 + i * 0.25),
      'stroke-width': String(4 - i * 0.62),
      'stroke-dasharray': `${len} 2`,
      'stroke-dashoffset': '.45',
      opacity: '0',
      'vector-effect': 'non-scaling-stroke'
    });
    pulseGroup.appendChild(p);
    return p;
  });
  activeGroup.appendChild(baseActiveWire);
  activeGroup.appendChild(pulseGroup);
  wiresSvg.appendChild(activeGroup);

  // Options list
  const list = document.createElement('div');
  list.className = 'agent-relay__list';
  list.style.gap = `${spacing}px`;

  const optionBtns = [];
  const markEls = [];

  const playPulse = () => {
    cancelAnims();
    if (!duration || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ms = Math.max(100, duration);
    const trail = pulsePaths.map((path, i) => {
      const len = SEGMENTS[i];
      return path.animate(
        [
          { strokeDashoffset: String(0.08 + len), opacity: 0 },
          { strokeDashoffset: String(len - 0.31), opacity: 1, offset: 0.26 },
          { strokeDashoffset: String(len - 0.94), opacity: 1, offset: 0.72 },
          { strokeDashoffset: String(len - 1.42), opacity: 0 }
        ],
        { duration: ms, easing: 'cubic-bezier(.36,0,.26,1)' }
      );
    });
    const spin = hubSvg.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(90deg)' }], {
      duration: ms * 0.84,
      easing: 'cubic-bezier(.2,.82,.22,1)'
    });
    const mark = markEls[activeIndex];
    const arrival = mark
      ? mark.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(0.9)', offset: 0.28 },
            { transform: 'scale(1.09)', offset: 0.58 },
            { transform: 'scale(1)' }
          ],
          { delay: ms * 0.5, duration: ms * 0.63 }
        )
      : null;
    runningAnims = arrival ? [...trail, spin, arrival] : [...trail, spin];
  };

  const applySelection = (index, animate = true, notify = true) => {
    const next = (index + agents.length) % agents.length;
    const agent = agents[next];
    activeIndex = next;
    const tint = colored && agent.color ? agent.color : 'var(--ar-fg)';
    root.style.setProperty('--ar-tint', tint);

    const d = wirePath(activeIndex);
    baseActiveWire.setAttribute('d', d);
    pulsePaths.forEach(p => p.setAttribute('d', d));

    optionBtns.forEach((btn, i) => {
      const active = i === activeIndex;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
    });

    if (animate) playPulse();
    if (notify) onChange?.(activeIndex, agent);
  };

  agents.forEach((agent, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(i === activeIndex));
    btn.tabIndex = i === activeIndex ? 0 : -1;
    btn.className = 'agent-relay__option';
    btn.style.height = `${height}px`;
    btn.style.setProperty('--ar-tint', colored && agent.color ? agent.color : 'var(--ar-fg)');

    const mark = document.createElement('span');
    mark.className = 'agent-relay__mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.appendChild(createMarkSvg(i));

    const textWrap = document.createElement('span');
    textWrap.className = 'agent-relay__text';
    textWrap.appendChild(document.createTextNode(agent.name));
    if (showTasks && agent.task) {
      const task = document.createElement('span');
      task.className = 'agent-relay__task';
      task.textContent = agent.task;
      textWrap.appendChild(task);
    }

    const indicator = document.createElement('span');
    indicator.className = 'agent-relay__indicator';
    indicator.setAttribute('aria-hidden', 'true');

    btn.appendChild(mark);
    btn.appendChild(textWrap);
    btn.appendChild(indicator);

    btn.addEventListener('click', () => {
      if (i === activeIndex) {
        playPulse();
        return;
      }
      applySelection(i, true, true);
    });

    btn.addEventListener('keydown', e => {
      const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      let next = activeIndex;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = agents.length - 1;
      else {
        const delta = keys.indexOf(e.key) < 2 ? 1 : -1;
        next = (i + delta + agents.length) % agents.length;
      }
      optionBtns[next]?.focus();
      applySelection(next, true, true);
    });

    optionBtns.push(btn);
    markEls.push(mark);
    list.appendChild(btn);
  });

  root.appendChild(source);
  root.appendChild(wiresSvg);
  root.appendChild(list);
  container.innerHTML = '';
  container.appendChild(root);

  applySelection(activeIndex, true, false);

  return {
    select(index) {
      applySelection(index, true, true);
    },
    destroy() {
      cancelAnims();
      if (root.parentNode === container) container.removeChild(root);
    }
  };
}
