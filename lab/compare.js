// ============================================================================
// BATCH 4 · 02. BEFORE / AFTER INTERACTIVE COMPARISON SLIDER
// Zero WebGL. GPU clip-path: inset() + mouse/touch drag + follow-mouse + ARIA.
// ============================================================================

export function initCompare(sfx) {
  const stage = document.getElementById('cmp-stage');
  const beforeWrap = document.getElementById('cmp-before-wrap');
  const divider = document.getElementById('cmp-divider');
  const followBtn = document.getElementById('cmp-follow-btn');
  const labelL = document.getElementById('cmp-label-l');
  const labelR = document.getElementById('cmp-label-r');
  const modeBtns = [...document.querySelectorAll('[data-cmp-mode]')];
  if (!stage || !beforeWrap || !divider) return null;

  let pct = 50;
  let dragging = false;
  let autoFollow = false;
  let lastTickStep = 50;

  function apply(nextPct) {
    pct = Math.max(2, Math.min(98, nextPct));
    beforeWrap.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
    divider.style.left = `${pct.toFixed(2)}%`;
    divider.setAttribute('aria-valuenow', String(Math.round(pct)));

    const step5 = Math.round(pct / 8);
    if (step5 !== lastTickStep) {
      lastTickStep = step5;
      sfx?.play('tick');
    }
  }

  function updateFromClientX(clientX) {
    const r = stage.getBoundingClientRect();
    apply(((clientX - r.left) / Math.max(r.width, 1)) * 100);
  }

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  stage.addEventListener('pointermove', (e) => {
    if (dragging || (autoFollow && e.pointerType !== 'touch')) {
      updateFromClientX(e.clientX);
    }
  }, { passive: true });

  const stop = () => { dragging = false; };
  stage.addEventListener('pointerup', stop);
  stage.addEventListener('pointercancel', stop);

  divider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); apply(pct - 4); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); apply(pct + 4); }
    else if (e.key === 'Home') { e.preventDefault(); apply(5); }
    else if (e.key === 'End') { e.preventDefault(); apply(95); }
  });

  followBtn?.addEventListener('click', () => {
    autoFollow = !autoFollow;
    followBtn.classList.toggle('is-active', autoFollow);
    followBtn.setAttribute('aria-pressed', autoFollow ? 'true' : 'false');
    sfx?.play('click');
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-cmp-mode') || 'upscale';
      stage.dataset.mode = m;
      modeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (m === 'grade') {
        if (labelL) labelL.textContent = 'BEFORE · Flat Log Footage';
        if (labelR) labelR.textContent = 'AFTER · Schwi Color Match';
      } else {
        if (labelL) labelL.textContent = 'BEFORE · Source Low-Res';
        if (labelR) labelR.textContent = 'AFTER · Motiq Sharp';
      }
      sfx?.play('click');
    });
  });

  apply(50);
  return { setPercent: apply };
}
