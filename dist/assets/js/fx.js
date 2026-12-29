// ============================================================================
// EmEF Production Creative FX Coordinator (Lightweight Curated Suite)
// ============================================================================

import { initMicroSuite } from './micro.js?v=0f7e08f8';
import { initOrigamiBird } from './bird.js?v=0f7e08f8';
import { initLumaStage } from './luma.js?v=0f7e08f8';
import { initLiquidGlassFrames } from './liquidglass.js?v=0f7e08f8';
import { initMiniKurv } from './minikurv.js?v=0f7e08f8';
import { initAsciiWordmark } from './ascii.js?v=0f7e08f8';
import { initWorkspaceSuite } from './workspace.js?v=0f7e08f8';
import { initAudioDeckPopover } from './audiodeck.js?v=0f7e08f8';
import { initScrollScrub } from './scrollscrub.js?v=0f7e08f8';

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
