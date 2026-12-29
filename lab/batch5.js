// ============================================================================
// EmEF Creative Lab - Batch 5 Master Orchestrator
// ============================================================================

import { initLiquidGlass } from './liquidglass.js';
import { initScrollScrub } from './scrollscrub.js';
import { initGooeyIsland } from './gooey.js';
import { initCurvedGallery } from './gallery3d.js';
import { initAudioDeck } from './audiodeck.js';
import { initHoloCards } from './holocard.js';
import { initAsciiField } from './ascii.js';

const root = document.documentElement;
const fpsEl = document.getElementById('fps-readout');
const motionBtn = document.getElementById('motion-toggle');
const motionText = document.getElementById('motion-text');
const themeBtn = document.getElementById('theme-toggle');
const shortlistChips = document.getElementById('shortlist-chips');
const shortlistHint = document.getElementById('shortlist-hint');
const copyBtn = document.getElementById('copy-shortlist-btn');

let fpsFrames = 0;
let fpsWindowStart = performance.now();
let lastTick = 0;

const state = {
  motion: root.dataset.motion !== 'off',
  theme: root.dataset.theme === 'dark' ? 'dark' : 'light',
  tickFps(now) {
    lastTick = now;
    fpsFrames += 1;
    const elapsed = now - fpsWindowStart;
    if (elapsed >= 600) {
      const fps = Math.round((fpsFrames * 1000) / elapsed);
      if (fpsEl) fpsEl.textContent = `FPS: ${Math.min(fps, 240)}`;
      fpsFrames = 0;
      fpsWindowStart = now;
    }
  },
};

setInterval(() => {
  if (!fpsEl) return;
  if (!state.motion) {
    fpsEl.textContent = 'Motion: Off';
  } else if (performance.now() - lastTick > 900) {
    fpsEl.textContent = 'GPU: Idle';
  }
}, 900);

const controllers = [
  initLiquidGlass(state),
  initScrollScrub(state),
  initGooeyIsland(state),
  initCurvedGallery(state),
  initAudioDeck(state),
  initHoloCards(state),
  initAsciiField(state),
];

function syncMotionUI() {
  root.dataset.motion = state.motion ? 'on' : 'off';
  if (motionBtn) motionBtn.setAttribute('aria-pressed', String(!state.motion));
  if (motionText) motionText.textContent = state.motion ? 'Motion: On' : 'Motion: Off';
  if (!state.motion && fpsEl) fpsEl.textContent = 'Motion: Off';
}

motionBtn?.addEventListener('click', () => {
  state.motion = !state.motion;
  try { localStorage.setItem('emef-lab-motion', state.motion ? 'on' : 'off'); } catch (_) {}
  syncMotionUI();
  controllers.forEach((c) => c.setMotion?.(state.motion));
});

function syncThemeUI() {
  if (state.theme === 'dark') {
    root.dataset.theme = 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#090E1C');
    themeBtn?.setAttribute('aria-pressed', 'true');
    themeBtn?.setAttribute('aria-label', 'Aktifkan mode terang');
  } else {
    delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#ECE4D5');
    themeBtn?.setAttribute('aria-pressed', 'false');
    themeBtn?.setAttribute('aria-label', 'Aktifkan mode gelap');
  }
}

themeBtn?.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('emef-lab-theme', state.theme); } catch (_) {}
  syncThemeUI();
});

// Shared Favorites Shortlist across Batch 2, 3, 4 & 5
const FAV_KEY = 'emef-lab-favs';
let favs = [];
try {
  const saved = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
  if (Array.isArray(saved)) favs = saved;
} catch (_) {}

const favButtons = Array.from(document.querySelectorAll('.fav-btn'));

function renderShortlist() {
  favButtons.forEach((btn) => {
    const name = btn.dataset.fav;
    const active = favs.includes(name);
    btn.classList.toggle('is-saved', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.textContent = active ? '★ Favorit' : '☆ Simpan';
  });

  if (shortlistChips) {
    shortlistChips.innerHTML = '';
    favs.forEach((name) => {
      const chip = document.createElement('span');
      chip.className = 'shortlist-chip';
      chip.textContent = `★ ${name}`;
      shortlistChips.appendChild(chip);
    });
  }
  if (shortlistHint) {
    shortlistHint.textContent = favs.length > 0
      ? `${favs.length} efek tersimpan dari seluruh batch. Kamu bisa salin daftarnya kapan saja.`
      : 'Klik tombol "☆ Simpan" di eksperimen mana saja untuk mencatatnya di sini.';
  }
}

favButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.fav;
    if (favs.includes(name)) favs = favs.filter((f) => f !== name);
    else favs.push(name);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (_) {}
    renderShortlist();
  });
});

copyBtn?.addEventListener('click', () => {
  const text = favs.length > 0
    ? `Efek favorit EmEF Lab:\n- ${favs.join('\n- ')}`
    : 'Belum ada efek favorit yang dipilih.';
  navigator.clipboard?.writeText(text).then(() => {
    copyBtn.textContent = 'Tersalin ✓';
    setTimeout(() => { copyBtn.textContent = 'Salin Daftar Favorit'; }, 1400);
  }).catch(() => {});
});

syncMotionUI();
syncThemeUI();
renderShortlist();
