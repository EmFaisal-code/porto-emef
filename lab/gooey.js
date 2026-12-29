// ============================================================================
// Batch 5 Exp 03: Apple Dynamic Island Gooey Morph + SVG Optical Filter (0 WebGL)
// Uses native SVG <feColorMatrix> liquid bridge + <feDisplacementMap> refraction
// ============================================================================

const ISLAND_MODES = {
  idle: {
    pillText: 'EmEF Studio · Siap',
    subText: 'Idle',
    orbIcon: '●',
    desc: 'Status ringkas menyatu penuh dalam 1 kapsul kecil.',
  },
  music: {
    pillText: 'Now Playing · Lo-Fi 116 BPM',
    subText: 'Playing',
    orbIcon: '♫',
    desc: 'Kapsul melebar & melepas gelembung musik lewat jembatan cair SVG feColorMatrix.',
  },
  export: {
    pillText: 'Motiq Render · 84%',
    subText: '1000 FPS',
    orbIcon: '↗',
    desc: 'Status render real-time dengan tombol aksen terpisah secara organik.',
  },
  copied: {
    pillText: 'Email Disalin ke Clipboard',
    subText: 'Siap',
    orbIcon: '✓',
    desc: 'Notifikasi mikro yang memantul lalu kembali menyatu tanpa popup mengganggu.',
  },
};

export function initGooeyIsland(state) {
  const stage = document.getElementById('gooey-stage');
  const island = document.getElementById('gooey-island');
  const orb = document.getElementById('gooey-orb');
  const pillLabel = document.getElementById('gooey-label');
  const pillSub = document.getElementById('gooey-sub');
  const modeNote = document.getElementById('gooey-note');
  const modeBtns = Array.from(document.querySelectorAll('[data-island-mode]'));

  const dispSlider = document.getElementById('svg-disp-scale');
  const dispVal = document.getElementById('svg-disp-val');
  const feDisp = document.getElementById('fe-opt-disp');
  const feTurb = document.getElementById('fe-opt-turb');
  const optBox = document.getElementById('svg-opt-box');

  if (!stage || !island || !orb) return { setMotion() {} };

  let currentMode = 'music';
  let dragging = false;
  let orbX = 128;
  let orbY = 0;

  function setMode(mode) {
    currentMode = mode;
    const cfg = ISLAND_MODES[mode] || ISLAND_MODES.idle;
    stage.dataset.mode = mode;
    if (pillLabel) pillLabel.textContent = cfg.pillText;
    if (pillSub) pillSub.textContent = cfg.subText;
    orb.textContent = cfg.orbIcon;
    if (modeNote) modeNote.textContent = cfg.desc;

    if (mode === 'idle') {
      orbX = 0;
      orbY = 0;
    } else if (mode === 'music') {
      orbX = 148;
      orbY = 0;
    } else if (mode === 'export') {
      orbX = 136;
      orbY = 0;
    } else {
      orbX = -132;
      orbY = 0;
    }
    orb.style.transform = `translate3d(${orbX}px, ${orbY}px, 0)`;

    modeBtns.forEach((b) => {
      const on = b.dataset.islandMode === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.islandMode));
  });

  // Interactive drag-to-pull liquid orb out of the Dynamic Island
  let startX = 0, startY = 0, origX = 0, origY = 0;
  orb.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    origX = orbX;
    origY = orbY;
    orb.classList.add('is-dragging');
    try { orb.setPointerCapture?.(e.pointerId); } catch (_) {}
  });

  orb.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    orbX = Math.max(-210, Math.min(210, origX + (e.clientX - startX)));
    orbY = Math.max(-52, Math.min(52, origY + (e.clientY - startY)));
    orb.style.transform = `translate3d(${orbX}px, ${orbY}px, 0)`;
  });

  function stopDrag(e) {
    if (!dragging) return;
    dragging = false;
    orb.classList.remove('is-dragging');
    try {
      if (e && orb.hasPointerCapture?.(e.pointerId)) orb.releasePointerCapture(e.pointerId);
    } catch (_) {}
    // If dragged close to center, snap inside the island!
    if (Math.hypot(orbX, orbY) < 76) {
      setMode('idle');
    }
  }

  orb.addEventListener('pointerup', stopDrag);
  orb.addEventListener('pointercancel', stopDrag);

  // SVG Optical Glass Displacement interactive slider & pointer wave
  dispSlider?.addEventListener('input', () => {
    const val = Number(dispSlider.value);
    if (dispVal) dispVal.textContent = String(val);
    if (feDisp) feDisp.setAttribute('scale', String(val));
  });

  optBox?.addEventListener('pointermove', (e) => {
    if (!state.motion || !feTurb) return;
    const rect = optBox.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const fx = (0.012 + nx * 0.022).toFixed(4);
    const fy = (0.016 + ny * 0.026).toFixed(4);
    feTurb.setAttribute('baseFrequency', `${fx} ${fy}`);
  });

  setMode('music');

  return {
    setMotion(on) {
      if (!on && feDisp) {
        feDisp.setAttribute('scale', '0');
      } else if (on && feDisp && dispSlider) {
        feDisp.setAttribute('scale', String(dispSlider.value));
      }
    },
  };
}
