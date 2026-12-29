// ============================================================================
// EmEF Creative Lab · Batch 3 Orchestrator, Telemetry & Shared Favorites
// ============================================================================
import { initLumaDissolve } from './luma.js';
import { initMiniKurv } from './minikurv.js';
import { initFluid } from './fluid.js';
import { initGravityDom } from './gravity.js';
import { initVerletRopes } from './rope.js';
import { initModernApis } from './modern.js';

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

// Lightweight live FPS readout
const fpsReadout = document.getElementById('fps-readout');
let ticks = 0, lastCheck = performance.now(), lastStamp = 0;
function onGpuTick() {
  const now = performance.now();
  if (now - lastStamp > 4) { ticks++; lastStamp = now; }
}

window.setInterval(() => {
  if (!fpsReadout) return;
  const now = performance.now();
  if (!motion.ok) {
    fpsReadout.textContent = 'GPU: Idle (0%)';
    ticks = 0; lastCheck = now; return;
  }
  const el = (now - lastCheck) / 1000;
  if (el >= 0.45) {
    const fps = Math.round(ticks / el);
    fpsReadout.textContent = fps > 0 ? `FPS: ${fps}` : 'GPU: Idle';
    ticks = 0; lastCheck = now;
  }
}, 500);

// Initialize all 6 Batch 3 modules
initLumaDissolve(document.getElementById('luma-stage'), document.getElementById('luma-canvas'), motion, { onTick: onGpuTick });
const miniKurv = initMiniKurv(motion, { onTick: onGpuTick });
initFluid(document.getElementById('fluid-stage'), document.getElementById('fluid-canvas'), motion, { onTick: onGpuTick });
initGravityDom(document.getElementById('gravity-arena'), motion, { onTick: onGpuTick });
const ropes = initVerletRopes(document.getElementById('rope-stage'), document.getElementById('rope-canvas'), motion, { onTick: onGpuTick });
initModernApis(motion);

// Navbar controls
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

themeBtn?.addEventListener('click', () => {
  const nextDark = docEl.dataset.theme !== 'dark';
  if (nextDark) docEl.dataset.theme = 'dark';
  else delete docEl.dataset.theme;
  try { localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light'); } catch (_) {}
  syncControls();
  miniKurv?.redraw();
  ropes?.redraw();
});

motionBtn?.addEventListener('click', () => motion.set(!motion.ok));

// Shared Shortlist across Batch 2 & Batch 3
const defaultFavs = ['01. 3D Companion', '02. Magnetic & Split-Text', '03. Variable Font Lens', 'B3-01. S_DissolveLuma Shader'];
let favSet = new Set(defaultFavs);
try {
  const raw = localStorage.getItem(FAV_KEY);
  if (raw) {
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) favSet = new Set(arr);
  }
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
    if (favSet.size === 0) {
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
    renderShortlist();
  });
});

copyShortlistBtn?.addEventListener('click', async () => {
  const list = [...favSet].sort();
  const txt = list.length ? 'Efek favorit EmEF Lab: ' + list.join(', ') : 'Belum ada efek favorit dipilih.';
  try {
    await navigator.clipboard?.writeText(txt);
    if (shortlistHint) shortlistHint.textContent = 'Daftar favorit disalin ke clipboard: ' + list.join(', ');
  } catch (_) {
    if (shortlistHint) shortlistHint.textContent = txt;
  }
});

renderShortlist();
syncControls();
