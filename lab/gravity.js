// ============================================================================
// BATCH 3 · 04. 2D RIGID-BODY GRAVITY DOM SANDBOX
// Drives real HTML elements with gravity, wall bounce, pairwise impulse
// collisions, rotation torque, Zero-G mode, and mouse grab-and-throw.
// ============================================================================

export function initGravityDom(arena, motion, hooks = {}) {
  if (!arena) return null;
  const els = [...arena.querySelectorAll('[data-body]')];
  if (!els.length) return null;

  let aw = arena.clientWidth || 800;
  let ah = arena.clientHeight || 380;
  let zeroG = false;

  const bodies = els.map((el, i) => {
    const w = el.offsetWidth || 120;
    const h = el.offsetHeight || 44;
    return {
      el, w, h,
      rx: w * 0.5,
      ry: h * 0.5,
      x: 80 + (i % 4) * ((aw - 160) / 3.5),
      y: 44 + Math.floor(i / 4) * 72,
      vx: (Math.random() - 0.5) * 140,
      vy: (Math.random() - 0.5) * 60,
      rot: (Math.random() - 0.5) * 0.25,
      vrot: (Math.random() - 0.5) * 1.4,
      grabbed: false,
    };
  });

  function measureAll() {
    aw = arena.clientWidth || 800;
    ah = arena.clientHeight || 380;
    for (const b of bodies) {
      b.w = b.el.offsetWidth || b.w;
      b.h = b.el.offsetHeight || b.h;
      b.rx = b.w * 0.5;
      b.ry = b.h * 0.5;
    }
  }

  function resetBodies() {
    measureAll();
    const cols = aw < 560 ? 2 : 4;
    bodies.forEach((b, i) => {
      b.x = (aw / (cols + 1)) * ((i % cols) + 1) + (Math.random() - 0.5) * 24;
      b.y = 48 + Math.floor(i / cols) * 68;
      b.vx = (Math.random() - 0.5) * 120;
      b.vy = (Math.random() - 0.5) * 40;
      b.rot = (Math.random() - 0.5) * 0.24;
      b.vrot = (Math.random() - 0.5) * 1.4;
      b.grabbed = false;
    });
    paint();
    kick();
  }

  function tossAll() {
    for (const b of bodies) {
      b.vx += (Math.random() - 0.5) * 720;
      b.vy -= 420 + Math.random() * 420;
      b.vrot += (Math.random() - 0.5) * 8;
    }
    kick();
  }

  function paint() {
    for (const b of bodies) {
      b.el.style.transform = `translate3d(${(b.x - b.rx).toFixed(1)}px, ${(b.y - b.ry).toFixed(1)}px, 0) rotate(${b.rot.toFixed(3)}rad)`;
    }
  }

  // Pointer grab & flick-throw
  let dragBody = null;
  let grabOx = 0, grabOy = 0;
  let prevPx = 0, prevPy = 0, prevPt = 0;

  bodies.forEach((b) => {
    b.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = arena.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      dragBody = b;
      b.grabbed = true;
      grabOx = b.x - px;
      grabOy = b.y - py;
      prevPx = px; prevPy = py; prevPt = performance.now();
      b.el.setPointerCapture(e.pointerId);
      kick();
    });
  });

  arena.addEventListener('pointermove', (e) => {
    if (!dragBody) return;
    const r = arena.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const now = performance.now();
    const dt = Math.max(0.008, (now - prevPt) / 1000);
    dragBody.vx = ((px - prevPx) / dt) * 0.65;
    dragBody.vy = ((py - prevPy) / dt) * 0.65;
    dragBody.vrot = Math.max(-9, Math.min(9, dragBody.vx * 0.004));
    dragBody.x = Math.max(dragBody.rx, Math.min(aw - dragBody.rx, px + grabOx));
    dragBody.y = Math.max(dragBody.ry, Math.min(ah - dragBody.ry, py + grabOy));
    prevPx = px; prevPy = py; prevPt = now;
  });

  const releaseGrab = () => {
    if (!dragBody) return;
    dragBody.grabbed = false;
    dragBody = null;
  };
  arena.addEventListener('pointerup', releaseGrab);
  arena.addEventListener('pointercancel', releaseGrab);

  function step(dt) {
    const grav = zeroG ? 0 : 980;
    const airDamp = zeroG ? 0.996 : 0.993;

    for (const b of bodies) {
      if (b.grabbed) continue;
      b.vy += grav * dt;
      b.vx *= airDamp;
      b.vy *= airDamp;
      b.vrot *= 0.975;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vrot * dt;

      // Softly upright orientation when resting on floor
      if (!zeroG && b.y >= ah - b.ry - 2) {
        b.rot += (0 - b.rot) * Math.min(1, dt * 3.5);
        b.vx *= 0.94;
      }

      // Arena walls & floor
      if (b.x < b.rx + 6) { b.x = b.rx + 6; b.vx = Math.abs(b.vx) * 0.58; b.vrot *= -0.7; }
      else if (b.x > aw - b.rx - 6) { b.x = aw - b.rx - 6; b.vx = -Math.abs(b.vx) * 0.58; b.vrot *= -0.7; }

      if (b.y < b.ry + 6) { b.y = b.ry + 6; b.vy = Math.abs(b.vy) * 0.58; }
      else if (b.y > ah - b.ry - 6) {
        b.y = ah - b.ry - 6;
        if (Math.abs(b.vy) > 45) b.vy = -Math.abs(b.vy) * 0.48;
        else b.vy = 0;
      }
    }

    // Pairwise impulse AABB separation + bounce (2 iterations for crisp stacking)
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const ox = (a.rx + b.rx) - Math.abs(dx);
          const oy = (a.ry + b.ry) - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            let nx = 0, ny = 0, pen = 0;
            if (ox < oy) { nx = dx >= 0 ? 1 : -1; pen = ox; }
            else { ny = dy >= 0 ? 1 : -1; pen = oy; }

            const aMove = a.grabbed ? 0 : (b.grabbed ? 1 : 0.5);
            const bMove = b.grabbed ? 0 : (a.grabbed ? 1 : 0.5);
            a.x -= nx * pen * aMove;
            a.y -= ny * pen * aMove;
            b.x += nx * pen * bMove;
            b.y += ny * pen * bMove;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const rel = rvx * nx + rvy * ny;
            if (rel < 0) {
              const jImp = -(1 + 0.45) * rel * 0.5;
              if (!a.grabbed) { a.vx -= jImp * nx; a.vy -= jImp * ny; a.vrot += (nx * rvy - ny * rvx) * 0.002; }
              if (!b.grabbed) { b.vx += jImp * nx; b.vy += jImp * ny; b.vrot -= (nx * rvy - ny * rvx) * 0.002; }
            }
          }
        }
      }
    }
  }

  let visible = false, rafId = 0, prev = 0;

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.03) : 1 / 60;
    prev = now;
    step(dt);
    paint();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  const zeroGBtn = document.getElementById('grav-zerog-btn');
  zeroGBtn?.addEventListener('click', () => {
    zeroG = !zeroG;
    zeroGBtn.setAttribute('aria-pressed', zeroG ? 'true' : 'false');
    zeroGBtn.textContent = zeroG ? 'Zero-G: On' : 'Zero-G: Off';
    if (zeroG) {
      for (const b of bodies) {
        b.vy -= 90 + Math.random() * 140;
        b.vx += (Math.random() - 0.5) * 160;
      }
    }
    kick();
  });

  document.getElementById('grav-toss-btn')?.addEventListener('click', tossAll);
  document.getElementById('grav-reset-btn')?.addEventListener('click', resetBodies);

  resetBodies();
  new ResizeObserver(measureAll).observe(arena);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(arena);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return { tossAll, resetBodies };
}
