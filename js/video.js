// "How it's made": a 24-second looping film drawn on canvas, with real player
// controls (play/pause, scrub, keyboard). Six chapters, four seconds each.

import { t as tr } from './i18n.js?v=3';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR = 24, SEG = 4;
const CHAPTERS = [
  [tr('Песок'), tr('Всё начинается с обычного кварцевого песка.')],
  [tr('Слиток'), tr('Из расплава вытягивают кристалл чистого кремния.')],
  [tr('Пластина'), tr('Слиток режут на тонкие зеркальные пластины.')],
  [tr('Литография'), tr('Светом через маску на пластину переносят схему.')],
  [tr('Нарезка'), tr('Пластину разрезают на сотни отдельных кристаллов.')],
  [tr('Корпус'), tr('Кристалл ставят в корпус. Чип готов.')],
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t) => 1 - (1 - t) ** 3;
const rnd = (n) => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const COPPER = '#ff7426', PEACH = '#ffb26e';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

/* ---- scenes: (ctx, q 0..1, cx, cy, S) ---- */

function sand(ctx, q, cx, cy, S) {
  const base = cy + S * 0.42, spread = S * 0.62;
  const h = out(clamp(q / 0.9)) * S * 0.42;
  // the pile
  const g = ctx.createLinearGradient(0, base - h, 0, base);
  g.addColorStop(0, '#f1d9ad'); g.addColorStop(1, '#8a6337');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - spread, base);
  for (let i = 0; i <= 40; i++) {
    const x = -1 + (i / 40) * 2;
    ctx.lineTo(cx + x * spread, base - h * Math.exp(-(x * x) / 0.16));
  }
  ctx.closePath(); ctx.fill();
  // falling grains
  ctx.fillStyle = '#f6e3c0';
  for (let i = 0; i < 240; i++) {
    const t0 = rnd(i) * 0.75, f = clamp((q - t0) / 0.3);
    if (f <= 0 || f >= 1) continue;
    const x = cx + (rnd(i + 7) - 0.5) * S * 0.18 + (rnd(i + 3) - 0.5) * S * 0.6 * f * f * 0.4;
    const y = cy - S * 0.85 + f * f * (S * 1.25);
    ctx.globalAlpha = 0.5 + rnd(i + 1) * 0.5;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function cylinder(ctx, x, top, w, h, shine) {
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, '#2c2f34');
  g.addColorStop(clamp(0.25 + shine * 0.5 - 0.15), '#6f757d');
  g.addColorStop(clamp(0.25 + shine * 0.5), '#e2e6ec');
  g.addColorStop(clamp(0.25 + shine * 0.5 + 0.12), '#7d838c');
  g.addColorStop(1, '#22252a');
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, top, w, h);
  ctx.beginPath(); ctx.ellipse(x, top + h, w / 2, w * 0.14, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#9aa1aa';
  ctx.beginPath(); ctx.ellipse(x, top, w / 2, w * 0.14, 0, 0, Math.PI * 2); ctx.fill();
}

function ingot(ctx, q, cx, cy, S, t) {
  const base = cy + S * 0.45;
  // crucible of molten silicon
  const glow = ctx.createRadialGradient(cx, base, 0, cx, base, S * 0.55);
  glow.addColorStop(0, 'rgba(255,140,50,.55)'); glow.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = glow; ctx.fillRect(cx - S, base - S * 0.6, S * 2, S * 0.9);
  ctx.fillStyle = '#ff8a2b';
  ctx.beginPath(); ctx.ellipse(cx, base, S * 0.42, S * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, base, S * 0.46, S * 0.1, 0, 0, Math.PI); ctx.stroke();
  // pulled crystal
  const h = ease(clamp(q / 0.92)) * S * 0.95;
  const w = S * 0.3;
  ctx.strokeStyle = '#777'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy - S); ctx.lineTo(cx, base - h - 4); ctx.stroke();
  if (h > 4) cylinder(ctx, cx, base - h, w, h - S * 0.02, (t * 0.4) % 1);
}

function wafer(ctx, q, cx, cy, S) {
  // ingot lying down, a saw passes, the slice turns to face us
  const ly = cy - S * 0.1;
  const L = S * 1.1, R = S * 0.3;
  const slide = out(clamp(q / 0.35));
  ctx.save();
  ctx.globalAlpha = 1 - clamp((q - 0.55) / 0.3) * 0.75;
  const g = ctx.createLinearGradient(0, ly - R, 0, ly + R);
  g.addColorStop(0, '#30343a'); g.addColorStop(0.3, '#cfd4db'); g.addColorStop(0.45, '#757b84'); g.addColorStop(1, '#202227');
  ctx.fillStyle = g;
  ctx.fillRect(cx - L / 2 - S * 0.25, ly - R, L, R * 2);
  ctx.fillStyle = '#9aa1aa';
  ctx.beginPath(); ctx.ellipse(cx + L / 2 - S * 0.25, ly, R * 0.22, R, 0, 0, Math.PI * 2); ctx.fill();
  // saw blade
  const sx = cx + L / 2 - S * 0.25 - 6;
  ctx.strokeStyle = PEACH; ctx.lineWidth = 2; ctx.shadowColor = COPPER; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(sx, ly - R * 1.4 + slide * 0); ctx.lineTo(sx, ly - R * 1.4 + R * 2.8 * slide); ctx.stroke();
  ctx.restore();
  // the slice
  const f = ease(clamp((q - 0.3) / 0.6));
  if (f > 0) {
    const x = cx + L / 2 - S * 0.25 + f * (cx + S * 0.15 - (cx + L / 2 - S * 0.25));
    const rx = R * 0.22 + (S * 0.42 - R * 0.22) * f;
    const ry = R + (S * 0.42 - R) * f;
    disc(ctx, x, ly + f * S * 0.08, rx, ry, f);
  }
}

function disc(ctx, x, y, rx, ry, sheen) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2d33'; ctx.fill();
  ctx.clip();
  if (ctx.createConicGradient) {
    const c = ctx.createConicGradient(sheen * 2.2, x, y);
    ['#ff8a2b', '#ffd04a', '#33d1b0', '#2f5bff', '#8b4dff', '#ff4fa3', '#ff8a2b'].forEach((col, k, a) => c.addColorStop(k / (a.length - 1), col));
    ctx.globalAlpha = 0.28 * sheen; ctx.fillStyle = c; ctx.fill();
  }
  const l = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  l.addColorStop(0, 'rgba(255,255,255,.25)'); l.addColorStop(0.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,.12)');
  ctx.globalAlpha = 1; ctx.fillStyle = l; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
}

const GRID = 9;
function waferGrid(ctx, x, y, R, cellFn) {
  const cell = (R * 2) / GRID;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R - 2, 0, Math.PI * 2); ctx.clip();
  for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
    const px = x - R + c * cell, py = y - R + r * cell;
    const dx = px + cell / 2 - x, dy = py + cell / 2 - y;
    if (Math.hypot(dx, dy) > R - cell * 0.35) continue;
    cellFn(px, py, cell, r, c);
  }
  ctx.restore();
}

function pattern(ctx, px, py, cell, a) {
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(255,116,38,.18)';
  ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
  ctx.strokeStyle = COPPER; ctx.lineWidth = 1;
  const m = cell * 0.22;
  ctx.strokeRect(px + m, py + m, cell - 2 * m, cell - 2 * m);
  ctx.beginPath();
  ctx.moveTo(px + m, py + cell / 2); ctx.lineTo(px + cell - m, py + cell / 2);
  ctx.moveTo(px + cell / 2, py + m); ctx.lineTo(px + cell / 2, py + cell - m);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function litho(ctx, q, cx, cy, S) {
  const R = S * 0.42, wy = cy + S * 0.12;
  disc(ctx, cx, wy, R, R, 1);
  const scan = clamp(q / 0.85);
  const row = scan * GRID;
  waferGrid(ctx, cx, wy, R, (px, py, cell, r) => {
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.strokeRect(px, py, cell, cell);
    if (r < row) pattern(ctx, px, py, cell, clamp(row - r));
  });
  // lamp, mask and beam
  const by = wy - R + scan * R * 2;
  const top = cy - S * 0.92;
  ctx.fillStyle = 'rgba(160,190,255,.16)';
  ctx.beginPath();
  ctx.moveTo(cx - S * 0.08, top + 10); ctx.lineTo(cx + S * 0.08, top + 10);
  ctx.lineTo(cx + R * 0.95, by); ctx.lineTo(cx - R * 0.95, by); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,210,255,.9)'; ctx.shadowColor = '#9fb6ff'; ctx.shadowBlur = 20;
  ctx.fillRect(cx - R * 0.95, by - 1.5, R * 1.9, 3);
  ctx.shadowBlur = 0;
  rr(ctx, cx - S * 0.12, top, S * 0.24, 10, 3); ctx.fillStyle = '#d8deea'; ctx.fill();
  // mask plate
  const my = top + (by - top) * 0.35;
  rr(ctx, cx - S * 0.22, my - 5, S * 0.44, 10, 2); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
  ctx.fillStyle = 'rgba(255,178,110,.7)';
  for (let i = 0; i < 6; i++) ctx.fillRect(cx - S * 0.2 + i * S * 0.07, my - 2, S * 0.035, 4);
}

function dicing(ctx, q, cx, cy, S) {
  const R = S * 0.42, wy = cy + S * 0.12;
  const lift = ease(clamp((q - 0.45) / 0.5));
  ctx.globalAlpha = 1 - lift * 0.7;
  disc(ctx, cx, wy, R, R, 1);
  waferGrid(ctx, cx, wy, R, (px, py, cell, r, c) => {
    if (r === 4 && c === 4 && lift > 0) return;
    pattern(ctx, px, py, cell, 1 - lift * 0.7);
  });
  // saw cuts
  const cuts = clamp(q / 0.45) * (GRID + 1) * 2;
  const cell = (R * 2) / GRID;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, wy, R, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2;
  for (let k = 0; k < Math.min(cuts, (GRID + 1) * 2); k++) {
    const f = clamp(cuts - k);
    const i = k % (GRID + 1);
    ctx.beginPath();
    if (k < GRID + 1) { const y = wy - R + i * cell; ctx.moveTo(cx - R, y); ctx.lineTo(cx - R + 2 * R * f, y); }
    else { const x = cx - R + i * cell; ctx.moveTo(x, wy - R); ctx.lineTo(x, wy - R + 2 * R * f); }
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  if (lift > 0) {
    const s = 1 + lift * 3.2;
    const px = cx - R + 4 * cell, py = wy - R + 4 * cell;
    const ox = px + cell / 2, oy = py + cell / 2 - lift * S * 0.18;
    ctx.save();
    ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(-cell / 2, -cell / 2);
    ctx.shadowColor = 'rgba(255,116,38,.6)'; ctx.shadowBlur = 20 * lift;
    ctx.fillStyle = '#25282d'; ctx.fillRect(0, 0, cell, cell);
    ctx.shadowBlur = 0;
    pattern(ctx, 0, 0, cell, 1);
    ctx.restore();
  }
}

function packaging(ctx, q, cx, cy, S, t) {
  const P = S * 0.62, py = cy + S * 0.06;
  // package substrate and pins
  ctx.fillStyle = '#9a7a3a';
  const n = 9, gap = P / (n + 1);
  for (let i = 1; i <= n; i++) {
    ctx.fillRect(cx - P / 2 + i * gap - 2, py - P / 2 - 10, 4, 10);
    ctx.fillRect(cx - P / 2 + i * gap - 2, py + P / 2, 4, 10);
    ctx.fillRect(cx - P / 2 - 10, py - P / 2 + i * gap - 2, 10, 4);
    ctx.fillRect(cx + P / 2, py - P / 2 + i * gap - 2, 10, 4);
  }
  rr(ctx, cx - P / 2, py - P / 2, P, P, 8); ctx.fillStyle = '#121214'; ctx.fill();
  ctx.strokeStyle = '#2b2b2f'; ctx.lineWidth = 1.5; ctx.stroke();
  // die drops in
  const d = out(clamp(q / 0.4));
  const D = S * 0.24;
  const dy = py - S * 0.75 * (1 - d);
  ctx.fillStyle = '#25282d'; ctx.fillRect(cx - D / 2, dy - D / 2, D, D);
  pattern(ctx, cx - D / 2, dy - D / 2, D, 1);
  // lid slides on
  const lid = ease(clamp((q - 0.42) / 0.3));
  if (lid > 0) {
    const L = P * 0.74;
    ctx.save();
    ctx.globalAlpha = lid;
    rr(ctx, cx - L / 2 + (1 - lid) * S * 0.5, py - L / 2, L, L, 10);
    const g = ctx.createLinearGradient(cx - L / 2, py - L / 2, cx + L / 2, py + L / 2);
    g.addColorStop(0, '#3a3d43'); g.addColorStop(0.5, '#1c1e22'); g.addColorStop(1, '#2c2f34');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.font = `600 ${Math.round(S * 0.07)}px Onest, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('fromsand', cx + (1 - lid) * S * 0.5, py);
    ctx.restore();
  }
  // glint
  const gl = clamp((q - 0.72) / 0.25);
  if (gl > 0 && gl < 1) {
    ctx.save();
    rr(ctx, cx - P / 2, py - P / 2, P, P, 8); ctx.clip();
    const x = cx - P + gl * P * 2;
    const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,220,180,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - P, py - P, P * 2, P * 2);
    ctx.restore();
  }
  // halo once finished
  const halo = clamp((q - 0.7) / 0.3);
  if (halo > 0) {
    const r = ctx.createRadialGradient(cx, py, P * 0.4, cx, py, P * 1.1);
    r.addColorStop(0, `rgba(255,116,38,${0.18 * halo})`); r.addColorStop(1, 'rgba(255,116,38,0)');
    ctx.fillStyle = r; ctx.fillRect(cx - P * 1.2, py - P * 1.2, P * 2.4, P * 2.4);
  }
}

const SCENES = [sand, ingot, wafer, litho, dicing, packaging];

export function initVideo() {
  const root = document.querySelector('.player');
  const canvas = root.querySelector('.player-canvas');
  const ctx = canvas.getContext('2d');
  const btn = root.querySelector('.player-btn');
  const track = root.querySelector('.player-track');
  const fill = root.querySelector('.player-fill');
  const time = root.querySelector('.player-time');
  const chapEl = root.querySelector('.player-chapter');
  const subEl = root.querySelector('.player-sub');

  let W = 0, H = 0, dpr = 1;
  let t = reduce ? 22.5 : 0, playing = !reduce, inView = false, last = 0, raf = 0, chap = -1;

  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }

  const fmt = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // backdrop: a faint warm floor light
    const bg = ctx.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, Math.max(W, H) * 0.7);
    bg.addColorStop(0, '#16100c'); bg.addColorStop(1, '#050505');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const S = Math.min(W * 0.62, (H - 150) * 0.62);
    const cx = W / 2, cy = 52 + (H - 150) / 2 + S * 0.05;
    const idx = Math.min(5, Math.floor(t / SEG));
    const q = (t - idx * SEG) / SEG;
    const fadeIn = clamp(q / 0.08), fadeOut = 1 - clamp((q - 0.93) / 0.07);
    ctx.save();
    ctx.globalAlpha = idx === 0 ? fadeOut : idx === 5 ? fadeIn : Math.min(fadeIn, fadeOut);
    SCENES[idx](ctx, q, cx, cy, S, t);
    ctx.restore();

    fill.style.width = (t / DUR) * 100 + '%';
    time.textContent = `${fmt(t)} / 0:24`;
    track.setAttribute('aria-valuenow', Math.floor(t));
    if (idx !== chap) {
      chap = idx;
      chapEl.textContent = CHAPTERS[idx][0];
      subEl.textContent = CHAPTERS[idx][1];
      if (!reduce) subEl.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 400 });
    }
  }

  function loop(now) {
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    t = (t + dt) % DUR;
    draw();
    raf = playing && inView ? requestAnimationFrame(loop) : 0;
    if (!raf) last = 0;
  }
  const kick = () => { if (playing && inView && !raf) raf = requestAnimationFrame(loop); };

  function setPlaying(p) {
    playing = p;
    root.classList.toggle('paused', !p);
    btn.setAttribute('aria-label', p ? tr('Пауза') : tr('Смотреть'));
    kick();
  }
  btn.addEventListener('click', () => setPlaying(!playing));

  function seek(clientX) {
    const r = track.getBoundingClientRect();
    t = clamp((clientX - r.left) / r.width) * (DUR - 0.01);
    draw();
  }
  let drag = false;
  track.addEventListener('pointerdown', (e) => { drag = true; track.setPointerCapture(e.pointerId); seek(e.clientX); });
  track.addEventListener('pointermove', (e) => drag && seek(e.clientX));
  track.addEventListener('pointerup', () => { drag = false; });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { t = Math.min(DUR - 0.01, t + 2); draw(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { t = Math.max(0, t - 2); draw(); e.preventDefault(); }
    if (e.key === ' ') { setPlaying(!playing); e.preventDefault(); }
  });

  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; kick(); }).observe(root);
  document.fonts?.ready.then(draw);
  setPlaying(playing);
  size();
}
