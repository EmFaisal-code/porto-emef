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

const modules = [
  initMicroSuite(fxState),
  initOrigamiBird(fxState),
  initLumaStage(fxState),
  initLiquidGlassFrames(fxState),
  initMiniKurv(fxState),
  initAsciiWordmark(fxState),
  initWorkspaceSuite(fxState),
  initAudioDeckPopover(fxState),
  initScrollScrub(fxState),
];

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
