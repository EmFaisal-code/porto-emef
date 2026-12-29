// ============================================================================
// BATCH 4 · 05B. RESIZABLE AFTER EFFECTS / MOTIQ SPLIT-PANE WORKSPACE
// Smooth vertical + horizontal splitter drag with keyboard arrow support.
// ============================================================================

export function initSplitPane(sfx) {
  const ws = document.getElementById('ae-workspace');
  const gutterV = document.getElementById('ae-gutter-v');
  const gutterH = document.getElementById('ae-gutter-h');
  const resetBtn = document.getElementById('pane-reset-btn');
  if (!ws || !gutterV || !gutterH) return null;

  let leftW = 230;
  let botH = 130;

  function apply() {
    const r = ws.getBoundingClientRect();
    const maxW = Math.max(150, (r.width || 600) * 0.62);
    leftW = Math.max(120, Math.min(maxW, leftW));
    botH = Math.max(78, Math.min(230, botH));
    ws.style.setProperty('--left-w', `${Math.round(leftW)}px`);
    ws.style.setProperty('--bot-h', `${Math.round(botH)}px`);
  }

  // Vertical gutter (left sidebar width)
  let dragV = false;
  gutterV.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragV = true;
    gutterV.classList.add('is-drag');
    gutterV.setPointerCapture(e.pointerId);
    sfx?.play('tick');
  });
  gutterV.addEventListener('pointermove', (e) => {
    if (!dragV) return;
    const r = ws.getBoundingClientRect();
    leftW = e.clientX - r.left;
    apply();
  });
  const endV = () => { dragV = false; gutterV.classList.remove('is-drag'); };
  gutterV.addEventListener('pointerup', endV);
  gutterV.addEventListener('pointercancel', endV);
  gutterV.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); leftW -= 16; apply(); sfx?.play('tick'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); leftW += 16; apply(); sfx?.play('tick'); }
  });

  // Horizontal gutter (bottom timeline height)
  let dragH = false;
  gutterH.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragH = true;
    gutterH.classList.add('is-drag');
    gutterH.setPointerCapture(e.pointerId);
    sfx?.play('tick');
  });
  gutterH.addEventListener('pointermove', (e) => {
    if (!dragH) return;
    const r = ws.getBoundingClientRect();
    botH = r.bottom - e.clientY;
    apply();
  });
  const endH = () => { dragH = false; gutterH.classList.remove('is-drag'); };
  gutterH.addEventListener('pointerup', endH);
  gutterH.addEventListener('pointercancel', endH);
  gutterH.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); botH += 14; apply(); sfx?.play('tick'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); botH -= 14; apply(); sfx?.play('tick'); }
  });

  // Sidebar active item click
  const items = [...ws.querySelectorAll('.ae-sidebar li')];
  items.forEach((li) => {
    li.style.cursor = 'pointer';
    li.addEventListener('click', () => {
      items.forEach((x) => x.classList.toggle('is-on', x === li));
      sfx?.play('click');
    });
  });

  resetBtn?.addEventListener('click', () => {
    leftW = 230;
    botH = 130;
    apply();
    sfx?.play('chime');
  });

  apply();
}
