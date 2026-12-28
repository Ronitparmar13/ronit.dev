const REEL_DURATION = 54.25; // matches local /sounds/showreel-audio.m4a exact duration

const PROJECTS = [
  { slug: 'multi-agent-business-assistant', title: 'Multi-Agent Business Assistant', tag: 'MULTI-AGENT' },
  { slug: 'liftlink', title: 'LiftLink', tag: 'FULL STACK' },
  { slug: 'agenthq', title: 'AgentHQ', tag: 'ORCHESTRATION' },
  { slug: 'ats-resume-refiner', title: 'ATS Resume Refiner', tag: 'NLP & RAG' },
  { slug: 'sentiment-analysis', title: 'Sentiment Analysis', tag: 'PYTORCH · NLP' },
  { slug: 'smartassist-ai-chatbot', title: 'SmartAssist AI Chatbot', tag: 'CONVERSATIONAL AI' },
  { slug: 'chest-xray-classifier', title: 'Chest X-Ray Classifier', tag: 'COMPUTER VISION' },
  { slug: 'crowdwisdom-hermes', title: 'CrowdWisdom Hermes', tag: 'AI WORKFLOW' },
  { slug: 'resume-screening-ai', title: 'Resume Screening AI', tag: 'ML PIPELINE' },
  { slug: 'student-at-risk-prediction', title: 'Student At-Risk Prediction', tag: 'ANALYTICS & ML' }
];

const CHAPTERS = [
  { t: 0.0, label: '01 / OPENER' },
  { t: 6.5, label: '02 / CHROME' },
  { t: 13.5, label: '03 / SPECTRUM' },
  { t: 19.0, label: '04 / SELECTED BUILDS' },
  { t: 39.0, label: '05 / SYSTEMS' },
  { t: 48.5, label: '06 / RONIT PARMAR' }
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeInOutCubic = t => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = t => {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const fmtTime = sec => {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function drawRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCircularText(ctx, text, cx, cy, radius, startAngle, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(text);
  const step = (Math.PI * 2) / chars.length;
  for (let i = 0; i < chars.length; i++) {
    const a = startAngle + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawGridOverlay(ctx, w, h, alpha = 0.08) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
  ctx.lineWidth = 1;
  const step = Math.max(48, Math.round(Math.min(w, h) / 11));
  ctx.beginPath();
  for (let x = (w % step) / 2; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = (h % step) / 2; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();
}

// Scene 1: Dot -> Iridescent Prism -> "PROMPT -> CINEMA"
function renderOpener(ctx, w, h, t) {
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);

  ctx.fillStyle = '#060609';
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient radial halo
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, minDim * 0.6);
  halo.addColorStop(0, `rgba(68, 72, 255, ${lerp(0.18, 0.34, smoothstep(0, 2.2, t))})`);
  halo.addColorStop(0.5, `rgba(22, 16, 48, ${lerp(0.05, 0.22, smoothstep(0, 2.5, t))})`);
  halo.addColorStop(1, 'rgba(6, 6, 9, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  if (t < 1.15) {
    const p = easeOutBack(t / 0.85);
    const r = lerp(4, minDim * 0.045, p) * (1 + 0.06 * Math.sin(t * 9));
    // Outer ripple rings
    for (let i = 0; i < 3; i++) {
      const rp = clamp((t - i * 0.16) / 0.9, 0, 1);
      if (rp <= 0) continue;
      ctx.beginPath();
      ctx.arc(cx, cy, r + rp * minDim * 0.28, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(98, 108, 255, ${(1 - rp) * 0.45})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 1, cx, cy, r);
    g.addColorStop(0, '#96a8ff');
    g.addColorStop(0.5, '#3b4dff');
    g.addColorStop(1, '#1c1866');
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  } else if (t < 2.65) {
    const lt = t - 1.15;
    const k = easeOutCubic(lt / 0.8);
    drawGridOverlay(ctx, w, h, 0.06 * k);

    const rad = minDim * lerp(0.05, 0.27, k);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lerp(-0.4, 0.35, lt / 1.5));

    // Iridescent hexagon prism
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const pg = ctx.createLinearGradient(-rad, -rad, rad, rad);
    pg.addColorStop(0, '#363bff');
    pg.addColorStop(0.35, '#a855f7');
    pg.addColorStop(0.68, '#fb923c');
    pg.addColorStop(1, '#facc15');
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner floating green/cyan sphere
    const sx = Math.cos(lt * 2.2) * rad * 0.42;
    const sy = Math.sin(lt * 1.7) * rad * 0.28;
    const sr = rad * 0.26;
    const sg = ctx.createRadialGradient(sx - sr * 0.3, sy - sr * 0.3, 1, sx, sy, sr);
    sg.addColorStop(0, '#d9f99d');
    sg.addColorStop(0.55, '#22d3ee');
    sg.addColorStop(1, '#0f172a');
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();

    // Thin crosshairs
    ctx.strokeStyle = `rgba(255,255,255,${0.25 * k})`;
    ctx.beginPath();
    ctx.moveTo(cx - rad * 1.4, cy);
    ctx.lineTo(cx + rad * 1.4, cy);
    ctx.moveTo(cx, cy - rad * 1.4);
    ctx.lineTo(cx, cy + rad * 1.4);
    ctx.stroke();
  } else {
    const lt = t - 2.65;
    const k = easeOutCubic(lt / 0.55);
    drawGridOverlay(ctx, w, h, 0.05);

    // Bold color blocks echoing REEL 25 opener
    const bw = minDim * 0.42 * k;
    const bh = minDim * 0.14;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#2638ff';
    drawRoundRect(ctx, -bw * 0.05, -bh * 0.85, bw * 0.72, bh * 0.85, 8);
    ctx.fill();
    const og = ctx.createLinearGradient(-bw * 0.7, 0, bw * 0.1, bh);
    og.addColorStop(0, '#ff5f3d');
    og.addColorStop(1, '#f43f5e');
    ctx.fillStyle = og;
    drawRoundRect(ctx, -bw * 0.68, -bh * 0.18, bw * 0.74, bh * 0.78, 8);
    ctx.fill();

    // Spinning gradient torus ring centered over split blocks
    ctx.save();
    ctx.rotate(lt * 1.4);
    const ringR = minDim * 0.085;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    const rg = ctx.createLinearGradient(-ringR, -ringR, ringR, ringR);
    rg.addColorStop(0, '#fde047');
    rg.addColorStop(0.5, '#34d399');
    rg.addColorStop(1, '#38bdf8');
    ctx.strokeStyle = rg;
    ctx.lineWidth = minDim * 0.026;
    ctx.stroke();
    ctx.restore();

    // Crisp kinetic typography
    ctx.fillStyle = '#fafafa';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(minDim * 0.085)}px "Helvetica Neue", Arial, sans-serif`;
    ctx.fillText('PROMPT', -minDim * 0.16 * (1 - k), -minDim * 0.175);
    ctx.fillText('CINEMA', minDim * 0.16 * (1 - k), minDim * 0.175);

    ctx.font = `600 ${Math.round(minDim * 0.022)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillText('AI  VIDEO  LAB  •  RONIT  PARMAR', 0, minDim * 0.275);
    ctx.restore();
  }
}

// Scene 2: Dark Chrome Sphere Array & Orbital Rings (scaled for 6.5–13.5s)
function renderChrome(ctx, w, h, t) {
  const lt = t - 6.5;
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);

  const bg = ctx.createRadialGradient(cx, cy, minDim * 0.05, cx, cy, minDim * 0.85);
  bg.addColorStop(0, '#1e1f26');
  bg.addColorStop(0.55, '#0b0c10');
  bg.addColorStop(1, '#040406');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Studio wireframe square rotating behind
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(lt * 0.28);
  const sq = minDim * 0.56;
  ctx.strokeStyle = 'rgba(225,230,240,0.18)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(-sq / 2, -sq / 2, sq, sq);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = 'rgba(130,120,255,0.22)';
  ctx.strokeRect(-sq * 0.42, -sq * 0.42, sq * 0.84, sq * 0.84);
  ctx.restore();

  // Concentric orbital rings
  for (let rIdx = 0; rIdx < 3; rIdx++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lt * (0.2 + rIdx * 0.14) * (rIdx % 2 ? -1 : 1));
    ctx.scale(1, 0.48 + rIdx * 0.18);
    ctx.beginPath();
    ctx.arc(0, 0, minDim * (0.24 + rIdx * 0.09), 0, Math.PI * 2);
    ctx.strokeStyle = rIdx === 1 ? 'rgba(167, 139, 250, 0.55)' : 'rgba(235, 240, 248, 0.22)';
    ctx.lineWidth = rIdx === 1 ? 2.4 : 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // Orbiting liquid-chrome spheres (back-to-front sorted)
  const count = 8;
  const spheres = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + lt * 0.95;
    const rad = minDim * lerp(0.18, 0.25, 0.5 + 0.5 * Math.sin(lt * 1.1));
    const z = Math.sin(a);
    spheres.push({
      x: cx + Math.cos(a) * rad * 1.18,
      y: cy + Math.sin(a * 1.0) * rad * 0.62,
      z,
      r: minDim * (0.045 + 0.022 * ((z + 1) * 0.5))
    });
  }
  spheres.sort((a, b) => a.z - b.z);

  // Center brushed-steel disc
  const cr = minDim * 0.115 * (1 + 0.04 * Math.sin(lt * 3.1));
  const cg = ctx.createRadialGradient(cx - cr * 0.35, cy - cr * 0.4, cr * 0.05, cx, cy, cr);
  cg.addColorStop(0, '#ffffff');
  cg.addColorStop(0.28, '#cbd5e1');
  cg.addColorStop(0.58, '#262930');
  cg.addColorStop(0.84, '#9ca3af');
  cg.addColorStop(1, '#0c0d10');
  ctx.beginPath();
  ctx.arc(cx, cy, cr, 0, Math.PI * 2);
  ctx.fillStyle = cg;
  ctx.fill();

  for (const s of spheres) {
    const g = ctx.createRadialGradient(s.x - s.r * 0.35, s.y - s.r * 0.35, 1, s.x, s.y, s.r);
    g.addColorStop(0, '#f8fafc');
    g.addColorStop(0.32, '#94a3b8');
    g.addColorStop(0.68, '#17191f');
    g.addColorStop(1, '#07070a');
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Subtle corner technical HUD
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.font = `500 ${Math.max(11, Math.round(minDim * 0.019))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('NEURAL SHADERS  •  PROCEDURAL MOTION', cx, cy + minDim * 0.36);
}

// Scene 3: Symmetrical Kaleidoscope Spectrum Slits (13.5–19.0s)
function renderSpectrum(ctx, w, h, t) {
  const lt = t - 13.5;
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);

  ctx.fillStyle = '#07060b';
  ctx.fillRect(0, 0, w, h);

  const slices = 10;
  for (let i = 0; i < slices; i++) {
    const a = (i / slices) * Math.PI * 2 + lt * 0.55;
    const hue = (i * 36 + lt * 95) % 360;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    const pulse = 0.5 + 0.5 * Math.sin(lt * 3.4 + i * 0.9);
    const rx = minDim * (0.14 + 0.19 * pulse);
    const ry = minDim * (0.055 + 0.045 * (1 - pulse));
    const g = ctx.createLinearGradient(0, -ry, rx * 2, ry);
    g.addColorStop(0, `hsla(${hue}, 92%, 62%, 0.92)`);
    g.addColorStop(0.55, `hsla(${(hue + 55) % 360}, 90%, 58%, 0.65)`);
    g.addColorStop(1, 'rgba(7,6,11,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(rx, 0, rx * 0.95, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Editorial slit vignette matching original kaleidoscope frame
  const slitW = lerp(minDim * 0.42, w * 0.88, easeInOutCubic(lt / 5.5));
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, Math.max(0, cx - slitW / 2), h);
  ctx.fillRect(Math.min(w, cx + slitW / 2), 0, Math.max(0, cx - slitW / 2), h);

  // Crisp center eclipse circle
  const er = minDim * 0.135;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, er, 0, Math.PI * 2);
  ctx.fillStyle = '#07060b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fafafa';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(minDim * 0.036)}px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText('10 BUILDS', cx, cy);
  ctx.restore();
}

// Scene 4: Beat-Synced Kinetic Cuts of Ronit's 10 Real Project Cards (19.0–39.0s, 2.0s each)
function renderProjects(ctx, w, h, t, imgs) {
  const lt = t - 19.0;
  const perCard = 20.0 / PROJECTS.length; // 2.0s each
  const idx = clamp(Math.floor(lt / perCard), 0, PROJECTS.length - 1);
  const localT = clamp((lt - idx * perCard) / perCard, 0, 1);
  const proj = PROJECTS[idx];
  const img = imgs[proj.slug];

  ctx.fillStyle = idx % 2 === 0 ? '#07080a' : '#0b0a12';
  ctx.fillRect(0, 0, w, h);

  const minDim = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2 - minDim * 0.02;

  // Background faint giant index number
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.font = `800 ${Math.round(minDim * 0.56)}px "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(idx + 1).padStart(2, '0'), cx, cy + minDim * 0.04);
  ctx.restore();

  // Dynamic card frame
  const enter = easeOutCubic(Math.min(1, localT / 0.24));
  const drift = lerp(1.0, 1.07, localT);
  const cw = Math.min(w * 0.72, minDim * 1.18) * lerp(0.9, 1.0, enter);
  const ch = cw * (9 / 16);
  const tilt = (idx % 2 === 0 ? -1 : 1) * lerp(0.035, 0.008, enter);

  ctx.save();
  ctx.translate(cx, cy + (1 - enter) * 24);
  ctx.rotate(tilt);

  // Soft drop shadow
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 18;
  drawRoundRect(ctx, -cw / 2, -ch / 2, cw, ch, 18);
  ctx.fillStyle = '#111216';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    drawRoundRect(ctx, -cw / 2, -ch / 2, cw, ch, 18);
    ctx.clip();
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = cw / ch;
    let dw = cw * drift;
    let dh = ch * drift;
    if (ir > tr) dw = dh * ir;
    else dh = dw / ir;
    // Brief monochrome flash on cut entry
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    if (localT < 0.14) {
      ctx.fillStyle = `rgba(255,255,255,${(1 - localT / 0.14) * 0.22})`;
      ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    }
    ctx.restore();
  }

  // Crisp chrome border
  drawRoundRect(ctx, -cw / 2, -ch / 2, cw, ch, 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Lower-third editorial caption
  const capY = cy + ch / 2 + minDim * 0.068;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(180,160,255,0.92)';
  ctx.font = `600 ${Math.max(10, Math.round(minDim * 0.018))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(`${String(idx + 1).padStart(2, '0')} / 10  •  ${proj.tag}`, cx, capY - minDim * 0.025);
  ctx.fillStyle = '#f8f9fa';
  ctx.font = `600 ${Math.max(18, Math.round(minDim * 0.044))}px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText(proj.title, cx, capY + minDim * 0.022);
  ctx.restore();
}

// Scene 5: Editorial Swiss Typography & Refracting Glass Orb (39.0–48.5s)
function renderSystems(ctx, w, h, t) {
  const lt = t - 39.0;
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);
  const words = ['AI / ML', 'AGENTS', 'SYSTEMS'];
  const seg = 9.5 / words.length;
  const wi = clamp(Math.floor(lt / seg), 0, words.length - 1);
  const wl = (lt - wi * seg) / seg;

  // Alternating stark chrome light & obsidian dark cuts
  const light = wi === 1;
  ctx.fillStyle = light ? '#e7eaee' : '#08090c';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural lines
  ctx.strokeStyle = light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.16);
  ctx.lineTo(w * 0.92, h * 0.16);
  ctx.moveTo(w * 0.08, h * 0.84);
  ctx.lineTo(w * 0.92, h * 0.84);
  ctx.stroke();

  // Giant Swiss headline
  ctx.save();
  ctx.translate(cx, cy);
  const sc = lerp(0.94, 1.05, wl);
  ctx.scale(sc, sc);
  ctx.fillStyle = light ? '#0b0c0e' : '#f4f5f7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(minDim * 0.21)}px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText(words[wi], 0, 0);
  ctx.restore();

  // Sweeping refracting iridescent glass sphere
  const ox = cx + Math.sin(lt * 2.1) * w * 0.22;
  const oy = cy + Math.cos(lt * 1.6) * h * 0.08;
  const orad = minDim * 0.13;
  const og = ctx.createRadialGradient(ox - orad * 0.3, oy - orad * 0.3, 4, ox, oy, orad);
  og.addColorStop(0, 'rgba(255,255,255,0.85)');
  og.addColorStop(0.35, 'rgba(114,232,237,0.35)');
  og.addColorStop(0.72, 'rgba(167,139,250,0.45)');
  og.addColorStop(1, 'rgba(251,146,60,0.2)');
  ctx.beginPath();
  ctx.arc(ox, oy, orad, 0, Math.PI * 2);
  ctx.fillStyle = og;
  ctx.fill();
  ctx.strokeStyle = light ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Sub-label
  ctx.fillStyle = light ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.55)';
  ctx.font = `600 ${Math.max(11, Math.round(minDim * 0.019))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('BUILT  TO  LEAVE  THE  NOTEBOOK', cx, h * 0.78);
}

// Scene 6: Signature Closing Emblem — RONIT PARMAR • @RONITPARMAR13 (48.5–54.28s)
function renderFinale(ctx, w, h, t) {
  const lt = t - 48.5;
  const cx = w / 2;
  const cy = h / 2 - Math.min(w, h) * 0.03;
  const minDim = Math.min(w, h);

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, w, h);

  // Subtle echoing matte ribbon arc (mirrors original reel outro)
  const k = easeOutBack(clamp(lt / 0.85, 0, 1));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(255,255,255,0.065)';
  ctx.lineWidth = minDim * 0.095;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(minDim * 0.05, minDim * 0.02, minDim * 0.36, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 1.45 * clamp(lt / 1.1, 0, 1));
  ctx.stroke();
  ctx.restore();

  // Vibrant circular disc emblem (blue + violet + amber split)
  const r = minDim * 0.095 * k;
  if (r > 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lt * 0.55);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#243dff';
    ctx.fill();

    // Diagonal coral/amber crescent wedge
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();
    const wg = ctx.createLinearGradient(-r, -r, r, r);
    wg.addColorStop(0, '#c084fc');
    wg.addColorStop(0.55, '#fb7185');
    wg.addColorStop(1, '#facc15');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.38, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp cobalt core dot
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = '#070709';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#fafafa';
    ctx.fill();
    ctx.restore();
  }

  // Orbiting creator name text around emblem
  const orbitAlpha = smoothstep(0.35, 0.95, lt);
  if (orbitAlpha > 0.01) {
    drawCircularText(
      ctx,
      'RONIT PARMAR • @RONITPARMAR13 • ',
      cx,
      cy,
      minDim * 0.135,
      lt * 0.48 - Math.PI / 2,
      `600 ${Math.max(11, Math.round(minDim * 0.019))}px ui-monospace, SFMono-Regular, Menlo, monospace`,
      `rgba(244,245,247,${(orbitAlpha * 0.85).toFixed(3)})`
    );
  }

  // Crisp final title lockup beneath emblem
  const textAlpha = smoothstep(0.55, 1.25, lt);
  if (textAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = textAlpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fafafa';
    ctx.font = `700 ${Math.max(24, Math.round(minDim * 0.072))}px "Helvetica Neue", Arial, sans-serif`;
    ctx.fillText('RONIT PARMAR', cx, cy + minDim * 0.255 + (1 - textAlpha) * 14);
    ctx.fillStyle = 'rgba(210,214,220,0.7)';
    ctx.font = `500 ${Math.max(11, Math.round(minDim * 0.02))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText('AI / ML  •  AGENTS  •  FULL STACK', cx, cy + minDim * 0.315 + (1 - textAlpha) * 10);
    ctx.restore();
  }
}

/**
 * Lightweight WebAudio pulse generator for ambient beat hits synced to scene cuts.
 */
function createReelAudio(initiallyMuted) {
  let ctx = null;
  let master = null;
  let muted = initiallyMuted;
  let lastScene = -1;

  const ensure = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.22;
    master.connect(ctx.destination);
    return ctx;
  };

  const ping = (freq, dur = 0.28, type = 'sine', vol = 0.35) => {
    if (muted) return;
    const ac = ensure();
    if (!ac || ac.state !== 'running') return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.65), ac.currentTime + dur);
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, ac.currentTime + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(master);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  };

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    setMuted(next) {
      muted = next;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.22, ctx.currentTime, 0.04);
    },
    tick(sceneIdx) {
      if (sceneIdx === lastScene) return;
      lastScene = sceneIdx;
      const notes = [110, 146.83, 220, 293.66, 196, 130.81];
      ping(notes[sceneIdx % notes.length], sceneIdx === 5 ? 1.1 : 0.36, sceneIdx === 2 ? 'triangle' : 'sine', 0.38);
    },
    cutPulse() {
      ping(320, 0.09, 'sine', 0.14);
    },
    destroy() {
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        master = null;
      }
    }
  };
}

/**
 * Mounts the full-screen procedural AI Video Reel player modal.
 */
export function mountAiVideoReel(host, opts = {}) {
  if (!host) return () => {};
  const onClose = typeof opts.onClose === 'function' ? opts.onClose : () => {};
  const startMuted = Boolean(opts.muted);
  const audioSrc = typeof opts.audioSrc === 'string' && opts.audioSrc ? opts.audioSrc : '/sounds/showreel-audio.m4a';

  const root = document.createElement('div');
  root.className = 'ai-reel-modal';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Ronit Parmar AI Video Reel');

  const canvas = document.createElement('canvas');
  canvas.className = 'ai-reel-canvas';
  root.appendChild(canvas);

  // Top bar
  const top = document.createElement('div');
  top.className = 'ai-reel-top';

  const brand = document.createElement('div');
  brand.className = 'ai-reel-brand';
  const brandDot = document.createElement('span');
  brandDot.className = 'ai-reel-brand-dot';
  const brandText = document.createElement('span');
  brandText.textContent = 'RONIT PARMAR  /  AI VIDEO REEL';
  const chapterEl = document.createElement('span');
  chapterEl.className = 'ai-reel-chapter';
  chapterEl.textContent = CHAPTERS[0].label;
  brand.append(brandDot, brandText, chapterEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'ai-reel-close';
  closeBtn.setAttribute('aria-label', 'Close reel');
  closeBtn.innerHTML = '<span>close</span><span class="ai-reel-close-x" aria-hidden="true">×</span>';
  closeBtn.addEventListener('click', e => {
    e.stopPropagation();
    onClose();
  });

  top.append(brand, closeBtn);
  root.appendChild(top);

  // Bottom controls bar
  const bar = document.createElement('div');
  bar.className = 'ai-reel-controls';
  bar.addEventListener('click', e => e.stopPropagation());

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'ai-reel-icon-btn';
  playBtn.setAttribute('aria-label', 'Pause reel');
  playBtn.textContent = '❚❚';

  const timeEl = document.createElement('span');
  timeEl.className = 'ai-reel-time';
  timeEl.textContent = `00:00 / ${fmtTime(REEL_DURATION)}`;

  const track = document.createElement('div');
  track.className = 'ai-reel-track';
  track.setAttribute('role', 'slider');
  track.setAttribute('aria-label', 'Seek reel timeline');
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', String(REEL_DURATION));
  track.setAttribute('aria-valuenow', '0');
  track.tabIndex = 0;

  const fill = document.createElement('div');
  fill.className = 'ai-reel-fill';
  track.appendChild(fill);

  for (const ch of CHAPTERS.slice(1)) {
    const tick = document.createElement('span');
    tick.className = 'ai-reel-tick';
    tick.style.left = `${(ch.t / REEL_DURATION) * 100}%`;
    track.appendChild(tick);
  }

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'ai-reel-icon-btn';
  muteBtn.setAttribute('aria-label', startMuted ? 'Unmute reel' : 'Mute reel');
  muteBtn.textContent = startMuted ? '♪×' : '♪';

  bar.append(playBtn, timeEl, track, muteBtn);
  root.appendChild(bar);

  host.innerHTML = '';
  host.appendChild(root);

  // Preload the 10 project card images locally
  const imgs = {};
  for (const p of PROJECTS) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `/Resources/portfolio-cards/${p.slug}.jpg`;
    imgs[p.slug] = img;
  }

  const ctx = canvas.getContext('2d');

  // Local stereo AAC soundtrack extracted from the original showreel (/sounds/showreel-audio.m4a)
  let muxMedia = new Audio(audioSrc);
  muxMedia.preload = 'auto';
  muxMedia.loop = true;
  muxMedia.volume = 0.72;
  muxMedia.muted = startMuted;
  let muxReady = false;
  let muxFailed = false;
  let initialSynced = false;
  muxMedia.addEventListener('loadedmetadata', () => {
    muxReady = true;
    muxFailed = false;
    if (!initialSynced && muxMedia && Number.isFinite(muxMedia.duration) && muxMedia.duration > 1) {
      initialSynced = true;
      try { muxMedia.currentTime = clamp(reelTime, 0, muxMedia.duration - 0.05); } catch {}
    }
  });
  muxMedia.addEventListener('canplay', () => {
    muxReady = true;
    muxFailed = false;
    if (playing && muxMedia && muxMedia.paused) muxMedia.play().catch(() => {});
  });
  muxMedia.addEventListener('error', () => {
    muxFailed = true;
  });
  muxMedia.play().catch(() => {});

  // Fallback synthesized pulse only if local audio fails to decode
  const audio = createReelAudio(true);

  let playing = true;
  let muted = startMuted;
  let reelTime = 0;
  let lastNow = 0;
  let lastProjIdx = -1;
  let raf = 0;
  let width = 1280;
  let height = 720;
  let destroyed = false;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, root.clientWidth || window.innerWidth);
    height = Math.max(1, root.clientHeight || window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(reelTime);
  };

  const chapterIndexAt = t => {
    let idx = 0;
    for (let i = 0; i < CHAPTERS.length; i++) if (t >= CHAPTERS[i].t) idx = i;
    return idx;
  };

  const renderFrame = t => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    if (t < 6.5) renderOpener(ctx, width, height, (t / 6.5) * 4.2);
    else if (t < 13.5) renderChrome(ctx, width, height, t);
    else if (t < 19.0) renderSpectrum(ctx, width, height, t);
    else if (t < 39.0) renderProjects(ctx, width, height, t, imgs);
    else if (t < 48.5) renderSystems(ctx, width, height, t);
    else renderFinale(ctx, width, height, t);

    // Subtle filmic vignette
    const vig = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.32, width / 2, height / 2, Math.max(width, height) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // Sync UI
    const chIdx = chapterIndexAt(t);
    chapterEl.textContent = CHAPTERS[chIdx].label;
    fill.style.transform = `scaleX(${clamp(t / REEL_DURATION, 0, 1)})`;
    timeEl.textContent = `${fmtTime(t)} / ${fmtTime(REEL_DURATION)}`;
    track.setAttribute('aria-valuenow', t.toFixed(1));
  };

  let lastSeekAt = 0;
  const loop = now => {
    if (destroyed) return;
    raf = requestAnimationFrame(loop);
    const dt = lastNow ? clamp((now - lastNow) / 1000, 0, 0.05) : 1 / 60;
    lastNow = now;
    if (playing) {
      const canFollowAudio =
        muxMedia &&
        muxReady &&
        !muxMedia.paused &&
        !muxMedia.seeking &&
        now - lastSeekAt > 350 &&
        Number.isFinite(muxMedia.currentTime) &&
        Math.abs(muxMedia.currentTime - reelTime) < 1.2;
      if (canFollowAudio) {
        reelTime = muxMedia.currentTime % REEL_DURATION;
      } else {
        reelTime = (reelTime + dt) % REEL_DURATION;
      }
      if (muxFailed && !muted) {
        audio.setMuted(false);
        const chIdx = chapterIndexAt(reelTime);
        audio.tick(chIdx);
        if (reelTime >= 19.0 && reelTime < 39.0) {
          const pi = Math.floor((reelTime - 19.0) / (20.0 / PROJECTS.length));
          if (pi !== lastProjIdx) {
            lastProjIdx = pi;
            audio.cutPulse();
          }
        }
      }
    }
    renderFrame(reelTime);
  };

  const togglePlay = () => {
    playing = !playing;
    playBtn.textContent = playing ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', playing ? 'Pause reel' : 'Play reel');
    if (muxMedia) {
      if (playing) muxMedia.play().catch(() => {});
      else muxMedia.pause();
    }
    if (muxFailed) audio.unlock();
  };

  const toggleMute = () => {
    muted = !muted;
    if (muxMedia) muxMedia.muted = muted;
    if (muxFailed) {
      audio.unlock();
      audio.setMuted(muted);
    } else {
      audio.setMuted(true);
    }
    muteBtn.textContent = muted ? '♪×' : '♪';
    muteBtn.setAttribute('aria-label', muted ? 'Unmute reel' : 'Mute reel');
  };

  const seekFromClientX = clientX => {
    const r = track.getBoundingClientRect();
    const p = clamp((clientX - r.left) / Math.max(1, r.width), 0, 1);
    reelTime = p * REEL_DURATION;
    lastSeekAt = performance.now();
    if (muxMedia && muxReady) {
      try { muxMedia.currentTime = reelTime; } catch {}
    }
    renderFrame(reelTime);
  };

  let dragging = false;
  const onTrackDown = e => {
    dragging = true;
    seekFromClientX(e.clientX);
    track.setPointerCapture?.(e.pointerId);
  };
  const onTrackMove = e => {
    if (!dragging) return;
    seekFromClientX(e.clientX);
  };
  const onTrackUp = () => {
    dragging = false;
  };

  const onKeyDown = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      reelTime = clamp(reelTime + 3, 0, REEL_DURATION - 0.05);
      if (muxMedia && muxReady) try { muxMedia.currentTime = reelTime; } catch {}
      renderFrame(reelTime);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      reelTime = clamp(reelTime - 3, 0, REEL_DURATION - 0.05);
      if (muxMedia && muxReady) try { muxMedia.currentTime = reelTime; } catch {}
      renderFrame(reelTime);
    }
  };

  playBtn.addEventListener('click', togglePlay);
  muteBtn.addEventListener('click', toggleMute);
  track.addEventListener('pointerdown', onTrackDown);
  track.addEventListener('pointermove', onTrackMove);
  track.addEventListener('pointerup', onTrackUp);
  track.addEventListener('pointercancel', onTrackUp);
  canvas.addEventListener('click', togglePlay);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', resize);

  resize();
  raf = requestAnimationFrame(loop);

  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    audio.destroy();
    if (muxMedia) {
      try { muxMedia.pause(); muxMedia.removeAttribute('src'); muxMedia.load(); } catch {}
      muxMedia = null;
    }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', resize);
    if (root.parentNode === host) host.removeChild(root);
  };
}
