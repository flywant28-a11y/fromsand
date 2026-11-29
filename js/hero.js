// Hero: copper-stripe banner (pin 1), rotating headline word (xAI blur swap),
// chip stage with spectral reflections (pin 2). One clock drives all three.

import { t as tr } from './i18n.js?v=3';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- copper stripes ---------------- */

const RAMP = [
  [0, '#120201'], [0.16, '#2a0604'], [0.31, '#541105'], [0.46, '#982c0a'],
  [0.6, '#df5219'], [0.72, '#ff7426'], [0.84, '#ffad66'], [0.94, '#f6dcc4'], [1, '#f2ebe5'],
].map(([s, hex]) => [s, parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]);

function ramp(v) {
  v = Math.min(1, Math.max(0, v));
  for (let i = 1; i < RAMP.length; i++) {
    if (v <= RAMP[i][0]) {
      const a = RAMP[i - 1], b = RAMP[i];
      const f = (v - a[0]) / (b[0] - a[0]);
      return `rgb(${(a[1] + (b[1] - a[1]) * f) | 0},${(a[2] + (b[2] - a[2]) * f) | 0},${(a[3] + (b[3] - a[3]) * f) | 0})`;
    }
  }
  return 'rgb(242,235,229)';
}

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function copper(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, N = 21, dpr = 1, visible = true, raf = 0;
  let pulseAt = -10;
  const t0 = performance.now();

  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    N = W < 560 ? 11 : W < 900 ? 15 : 21;
  }

  // the optical centre sits low, between the buttons and the chip stage,
  // so the headline and the description stay on the dark middle lanes
  const C = 0.7;
  function value(u, s, t) {
    const a = Math.abs(u);
    const bump = Math.exp(-((s - C) ** 2) / (2 * 0.06));
    // bright outer lanes, hottest at the optical centre
    let v = Math.pow(a, 2.15) * (0.8 + 0.27 * bump);
    // converging ridge (the lens shape of the reference)
    const d = 0.07 + a * 0.85 + 0.022 * Math.sin(t * 0.7);
    v += Math.exp(-((Math.abs(s - C) - d) ** 2) / (2 * 0.0032)) * Math.pow(1 - a, 1.6) * 0.72;
    // the core, a hot spot on the centre lane
    const cy = C + 0.012 * Math.sin(t * 0.55);
    v += Math.exp(-(u * u) / (2 * 0.0022)) * Math.exp(-((s - cy) ** 2) / (2 * 0.0018)) * 1.08;
    // centre lanes catch light at the very top
    v += Math.exp(-(u * u) / 0.02) * Math.pow(Math.max(0, C - s) / C, 7) * 0.5;
    // pulse travelling outward when the headline changes
    const r = (t - pulseAt) * 0.75;
    if (r > 0 && r < 1.3) v += Math.exp(-((a - r) ** 2) / 0.006) * 0.32 * (1.3 - r) * (0.55 + 0.45 * bump);
    return v;
  }

  function draw() {
    const t = (performance.now() - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = (N - 1) / 2;
    for (let k = 0; k < N; k++) {
      const u = (k - c) / c;
      const idx = Math.abs(k - c);
      const jitter = (hash(idx) - 0.5) * 0.14;
      const step = idx % 2 ? 0.9 : 1;
      const x0 = Math.floor((k * W) / N), x1 = Math.ceil(((k + 1) * W) / N);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const base = value(u, s, t);
        g.addColorStop(s, ramp((base + jitter * (0.35 + base)) * step));
      }
      ctx.fillStyle = g;
      ctx.fillRect(x0, 0, x1 - x0, H);
    }
  }

  function loop() {
    draw();
    raf = visible && !reduce ? requestAnimationFrame(loop) : 0;
  }

  size();
  draw();
  new ResizeObserver(() => { size(); draw(); }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !reduce) loop();
  }).observe(canvas);

  return {
    pulse() { pulseAt = (performance.now() - t0) / 1000; if (reduce) draw(); },
  };
}

/* ---------------- headline swap ---------------- */

const VERBS = ['Make', 'Design', 'Test', 'Package', 'Ship', 'Sell'];

function headline(root) {
  const slot = root.querySelector('.swap');
  const holder = root.querySelector('.swap-word');
  const line = root.querySelector('.chips-line');
  const measurer = document.createElement('span');
  measurer.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0';
  root.appendChild(measurer);

  let i = 0;
  const letters = (word) => [...word].map((ch) => {
    const s = document.createElement('span');
    s.textContent = ch;
    return s;
  });
  const widthOf = (word) => { measurer.textContent = word + ' '; return measurer.getBoundingClientRect().width; };

  function fit() { slot.style.width = widthOf(VERBS[i]) + 'px'; }
  holder.replaceChildren(...letters(VERBS[0] + ' '));
  fit();
  document.fonts?.ready.then(fit);
  addEventListener('resize', fit);

  function next() {
    const old = [...holder.children];
    i = (i + 1) % VERBS.length;
    const word = VERBS[i];
    const outs = old.map((s, k) => s.animate(
      [{ opacity: 1, filter: 'blur(0px)', transform: 'none' },
       { opacity: 0, filter: 'blur(10px)', transform: 'translateY(-0.18em)' }],
      { duration: 320, delay: k * 22, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished);
    slot.style.width = widthOf(word) + 'px';
    Promise.all(outs).then(() => {
      const fresh = letters(word + ' ');
      holder.replaceChildren(...fresh);
      fresh.forEach((s, k) => s.animate(
        [{ opacity: 0, filter: 'blur(10px)', transform: 'translateY(0.2em)' },
         { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
        { duration: 520, delay: k * 32, easing: 'cubic-bezier(0,0,.2,1)', fill: 'backwards' }));
    });
    line.classList.remove('sweep');
    void line.offsetWidth;
    line.classList.add('sweep');
  }
  return { next };
}

/* ---------------- chips with spectral reflections ---------------- */

const r = (x, y, w, h, rx = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;

function pinsRow(n, x0, y, w, h, gap) { let s = ''; for (let i = 0; i < n; i++) s += r(x0 + i * gap, y, w, h, 1.5); return s; }
function pinsCol(n, x, y0, w, h, gap) { let s = ''; for (let i = 0; i < n; i++) s += r(x, y0 + i * gap, w, h, 1.5); return s; }

// each chip: size, silhouette (outer shape only) and detail drawn on top
const CHIPS = [
  {
    name: 'Seed 01', desc: tr('Первый чип из гаража, 10 мкм'), w: 150, h: 210,
    sil: r(-45, -100, 90, 200, 6) + pinsCol(8, -62, -88, 18, 10, 23) + pinsCol(8, 44, -88, 18, 10, 23),
    det: `<path d="M-12 -100a12 12 0 0 0 24 0" fill="none" stroke="#3a3a3a" stroke-width="2"/>
          <circle cx="-28" cy="-80" r="4" fill="#262626"/>
          <g fill="#2e2e2e">${r(-26, -10, 52, 5, 1)}${r(-26, 2, 34, 5, 1)}</g>`,
  },
  {
    name: 'Ember C1', desc: tr('Процессор, 4 ядра, 45 нм'), w: 220, h: 220,
    sil: r(-100, -100, 200, 200, 12),
    det: `<rect x="-74" y="-74" width="148" height="148" rx="14" fill="#141414" stroke="#2f2f2f" stroke-width="2"/>
          <path d="M-90 -90 l14 0 l-14 14z" fill="#3a3a3a"/>
          <g fill="#262626">${pinsRow(9, -72, 84, 8, 6, 17)}${pinsRow(9, -72, -90, 8, 6, 17)}</g>
          <g fill="#2a2a2a">${r(-40, -6, 80, 6, 1)}${r(-40, 8, 50, 6, 1)}</g>`,
  },
  {
    name: 'Pocket S2', desc: tr('Чип для телефона, 5 нм'), w: 150, h: 150,
    sil: r(-66, -66, 132, 132, 20),
    det: `<rect x="-38" y="-38" width="76" height="76" rx="10" fill="none" stroke="#2c2c2c" stroke-width="2"/>
          <circle cx="0" cy="0" r="14" fill="none" stroke="#333" stroke-width="2"/>
          <circle cx="-50" cy="-50" r="4" fill="#333"/>`,
  },
  {
    name: 'Lattice G4', desc: tr('Видеокарта, 3 нм'), w: 320, h: 210,
    sil: r(-150, -100, 300, 200, 10),
    det: `<rect x="-62" y="-54" width="124" height="108" rx="6" fill="#151515" stroke="#333" stroke-width="2"/>
          <g fill="#1b1b1b" stroke="#2e2e2e" stroke-width="1.5">${r(-130, -78, 46, 40, 4)}${r(-130, -20, 46, 40, 4)}${r(-130, 38, 46, 40, 4)}${r(84, -78, 46, 40, 4)}${r(84, -20, 46, 40, 4)}${r(84, 38, 46, 40, 4)}</g>
          <g fill="#262626">${r(-40, -6, 80, 5, 1)}${r(-40, 6, 48, 5, 1)}</g>`,
  },
  {
    name: 'Forge X1', desc: tr('ИИ-ускоритель, 3 нм'), w: 300, h: 300,
    sil: r(-140, -140, 280, 280, 14),
    det: `<rect x="-128" y="-128" width="256" height="256" rx="10" fill="none" stroke="#2a2a2a" stroke-width="2"/>
          <g fill="#151515" stroke="#363636" stroke-width="2">${r(-62, -80, 58, 160, 6)}${r(4, -80, 58, 160, 6)}</g>
          <g fill="#1b1b1b" stroke="#2f2f2f" stroke-width="1.5">${r(-112, -80, 36, 72, 4)}${r(-112, 8, 36, 72, 4)}${r(76, -80, 36, 72, 4)}${r(76, 8, 36, 72, 4)}</g>`,
  },
];

const svg = (c, fill, inner = '') =>
  `<svg width="${c.w * 2}" height="${c.h * 2}" viewBox="${-c.w} ${-c.h} ${c.w * 2} ${c.h * 2}" style="margin:${-c.h}px 0 0 ${-c.w}px">
    <g fill="${fill}">${c.sil}</g>${inner}</svg>`;

const TILT = 'rotateX(56deg) rotateZ(-38deg)';

function buildChip(c) {
  const unit = document.createElement('div');
  unit.className = 'chip-unit';
  // reflections live in screen space, offset up-right like the reference
  const g2 = document.createElement('div');
  g2.className = 'chip-ghost-2';
  g2.innerHTML = svg(c, 'url(#spectral)');
  const g1 = document.createElement('div');
  g1.className = 'chip-ghost';
  g1.innerHTML = svg(c, 'url(#spectral)');
  const body = document.createElement('div');
  body.className = 'chip-body';
  body.style.transformStyle = 'preserve-3d';
  let sides = '';
  for (let z = 1; z <= 5; z++) sides += `<div style="position:absolute;transform:translateZ(${-z * 2}px)">${svg(c, z < 5 ? '#1c1c1c' : '#000')}</div>`;
  body.innerHTML = sides + `<div style="position:absolute">${svg(c, '#0b0b0b', c.det)}</div>`;
  unit.append(g2, g1, body);
  return { unit, g1, g2, body };
}

function place(parts, k = 1) {
  parts.g2.style.transform = `translate(${90 * k}px, ${-62 * k}px) ${TILT} scale(1.22)`;
  parts.g1.style.transform = `translate(${42 * k}px, ${-28 * k}px) ${TILT} scale(1.07)`;
  parts.body.style.transform = TILT;
}

function chipStage(root) {
  const holder = root.querySelector('.chip-holder');
  const nameEl = root.querySelector('.chip-name');
  const descEl = root.querySelector('.chip-desc');
  const dotsEl = root.querySelector('.chip-dots');
  let i = 0, current = null;

  function scale() {
    const b = root.getBoundingClientRect();
    holder.style.transform = `scale(${Math.min(b.width / 600, b.height / 400, 1.15).toFixed(3)})`;
  }
  holder.style.transformOrigin = '50% 47%';
  scale();
  new ResizeObserver(scale).observe(root);

  const dots = CHIPS.map((c, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', c.name);
    b.setAttribute('aria-selected', k === 0 ? 'true' : 'false');
    b.addEventListener('click', () => { show(k); onPick?.(); });
    dotsEl.appendChild(b);
    return b;
  });
  let onPick = null;

  function show(k, instant = false) {
    i = (k + CHIPS.length) % CHIPS.length;
    const c = CHIPS[i];
    dots.forEach((d, n) => d.setAttribute('aria-selected', n === i ? 'true' : 'false'));
    const parts = buildChip(c);
    place(parts);
    holder.appendChild(parts.unit);

    const old = current;
    current = parts;
    if (old) {
      const out = { duration: reduce ? 1 : 520, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' };
      old.unit.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '-90px 18px' }], out)
        .finished.then(() => old.unit.remove());
    }
    if (instant || reduce) {
      nameEl.textContent = c.name; descEl.textContent = c.desc;
      return;
    }
    // body arrives first, reflections catch up from the upper right
    parts.body.animate(
      [{ opacity: 0, translate: '90px -20px' }, { opacity: 1, translate: '0 0' }],
      { duration: 760, delay: 180, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    [[parts.g1, 1.0, 900, 0.95], [parts.g2, 1.6, 1200, 0.8]].forEach(([el, far, dur, op]) => {
      el.animate([
        { transform: `translate(${220 * far}px, ${-130 * far}px) ${TILT} scale(1.5)`, opacity: 0 },
        { transform: el.style.transform, opacity: op },
      ], { duration: dur, delay: 160, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'backwards' });
    });
    const cap = [nameEl, descEl];
    cap.forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
      .finished.then(() => {
        nameEl.textContent = c.name; descEl.textContent = c.desc;
        el.animate([{ opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 420, fill: 'forwards' });
      }));
  }

  show(0, true);
  return { next: () => show(i + 1), set onPick(fn) { onPick = fn; } };
}

/* ---------------- one clock ---------------- */

export function initHero() {
  const bannerCanvas = document.querySelector('.copper');
  const cu = copper(bannerCanvas);
  const hl = headline(document.querySelector('.headline'));
  const chips = chipStage(document.querySelector('.chip-stage'));

  if (reduce) return;
  const PERIOD = 3400;
  let timer = 0, inView = true;
  const tick = () => { hl.next(); chips.next(); cu.pulse(); };
  const start = () => { if (!timer && inView && !document.hidden) timer = setInterval(tick, PERIOD); };
  const stop = () => { clearInterval(timer); timer = 0; };
  // after a manual pick, give the viewer a full period before moving on
  chips.onPick = () => { stop(); start(); cu.pulse(); };

  new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? start() : stop(); }, { threshold: 0.15 })
    .observe(document.querySelector('.hero'));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
