// ============================================================================
// EmEF Creative Engineering Lab v2 — Master Orchestrator, Favorites & Telemetry
// ============================================================================
import { initCompanion } from './companion.js';
import { initMicro } from './micro.js';
import { initLens } from './lens.js';
import { initScrollFx } from './scrollfx.js';
import { initParticles } from './particles.js';
import { initRibbon } from './ribbon.js';
import { initMetaballs } from './metaballs.js';
import { initAudioVisualizer } from './audio.js';

const THEME_KEY = 'emef-lab-theme';
const MOTION_KEY = 'emef-lab-motion';
const FAV_KEY = 'emef-lab-favs-v2';
const docEl = document.documentElement;

const listeners = new Set();
const motion = {
  get ok() {
    return docEl.dataset.motion !== 'off';
  },
  set(on) {
    if (on) delete docEl.dataset.motion;
    else docEl.dataset.motion = 'off';
    try { localStorage.setItem(MOTION_KEY, on ? 'on' : 'off'); } catch (_) {}
    syncControls();
    listeners.forEach((fn) => fn(on));
  },
  onChange(fn) {
    listeners.add(fn);
  },
};

// Lightweight live FPS telemetry
const fpsReadout = document.getElementById('fps-readout');
let frameTicks = 0;
let lastFpsCheck = performance.now();
let lastFrameStamp = 0;

function onGpuTick() {
  const now = performance.now();
  if (now - lastFrameStamp > 4) {
    frameTicks++;
    lastFrameStamp = now;
  }
}

window.setInterval(() => {
  if (!fpsReadout) return;
  const now = performance.now();
  if (!motion.ok) {
    fpsReadout.textContent = 'GPU: Idle (0%)';
    frameTicks = 0;
    lastFpsCheck = now;
    return;
  }
  const elapsed = (now - lastFpsCheck) / 1000;
  if (elapsed >= 0.45) {
    const fps = Math.round(frameTicks / elapsed);
    fpsReadout.textContent = fps > 0 ? `FPS: ${fps}` : 'GPU: Idle';
    frameTicks = 0;
    lastFpsCheck = now;
  }
}, 500);

// 1. Initialize all 8 modules
const birdStateEl = document.getElementById('bird-state');
const birdTargetEl = document.getElementById('bird-target');
const companion = initCompanion(document.getElementById('bird-canvas'), motion, {
  onState(st, tgt) {
    if (birdStateEl) birdStateEl.textContent = 'Status: ' + st;
    if (birdTargetEl) birdTargetEl.textContent = 'Target: ' + tgt;
  },
  onTick: onGpuTick,
});

const micro = initMicro(motion);
const lens = initLens(motion);
const scrollFx = initScrollFx(motion);

const particles = initParticles(
  document.getElementById('particle-stage'),
  document.getElementById('particle-canvas'),
  motion,
  { onTick: onGpuTick }
);

const ribbon = initRibbon(
  document.getElementById('ribbon-stage'),
  document.getElementById('ribbon-canvas'),
  motion,
  { onTick: onGpuTick }
);

const metaballs = initMetaballs(
  document.getElementById('meta-stage'),
  document.getElementById('meta-canvas'),
  motion,
  { onTick: onGpuTick }
);

const audioVis = initAudioVisualizer(
  document.getElementById('audio-stage'),
  document.getElementById('audio-canvas'),
  motion,
  { onTick: onGpuTick }
);

// 2. Global Navbar Controls
const themeBtn = document.getElementById('theme-toggle');
const motionBtn = document.getElementById('motion-toggle');
const motionText = document.getElementById('motion-text');
const companionBtn = document.getElementById('companion-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
let companionOn = true;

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

  if (companionBtn) {
    companionBtn.classList.toggle('is-active', companionOn && motion.ok);
    companionBtn.setAttribute('aria-pressed', companionOn ? 'true' : 'false');
  }
}

themeBtn?.addEventListener('click', () => {
  const nextDark = docEl.dataset.theme !== 'dark';
  if (nextDark) docEl.dataset.theme = 'dark';
  else delete docEl.dataset.theme;
  try { localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light'); } catch (_) {}
  syncControls();
  metaballs?.redraw();
});

motionBtn?.addEventListener('click', () => motion.set(!motion.ok));

companionBtn?.addEventListener('click', () => {
  companionOn = !companionOn;
  companion?.setEnabled(companionOn);
  syncControls();
});

// 3. Per-Experiment Interactive Controls
const shapeBtns = [...document.querySelectorAll('[data-shape]')];
shapeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const shape = btn.getAttribute('data-shape');
    if (!shape) return;
    shapeBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (!motion.ok) motion.set(true);
    if (!companionOn) { companionOn = true; companion?.setEnabled(true); syncControls(); }
    companion?.setShape(shape);
  });
});

document.getElementById('bird-scatter-btn')?.addEventListener('click', () => {
  if (!motion.ok) motion.set(true);
  if (!companionOn) { companionOn = true; companion?.setEnabled(true); syncControls(); }
  companion?.scatter();
});

document.getElementById('replay-decode-btn')?.addEventListener('click', () => {
  if (!motion.ok) motion.set(true);
  micro?.replayAllDecodes();
});

document.getElementById('lens-sweep-btn')?.addEventListener('click', () => {
  if (!motion.ok) motion.set(true);
  lens?.sweepAll();
});

document.getElementById('rgb-hit-btn')?.addEventListener('click', () => {
  if (!motion.ok) motion.set(true);
  scrollFx?.triggerRgbImpact();
});

const morphBtns = [...document.querySelectorAll('[data-morph]')];
morphBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const name = btn.getAttribute('data-morph');
    if (!name) return;
    morphBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    particles?.morphTo(name);
  });
});

document.getElementById('particle-burst-btn')?.addEventListener('click', () => {
  if (!motion.ok) motion.set(true);
  particles?.burst();
});

document.getElementById('ribbon-demo-btn')?.addEventListener('click', () => {
  if (!motion.ok) motion.set(true);
  ribbon?.playAutoDemo();
});

const metaBlend = document.getElementById('meta-blend');
const metaBlendVal = document.getElementById('meta-blend-val');
metaBlend?.addEventListener('input', () => {
  const v = parseFloat(metaBlend.value);
  metaballs?.setBlend(v);
  if (metaBlendVal) metaBlendVal.textContent = v.toFixed(2);
});

// 4. Shortlist / Bookmark Manager (persisted in localStorage)
const defaultFavs = ['01. 3D Companion', '03. Variable Font Lens'];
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
