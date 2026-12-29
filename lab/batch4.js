// ============================================================================
// EmEF Creative Lab · Batch 4 Master Orchestrator
// ============================================================================
import { createMicroSfx, initCommandPalette } from './cmdk.js';
import { initCompare } from './compare.js';
import { initDepthDither } from './depthdither.js';
import { initRaymarch } from './raymarch.js';
import { initSplitPane } from './layoutlab.js';
import { initFluidHd } from './fluidhd.js';

const THEME_KEY = 'emef-lab-theme';
const MOTION_KEY = 'emef-lab-motion';
const FAV_KEY = 'emef-lab-favs-v2';
const docEl = document.documentElement;

const listeners = new Set();
const motion = {
  get ok() { return docEl.dataset.motion !== 'off'; },
  set(on) {
    if (on) delete docEl.dataset.motion;
    else docEl.dataset.motion = 'off';
    try { localStorage.setItem(MOTION_KEY, on ? 'on' : 'off'); } catch (_) {}
    syncControls();
    listeners.forEach((fn) => fn(on));
  },
  onChange(fn) { listeners.add(fn); },
};

// Live lightweight FPS meter
const fpsReadout = document.getElementById('fps-readout');
let ticks = 0, lastCheck = performance.now(), lastStamp = 0;
function onGpuTick() {
  const now = performance.now();
  if (now - lastStamp > 4) { ticks++; lastStamp = now; }
}
window.setInterval(() => {
  if (!fpsReadout) return;
  const now = performance.now();
  if (!motion.ok) { fpsReadout.textContent = 'GPU: Idle (0%)'; ticks = 0; lastCheck = now; return; }
  const el = (now - lastCheck) / 1000;
  if (el >= 0.45) {
    const fps = Math.round(ticks / el);
    fpsReadout.textContent = fps > 0 ? `FPS: ${fps}` : 'GPU: Idle';
    ticks = 0; lastCheck = now;
  }
}, 500);

// Micro-SFX Engine (opt-in, mute by default)
const sfx = createMicroSfx();
const sfxBtn = document.getElementById('sfx-toggle');
const sfxText = document.getElementById('sfx-text');
function syncSfx() {
  if (sfxBtn) {
    sfxBtn.classList.toggle('is-active', sfx.enabled);
    sfxBtn.setAttribute('aria-pressed', sfx.enabled ? 'true' : 'false');
  }
  if (sfxText) sfxText.textContent = sfx.enabled ? 'SFX: On' : 'SFX: Off';
}
const toggleSfx = () => { sfx.setEnabled(!sfx.enabled); syncSfx(); };
sfxBtn?.addEventListener('click', toggleSfx);
document.getElementById('sfx-demo-toggle')?.addEventListener('click', toggleSfx);
document.querySelectorAll('[data-sfx-test]').forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.play(btn.getAttribute('data-sfx-test') || 'click', true);
  });
});

// Initialize all Batch 4 experiments
const compare = initCompare(sfx);
const depthDither = initDepthDither(document.getElementById('depth-stage'), document.getElementById('depth-canvas'), motion, sfx, { onTick: onGpuTick });
initRaymarch(document.getElementById('ray-stage'), document.getElementById('ray-canvas'), motion, { onTick: onGpuTick });
initSplitPane(sfx);
const fluidHd = initFluidHd(document.getElementById('fhd-stage'), document.getElementById('fhd-canvas'), motion, { onTick: onGpuTick });

// Theme & Motion toggles
const themeBtn = document.getElementById('theme-toggle');
const motionBtn = document.getElementById('motion-toggle');
const motionText = document.getElementById('motion-text');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function syncControls() {
  const dark = docEl.dataset.theme === 'dark';
  if (themeBtn) {
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
  }
  if (themeMeta) themeMeta.content = dark ? '#090E1C' : '#ECE4D5';
  const off = !motion.ok;
  if (motionBtn) motionBtn.setAttribute('aria-pressed', off ? 'true' : 'false');
  if (motionText) motionText.textContent = off ? 'Motion: Off' : 'Motion: On';
}

function toggleTheme() {
  const nextDark = docEl.dataset.theme !== 'dark';
  if (nextDark) docEl.dataset.theme = 'dark';
  else delete docEl.dataset.theme;
  try { localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light'); } catch (_) {}
  syncControls();
  sfx.play('click');
}

themeBtn?.addEventListener('click', toggleTheme);
motionBtn?.addEventListener('click', () => { motion.set(!motion.ok); sfx.play('click'); });

// Ctrl+K Command Palette commands
const jumpTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: motion.ok ? 'smooth' : 'instant', block: 'start' });
initCommandPalette([
  { title: 'Lompat: 02 Before / After Comparison', cat: 'Navigasi', keywords: 'compare upscale motiq', run: () => jumpTo('exp-compare') },
  { title: 'Lompat: 03 3D Depth Parallax & Bayer Dither', cat: 'Navigasi', keywords: 'depth dither halftone schwi', run: () => jumpTo('exp-depth') },
  { title: 'Lompat: 04 3D Raymarching Glass', cat: 'Navigasi', keywords: 'raymarch glass 3d', run: () => jumpTo('exp-raymarch') },
  { title: 'Lompat: 05 Scroll 3D Stack & AE Split-Pane', cat: 'Navigasi', keywords: 'stack pane timeline', run: () => jumpTo('exp-stack') },
  { title: 'Lompat: 06 HD GPU Navier-Stokes Fluid', cat: 'Navigasi', keywords: 'fluid hd fbo', run: () => { jumpTo('exp-fluidhd'); fluidHd?.injectHdBurst(); } },
  { title: 'Aktifkan Mode Bayer Dither Lens', cat: 'Aksi', keywords: 'dither retro cobalt', run: () => { jumpTo('exp-depth'); document.querySelector('[data-depth-mode="1"]')?.click(); } },
  { title: 'Suntik Pusaran HD Fluid', cat: 'Aksi', keywords: 'fluid splat burst', run: () => { jumpTo('exp-fluidhd'); fluidHd?.injectHdBurst(); } },
  { title: 'Ganti Tema Terang / Gelap', cat: 'Tampilan', keywords: 'dark light theme', run: toggleTheme },
  { title: 'Toggle Animasi (Motion On / Off)', cat: 'Performa', keywords: 'motion static pause', run: () => motion.set(!motion.ok) },
  { title: 'Nyalakan / Matikan Micro-SFX UI', cat: 'Audio', keywords: 'sound sfx click', run: toggleSfx },
  { title: 'Salin Email EmEF (emfaisal.work@gmail.com)', cat: 'Kontak', keywords: 'email copy kontak', run: () => navigator.clipboard?.writeText('emfaisal.work@gmail.com') },
  { title: 'Buka Lab Batch 3 (Mini-Kurv Fixed & S_DissolveLuma)', cat: 'Lab', keywords: 'batch 3 kurv luma', run: () => { window.location.href = 'batch3.html'; } },
  { title: 'Buka Lab Batch 2 (3D Bird & Font Lens)', cat: 'Lab', keywords: 'batch 2 bird lens', run: () => { window.location.href = 'index.html'; } },
], sfx);

// Shared Shortlist
const defaultFavs = ['01. 3D Companion', '02. Magnetic & Split-Text', '03. Variable Font Lens', 'B3-01. S_DissolveLuma Shader'];
let favSet = new Set(defaultFavs);
try {
  const raw = localStorage.getItem(FAV_KEY);
  if (raw) { const arr = JSON.parse(raw); if (Array.isArray(arr)) favSet = new Set(arr); }
} catch (_) {}

const favBtns = [...document.querySelectorAll('[data-fav]')];
const shortlistChips = document.getElementById('shortlist-chips');
const shortlistHint = document.getElementById('shortlist-hint');
const copyShortlistBtn = document.getElementById('copy-shortlist-btn');

function renderShortlist() {
  favBtns.forEach((btn) => {
    const key = btn.getAttribute('data-fav');
    const saved = favSet.has(key);
    btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    btn.textContent = saved ? '★ Favorit' : '☆ Simpan';
  });
  if (shortlistChips) {
    shortlistChips.textContent = '';
    if (!favSet.size) {
      const empty = document.createElement('span');
      empty.className = 'hud-chip hud-chip--muted';
      empty.textContent = 'Belum ada eksperimen yang ditandai.';
      shortlistChips.append(empty);
    } else {
      [...favSet].sort().forEach((name) => {
        const chip = document.createElement('span');
        chip.className = 'shortlist-chip';
        chip.textContent = '★ ' + name;
        shortlistChips.append(chip);
      });
    }
  }
  try { localStorage.setItem(FAV_KEY, JSON.stringify([...favSet])); } catch (_) {}
}

favBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-fav');
    if (!key) return;
    if (favSet.has(key)) favSet.delete(key);
    else favSet.add(key);
    sfx.play('click');
    renderShortlist();
  });
});

copyShortlistBtn?.addEventListener('click', async () => {
  const list = [...favSet].sort();
  const txt = list.length ? 'Efek favorit EmEF Lab: ' + list.join(', ') : 'Belum ada efek favorit dipilih.';
  try {
    await navigator.clipboard?.writeText(txt);
    sfx.play('chime');
    if (shortlistHint) shortlistHint.textContent = 'Daftar favorit disalin ke clipboard: ' + list.join(', ');
  } catch (_) {
    if (shortlistHint) shortlistHint.textContent = txt;
  }
});

renderShortlist();
syncSfx();
syncControls();
