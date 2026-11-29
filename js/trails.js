// Scroll story (race-car pin): a chip streaks across the screen, sheds its
// calculations and leaves a spectral light trail. The trail writes each
// chapter heading; then the description and a game screenshot settle in.
// Everything is a pure function of scroll position, so scrolling back works.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const rnd = (n) => { const x = Math.sin(n * 78.233 + 12.9898) * 43758.5453; return x - Math.floor(x); };

// top-to-bottom order of the trail bands, as in the reference
const BANDS = ['#33d1b0', '#ffd04a', '#ff8a2b', '#ff4a2a', '#ff4fa3', '#8b4dff', '#2f5bff'];

const TOKENS = [
  ['Base', 'Pro', 'Max', '5.0 GHz', '95 °C', '3 nm', 'yield 85%', 'L2 32 MB', '41.6 TOPS', 'throttle', 'fp64', 'bench ✓'],
  ['LGA', 'octo lid', 'bare die', 'chiplets', 'nickel', 'teal PCB', 'model 9', 'model 7', 'model 5', 'e4', '© FROMSAND', 'binning'],
  ['3 fans', '24 GB', 'RGB', 'OLED', '120 Hz', 'backplate', 'liquid', '17″', 'autopilot', 'PCIe x16', 'batch 5 000', 'Volt 1'],
  ['hire', 'contract', '+$321K', 'fab #1', 'share 21%', 'rep 64', 'Q3 ↑', 'vendor', 'rival HX-140', 'office L3', 'margin 41%', 'new line'],
];

export function initTrails() {
  const section = document.querySelector('.trails');
  const glow = section.querySelector('.trail-glow');
  const crisp = section.querySelector('.trail-crisp');
  const gctx = glow.getContext('2d');
  const cctx = crisp.getContext('2d');
  const chapters = [...section.querySelectorAll('.chapter')];
  const index = [...section.querySelectorAll('.trail-index li')];
  let W = 0, H = 0, dpr = 1, queued = false, mobile = false;

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = glow.clientWidth; H = glow.clientHeight;
    mobile = W < 700;
    // the blurred layer can be low-res, nobody sees its pixels
    glow.width = Math.round(W * 0.5); glow.height = Math.round(H * 0.5);
    crisp.width = Math.round(W * dpr); crisp.height = Math.round(H * dpr);
    render();
  }

  // quadratic bezier helpers
  const bez = (p, t) => {
    const u = 1 - t;
    return [u * u * p[0][0] + 2 * u * t * p[1][0] + t * t * p[2][0], u * u * p[0][1] + 2 * u * t * p[1][1] + t * t * p[2][1]];
  };
  const tan = (p, t) => {
    const dx = 2 * (1 - t) * (p[1][0] - p[0][0]) + 2 * t * (p[2][0] - p[1][0]);
    const dy = 2 * (1 - t) * (p[1][1] - p[0][1]) + 2 * t * (p[2][1] - p[1][1]);
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };

  function pathFor(ch, dir) {
    const h = ch.querySelector('.trail-text');
    const r = h.getBoundingClientRect();
    const sr = section.querySelector('.trails-sticky').getBoundingClientRect();
    // pass just under the heading, like an underline of light
    const mx = r.left - sr.left + r.width / 2, my = r.top - sr.top + r.height * 0.78;
    let S = [-0.18 * W, my + H * 0.36], E = [1.18 * W, my - H * 0.42];
    if (dir < 0) { S = [1.18 * W, my + H * 0.36]; E = [-0.18 * W, my - H * 0.42]; }
    const C = [2 * mx - (S[0] + E[0]) / 2, 2 * my - (S[1] + E[1]) / 2];
    return { p: [S, C, E], rect: { left: r.left - sr.left, width: r.width } };
  }

  function drawTrail(path, tc, alpha) {
    const segs = 46;
    const wMax = (mobile ? 150 : 270);
    const sx = glow.width / W;
    gctx.save();
    gctx.scale(sx, sx);
    gctx.globalCompositeOperation = 'lighter';
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * tc;
      const [x, y] = bez(path, t);
      const [tx, ty] = tan(path, t);
      const along = i / segs; // 0 tail .. 1 chip
      const w = 14 + wMax * Math.pow(1 - along, 0.85) * Math.min(1, tc * 3);
      pts.push({ x, y, nx: -ty, ny: tx, w, a: Math.pow(along, 0.7) });
    }
    BANDS.forEach((col, b) => {
      const off = (b - (BANDS.length - 1) / 2) / BANDS.length;
      gctx.fillStyle = col;
      for (let i = 0; i < segs; i++) {
        const A = pts[i], B = pts[i + 1];
        const oa = off * A.w, ob = off * B.w, ha = (A.w / BANDS.length) * 0.9, hb = (B.w / BANDS.length) * 0.9;
        gctx.globalAlpha = alpha * (0.15 + 0.85 * B.a) * 0.75;
        gctx.beginPath();
        gctx.moveTo(A.x + A.nx * (oa - ha), A.y + A.ny * (oa - ha));
        gctx.lineTo(B.x + B.nx * (ob - hb), B.y + B.ny * (ob - hb));
        gctx.lineTo(B.x + B.nx * (ob + hb), B.y + B.ny * (ob + hb));
        gctx.lineTo(A.x + A.nx * (oa + ha), A.y + A.ny * (oa + ha));
        gctx.closePath();
        gctx.fill();
      }
    });
    // floor spill, a wide faint violet wash below the trail
    gctx.fillStyle = '#4b3bd6';
    for (let i = 0; i < segs; i += 2) {
      const A = pts[i], B = pts[Math.min(segs, i + 2)];
      gctx.globalAlpha = alpha * 0.16 * B.a;
      const o = A.w * 0.75;
      gctx.beginPath();
      gctx.moveTo(A.x + A.nx * o, A.y + A.ny * o);
      gctx.lineTo(B.x + B.nx * o, B.y + B.ny * o);
      gctx.lineTo(B.x + B.nx * (o + B.w * 0.8), B.y + B.ny * (o + B.w * 0.8));
      gctx.lineTo(A.x + A.nx * (o + A.w * 0.8), A.y + A.ny * (o + A.w * 0.8));
      gctx.fill();
    }
    // hot core right behind the chip
    const k0 = Math.floor(segs * 0.72);
    gctx.fillStyle = '#fff1c9';
    for (let i = k0; i < segs; i++) {
      const A = pts[i], B = pts[i + 1];
      gctx.globalAlpha = alpha * ((i - k0) / (segs - k0)) * 0.9;
      gctx.beginPath();
      gctx.moveTo(A.x - A.nx * 5, A.y - A.ny * 5); gctx.lineTo(B.x - B.nx * 5, B.y - B.ny * 5);
      gctx.lineTo(B.x + B.nx * 5, B.y + B.ny * 5); gctx.lineTo(A.x + A.nx * 5, A.y + A.ny * 5);
      gctx.fill();
    }
    gctx.restore();
  }

  function drawChip(x, y, angle, alpha) {
    cctx.save();
    cctx.globalAlpha = alpha;
    cctx.translate(x, y);
    cctx.rotate(angle);
    const s = mobile ? 16 : 22;
    cctx.shadowColor = '#ffb26e'; cctx.shadowBlur = 30;
    cctx.fillStyle = '#ffe7c9';
    for (let i = -2; i <= 2; i++) {
      cctx.fillRect(i * s * 0.36 - 1, -s - 5, 2, 5); cctx.fillRect(i * s * 0.36 - 1, s, 2, 5);
      cctx.fillRect(-s - 5, i * s * 0.36 - 1, 5, 2); cctx.fillRect(s, i * s * 0.36 - 1, 5, 2);
    }
    cctx.beginPath(); cctx.roundRect(-s, -s, s * 2, s * 2, 4);
    cctx.fillStyle = '#0a0a0a'; cctx.fill();
    cctx.shadowBlur = 0;
    cctx.lineWidth = 1.5; cctx.strokeStyle = '#ffb26e'; cctx.stroke();
    cctx.fillStyle = '#ff7426';
    cctx.fillRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
    cctx.restore();
  }

  function drawCalcs(i, path, q, tc, alpha) {
    const n = mobile ? 26 : 48;
    const words = TOKENS[i];
    cctx.font = `400 ${mobile ? 9 : 11}px "Martian Mono", ui-monospace, monospace`;
    cctx.textBaseline = 'middle';
    for (let j = 0; j < n; j++) {
      const seed = i * 1000 + j;
      const born = (j / n) * 0.55;
      if (q < born) break;
      const pb = ease(clamp(born / 0.55));
      const [x, y] = bez(path, pb);
      const [tx, ty] = tan(path, pb);
      const age = q - born;
      const spread = (rnd(seed) - 0.5) * (mobile ? 140 : 240) * Math.min(1, pb * 4 + 0.2);
      const drift = age * (40 + rnd(seed + 2) * 90);
      const px = x - ty * spread - tx * drift;
      const py = y + tx * spread - ty * drift - age * 18;
      const fade = clamp(age / 0.02) * Math.max(0.22, Math.exp(-age / 0.22));
      cctx.globalAlpha = alpha * fade * (0.55 + rnd(seed + 5) * 0.45);
      cctx.fillStyle = BANDS[Math.floor(rnd(seed + 9) * BANDS.length)];
      cctx.fillText(words[Math.floor(rnd(seed + 4) * words.length)], px, py);
    }
    cctx.globalAlpha = 1;
  }

  function render() {
    queued = false;
    const r = section.getBoundingClientRect();
    // start while the section is still sliding in, so it never sits empty
    const lead = innerHeight * 0.55;
    const P = clamp((lead - r.top) / (r.height - innerHeight + lead));
    gctx.setTransform(1, 0, 0, 1, 0, 0);
    gctx.clearRect(0, 0, glow.width, glow.height);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.clearRect(0, 0, W, H);

    const n = chapters.length;
    chapters.forEach((ch, i) => {
      const last = i === n - 1;
      // a short dark lead-in before the first chip so the pin catches first
      const q = clamp(P * n - i);
      const live = q > 0 && (q < 1 || last);
      ch.classList.toggle('live', live);
      index[i]?.classList.toggle('on', live && q < (last ? 1.01 : 0.97));
      if (!live) return;

      const dir = Number(ch.dataset.dir);
      const { p, rect } = pathFor(ch, dir);
      const travel = clamp(q / 0.55);
      const tc = Math.max(0.001, ease(travel));
      const fadeOut = last ? 1 : 1 - clamp((q - 0.86) / 0.12);
      const trailA = (travel < 1 ? 1 : 1 - clamp((q - 0.55) / 0.25) * 0.5) * fadeOut;

      drawTrail(p, tc, trailA);
      drawCalcs(i, p, q, tc, fadeOut);
      if (travel < 1) {
        const [x, y] = bez(p, tc);
        const [tx, ty] = tan(p, tc);
        drawChip(x, y, Math.atan2(ty, tx), 1);
      }

      // the trail writes the heading as the chip passes it
      const [cx] = bez(p, tc);
      const f = dir > 0 ? (cx - rect.left) / rect.width : (rect.left + rect.width - cx) / rect.width;
      const reveal = travel >= 1 ? 1 : clamp(f * 1.04);
      ch.style.setProperty('--reveal', (reveal * 100).toFixed(2) + '%');
      ch.style.setProperty('--settle', clamp((q - 0.5) / 0.22).toFixed(3));
      ch.style.setProperty('--body', clamp((q - 0.42) / 0.16).toFixed(3));
      ch.style.setProperty('--shot', clamp((q - 0.5) / 0.18).toFixed(3));
      ch.style.opacity = fadeOut.toFixed(3);
    });
  }

  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };
  addEventListener('scroll', queue, { passive: true });
  new ResizeObserver(size).observe(glow);
  document.fonts?.ready.then(render);
  size();
}
