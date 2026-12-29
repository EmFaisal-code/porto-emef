// ============================================================================
// EmEF Production Live Mini-Kurv inside #kurv card (0 WebGL · Canvas 2D)
// Analytical parametric Speed Graph (160 samples + quadratic smoothing),
// smooth spring preset morphing, generous Elastic/Overshoot headroom,
// and synchronized live tracer dots on both graphs.
// ============================================================================

function cubicVal(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

function cubicDeriv(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return 3 * u * u * (p1 - p0) + 6 * u * t * (p2 - p1) + 3 * t * t * (p3 - p2);
}

function solveTForX(x1, x2, x) {
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 16; i++) {
    t = 0.5 * (lo + hi);
    const est = cubicVal(0, x1, x2, 1, t);
    if (est < x) lo = t;
    else hi = t;
  }
  return t;
}

function sampleSmoothSpeed(x1, y1, x2, y2, count) {
  const pts = [];
  let maxSp = 0.05;
  for (let i = 0; i <= count; i++) {
    const x = i / count;
    const t = solveTForX(x1, x2, x);
    const dxdt = Math.max(0.055, cubicDeriv(0, x1, x2, 1, t));
    const dydt = cubicDeriv(0, y1, y2, 1, t);
    // Soft-clamped true analytical instantaneous speed |dy/dx|
    const raw = Math.abs(dydt) / dxdt;
    const sp = raw / (1 + raw * 0.08);
    pts.push({ x, sp });
    if (sp > maxSp) maxSp = sp;
  }
  // Light 2-pass Gaussian smoothing kernel so inflection corners remain velvety smooth
  for (let pass = 0; pass < 2; pass++) {
    const prev = pts.map((p) => p.sp);
    for (let i = 1; i < count; i++) {
      pts[i].sp = prev[i - 1] * 0.25 + prev[i] * 0.5 + prev[i + 1] * 0.25;
    }
  }
  maxSp = Math.max(0.05, ...pts.map((p) => p.sp));
  return { pts, maxSp };
}

function strokeSmoothPath(ctx, coords) {
  if (coords.length < 2) return;
  ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length - 1; i++) {
    const midX = (coords[i].x + coords[i + 1].x) * 0.5;
    const midY = (coords[i].y + coords[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(coords[i].x, coords[i].y, midX, midY);
  }
  const last = coords[coords.length - 1];
  ctx.lineTo(last.x, last.y);
}

export function initMiniKurv(state) {
  const shotPanel = document.getElementById('kurv-shot-panel');
  const livePanel = document.getElementById('kurv-live-panel');
  const modeBtns = Array.from(document.querySelectorAll('[data-kurv-view]'));
  const graphCanvas = document.getElementById('mk-graph');
  const speedCanvas = document.getElementById('mk-speed');
  const ballEl = document.getElementById('mk-ball');
  const cssOut = document.getElementById('mk-css-out');
  const replayBtn = document.getElementById('mk-replay');
  const copyBtn = document.getElementById('mk-copy');
  const presetBtns = Array.from(document.querySelectorAll('[data-mk-curve]'));

  if (!shotPanel || !livePanel || !graphCanvas || !speedCanvas) {
    return { setMotion() {}, setTheme() {} };
  }

  const gCtx = graphCanvas.getContext('2d');
  const sCtx = speedCanvas.getContext('2d');
  if (!gCtx || !sCtx) return { setMotion() {}, setTheme() {} };

  // Current & target handle values (spring-morphed when clicking presets!)
  let x1 = 0.22, y1 = 1.0, x2 = 0.36, y2 = 1.0;
  let tx1 = 0.22, ty1 = 1.0, tx2 = 0.36, ty2 = 1.0;
  let activeHandle = 0; // 0 none, 1 P1, 2 P2
  let hoverHandle = 0;
  let gw = 260, gh = 248, sw = 200, sh = 86;
  let animT = 0;
  let animStart = performance.now();
  let rafId = 0;
  let isLiveOpen = false;

  // Generous top & bottom headroom so Elastic (-0.55..1.55) & Overshoot (1.56) sit comfortably inside
  function boxRect() {
    const padX = 24;
    const topSpace = Math.max(60, Math.round(gh * 0.32));
    const botSpace = Math.max(58, Math.round(gh * 0.31));
    return {
      x: padX,
      y: topSpace,
      w: Math.max(60, gw - padX * 2),
      h: Math.max(50, gh - topSpace - botSpace),
    };
  }

  function toPx(nx, ny) {
    const b = boxRect();
    return { x: b.x + nx * b.w, y: b.y + (1 - ny) * b.h };
  }

  function fromPx(px, py) {
    const b = boxRect();
    return {
      x: Math.max(0, Math.min(1, (px - b.x) / b.w)),
      y: Math.max(-0.62, Math.min(1.62, 1 - (py - b.y) / b.h)),
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const gr = graphCanvas.getBoundingClientRect();
    if (gr.width > 10 && gr.height > 10) {
      gw = Math.round(gr.width);
      gh = Math.round(gr.height);
      graphCanvas.width = Math.round(gw * dpr);
      graphCanvas.height = Math.round(gh * dpr);
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const sr = speedCanvas.getBoundingClientRect();
    if (sr.width > 10 && sr.height > 10) {
      sw = Math.round(sr.width);
      sh = Math.round(sr.height);
      speedCanvas.width = Math.round(sw * dpr);
      speedCanvas.height = Math.round(sh * dpr);
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    drawAll();
  }

  function drawAll() {
    const dark = state.dark;
    const ink = dark ? '#70B8FF' : '#062B8A';
    const inkGlow = dark ? 'rgba(112, 184, 255, 0.28)' : 'rgba(6, 43, 138, 0.18)';
    const inkSoft = dark ? 'rgba(112, 184, 255, 0.42)' : 'rgba(6, 43, 138, 0.28)';
    const gridCol = dark ? 'rgba(180, 204, 245, 0.12)' : 'rgba(6, 43, 138, 0.11)';
    const bgCol = dark ? '#090E1C' : '#ECE4D5';
    const dotHighlight = dark ? '#F5EFE4' : '#041B5C';

    // =========================================================================
    // 1. Cubic-Bezier Curve Graph (#mk-graph)
    // =========================================================================
    gCtx.clearRect(0, 0, gw, gh);
    gCtx.fillStyle = bgCol;
    gCtx.fillRect(0, 0, gw, gh);

    const b = boxRect();
    gCtx.strokeStyle = gridCol;
    gCtx.lineWidth = 1;
    gCtx.strokeRect(Math.round(b.x) + 0.5, Math.round(b.y) + 0.5, Math.round(b.w), Math.round(b.h));
    for (let i = 1; i < 4; i++) {
      const gx = Math.round(b.x + (b.w * i) / 4) + 0.5;
      const gy = Math.round(b.y + (b.h * i) / 4) + 0.5;
      gCtx.beginPath();
      gCtx.moveTo(gx, b.y); gCtx.lineTo(gx, b.y + b.h);
      gCtx.moveTo(b.x, gy); gCtx.lineTo(b.x + b.w, gy);
      gCtx.stroke();
    }

    const p0 = toPx(0, 0), p1 = toPx(x1, y1), p2 = toPx(x2, y2), p3 = toPx(1, 1);

    // Linear diagonal reference
    gCtx.setLineDash([4, 4]);
    gCtx.strokeStyle = gridCol;
    gCtx.beginPath();
    gCtx.moveTo(p0.x, p0.y);
    gCtx.lineTo(p3.x, p3.y);
    gCtx.stroke();
    gCtx.setLineDash([]);

    // Tangent handle arms
    gCtx.strokeStyle = inkSoft;
    gCtx.lineWidth = 1.5;
    gCtx.lineCap = 'round';
    gCtx.beginPath();
    gCtx.moveTo(p0.x, p0.y); gCtx.lineTo(p1.x, p1.y);
    gCtx.moveTo(p3.x, p3.y); gCtx.lineTo(p2.x, p2.y);
    gCtx.stroke();

    // Soft under-glow + crisp anti-aliased Bezier curve
    gCtx.save();
    gCtx.lineJoin = 'round';
    gCtx.lineCap = 'round';
    gCtx.strokeStyle = inkGlow;
    gCtx.lineWidth = 6.5;
    gCtx.beginPath();
    gCtx.moveTo(p0.x, p0.y);
    gCtx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    gCtx.stroke();

    gCtx.strokeStyle = ink;
    gCtx.lineWidth = 2.6;
    gCtx.beginPath();
    gCtx.moveTo(p0.x, p0.y);
    gCtx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    gCtx.stroke();
    gCtx.restore();

    // Synchronized live tracer dot gliding smoothly on the Bezier curve
    const curT = solveTForX(x1, x2, animT);
    const curY = cubicVal(0, y1, y2, 1, curT);
    const tracerPt = toPx(animT, curY);
    gCtx.beginPath();
    gCtx.arc(tracerPt.x, tracerPt.y, 4.2, 0, Math.PI * 2);
    gCtx.fillStyle = dotHighlight;
    gCtx.fill();

    // Endpoints + draggable handles with crisp hover/active ring
    gCtx.fillStyle = ink;
    [p0, p3].forEach((pt) => {
      gCtx.beginPath();
      gCtx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
      gCtx.fill();
    });
    [p1, p2].forEach((pt, idx) => {
      const id = idx + 1;
      const isAct = activeHandle === id;
      const isHov = hoverHandle === id;
      if (isAct || isHov) {
        gCtx.beginPath();
        gCtx.arc(pt.x, pt.y, isAct ? 12.5 : 10.5, 0, Math.PI * 2);
        gCtx.fillStyle = inkGlow;
        gCtx.fill();
      }
      gCtx.beginPath();
      gCtx.arc(pt.x, pt.y, isAct ? 7.5 : 6.2, 0, Math.PI * 2);
      gCtx.fillStyle = ink;
      gCtx.fill();
      gCtx.lineWidth = 2;
      gCtx.strokeStyle = bgCol;
      gCtx.stroke();
    });

    // =========================================================================
    // 2. High-Resolution Analytical Smooth Speed Graph (#mk-speed)
    // =========================================================================
    sCtx.clearRect(0, 0, sw, sh);
    sCtx.fillStyle = bgCol;
    sCtx.fillRect(0, 0, sw, sh);

    // Subtle horizontal reference grid
    sCtx.strokeStyle = gridCol;
    sCtx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      const gy = Math.round((sh * i) / 3) + 0.5;
      sCtx.beginPath();
      sCtx.moveTo(0, gy);
      sCtx.lineTo(sw, gy);
      sCtx.stroke();
    }

    const SAMPLES = 140;
    const { pts, maxSp } = sampleSmoothSpeed(x1, y1, x2, y2, SAMPLES);
    const padTop = 10;
    const padBot = 8;
    const usableH = Math.max(12, sh - padTop - padBot);
    const coords = pts.map((p) => ({
      x: p.x * sw,
      y: sh - padBot - (p.sp / maxSp) * usableH,
    }));

    // Soft vertical gradient fill under smooth curve
    const fillGrad = sCtx.createLinearGradient(0, padTop, 0, sh);
    fillGrad.addColorStop(0, dark ? 'rgba(112, 184, 255, 0.32)' : 'rgba(6, 43, 138, 0.22)');
    fillGrad.addColorStop(1, dark ? 'rgba(112, 184, 255, 0.02)' : 'rgba(6, 43, 138, 0.01)');

    sCtx.beginPath();
    strokeSmoothPath(sCtx, coords);
    sCtx.lineTo(sw, sh);
    sCtx.lineTo(0, sh);
    sCtx.closePath();
    sCtx.fillStyle = fillGrad;
    sCtx.fill();

    // Soft under-glow + crisp quadratic-smoothed speed curve stroke
    sCtx.save();
    sCtx.lineJoin = 'round';
    sCtx.lineCap = 'round';
    sCtx.beginPath();
    strokeSmoothPath(sCtx, coords);
    sCtx.strokeStyle = inkGlow;
    sCtx.lineWidth = 5;
    sCtx.stroke();

    sCtx.beginPath();
    strokeSmoothPath(sCtx, coords);
    sCtx.strokeStyle = ink;
    sCtx.lineWidth = 2.1;
    sCtx.stroke();
    sCtx.restore();

    // Live playhead needle + glowing rider dot on the Speed Graph
    const phIdx = Math.min(SAMPLES, Math.max(0, Math.round(animT * SAMPLES)));
    const phPt = coords[phIdx];
    sCtx.strokeStyle = inkSoft;
    sCtx.lineWidth = 1.25;
    sCtx.beginPath();
    sCtx.moveTo(phPt.x, 0);
    sCtx.lineTo(phPt.x, sh);
    sCtx.stroke();

    sCtx.beginPath();
    sCtx.arc(phPt.x, phPt.y, 4, 0, Math.PI * 2);
    sCtx.fillStyle = dotHighlight;
    sCtx.fill();
    sCtx.lineWidth = 1.5;
    sCtx.strokeStyle = ink;
    sCtx.stroke();

    if (cssOut) {
      cssOut.textContent = `cubic-bezier(${tx1.toFixed(2)}, ${ty1.toFixed(2)}, ${tx2.toFixed(2)}, ${ty2.toFixed(2)})`;
    }
  }

  function stepAnim(now) {
    rafId = 0;
    if (!isLiveOpen) return;

    // Smooth spring morph toward preset targets when not manually dragging
    if (!activeHandle) {
      const k = state.motion ? 0.22 : 1;
      x1 += (tx1 - x1) * k;
      y1 += (ty1 - y1) * k;
      x2 += (tx2 - x2) * k;
      y2 += (ty2 - y2) * k;
    }

    const dur = 1200;
    const pause = 480;
    const elapsed = (now - animStart) % (dur + pause);
    animT = state.motion ? Math.min(1, elapsed / dur) : 0.6;
    const t = solveTForX(x1, x2, animT);
    const eased = cubicVal(0, y1, y2, 1, t);

    if (ballEl && ballEl.parentElement) {
      const travel = Math.max(0, ballEl.parentElement.clientWidth - 72);
      const px = eased * travel;
      ballEl.style.transform = `translate3d(${px.toFixed(1)}px, 0, 0) rotate(${(eased * 90).toFixed(1)}deg)`;
    }
    drawAll();
    if (state.motion) rafId = requestAnimationFrame(stepAnim);
  }

  function kickAnim() {
    animStart = performance.now();
    if (!rafId && isLiveOpen) rafId = requestAnimationFrame(stepAnim);
  }

  function setView(mode) {
    isLiveOpen = mode === 'live';
    shotPanel.hidden = isLiveOpen;
    livePanel.hidden = !isLiveOpen;
    modeBtns.forEach((b) => {
      const on = b.dataset.kurvView === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (isLiveOpen) {
      requestAnimationFrame(() => {
        resize();
        kickAnim();
      });
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.kurvView));
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const parts = (btn.dataset.mkCurve || '').split(',').map(Number);
      if (parts.length === 4) {
        [tx1, ty1, tx2, ty2] = parts;
        if (!state.motion) [x1, y1, x2, y2] = parts;
        presetBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        drawAll();
        kickAnim();
      }
    });
  });

  graphCanvas.addEventListener('pointerdown', (e) => {
    const r = graphCanvas.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const p1 = toPx(x1, y1), p2 = toPx(x2, y2);
    const d1 = Math.hypot(px - p1.x, py - p1.y);
    const d2 = Math.hypot(px - p2.x, py - p2.y);
    activeHandle = d1 <= d2 ? 1 : 2;
    try { graphCanvas.setPointerCapture?.(e.pointerId); } catch (_) {}
    const v = fromPx(px, py);
    if (activeHandle === 1) { x1 = tx1 = v.x; y1 = ty1 = v.y; }
    else { x2 = tx2 = v.x; y2 = ty2 = v.y; }
    drawAll();
  });

  graphCanvas.addEventListener('pointermove', (e) => {
    const r = graphCanvas.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (activeHandle) {
      const v = fromPx(px, py);
      if (activeHandle === 1) { x1 = tx1 = v.x; y1 = ty1 = v.y; }
      else { x2 = tx2 = v.x; y2 = ty2 = v.y; }
      drawAll();
    } else {
      const p1 = toPx(x1, y1), p2 = toPx(x2, y2);
      const d1 = Math.hypot(px - p1.x, py - p1.y);
      const d2 = Math.hypot(px - p2.x, py - p2.y);
      const nextH = Math.min(d1, d2) < 22 ? (d1 <= d2 ? 1 : 2) : 0;
      if (nextH !== hoverHandle) {
        hoverHandle = nextH;
        drawAll();
      }
    }
  });

  graphCanvas.addEventListener('pointerleave', () => {
    if (hoverHandle) { hoverHandle = 0; drawAll(); }
  });

  function stopHandle(e) {
    if (!activeHandle) return;
    activeHandle = 0;
    try {
      if (e && graphCanvas.hasPointerCapture?.(e.pointerId)) graphCanvas.releasePointerCapture(e.pointerId);
    } catch (_) {}
    kickAnim();
  }
  graphCanvas.addEventListener('pointerup', stopHandle);
  graphCanvas.addEventListener('pointercancel', stopHandle);

  replayBtn?.addEventListener('click', kickAnim);

  copyBtn?.addEventListener('click', async () => {
    const code = cssOut ? cssOut.textContent : '';
    try {
      await navigator.clipboard?.writeText(code);
    } catch (_) {}
    const label = state.lang === 'id' ? 'CSS Tersalin' : 'CSS Copied';
    window.__emefToast?.(label, code);
  });

  new ResizeObserver(() => { if (isLiveOpen) resize(); }).observe(livePanel);

  return {
    setMotion(on) {
      if (!on && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (isLiveOpen) kickAnim();
    },
    setTheme() {
      if (isLiveOpen) drawAll();
    },
  };
}
