// ============================================================================
// EmEF Production Interactive Workspace Modules (0 WebGL)
// 1. Momentum 3D Curved Gallery (real 4 EmEF tools, inertia drag + skew)
// 2. Resizable Split-Pane on Studio Download (drag vertical gutter / keyboard)
// 3. Linear Spatial Workflow Pipeline (01 Studio DL -> 02 Motiq -> 03 AE -> 04 TikTok)
// ============================================================================

export function initWorkspaceSuite(state) {
  // --- 1. Momentum 3D Curved Gallery ---
  const galStage = document.getElementById('tools-gal-stage');
  const galCards = Array.from(document.querySelectorAll('.tgal-card'));
  const galPrev = document.getElementById('tgal-prev');
  const galNext = document.getElementById('tgal-next');
  const galCount = document.getElementById('tgal-count');

  let gPos = galCards.length === 3 ? 1 : 0, gTarget = gPos, gVel = 0;
  let gDrag = false, gStartX = 0, gStartPos = 0, gLastX = 0, gMoved = 0;
  let gRaf = 0, gLastT = performance.now();

  function renderGallery() {
    if (!galStage || !galCards.length) return;
    const sw = galStage.clientWidth || 960;
    const spacing = Math.min(310, Math.max(210, sw * 0.31));
    const skew = state.motion ? Math.max(-9, Math.min(9, gVel * 52)) : 0;

    galCards.forEach((card, i) => {
      const d = i - gPos;
      const absD = Math.abs(d);
      const tx = d * spacing;
      const tz = -absD * absD * 62;
      const rotY = Math.max(-42, Math.min(42, -d * 21));
      const sc = Math.max(0.76, 1 - absD * 0.11);
      const op = Math.max(0.32, 1 - absD * 0.34);

      card.style.transform =
        `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) ` +
        `rotateY(${rotY.toFixed(2)}deg) skewX(${skew.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      card.style.opacity = op.toFixed(3);
      card.style.zIndex = String(Math.round(40 - absD * 10));
      card.classList.toggle('is-center', absD < 0.35);
    });

    const idx = Math.max(0, Math.min(galCards.length - 1, Math.round(gPos)));
    if (galCount) galCount.textContent = `0${idx + 1} / 0${galCards.length}`;
  }

  function stepGallery(now) {
    gRaf = 0;
    const dt = Math.min(0.06, Math.max(0.008, (now - gLastT) / 1000));
    gLastT = now;
    const f = 1 - Math.exp(-10.5 * dt);
    if (!gDrag) {
      const next = gPos + (gTarget - gPos) * f;
      gVel = (next - gPos) * 0.65;
      gPos = next;
    }
    renderGallery();
    if (!gDrag && Math.abs(gTarget - gPos) < 0.003) {
      gPos = gTarget; gVel = 0; renderGallery();
    } else if (state.motion) {
      gRaf = requestAnimationFrame(stepGallery);
    }
  }

  function kickGallery() {
    if (!state.motion) { gPos = gTarget; gVel = 0; renderGallery(); return; }
    if (!gRaf) { gLastT = performance.now(); gRaf = requestAnimationFrame(stepGallery); }
  }

  function goGallery(i) {
    gTarget = Math.max(0, Math.min(galCards.length - 1, i));
    kickGallery();
  }

  if (galStage && galCards.length) {
    galStage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      gDrag = true; gMoved = 0; gStartX = e.clientX; gLastX = e.clientX; gStartPos = gPos; gVel = 0;
      galStage.classList.add('is-dragging');
      try { galStage.setPointerCapture?.(e.pointerId); } catch (_) {}
      kickGallery();
    });
    galStage.addEventListener('pointermove', (e) => {
      if (!gDrag) return;
      const dx = e.clientX - gStartX;
      gMoved = Math.max(gMoved, Math.abs(dx));
      const sp = Math.min(310, Math.max(210, galStage.clientWidth * 0.31));
      const next = gStartPos - dx / sp;
      const maxI = galCards.length - 1;
      gPos = next < 0 ? next * 0.3 : next > maxI ? maxI + (next - maxI) * 0.3 : next;
      gVel = -(e.clientX - gLastX) / sp;
      gLastX = e.clientX;
      renderGallery();
    });
    function endGal(e) {
      if (!gDrag) return;
      gDrag = false;
      galStage.classList.remove('is-dragging');
      try { if (e && galStage.hasPointerCapture?.(e.pointerId)) galStage.releasePointerCapture(e.pointerId); } catch (_) {}
      gTarget = Math.max(0, Math.min(galCards.length - 1, Math.round(gPos + gVel * 4.2)));
      kickGallery();
    }
    galStage.addEventListener('pointerup', endGal);
    galStage.addEventListener('pointercancel', endGal);

    galCards.forEach((card, i) => {
      card.addEventListener('click', (e) => {
        if (gMoved > 8) { e.preventDefault(); return; }
        if (Math.round(gPos) !== i) {
          e.preventDefault();
          goGallery(i);
        }
      });
    });

    galPrev?.addEventListener('click', () => goGallery(gTarget - 1));
    galNext?.addEventListener('click', () => goGallery(gTarget + 1));
    galStage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goGallery(gTarget - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goGallery(gTarget + 1); }
    });
    new ResizeObserver(renderGallery).observe(galStage);
    renderGallery();
  }

  // --- 2. Resizable Split-Pane on Schwi v2, Kurv & Studio Download ---
  const splitContainers = Array.from(document.querySelectorAll('[data-split-container]'));
  splitContainers.forEach((container) => {
    const gutter = container.querySelector('[data-split-gutter]');
    if (!gutter) return;

    const defPct = Number(container.dataset.splitDefault || 49);
    const minPct = Number(container.dataset.splitMin || 30);
    const maxPct = Number(container.dataset.splitMax || 68);
    let splitPct = defPct;
    let dragging = false;

    function applySplit(p) {
      splitPct = Math.max(minPct, Math.min(maxPct, p));
      container.style.setProperty('--sd-split', `${splitPct.toFixed(1)}%`);
      gutter.setAttribute('aria-valuenow', String(Math.round(splitPct)));
    }

    gutter.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      dragging = true;
      gutter.classList.add('is-active');
      document.body.style.userSelect = 'none';
      try { gutter.setPointerCapture?.(e.pointerId); } catch (_) {}
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const r = container.getBoundingClientRect();
      const pct = ((e.clientX - r.left) / Math.max(r.width, 1)) * 100;
      applySplit(pct);
    });
    function endSplit(e) {
      if (!dragging) return;
      dragging = false;
      gutter.classList.remove('is-active');
      document.body.style.userSelect = '';
      try { if (e && gutter.hasPointerCapture?.(e.pointerId)) gutter.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    window.addEventListener('pointerup', endSplit);
    window.addEventListener('pointercancel', endSplit);
    gutter.addEventListener('dblclick', () => applySplit(defPct));
    gutter.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); applySplit(splitPct - 4); }
      if (e.key === 'ArrowRight') { e.preventDefault(); applySplit(splitPct + 4); }
      if (e.key === 'Home') { e.preventDefault(); applySplit(defPct); }
    });
  });

  return {
    setMotion() { kickGallery(); },
  };
}
