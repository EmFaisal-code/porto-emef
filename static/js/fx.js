// ============================================================================
// EmEF Production Creative FX Coordinator (Lightweight Curated Suite)
// ============================================================================

import { initMicroSuite } from './micro.js';
import { initOrigamiBird } from './bird.js';
import { initLumaStage } from './luma.js';
import { initLiquidGlassFrames } from './liquidglass.js';
import { initMiniKurv } from './minikurv.js';
import { initAsciiWordmark } from './ascii.js';
import { initWorkspaceSuite } from './workspace.js';
import { initAudioDeckPopover } from './audiodeck.js';
import { initScrollScrub } from './scrollscrub.js';

const docEl = document.documentElement;

const fxState = {
  get motion() {
    return docEl.dataset.motion !== 'off';
  },
  get dark() {
    return docEl.dataset.theme === 'dark';
  },
  get lang() {
    return docEl.lang === 'id' ? 'id' : 'en';
  },
};

function safeInit(fn) {
  try {
    return fn(fxState);
  } catch (err) {
    console.warn('[EmEF FX]', err);
    return null;
  }
}

const modules = [
  safeInit(initMicroSuite),
  safeInit(initOrigamiBird),
  safeInit(initLumaStage),
  safeInit(initLiquidGlassFrames),
  safeInit(initMiniKurv),
  safeInit(initAsciiWordmark),
  safeInit(initWorkspaceSuite),
  safeInit(initAudioDeckPopover),
  safeInit(initScrollScrub),
].filter(Boolean);

window.addEventListener('emef:motion', () => {
  const on = fxState.motion;
  modules.forEach((m) => m?.setMotion?.(on));
});

window.addEventListener('emef:theme', () => {
  const dark = fxState.dark;
  modules.forEach((m) => m?.setTheme?.(dark));
});

window.addEventListener('emef:lang', (e) => {
  modules.forEach((m) => m?.setLang?.(e.detail?.lang || fxState.lang, e.detail?.dict));
});
