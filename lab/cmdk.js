// ============================================================================
// BATCH 4 · 01. CTRL+K COMMAND PALETTE + TACTILE MICRO-SFX (WEB AUDIO API)
// Zero external dependencies, zero MP3 files, opt-in mute by default.
// ============================================================================

export function createMicroSfx() {
  let enabled = false;
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function play(kind = 'click', force = false) {
    if (!enabled && !force) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;

    if (kind === 'tick') {
      // Ultra-short 8ms mechanical timeline scrub tick
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1650, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.012);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.014);
      osc.connect(g); g.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.016);
    } else if (kind === 'chime') {
      // Crisp 2-note glass confirm chime
      [587.33, 880].forEach((freq, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.045);
        g.gain.setValueAtTime(0.06, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.045 + 0.14);
        osc.connect(g); g.connect(ac.destination);
        osc.start(t + i * 0.045); osc.stop(t + i * 0.045 + 0.15);
      });
    } else {
      // Soft tactile mechanical switch click
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + 0.022);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.026);
      osc.connect(g); g.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.028);
    }
  }

  return {
    get enabled() { return enabled; },
    setEnabled(val) {
      enabled = !!val;
      if (enabled) play('chime', true);
    },
    play,
  };
}

export function initCommandPalette(commands, sfx) {
  const overlay = document.getElementById('cmdk-overlay');
  const backdrop = document.getElementById('cmdk-backdrop');
  const input = document.getElementById('cmdk-input');
  const listEl = document.getElementById('cmdk-list');
  const lastActionEl = document.getElementById('cmdk-last-action');
  if (!overlay || !input || !listEl) return null;

  let open = false;
  let filtered = commands.slice();
  let selIdx = 0;
  let prevFocus = null;

  function renderList() {
    const q = input.value.trim().toLowerCase();
    filtered = q
      ? commands.filter((c) => `${c.title} ${c.cat} ${c.keywords || ''}`.toLowerCase().includes(q))
      : commands.slice();
    selIdx = Math.min(selIdx, Math.max(0, filtered.length - 1));

    listEl.textContent = '';
    if (!filtered.length) {
      const li = document.createElement('li');
      li.className = 'cmdk-empty';
      li.textContent = `Tidak ada perintah untuk "${input.value}"`;
      listEl.append(li);
      return;
    }

    filtered.forEach((cmd, idx) => {
      const li = document.createElement('li');
      li.className = 'cmdk-item';
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', idx === selIdx ? 'true' : 'false');
      li.innerHTML = `<span>${cmd.title}</span><span class="cmdk-item-cat">${cmd.cat}</span>`;
      li.addEventListener('pointerenter', () => {
        if (selIdx !== idx) { selIdx = idx; updateSelection(); }
      });
      li.addEventListener('click', () => runSelected(idx));
      listEl.append(li);
    });
  }

  function updateSelection() {
    [...listEl.children].forEach((el, i) => {
      el.setAttribute('aria-selected', i === selIdx ? 'true' : 'false');
      if (i === selIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function runSelected(idx = selIdx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    closePalette();
    sfx?.play('chime');
    cmd.run();
    if (lastActionEl) lastActionEl.textContent = 'Aksi terakhir: ' + cmd.title;
  }

  function openPalette() {
    if (open) return;
    open = true;
    prevFocus = document.activeElement;
    overlay.hidden = false;
    input.value = '';
    selIdx = 0;
    renderList();
    sfx?.play('click');
    window.setTimeout(() => input.focus(), 10);
  }

  function closePalette() {
    if (!open) return;
    open = false;
    overlay.hidden = true;
    if (prevFocus && prevFocus.focus) prevFocus.focus();
  }

  input.addEventListener('input', () => { selIdx = 0; renderList(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length) { selIdx = (selIdx + 1) % filtered.length; updateSelection(); sfx?.play('tick'); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length) { selIdx = (selIdx - 1 + filtered.length) % filtered.length; updateSelection(); sfx?.play('tick'); }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runSelected();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  });

  backdrop?.addEventListener('click', closePalette);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (open) closePalette();
      else openPalette();
    } else if (e.key === 'Escape' && open) {
      closePalette();
    }
  });

  document.getElementById('cmdk-open-btn')?.addEventListener('click', openPalette);
  document.getElementById('cmdk-hero-btn')?.addEventListener('click', openPalette);

  return { open: openPalette, close: closePalette };
}
