// ============================================================================
// Batch 5 Exp 06: Holographic 3D Specular Foil Cards (0 WebGL · CSS 3D)
// Brushed metallic foil + color-dodge rainbow refraction + multi-depth parallax
// ============================================================================

export function initHoloCards(state) {
  const cards = Array.from(document.querySelectorAll('.holo-card'));
  if (cards.length === 0) return { setMotion() {} };

  cards.forEach((card) => {
    function reset() {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--holo-pos', '50%');
      card.style.setProperty('--holo-op', '0.28');
    }

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(rect.height, 1)));

      const rx = state.motion ? (0.5 - ny) * 20 : 0;
      const ry = state.motion ? (nx - 0.5) * 22 : 0;
      const holoPos = Math.round(nx * 100);

      card.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
      card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--holo-pos', `${holoPos}%`);
      card.style.setProperty('--holo-op', '0.82');
    });

    card.addEventListener('pointerleave', reset);
    reset();
  });

  return {
    setMotion(on) {
      if (!on) {
        cards.forEach((c) => {
          c.style.setProperty('--rx', '0deg');
          c.style.setProperty('--ry', '0deg');
        });
      }
    },
  };
}
