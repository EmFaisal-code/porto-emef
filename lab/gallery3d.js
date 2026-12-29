// ============================================================================
// Batch 5 Exp 04: Momentum 3D Curved Gallery & Velocity Skew (0 WebGL)
// Inertia drag / wheel / keyboard showcase ideal for 2-3 TikTok video edits
// ============================================================================

export function initCurvedGallery(state) {
  const stage = document.getElementById('gal-stage');
  const cards = Array.from(document.querySelectorAll('.gal-card'));
  const prevBtn = document.getElementById('gal-prev');
  const nextBtn = document.getElementById('gal-next');
  const counterEl = document.getElementById('gal-counter');

  if (!stage || cards.length === 0) return { setMotion() {} };

  const count = cards.length;
  let pos = 1;       // continuous index (0..count-1)
  let target = 1;
  let vel = 0;
  let dragging = false;
  let startX = 0;
  let startPos = 1;
  let lastX = 0;
  let movedPx = 0;
  let rafId = 0;

  function render() {
    const stageW = stage.clientWidth || 960;
    const spacing = Math.min(340, Math.max(225, stageW * 0.34));
    const skewDeg = state.motion ? Math.max(-10, Math.min(10, vel * 58)) : 0;

    cards.forEach((card, i) => {
      const d = i - pos; // signed distance from center
      const absD = Math.abs(d);
      const tx = d * spacing;
      const tz = -absD * absD * 68;
      const rotY = Math.max(-46, Math.min(46, -d * 22));
      const sc = Math.max(0.74, 1 - absD * 0.11);
      const op = Math.max(0.28, 1 - absD * 0.36);

      card.style.transform =
        `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) ` +
        `rotateY(${rotY.toFixed(2)}deg) skewX(${skewDeg.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      card.style.opacity = op.toFixed(3);
      card.style.zIndex = String(Math.round(50 - absD * 10));
      card.classList.toggle('is-center', absD < 0.35);
    });

    const activeIdx = Math.max(0, Math.min(count - 1, Math.round(pos)));
    if (counterEl) {
      counterEl.textContent = `0${activeIdx + 1} / 0${count}`;
    }
  }

  let lastStep = performance.now();

  function step(now) {
    rafId = 0;
    const dt = Math.min(0.06, Math.max(0.008, (now - lastStep) / 1000));
    lastStep = now;
    const factor = 1 - Math.exp(-10.5 * dt);

    if (!dragging) {
      const next = pos + (target - pos) * factor;
      vel = (next - pos) * 0.65;
      pos = next;
    }

    render();

    const settled = !dragging && Math.abs(target - pos) < 0.003;
    if (!settled && state.motion) {
      rafId = requestAnimationFrame(step);
    } else if (!dragging) {
      pos = target;
      vel = 0;
      render();
    }
  }

  function kick() {
    if (!state.motion) {
      pos = target;
      vel = 0;
      render();
      return;
    }
    if (!rafId) {
      lastStep = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  function goTo(idx) {
    target = Math.max(0, Math.min(count - 1, idx));
    kick();
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    movedPx = 0;
    startX = e.clientX;
    lastX = e.clientX;
    startPos = pos;
    vel = 0;
    stage.classList.add('is-dragging');
    try { stage.setPointerCapture?.(e.pointerId); } catch (_) {}
    kick();
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    movedPx = Math.max(movedPx, Math.abs(dx));
    const stepPx = Math.min(340, Math.max(225, stage.clientWidth * 0.34));
    const nextPos = startPos - dx / stepPx;
    // Soft rubber band past ends
    const clamped = nextPos < 0 ? nextPos * 0.3 : nextPos > count - 1 ? (count - 1) + (nextPos - (count - 1)) * 0.3 : nextPos;
    vel = -(e.clientX - lastX) / stepPx;
    lastX = e.clientX;
    pos = clamped;
    render();
  });

  function stopDrag(e) {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    try {
      if (e && stage.hasPointerCapture?.(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    } catch (_) {}
    const projected = pos + vel * 4.5;
    target = Math.max(0, Math.min(count - 1, Math.round(projected)));
    kick();
  }

  stage.addEventListener('pointerup', stopDrag);
  stage.addEventListener('pointercancel', stopDrag);

  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (movedPx > 8) return;
      goTo(i);
    });
  });

  prevBtn?.addEventListener('click', () => goTo(target - 1));
  nextBtn?.addEventListener('click', () => goTo(target + 1));

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(target - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(target + 1); }
  });

  const ro = new ResizeObserver(render);
  ro.observe(stage);
  render();

  return {
    setMotion() {
      kick();
    },
  };
}
