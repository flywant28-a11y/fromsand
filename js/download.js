// Download (soul pin): light pours out of the word and fans down the screen
// as you scroll. Plus the platform switch, file check and odometer numbers.

import { t as tr } from './i18n.js?v=4';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (n) => { const x = Math.sin(n * 41.17 + 7.31) * 43758.5453; return x - Math.floor(x); };

function streams() {
  const section = document.querySelector('.download');
  const canvas = section.querySelector('.streams');
  const word = section.querySelector('.dl-solid');
  const sticky = section.querySelector('.dl-sticky');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, g = 0, inView = false, raf = 0;
  const t0 = performance.now();

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * 0.6); canvas.height = Math.round(H * 0.6);
  }

  function draw() {
    const time = (performance.now() - t0) / 1000;
    const s = canvas.width / W;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const wr = word.getBoundingClientRect();
    const sr = sticky.getBoundingClientRect();
    const left = wr.left - sr.left, top = wr.top - sr.top;
    const y0 = top + wr.height * 0.74;
    const cx = left + wr.width / 2;
    const N = W < 700 ? 13 : 20;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const x0 = left + wr.width * (0.06 + 0.88 * (i + 0.5) / N) + (rnd(i) - 0.5) * 10;
      const k = (x0 - cx) / (wr.width / 2); // -1 .. 1
      const ex = cx + (x0 - cx) * (2.4 + rnd(i + 3)) + (rnd(i + 5) - 0.5) * 80;
      const ey = H + 60;
      const c1 = [x0, y0 + (ey - y0) * 0.38];
      const c2 = [ex, y0 + (ey - y0) * 0.55];
      const wMax = (W < 700 ? 26 : 52) * (0.6 + rnd(i + 8) * 0.7);
      const grad = ctx.createLinearGradient(0, y0, 0, ey);
      const warm = 1 - Math.abs(k); // centre streams run warmer, like the reference
      grad.addColorStop(0, 'rgba(255,245,235,.95)');
      grad.addColorStop(0.08 + warm * 0.1, 'rgba(255,170,90,.9)');
      grad.addColorStop(0.3 + warm * 0.2, 'rgba(255,79,163,.85)');
      grad.addColorStop(0.62, 'rgba(160,70,255,.8)');
      grad.addColorStop(1, 'rgba(70,20,150,0)');
      ctx.fillStyle = grad;

      // sample the curve up to the grown length
      const len = clamp(g * 1.15 - rnd(i + 11) * 0.15);
      if (len <= 0) continue;
      const L = [], R = [];
      const steps = 36;
      for (let j = 0; j <= steps; j++) {
        const t = (j / steps) * len, u = 1 - t;
        const x = u * u * u * x0 + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * ex;
        const y = u * u * u * y0 + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * ey;
        const dx = 3 * u * u * (c1[0] - x0) + 6 * u * t * (c2[0] - c1[0]) + 3 * t * t * (ex - c2[0]);
        const dy = 3 * u * u * (c1[1] - y0) + 6 * u * t * (c2[1] - c1[1]) + 3 * t * t * (ey - c2[1]);
        const l = Math.hypot(dx, dy) || 1;
        // width swells, plus a slow pulse running downward
        const pulse = reduce ? 0 : 0.18 * Math.sin(t * 9 - time * 2.4 + i);
        const w = (3 + wMax * Math.pow(t, 0.8)) * (1 + pulse) / 2;
        L.push([x - (dy / l) * w, y + (dx / l) * w]);
        R.push([x + (dy / l) * w, y - (dx / l) * w]);
      }
      ctx.beginPath();
      ctx.moveTo(L[0][0], L[0][1]);
      L.forEach(([x, y]) => ctx.lineTo(x, y));
      for (let j = R.length - 1; j >= 0; j--) ctx.lineTo(R[j][0], R[j][1]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function progress() {
    const r = section.getBoundingClientRect();
    g = clamp((innerHeight * 0.75 - r.top) / (innerHeight * 1.05));
    section.style.setProperty('--melt', (1.4 + g * 1.8).toFixed(3));
  }

  function loop() {
    progress(); draw();
    raf = inView && !reduce ? requestAnimationFrame(loop) : 0;
  }

  size();
  new ResizeObserver(() => { size(); progress(); draw(); }).observe(canvas);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView && !raf) loop();
  }).observe(sticky);
  if (reduce) addEventListener('scroll', () => { progress(); draw(); }, { passive: true });
  document.fonts?.ready.then(() => { progress(); draw(); });
}

// builds live in GitHub Releases; "latest/download" always points at the newest one
const RELEASES = 'https://github.com/flywant28-a11y/fromsand/releases/latest/download/';
const BUILDS = {
  win: { file: 'fromsand-windows.zip', info: tr('версия 1.2.1, 45 МБ, Windows 10 или 11, 64 бит'), label: 'Download for Windows' },
  mac: { file: 'fromsand-mac.zip', info: tr('версия 1.2.1, 64 МБ, macOS 11 и новее, Apple Silicon и Intel'), label: 'Download for macOS' },
};

function platform() {
  const tabs = [...document.querySelectorAll('.seg button')];
  const name = document.querySelector('.file-name');
  const info = document.querySelector('.file-info');
  const btn = document.querySelector('.dl-btn');
  const status = document.querySelector('.dl-status');
  const lists = [...document.querySelectorAll('.steps')];

  function pick(os) {
    const b = BUILDS[os];
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.os === os)));
    name.textContent = b.file; info.textContent = b.info;
    btn.textContent = b.label; btn.href = RELEASES + b.file;
    lists.forEach((l) => { l.hidden = l.dataset.os !== os; });
    status.textContent = '';
  }
  tabs.forEach((t) => t.addEventListener('click', () => pick(t.dataset.os)));
  if (/Mac/i.test(navigator.platform || navigator.userAgent)) pick('mac');

  // GitHub serves the file from another origin, so no HEAD probe: just say it started
  btn.addEventListener('click', () => {
    status.textContent = tr('Скачивание началось. Если не пошло, открой страницу релизов на GitHub.');
  });
}

function odometers() {
  const els = [...document.querySelectorAll('.odo')];
  els.forEach((el) => {
    const v = el.dataset.value;
    const parts = [];
    if (el.dataset.prefix) parts.push(`<span class="fix">${el.dataset.prefix}</span>`);
    [...v].forEach(() => {
      let col = '<span class="col">';
      for (let n = 0; n < 20; n++) col += `<span>${n % 10}</span>`;
      parts.push(col + '</span>');
    });
    if (el.dataset.suffix) parts.push(`<span class="fix">${el.dataset.suffix.replace(' ', ' ')}</span>`);
    el.innerHTML = parts.join('');
    el.setAttribute('aria-label', (el.dataset.prefix || '') + v + (el.dataset.suffix || ''));
  });
  const roll = (el) => {
    [...el.querySelectorAll('.col')].forEach((c, k) => {
      const d = Number(el.dataset.value[k]);
      c.style.transitionDelay = `${k * 120}ms`;
      c.style.transform = `translateY(${-(10 + d) * 1.2}em)`;
    });
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { roll(e.target); io.unobserve(e.target); }
  }), { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
}

function copyButtons() {
  document.querySelectorAll('.copy').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = tr('Скопировано'); }
    catch { b.textContent = tr('Выдели и скопируй'); }
    setTimeout(() => { b.textContent = tr('Скопировать'); }, 1800);
  }));
}

export function initDownload() {
  copyButtons();
  streams();
  platform();
  odometers();
}
