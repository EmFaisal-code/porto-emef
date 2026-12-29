// ============================================================================
// BATCH 3 · 02. LIVE MINI-KURV — Interactive Cubic-Bezier Curve Sandbox
// Parametric Cubic-Bezier solver (supports overshoot!) + draggable P1/P2
// handles + real-time dual preview stage + derivative Speed Graph.
// ============================================================================

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function cubicBezierSolver(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  const sampleDerivY = (t) => (3 * ay * t + 2 * by) * t + cy;

  function solveT(x) {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) return t;
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-6) break;
      t = clamp(t - err / d, 0, 1);
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 12; i++) {
      const v = sampleX(t);
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) * 0.5;
    }
    return t;
  }

  return {
    at(x) {
      const t = solveT(clamp(x, 0, 1));
      return sampleY(t);
    },
    speedAt(x) {
      const t = solveT(clamp(x, 0, 1));
      const dx = Math.max(0.05, sampleDerivX(t));
      return sampleDerivY(t) / dx;
    },
  };
}

export function initMiniKurv(motion, hooks = {}) {
  const graphCanvas = document.getElementById('kurv-graph');
  const speedCanvas = document.getElementById('kurv-speed-canvas');
  const cssOut = document.getElementById('kurv-css-out');
  const copyBtn = document.getElementById('kurv-copy-btn');
  const replayBtn = document.getElementById('kurv-replay-btn');
  const puck = document.getElementById('kurv-puck');
  const ghost = document.getElementById('kurv-ghost');
  const scaleCard = document.getElementById('kurv-scale-card');
  const pctEl = document.getElementById('kurv-pct');
  const presetBtns = [...document.querySelectorAll('[data-curve]')];

  if (!graphCanvas || !speedCanvas) return null;
  const gCtx = graphCanvas.getContext('2d');
  const sCtx = speedCanvas.getContext('2d');

  let p1 = { x: 0.22, y: 1.0 };
  let p2 = { x: 0.36, y: 1.0 };
  let solver = cubicBezierSolver(p1.x, p1.y, p2.x, p2.y);

  let gw = 400, gh = 300, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let sw = 360, sh = 84;
  let dragging = null; // 'p1' | 'p2' | null

  // Coordinate mapping inside graphCanvas: allocates full [-0.65 .. 1.65] Y range inside canvas
  // so Overshoot Pop (1.56) and Elastic Anticipation (-0.55 / 1.55) handles are ALWAYS grabbable!
  function boxRect() {
    const padX = Math.max(36, gw * 0.11);
    const topSpace = gh * 0.30;    // room for y up to +1.65
    const botSpace = gh * 0.27;    // room for y down to -0.65
    return {
      x: padX,
      y: topSpace,
      w: Math.max(60, gw - padX * 2),
      h: Math.max(60, gh - topSpace - botSpace),
    };
  }
  const toScreen = (nx, ny) => {
    const b = boxRect();
    return { x: b.x + nx * b.w, y: b.y + (1 - ny) * b.h };
  };
  const fromScreen = (sx, sy) => {
    const b = boxRect();
    return {
      x: clamp((sx - b.x) / b.w, 0, 1),
      y: clamp(1 - (sy - b.y) / b.h, -0.60, 1.60),
    };
  };

  function updateFormula() {
    solver = cubicBezierSolver(p1.x, p1.y, p2.x, p2.y);
    if (cssOut) {
      cssOut.textContent = `cubic-bezier(${p1.x.toFixed(2)}, ${p1.y.toFixed(2)}, ${p2.x.toFixed(2)}, ${p2.y.toFixed(2)})`;
    }
  }

  function drawGraph(playheadT) {
    const dark = document.documentElement.dataset.theme === 'dark';
    const ink = dark ? '#EFE8DA' : '#062B8A';
    const accent = dark ? '#4E82FF' : '#1849C6';
    const grid = dark ? 'rgba(130, 168, 255, 0.14)' : 'rgba(6, 43, 138, 0.11)';
    const b = boxRect();

    gCtx.clearRect(0, 0, gw, gh);

    // 4x4 grid inside unit [0..1] box
    gCtx.strokeStyle = grid;
    gCtx.lineWidth = 1;
    gCtx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const gx = b.x + (i / 4) * b.w;
      const gy = b.y + (i / 4) * b.h;
      gCtx.moveTo(gx, b.y); gCtx.lineTo(gx, b.y + b.h);
      gCtx.moveTo(b.x, gy); gCtx.lineTo(b.x + b.w, gy);
    }
    gCtx.stroke();

    // Linear diagonal reference
    gCtx.save();
    gCtx.setLineDash([4, 4]);
    gCtx.strokeStyle = dark ? 'rgba(239, 232, 218, 0.2)' : 'rgba(6, 43, 138, 0.2)';
    gCtx.beginPath();
    gCtx.moveTo(b.x, b.y + b.h);
    gCtx.lineTo(b.x + b.w, b.y);
    gCtx.stroke();
    gCtx.restore();

    const s0 = toScreen(0, 0);
    const s1 = toScreen(p1.x, p1.y);
    const s2 = toScreen(p2.x, p2.y);
    const s3 = toScreen(1, 1);

    // Tangent handle arms
    gCtx.strokeStyle = accent;
    gCtx.lineWidth = 1.8;
    gCtx.beginPath();
    gCtx.moveTo(s0.x, s0.y); gCtx.lineTo(s1.x, s1.y);
    gCtx.moveTo(s3.x, s3.y); gCtx.lineTo(s2.x, s2.y);
    gCtx.stroke();

    // Main Bezier curve
    gCtx.strokeStyle = ink;
    gCtx.lineWidth = 3.2;
    gCtx.lineCap = 'round';
    gCtx.beginPath();
    gCtx.moveTo(s0.x, s0.y);
    gCtx.bezierCurveTo(s1.x, s1.y, s2.x, s2.y, s3.x, s3.y);
    gCtx.stroke();

    // Live playhead dot riding the curve
    const py = solver.at(playheadT);
    const sp = toScreen(playheadT, py);
    gCtx.beginPath();
    gCtx.arc(sp.x, sp.y, 5.5, 0, Math.PI * 2);
    gCtx.fillStyle = accent;
    gCtx.fill();

    // Fixed anchor diamonds at (0,0) and (1,1)
    for (const pt of [s0, s3]) {
      gCtx.fillStyle = ink;
      gCtx.beginPath();
      gCtx.moveTo(pt.x, pt.y - 6); gCtx.lineTo(pt.x + 6, pt.y);
      gCtx.lineTo(pt.x, pt.y + 6); gCtx.lineTo(pt.x - 6, pt.y);
      gCtx.closePath();
      gCtx.fill();
    }

    // Draggable circular handles P1 & P2
    for (const [key, pt] of [['p1', s1], ['p2', s2]]) {
      gCtx.beginPath();
      gCtx.arc(pt.x, pt.y, dragging === key ? 11 : 9, 0, Math.PI * 2);
      gCtx.fillStyle = accent;
      gCtx.fill();
      gCtx.lineWidth = 2.5;
      gCtx.strokeStyle = dark ? '#090E1C' : '#F6F1E7';
      gCtx.stroke();
    }
  }

  function drawSpeedGraph(playheadT) {
    const dark = document.documentElement.dataset.theme === 'dark';
    const accent = dark ? '#4E82FF' : '#1849C6';
    const ink = dark ? '#EFE8DA' : '#062B8A';
    sCtx.clearRect(0, 0, sw, sh);

    const steps = 64;
    const vals = [];
    let maxV = 1.5;
    for (let i = 0; i <= steps; i++) {
      const v = Math.abs(solver.speedAt(i / steps));
      vals.push(v);
      if (v > maxV) maxV = v;
    }

    sCtx.beginPath();
    sCtx.moveTo(0, sh - 6);
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * sw;
      const y = sh - 6 - (vals[i] / maxV) * (sh - 16);
      sCtx.lineTo(x, y);
    }
    sCtx.lineTo(sw, sh - 6);
    sCtx.closePath();
    sCtx.fillStyle = dark ? 'rgba(78, 130, 255, 0.2)' : 'rgba(6, 43, 138, 0.14)';
    sCtx.fill();

    sCtx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * sw;
      const y = sh - 6 - (vals[i] / maxV) * (sh - 16);
      if (i === 0) sCtx.moveTo(x, y);
      else sCtx.lineTo(x, y);
    }
    sCtx.strokeStyle = accent;
    sCtx.lineWidth = 2;
    sCtx.stroke();

    // Vertical playhead marker
    const hx = playheadT * sw;
    sCtx.strokeStyle = ink;
    sCtx.lineWidth = 1.5;
    sCtx.beginPath();
    sCtx.moveTo(hx, 4); sCtx.lineTo(hx, sh - 4);
    sCtx.stroke();
  }

  let visible = false, rafId = 0, cycleClock = 0, prev = 0;

  function renderAt(t) {
    const eased = solver.at(t);
    drawGraph(t);
    drawSpeedGraph(t);

    if (puck && puck.parentElement) {
      const trackW = Math.max(40, puck.parentElement.clientWidth - 98);
      puck.style.transform = `translate3d(${(eased * trackW).toFixed(1)}px, 0, 0) rotate(${(eased * 180).toFixed(1)}deg)`;
      if (ghost) ghost.style.transform = `translate3d(${(t * trackW).toFixed(1)}px, 0, 0)`;
    }
    if (scaleCard) {
      const sc = 0.86 + eased * 0.24;
      scaleCard.style.transform = `scale(${sc.toFixed(3)})`;
    }
    if (pctEl) pctEl.textContent = `${Math.round(eased * 100)}%`;
  }

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    cycleClock = (cycleClock + dt) % 2.2;
    // 1.3s active travel + 0.9s hold/pause so easing is crystal clear
    const t = cycleClock < 1.3 ? cycleClock / 1.3 : 1.0;
    renderAt(t);
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    } else if (!motion.ok) {
      renderAt(0.5);
    }
  }

  function resize() {
    const gr = graphCanvas.getBoundingClientRect();
    if (gr.width && gr.height) {
      gw = gr.width; gh = gr.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      graphCanvas.width = Math.round(gw * dpr);
      graphCanvas.height = Math.round(gh * dpr);
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const sr = speedCanvas.getBoundingClientRect();
    if (sr.width && sr.height) {
      sw = sr.width; sh = sr.height;
      speedCanvas.width = Math.round(sw * dpr);
      speedCanvas.height = Math.round(sh * dpr);
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    renderAt(motion.ok ? Math.min(1, cycleClock / 1.3) : 0.5);
  }

  function pointerCoords(e) {
    const r = graphCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  graphCanvas.addEventListener('pointerdown', (e) => {
    const pt = pointerCoords(e);
    const s1 = toScreen(p1.x, p1.y);
    const s2 = toScreen(p2.x, p2.y);
    const d1 = Math.hypot(pt.x - s1.x, pt.y - s1.y);
    const d2 = Math.hypot(pt.x - s2.x, pt.y - s2.y);
    if (d1 < 26 || d2 < 26) {
      dragging = d1 <= d2 ? 'p1' : 'p2';
      graphCanvas.setPointerCapture(e.pointerId);
      presetBtns.forEach((b) => b.classList.remove('is-active'));
    }
  });

  graphCanvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const pt = pointerCoords(e);
    const norm = fromScreen(pt.x, pt.y);
    if (dragging === 'p1') p1 = norm;
    else p2 = norm;
    updateFormula();
    renderAt(Math.min(1, cycleClock / 1.3));
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = null;
    cycleClock = 0;
    kick();
  };
  graphCanvas.addEventListener('pointerup', endDrag);
  graphCanvas.addEventListener('pointercancel', endDrag);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nums = (btn.getAttribute('data-curve') || '').split(',').map(Number);
      if (nums.length !== 4) return;
      p1 = { x: nums[0], y: nums[1] };
      p2 = { x: nums[2], y: nums[3] };
      presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateFormula();
      cycleClock = 0;
      renderAt(0);
      kick();
    });
  });

  replayBtn?.addEventListener('click', () => { cycleClock = 0; kick(); });
  copyBtn?.addEventListener('click', async () => {
    const val = cssOut?.textContent || '';
    try {
      await navigator.clipboard?.writeText(val);
      copyBtn.textContent = 'Tersalin!';
      window.setTimeout(() => { copyBtn.textContent = 'Salin CSS'; }, 1400);
    } catch (_) {}
  });

  updateFormula();
  resize();
  new ResizeObserver(resize).observe(graphCanvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(graphCanvas);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return { redraw: () => renderAt(0.5) };
}
