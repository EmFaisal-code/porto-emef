// ============================================================================
// BATCH 3 · 05. VERLET HANGING LANYARD & CUTTABLE STUDIO CABLES
// Verlet integration + 10-iteration distance constraints + EmEF Creator Pass
// badge hanging from a central strap + 3 side studio cables you can whip or cut!
// ============================================================================

function segIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
         ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy);
}

export function initVerletRopes(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let w = 800, h = 380, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cutMode = false;
  let points = [];
  let sticks = [];
  let badgeTailA = null;
  let badgeTailB = null;

  function buildScene() {
    points = [];
    sticks = [];

    function addCable(startX, segs, segLen, heavyEnd) {
      const ids = [];
      for (let i = 0; i <= segs; i++) {
        const x = startX + (i === segs ? 14 : 0);
        const y = 16 + i * segLen;
        const p = { x, y, ox: x, oy: y, pinned: i === 0, mass: heavyEnd && i === segs ? 2.6 : 1 };
        points.push(p);
        ids.push(p);
        if (i > 0) {
          sticks.push({ a: ids[i - 1], b: p, len: segLen, thick: heavyEnd ? 3.2 : 2.2, cut: false });
        }
      }
      return ids;
    }

    // Left & right decorative studio cables
    addCable(w * 0.17, 13, Math.min(20, h / 18), false);
    addCable(w * 0.31, 11, Math.min(19, h / 18), false);
    addCable(w * 0.80, 14, Math.min(19, h / 18), false);

    // Central lanyard holding the EmEF Creator Pass badge
    const strap = addCable(w * 0.54, 10, Math.min(18, h / 20), true);
    badgeTailA = strap[strap.length - 2];
    badgeTailB = strap[strap.length - 1];
    // Give badge an inviting initial gentle swing
    badgeTailB.ox -= 18;
  }

  let dragPt = null;
  let pointerDown = false;
  let prevX = 0, prevY = 0;

  function pointerPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointerDown = true;
    const { x, y } = pointerPos(e);
    prevX = x; prevY = y;
    canvas.setPointerCapture(e.pointerId);

    if (!cutMode) {
      // Grab closest point (preferring the badge center if clicked on card!)
      let best = null, bestD = 72;
      if (badgeTailB) {
        const dBadge = Math.hypot(x - badgeTailB.x, y - (badgeTailB.y + 42));
        if (dBadge < 76) { best = badgeTailB; bestD = 0; }
      }
      if (!best) {
        for (const p of points) {
          if (p.pinned) continue;
          const d = Math.hypot(x - p.x, y - p.y);
          if (d < bestD) { bestD = d; best = p; }
        }
      }
      dragPt = best;
    }
    kick();
  });

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = pointerPos(e);
    if (cutMode && pointerDown) {
      for (const s of sticks) {
        if (!s.cut && segIntersect(prevX, prevY, x, y, s.a.x, s.a.y, s.b.x, s.b.y)) {
          s.cut = true;
        }
      }
    } else if (dragPt) {
      dragPt.x = x;
      dragPt.y = y;
      dragPt.ox = x - (x - prevX) * 0.6;
      dragPt.oy = y - (y - prevY) * 0.6;
    } else if (!cutMode) {
      // Gentle hover wind swipe through cables
      const vx = (x - prevX) * 0.35;
      const vy = (y - prevY) * 0.35;
      for (const p of points) {
        if (p.pinned) continue;
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < 46) {
          p.ox -= vx * (1 - d / 46);
          p.oy -= vy * (1 - d / 46);
        }
      }
    }
    prevX = x; prevY = y;
    kick();
  });

  const endPointer = () => { pointerDown = false; dragPt = null; };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  function stepPhysics() {
    const grav = 0.56;
    const damp = 0.992;

    for (const p of points) {
      if (p.pinned || p === dragPt) continue;
      const vx = (p.x - p.ox) * damp;
      const vy = (p.y - p.oy) * damp;
      p.ox = p.x;
      p.oy = p.y;
      p.x += vx;
      p.y += vy + grav * (p.mass > 1 ? 1.15 : 1);
    }

    // 10 iterations of distance constraint relaxation
    for (let iter = 0; iter < 10; iter++) {
      for (const s of sticks) {
        if (s.cut) continue;
        const dx = s.b.x - s.a.x;
        const dy = s.b.y - s.a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (s.len - dist) / dist;
        const ox = dx * diff;
        const oy = dy * diff;
        const aPin = s.a.pinned || s.a === dragPt;
        const bPin = s.b.pinned || s.b === dragPt;
        if (aPin && bPin) continue;
        if (aPin) { s.b.x += ox; s.b.y += oy; }
        else if (bPin) { s.a.x -= ox; s.a.y -= oy; }
        else {
          const wA = 1 / s.a.mass, wB = 1 / s.b.mass, tot = wA + wB;
          s.a.x -= ox * (wA / tot); s.a.y -= oy * (wA / tot);
          s.b.x += ox * (wB / tot); s.b.y += oy * (wB / tot);
        }
      }
      // Floor boundary so cut cables land neatly inside canvas
      for (const p of points) {
        if (p.pinned) continue;
        const floorY = p === badgeTailB ? h - 86 : h - 12;
        if (p.y > floorY) {
          p.y = floorY;
          p.ox = p.x - (p.x - p.ox) * 0.6;
        }
        if (p.x < 14) p.x = 14;
        if (p.x > w - 14) p.x = w - 14;
      }
    }
  }

  function draw() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const ink = dark ? '#EFE8DA' : '#062B8A';
    const accent = dark ? '#4E82FF' : '#1849C6';
    const cardBg = dark ? '#10182C' : '#062B8A';
    const cardInk = '#F5EFE4';

    ctx.clearRect(0, 0, w, h);

    // Top mounting rail
    ctx.strokeStyle = dark ? 'rgba(196, 214, 255, 0.2)' : 'rgba(6, 43, 138, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(w - 16, 16);
    ctx.stroke();

    // Draw cable sticks
    ctx.lineCap = 'round';
    for (const s of sticks) {
      if (s.cut) continue;
      ctx.strokeStyle = s.thick > 2.5 ? accent : ink;
      ctx.lineWidth = s.thick;
      ctx.beginPath();
      ctx.moveTo(s.a.x, s.a.y);
      ctx.lineTo(s.b.x, s.b.y);
      ctx.stroke();
    }

    // Top anchor pins + cable jacks
    for (const p of points) {
      if (p.pinned) {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw hanging EmEF Creator Pass badge attached to badgeTailA -> badgeTailB
    if (badgeTailA && badgeTailB) {
      const ang = Math.atan2(badgeTailB.y - badgeTailA.y, badgeTailB.x - badgeTailA.x) - Math.PI * 0.5;
      ctx.save();
      ctx.translate(badgeTailB.x, badgeTailB.y);
      ctx.rotate(ang);

      // Metallic clip
      ctx.fillStyle = dark ? '#B7C4E0' : '#274388';
      ctx.fillRect(-10, -4, 20, 12);

      // Rounded Pass Card
      const cw = 114, ch = 148, r = 12;
      ctx.beginPath();
      ctx.roundRect(-cw / 2, 8, cw, ch, r);
      ctx.fillStyle = cardBg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = dark ? '#4E82FF' : '#0B132B';
      ctx.stroke();

      // Card slot cutout
      ctx.fillStyle = dark ? '#090E1C' : '#ECE4D5';
      ctx.beginPath();
      ctx.roundRect(-14, 16, 28, 6, 3);
      ctx.fill();

      // Card typography
      ctx.fillStyle = '#5C9BFF';
      ctx.font = '500 9px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CREATOR PASS', 0, 44);

      ctx.fillStyle = cardInk;
      ctx.font = '800 24px Archivo, sans-serif';
      ctx.fillText('EmEF', 0, 76);

      ctx.fillStyle = '#C8D6F5';
      ctx.font = '400 11px "IBM Plex Mono", monospace';
      ctx.fillText('@em.n.ef', 0, 96);

      // Mini keyframe mark at bottom of pass
      ctx.fillStyle = '#F5EFE4';
      ctx.beginPath();
      ctx.moveTo(0, 114); ctx.lineTo(9, 123); ctx.lineTo(0, 132); ctx.lineTo(-9, 123);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  let visible = false, rafId = 0;

  function tick() {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    stepPhysics();
    draw();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    } else if (!motion.ok) {
      draw();
    }
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width; h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
    draw();
  }

  const grabBtn = document.getElementById('rope-grab-btn');
  const cutBtn = document.getElementById('rope-cut-btn');
  const hintEl = document.getElementById('rope-hint');

  function setCutMode(isCut) {
    cutMode = isCut;
    stage.classList.toggle('is-cut-mode', cutMode);
    grabBtn?.classList.toggle('is-active', !cutMode);
    grabBtn?.setAttribute('aria-pressed', !cutMode ? 'true' : 'false');
    cutBtn?.classList.toggle('is-active', cutMode);
    cutBtn?.setAttribute('aria-pressed', cutMode ? 'true' : 'false');
    if (hintEl) {
      hintEl.textContent = cutMode
        ? 'Mode Gunting Aktif: klik dan gesek melewati tali mana saja untuk memotongnya!'
        : 'Mode: Tarik kartu ID atau senggol kabel · Coba juga Mode Gunting!';
    }
  }

  grabBtn?.addEventListener('click', () => setCutMode(false));
  cutBtn?.addEventListener('click', () => setCutMode(true));
  document.getElementById('rope-reset-btn')?.addEventListener('click', () => {
    buildScene();
    draw();
    kick();
  });

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return { redraw: draw, reset: () => { buildScene(); draw(); kick(); } };
}
