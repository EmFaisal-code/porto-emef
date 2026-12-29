//! Modern Cobalt-on-Sand CSS faithful 1:1 to our approved FigCraft design.
//! Glass dose cap (R-10): strictly 2 surfaces (.glass-nav and .hero-dock).
//! Shadow elevation (R-12): strictly 2 foreground layers (.glass-nav and .hero-stage).
//! Motion (frontend-ui-animator + design-taste-frontend): GPU transform/opacity only,
//! hero entrance once on load, tactile fine-pointer hover/press, full reduced-motion support.

pub const STYLE_CSS: &str = r#"/* ==========================================================================
   EmEF (@em.n.ef) · Modern Cobalt on Sand Design System
   Dials: ENERGY 3 / RHYTHM 3 / MOTION 2
   ========================================================================== */
:root {
  --sand: #ECE4D5;
  --card: #F5EFE4;
  --card-surface: rgba(248, 243, 234, 0.92);
  --card-tint: #E3D8C5;
  --ink: #062B8A;
  --ink-hover: #041E63;
  --accent-line: #062B8A;
  --muted: #274388;
  --muted-soft: #37508F;
  --hairline: #CFC2AC;

  --inv-bg: #062B8A;
  --inv-band-glow: rgba(28, 86, 224, 0.34);
  --inv-rule: rgba(236, 228, 213, 0.24);
  --inv-ink: #ECE4D5;
  --inv-btn-ink: #062B8A;
  --inv-bright: #F8F4EC;
  --inv-muted: #C8D5F2;

  --bezel: #0B132B;
  --bezel-border: #062B8A;
  --bezel-dot: #3D73FF;
  --glass-light: rgba(248, 244, 236, 0.9);
  --nav-solid: #F5EFE4;
  --glass-light-rim: rgba(255, 255, 255, 0.92);
  --dock-bg: rgba(245, 239, 228, 0.88);
  --dock-active-bg: #FBF8F2;
  --dock-hover-bg: #FAF6EE;
  --btn-outline-hover: rgba(6, 43, 138, 0.08);
  --row-hover: rgba(6, 43, 138, 0.04);

  /* Cinematic Parallax City Skyline Tokens (Light Mode: Sunlit Architectural Metropolis) */
  --sky-bg: linear-gradient(
    180deg,
    #F5F0E6 0%,
    #ECE4D5 56%,
    #DFD7C8 100%
  );
  --horizon-glow: radial-gradient(
    90% 42% at 50% 94%,
    rgba(24, 72, 192, 0.14) 0%,
    rgba(255, 250, 240, 0.55) 45%,
    rgba(236, 228, 213, 0) 78%
  );
  --celestial-bg: radial-gradient(
    circle at 50% 50%,
    rgba(255, 253, 248, 0.96) 0%,
    rgba(255, 250, 238, 0.72) 26%,
    rgba(240, 228, 206, 0.25) 54%,
    rgba(236, 228, 213, 0) 72%
  );
  --beam-grad: linear-gradient(
    180deg,
    rgba(255, 253, 248, 0) 0%,
    rgba(255, 253, 248, 0.52) 48%,
    rgba(24, 72, 192, 0.06) 100%
  );
  --stars-op: 0;
  --stars-color: #D8E6FF;
  --bldg-far: rgba(14, 52, 152, 0.075);
  --bldg-mid: rgba(10, 44, 138, 0.115);
  --bldg-near: rgba(6, 43, 138, 0.155);
  --bridge-cable: rgba(6, 43, 138, 0.16);
  --win-cool: rgba(255, 253, 248, 0.72);
  --win-warm: rgba(255, 248, 232, 0.58);
  --beacon-color: rgba(6, 43, 138, 0.42);
  --streak-cool: #1C54E0;
  --streak-warm: #062B8A;
  --streak-op: 0.48;
  --city-vignette: linear-gradient(
    180deg,
    rgba(236, 228, 213, 0) 0%,
    rgba(236, 228, 213, 0) 86%,
    rgba(222, 212, 196, 0.32) 100%
  );
  --band-beam: linear-gradient(
    105deg,
    rgba(236, 228, 213, 0) 0%,
    rgba(140, 178, 255, 0.08) 32%,
    rgba(236, 228, 213, 0.16) 49%,
    rgba(255, 252, 245, 0.24) 51%,
    rgba(140, 178, 255, 0.09) 62%,
    rgba(236, 228, 213, 0) 100%
  );

  --shadow-nav: 0 8px 24px -8px rgba(6, 43, 138, 0.11);
  --shadow-hero: 0 22px 44px -14px rgba(6, 43, 138, 0.22);
  --scroll-track: #ECE4D5;
  --scroll-thumb: rgba(6, 43, 138, 0.26);
  --scroll-thumb-hover: rgba(6, 43, 138, 0.54);
  --scroll-thumb-active: #062B8A;

  --font-display: 'Barlow', system-ui, -apple-system, sans-serif;
  --font-body: 'Work Sans', system-ui, -apple-system, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Consolas, monospace;

  --wrap: 1280px;
  --gut: clamp(20px, 5vw, 80px);
  --ease-ui: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-enter: cubic-bezier(0.22, 1, 0.36, 1);
  --t-in: 150ms;
  --t-out: 120ms;
  --t-press: 90ms;
}

/* ==========================================================================
   DARK MODE: Midnight Cobalt Studio (WCAG AAA Verified >= 6.00:1 over peak)
   ========================================================================== */
html[data-theme="dark"] {
  color-scheme: dark;
  --sand: #090E1C;
  --card: #10182C;
  --card-surface: #10182C;
  --card-tint: #18233E;
  --ink: #EFE8DA;
  --ink-hover: #FAF6EE;
  --accent-line: #4E82FF;
  --muted: #B7C4E0;
  --muted-soft: #93A6CC;
  --hairline: #223154;

  --inv-bg: #0D2566;
  --inv-band-glow: rgba(78, 130, 255, 0.26);
  --inv-rule: rgba(200, 214, 245, 0.22);
  --inv-ink: #F4EFE4;
  --inv-btn-ink: #090E1C;
  --inv-bright: #FAF6EE;
  --inv-muted: #C8D6F5;

  --bezel: #050914;
  --bezel-border: #2B4580;
  --bezel-dot: #4E82FF;
  --glass-light: rgba(12, 20, 38, 0.88);
  --nav-solid: #0F172B;
  --glass-light-rim: rgba(200, 214, 245, 0.14);
  --dock-bg: #10182C;
  --dock-active-bg: #162242;
  --dock-hover-bg: #15203B;
  --btn-outline-hover: rgba(239, 232, 218, 0.1);
  --row-hover: rgba(78, 130, 255, 0.08);

  /* Cinematic Parallax City Skyline Tokens (Dark Mode: Midnight Cobalt Metropolis) */
  --sky-bg: linear-gradient(
    180deg,
    #060A15 0%,
    #091126 52%,
    #10224E 100%
  );
  --horizon-glow: radial-gradient(
    94% 48% at 50% 96%,
    rgba(46, 108, 255, 0.34) 0%,
    rgba(24, 66, 184, 0.18) 44%,
    rgba(9, 14, 28, 0) 76%
  );
  --celestial-bg: radial-gradient(
    circle at 50% 50%,
    rgba(246, 240, 226, 0.92) 0%,
    rgba(196, 218, 255, 0.56) 24%,
    rgba(64, 122, 255, 0.18) 48%,
    rgba(9, 14, 28, 0) 72%
  );
  --beam-grad: linear-gradient(
    180deg,
    rgba(110, 168, 255, 0) 0%,
    rgba(86, 144, 255, 0.16) 54%,
    rgba(180, 212, 255, 0.26) 100%
  );
  --stars-op: 0.78;
  --stars-color: #D8E6FF;
  --bldg-far: #0D1C42;
  --bldg-mid: #09132E;
  --bldg-near: #050A18;
  --bridge-cable: rgba(126, 172, 255, 0.34);
  --win-cool: rgba(126, 184, 255, 0.72);
  --win-warm: rgba(248, 224, 178, 0.66);
  --beacon-color: #78B2FF;
  --streak-cool: #70ACFF;
  --streak-warm: #F6DFAF;
  --streak-op: 0.96;
  --city-vignette: linear-gradient(
    180deg,
    rgba(6, 10, 21, 0) 0%,
    rgba(6, 10, 21, 0) 84%,
    rgba(5, 9, 20, 0.6) 100%
  );
  --band-beam: linear-gradient(
    105deg,
    rgba(13, 37, 102, 0) 0%,
    rgba(92, 144, 255, 0.12) 32%,
    rgba(186, 214, 255, 0.22) 50%,
    rgba(92, 144, 255, 0.1) 66%,
    rgba(13, 37, 102, 0) 100%
  );

  --shadow-nav: 0 10px 28px -8px rgba(0, 0, 0, 0.5);
  --shadow-hero: 0 24px 48px -12px rgba(0, 0, 0, 0.65);
  --scroll-track: #060A15;
  --scroll-thumb: rgba(110, 156, 255, 0.28);
  --scroll-thumb-hover: rgba(110, 156, 255, 0.58);
  --scroll-thumb-active: #6E9CFF;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: 104px;
  -webkit-text-size-adjust: 100%;
}
@-moz-document url-prefix() {
  html {
    scrollbar-width: thin;
    scrollbar-color: var(--scroll-thumb) var(--scroll-track);
  }
}

/* Modern ultra-slim theme-aware scrollbar (Chrome / Edge / Brave / Safari) */
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}

::-webkit-scrollbar-track {
  background: var(--scroll-track);
}

::-webkit-scrollbar-thumb {
  background: var(--scroll-thumb);
  border-radius: 999px;
  border: 1.5px solid var(--scroll-track);
}

::-webkit-scrollbar-thumb:hover {
  background: var(--scroll-thumb-hover);
}

::-webkit-scrollbar-thumb:active {
  background: var(--scroll-thumb-active);
}

::-webkit-scrollbar-corner {
  background: var(--scroll-track);
}

body {
  background: var(--sand);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.62;
  overflow-x: clip;
  min-height: 100svh;
  text-rendering: optimizeLegibility;
}

main,
footer {
  position: relative;
  z-index: 1;
}

/* ==========================================================================
   5-LAYER GPU-COMPOSITED PARALLAX CITY SKYLINE WALLPAPER (Zero-Paint, 60/120 FPS)
   Compile-time Rust architectural vectors across 5 isolated transform-only planes.
   Zero runtime blur(), zero Canvas loops, zero :root recalc on scroll.
   ========================================================================== */
.city-stage {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  contain: strict;
}

.city-sky {
  position: absolute;
  inset: 0;
  background: var(--sky-bg);
}

.city-horizon {
  position: absolute;
  inset: 0;
  background: var(--horizon-glow);
}

.city-celestial {
  position: absolute;
  top: clamp(36px, 5vh, 72px);
  right: clamp(4%, 7vw, 10%);
  width: clamp(160px, 16vw, 240px);
  height: clamp(160px, 16vw, 240px);
  border-radius: 50%;
  background: var(--celestial-bg);
  contain: strict;
  will-change: transform;
}

.city-beam {
  position: absolute;
  bottom: 18vh;
  height: 78vh;
  transform-origin: bottom center;
  background: var(--beam-grad);
  clip-path: polygon(44% 100%, 56% 100%, 100% 0%, 0% 0%);
  contain: strict;
  will-change: transform;
}

.city-beam--a {
  left: 22%;
  width: clamp(160px, 18vw, 260px);
  transform: rotate(-20deg);
}

.city-beam--b {
  right: 26%;
  width: clamp(130px, 14vw, 210px);
  transform: rotate(16deg);
}

.city-stars {
  position: absolute;
  top: 0;
  left: -4%;
  width: 108%;
  height: 58vh;
  color: var(--stars-color);
  opacity: var(--stars-op);
  contain: layout style paint;
  will-change: transform;
}

.city-layer {
  position: absolute;
  left: -18vw;
  width: 136vw;
  bottom: 0;
  contain: layout style paint;
  will-change: transform;
}

.city-layer--far {
  height: clamp(230px, 46vh, 430px);
}

.city-layer--mid {
  height: clamp(210px, 41vh, 385px);
}

.city-layer--near {
  height: clamp(140px, 26vh, 250px);
}

.city-layer--streaks {
  height: clamp(140px, 26vh, 250px);
  opacity: var(--streak-op);
}

.city-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.bldg-far {
  fill: var(--bldg-far);
}

.bldg-mid {
  fill: var(--bldg-mid);
}

.bldg-near {
  fill: var(--bldg-near);
}

.bridge-cables {
  stroke: var(--bridge-cable);
  stroke-width: 1.25;
}

.win-cool {
  fill: var(--win-cool);
}

.win-warm {
  fill: var(--win-warm);
}

.city-beacon {
  fill: var(--beacon-color);
}

.streak-cool {
  color: var(--streak-cool);
}

.streak-warm {
  color: var(--streak-warm);
}

.city-vignette {
  position: absolute;
  inset: 0;
  background: var(--city-vignette);
}

body.drawer-open {
  overflow: hidden;
}

::selection {
  background: var(--ink);
  color: var(--sand);
}

img {
  display: block;
  max-width: 100%;
  height: auto;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: none;
}

/* Base pointer cursor layer (R-39) + Custom EmEF Hardware SVG Cursor (0ms OS latency) */
@media (hover: hover) and (pointer: fine) {
  body {
    cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath d='M3.5 2.5L19 11.4l-6.6 1.7-2.7 6.4z' fill='%23062B8A' stroke='%23ECE4D5' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") 3 2, auto;
  }
  html[data-theme="dark"] body {
    cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath d='M3.5 2.5L19 11.4l-6.6 1.7-2.7 6.4z' fill='%23EFE8DA' stroke='%23090E1C' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") 3 2, auto;
  }
}

a[href],
button:not(:disabled),
[role="tab"]:not([aria-disabled="true"]),
[role="button"]:not([aria-disabled="true"]) {
  cursor: pointer;
}

@media (hover: hover) and (pointer: fine) {
  a[href],
  button:not(:disabled),
  [role="tab"]:not([aria-disabled="true"]),
  [role="button"]:not([aria-disabled="true"]) {
    cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cpath d='M11 2.5L19.5 11 11 19.5 2.5 11z' fill='%23062B8A' stroke='%23ECE4D5' stroke-width='1.8' stroke-linejoin='round'/%3E%3Ccircle cx='11' cy='11' r='2.2' fill='%23ECE4D5'/%3E%3C/svg%3E") 11 11, pointer;
  }
  html[data-theme="dark"] a[href],
  html[data-theme="dark"] button:not(:disabled),
  html[data-theme="dark"] [role="tab"]:not([aria-disabled="true"]),
  html[data-theme="dark"] [role="button"]:not([aria-disabled="true"]) {
    cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cpath d='M11 2.5L19.5 11 11 19.5 2.5 11z' fill='%234E82FF' stroke='%23090E1C' stroke-width='1.8' stroke-linejoin='round'/%3E%3Ccircle cx='11' cy='11' r='2.2' fill='%23EFE8DA'/%3E%3C/svg%3E") 11 11, pointer;
  }
}

/* Trailing GPU Keyframe Reticle Ring (Desktop fine pointer only, auto-sleeps at rest) */
.cursor-ring {
  display: none;
}

@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .cursor-ring {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    width: 28px;
    height: 28px;
    margin: -14px 0 0 -14px;
    border-radius: 50%;
    border: 1.5px solid var(--accent-line);
    pointer-events: none;
    z-index: 999;
    opacity: 0;
    contain: strict;
    will-change: transform, opacity;
    transition:
      opacity 180ms var(--ease-ui),
      border-radius 200ms var(--ease-ui),
      background-color 180ms var(--ease-ui),
      border-color 180ms var(--ease-ui);
  }
  .cursor-ring.is-visible {
    opacity: 0.72;
  }
  .cursor-ring.is-hover {
    opacity: 0.92;
    border-radius: 5px;
    background-color: rgba(6, 43, 138, 0.08);
  }
  html[data-theme="dark"] .cursor-ring.is-hover {
    background-color: rgba(78, 130, 255, 0.14);
  }
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

/* High-contrast accessible focus ring (R-32, R-25) */
:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 3px;
}

.section--cobalt :focus-visible,
.squad-panel :focus-visible,
.hero-stage :focus-visible {
  outline-color: var(--inv-bright);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.skip-link {
  position: fixed;
  left: 16px;
  top: -64px;
  z-index: 300;
  background: var(--ink);
  color: var(--sand);
  padding: 12px 18px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  transition: top var(--t-in) var(--ease-ui);
}

.skip-link:focus {
  top: 16px;
}

.wrap {
  width: min(100% - 2 * var(--gut), var(--wrap));
  margin-inline: auto;
}

/* ==========================================================================
   FLOATING FROSTED GLASS NAVBAR (Glass Surface 1 of 2, R-10)
   ========================================================================== */
.site-header {
  position: fixed;
  top: 18px;
  left: 0;
  right: 0;
  z-index: 100;
  pointer-events: none;
}

.glass-nav {
  position: relative;
  overflow: hidden;
  pointer-events: auto;
  width: min(100% - 2 * var(--gut), var(--wrap));
  margin-inline: auto;
  height: 64px;
  padding: 0 14px 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: var(--glass-light);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  border: 1px solid var(--glass-light-rim);
  border-radius: 18px;
  box-shadow: var(--shadow-nav);
}

.nav-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2.5px;
  background: var(--accent-line);
  transform-origin: left center;
  transform: scaleX(0);
  will-change: transform;
  pointer-events: none;
}

.brand {
  display: inline-flex;
  align-items: baseline;
  gap: 10px;
  flex-shrink: 0;
}

.brand-word {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.5rem;
  letter-spacing: -0.035em;
  line-height: 1;
  color: var(--ink);
}

.brand-handle {
  font-size: 0.82rem;
  color: var(--muted-soft);
}

.primary-nav {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-link {
  position: relative;
  font-size: 0.92rem;
  font-weight: 400;
  color: var(--muted);
  padding: 6px 0;
  transition: color var(--t-in) var(--ease-ui);
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--t-in) var(--ease-ui);
}

.nav-link:hover,
.nav-link[aria-current="location"] {
  color: var(--ink);
}

.nav-link[aria-current="location"] {
  font-weight: 500;
}

.nav-link:hover::after,
.nav-link[aria-current="location"]::after {
  transform: scaleX(1);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.theme-btn,
.motion-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--card-tint);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color var(--t-in) var(--ease-ui), color var(--t-in) var(--ease-ui), transform var(--t-in) var(--ease-ui);
}

.motion-btn .icon-motion-off,
.motion-drawer-btn .icon-motion-off {
  display: none;
}

html[data-motion="off"] .motion-btn .icon-motion-on,
html[data-motion="off"] .motion-drawer-btn .icon-motion-on {
  display: none;
}

html[data-motion="off"] .motion-btn .icon-motion-off,
html[data-motion="off"] .motion-drawer-btn .icon-motion-off {
  display: block;
}

html[data-motion="off"] .motion-btn {
  background: var(--ink);
  color: var(--sand);
}

.motion-drawer-btn {
  width: 100%;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  background: var(--card-tint);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 0.88rem;
  font-weight: 500;
}

html[data-motion="off"] .motion-drawer-btn {
  background: var(--ink);
  color: var(--sand);
}

.motion-drawer-icon {
  display: inline-flex;
  align-items: center;
}

.theme-btn .icon-sun {
  display: none;
}

html[data-theme="dark"] .theme-btn .icon-moon {
  display: none;
}

html[data-theme="dark"] .theme-btn .icon-sun {
  display: block;
}

@media (hover: hover) and (pointer: fine) {
  .theme-btn:hover,
  .motion-btn:hover {
    transform: translateY(-1px);
  }
}

.theme-btn:active,
.motion-btn:active {
  transform: scale(0.96);
}

.drawer-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.lang-switch {
  display: inline-flex;
  padding: 3px;
  background: var(--card-tint);
  border-radius: 10px;
  gap: 2px;
}

.lang-btn {
  min-width: 38px;
  height: 30px;
  padding: 0 8px;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--muted);
  transition: background-color var(--t-in) var(--ease-ui), color var(--t-in) var(--ease-ui);
}

.lang-btn:hover:not(.is-active) {
  color: var(--ink);
}

.lang-btn.is-active {
  background: var(--ink);
  color: var(--sand);
}

.menu-toggle {
  display: none;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--card-tint);
  align-items: center;
  justify-content: center;
}

.menu-bars {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 20px;
}

.menu-bars span {
  display: block;
  height: 2px;
  background: var(--ink);
  border-radius: 2px;
}

/* Mobile Drawer */
.mobile-drawer[hidden] {
  display: none;
}

.mobile-drawer {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  justify-content: flex-end;
}

.drawer-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(6, 43, 138, 0.32);
  animation: fade-in 180ms var(--ease-ui);
}

.drawer-sheet {
  position: relative;
  z-index: 1;
  width: min(320px, 86vw);
  height: 100%;
  overflow-y: auto;
  background: var(--sand);
  border-left: 1px solid var(--hairline);
  padding: 20px 24px 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  animation: slide-in-right 220ms var(--ease-enter);
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--hairline);
}

.drawer-close {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--card-tint);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.drawer-links {
  display: flex;
  flex-direction: column;
  padding: 20px 0;
  gap: 4px;
  margin-bottom: auto;
}

.drawer-link {
  display: flex;
  align-items: center;
  min-height: 48px;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  border-bottom: 1px solid var(--hairline);
}

.drawer-foot {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 16px;
}

.lang-switch--drawer {
  align-self: flex-start;
}

/* ==========================================================================
   BUTTONS (Unified Tactile Hover & Press Layer)
   ========================================================================== */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 12px;
  font-size: 0.94rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  transition:
    background-color var(--t-in) var(--ease-ui),
    border-color var(--t-in) var(--ease-ui),
    color var(--t-in) var(--ease-ui),
    transform var(--t-in) var(--ease-ui);
}

.btn-nav {
  min-height: 40px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 0.88rem;
}

.btn-block {
  width: 100%;
}

.btn-primary {
  background: var(--ink);
  color: var(--sand);
  border: 1.5px solid var(--ink);
}

.btn-outline {
  background: transparent;
  color: var(--ink);
  border: 1.5px solid var(--ink);
}

.btn-inv-primary {
  background: var(--inv-ink);
  color: var(--inv-btn-ink);
  border: 1.5px solid var(--inv-ink);
}

.btn-inv-outline {
  background: transparent;
  color: var(--inv-ink);
  border: 1.5px solid var(--inv-ink);
}

@media (hover: hover) and (pointer: fine) {
  .btn:hover {
    transform: translateY(-1px);
  }
  .btn-primary:hover {
    background: var(--ink-hover);
    border-color: var(--ink-hover);
  }
  .btn-outline:hover {
    background: var(--btn-outline-hover);
  }
  .btn-inv-primary:hover {
    background: var(--inv-bright);
    border-color: var(--inv-bright);
  }
  .btn-inv-outline:hover {
    background: rgba(236, 228, 213, 0.14);
  }
}

.btn:active {
  transform: translateY(1px) scale(0.985);
  transition-duration: var(--t-press);
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* ==========================================================================
   SECTION 00: HERO (Full first screen on desktop, entrance once on load)
   ========================================================================== */
.hero {
  min-height: 100svh;
  padding: 124px 0 56px;
  display: flex;
  align-items: center;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7.5fr);
  gap: clamp(32px, 4.5vw, 60px);
  align-items: center;
}

.hero-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(2.65rem, 4.5vw, 4rem);
  line-height: 1.03;
  letter-spacing: -0.035em;
  color: var(--ink);
}

.line-mask {
  display: block;
  overflow: hidden;
  padding-bottom: 0.05em;
  margin-bottom: -0.05em;
}

.line-inner {
  display: block;
}

.hero-lead {
  margin-top: 24px;
  max-width: 40ch;
  font-size: clamp(1rem, 1.15vw, 1.08rem);
  line-height: 1.66;
  color: var(--muted);
}

.hero-actions {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-links {
  margin-top: 36px;
  padding-top: 20px;
  border-top: 1px solid var(--hairline);
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.inline-link {
  position: relative;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--ink);
  padding: 4px 0;
}

.inline-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5px;
  background: var(--ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--t-in) var(--ease-ui);
}

.inline-link:hover::after {
  transform: scaleX(1);
}

.hero-footnote {
  margin-top: 40px;
  font-size: 0.85rem;
  color: var(--muted-soft);
}

.hero-copy {
  min-width: 0;
}

/* Hero Showcase Frame (Dedicated Midnight Bezel, Image 2 architecture) */
.hero-stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  max-width: 100%;
}

.hero-stage {
  background: var(--bezel);
  border: 1.5px solid var(--bezel-border);
  border-radius: 18px;
  padding: 12px 12px 12px;
  box-shadow: var(--shadow-hero);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.stage-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 12px;
  padding: 2px 6px 2px;
}

.stage-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.stage-dot {
  width: 7px;
  height: 7px;
  border-radius: 2px;
  background: var(--bezel-dot);
  flex-shrink: 0;
}

.stage-name {
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--inv-bright);
}

.stage-name:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.stage-sep {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: rgba(200, 213, 242, 0.45);
}

.stage-meta {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--inv-bright);
}

.stage-platform {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  color: var(--inv-muted);
  white-space: nowrap;
  flex-shrink: 0;
}

.stage-viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 1600 / 1029;
  border-radius: 10px;
  overflow: hidden;
  background: #070C1D;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stage-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 200ms var(--ease-ui);
}

.stage-img.is-portrait {
  object-fit: contain;
  padding: 10px;
}

.stage-img.is-swapping {
  opacity: 0.2;
}

.stage-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 2px 6px 0;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--inv-muted);
  min-width: 0;
}

.stage-specs {
  min-width: 0;
  flex: 1 1 auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stage-ver-btn {
  color: var(--inv-bright);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(200, 214, 245, 0.22);
  transition: background-color var(--t-in) var(--ease-ui), border-color var(--t-in) var(--ease-ui);
}

.stage-ver-btn:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: var(--inv-bright);
}

.zoom-trigger {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: none;
  text-align: left;
  border-radius: 8px;
  overflow: hidden;
}

.zoom-trigger--stage {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.zoom-hint {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(5, 9, 20, 0.84);
  border: 1px solid rgba(200, 214, 245, 0.28);
  color: #FAF6EE;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--t-in) var(--ease-ui);
}

.zoom-trigger:hover .zoom-hint,
.zoom-trigger:focus-visible .zoom-hint {
  opacity: 1;
}

.kicker-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}

.kicker-row .section-kicker {
  margin-bottom: 0;
}

.ver-pill {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--ink);
  background: var(--card-tint);
  border: 1px solid var(--hairline);
  transition: border-color var(--t-in) var(--ease-ui), background-color var(--t-in) var(--ease-ui);
}

.ver-pill:hover {
  border-color: var(--accent-line);
}

.ver-pill--inv {
  color: var(--inv-bright);
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(236, 228, 213, 0.3);
}

.ver-pill--inv:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: var(--inv-bright);
}

/* ==========================================================================
   ACCESSIBLE LIGHTBOX & GITHUB RELEASE NOTES MODALS
   ========================================================================== */
.modal-overlay[hidden] {
  display: none;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 400;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(14px, 3vw, 32px);
}

.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(5, 9, 20, 0.84);
}

.lightbox-dialog {
  position: relative;
  z-index: 1;
  width: min(94vw, 1280px);
  max-height: 92vh;
  background: var(--bezel);
  border: 1.5px solid var(--bezel-border);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 28px 64px -12px rgba(0, 0, 0, 0.75);
}

.lightbox-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lightbox-heading {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.lightbox-title {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 600;
  color: #FAF6EE;
}

.lightbox-meta {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: #C8D6F5;
}

.lightbox-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-sm {
  min-height: 40px;
  padding: 0 14px;
  font-size: 0.84rem;
  border-radius: 10px;
}

.modal-close {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  color: #FAF6EE;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-close--surface {
  background: var(--card-tint);
  color: var(--ink);
}

.modal-close--surface:hover {
  background: var(--hairline);
}

.lightbox-body {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #040710;
  border-radius: 12px;
  overflow: hidden;
  padding: 8px;
}

.lightbox-img {
  max-width: 100%;
  max-height: min(72vh, 760px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 6px;
}

.lightbox-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.lb-nav-btn {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(200, 214, 245, 0.2);
  color: #FAF6EE;
  font-size: 0.84rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.lb-nav-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

.lb-count {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: #C8D6F5;
}

.release-dialog {
  position: relative;
  z-index: 1;
  width: min(94vw, 620px);
  max-height: 86vh;
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--hairline);
  border-radius: 20px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  box-shadow: 0 28px 64px -12px rgba(0, 0, 0, 0.55);
}

.release-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--hairline);
}

.release-kicker {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--muted-soft);
  margin-bottom: 4px;
}

.release-title {
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 1.15;
  color: var(--ink);
}

.release-date {
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--muted);
}

.release-body {
  overflow-y: auto;
  max-height: 44vh;
  font-size: 0.94rem;
  line-height: 1.62;
  color: var(--muted);
  white-space: pre-line;
  padding-right: 6px;
}

.release-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--hairline);
}

/* Separated 4-Card Switcher Strip below dark monitor (Image 2 style; Glass Surface 2 of 2 on active card) */
.hero-dock {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.dock-tab {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-height: 60px;
  padding: 11px 12px;
  border-radius: 10px;
  text-align: left;
  background: var(--dock-bg);
  border: 1px solid var(--hairline);
  color: var(--ink);
  transition:
    background-color var(--t-in) var(--ease-ui),
    border-color var(--t-in) var(--ease-ui),
    transform var(--t-in) var(--ease-ui);
}

@media (hover: hover) and (pointer: fine) {
  .dock-tab:hover:not(.is-active) {
    background: var(--dock-hover-bg);
    border-color: var(--accent-line);
    transform: translateY(-1px);
  }
}

.dock-tab:active {
  transform: translateY(1px) scale(0.985);
  transition-duration: var(--t-press);
}

.dock-tab.is-active {
  background: var(--dock-active-bg);
  border: 2px solid var(--accent-line);
  padding: 10px 11px;
}

.dock-num {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1.5;
  color: var(--muted-soft);
  flex-shrink: 0;
}

.dock-tab.is-active .dock-num {
  color: var(--ink);
}

.dock-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.dock-name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 0.95rem;
  line-height: 1.2;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dock-sub {
  font-size: 0.75rem;
  line-height: 1.28;
  color: var(--muted-soft);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dock-tab.is-active .dock-sub {
  color: var(--muted);
}

/* ==========================================================================
   SHARED SECTION TYPOGRAPHY
   ========================================================================== */
.section {
  padding: clamp(72px, 8vw, 112px) 0;
}

.section--divided > .wrap {
  padding-top: clamp(64px, 7vw, 96px);
  border-top: 1px solid var(--hairline);
}

.section--divided {
  padding-top: 0;
}

.section--tight {
  padding: clamp(28px, 4vw, 52px) 0 clamp(64px, 7vw, 96px);
}

.section-kicker {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--muted-soft);
  margin-bottom: 10px;
}

.section-kicker--inv {
  color: var(--inv-muted);
}

.section-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(2rem, 3.4vw, 3rem);
  line-height: 1.07;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.section-lead {
  margin-top: 18px;
  max-width: 52ch;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--muted);
}

/* ==========================================================================
   SECTION 01: KARYA & KANAL (Open Ruled Editorial Directory)
   ========================================================================== */
.split-asymmetric {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: clamp(32px, 5vw, 72px);
  align-items: start;
}

.directory {
  border-top: 1.5px solid var(--ink);
}

.dir-row {
  display: grid;
  grid-template-columns: 44px minmax(140px, 180px) minmax(0, 1fr) auto;
  gap: 16px 24px;
  align-items: baseline;
  padding: 28px 6px;
  border-bottom: 1px solid var(--hairline);
  transition: background-color var(--t-in) var(--ease-ui), transform var(--t-in) var(--ease-ui);
}

.dir-num {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--muted-soft);
}

.dir-id {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dir-name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.68rem;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: var(--ink);
}

.dir-handle {
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--muted-soft);
}

.dir-desc {
  font-size: 0.95rem;
  line-height: 1.55;
  color: var(--muted);
}

.dir-cta {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--ink);
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ext-arrow {
  display: inline-block;
  transition: transform var(--t-in) var(--ease-ui);
}

@media (hover: hover) and (pointer: fine) {
  .dir-row:hover {
    background: var(--row-hover);
    transform: translateX(4px);
  }
  .dir-row:hover .ext-arrow {
    transform: translate(2px, -2px);
  }
}

/* ==========================================================================
   SECTION 02: TENTANG EmEF (Borderless Typographic Spread)
   ========================================================================== */
.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(36px, 6vw, 96px);
  align-items: start;
}

.about-lead {
  margin-top: 24px;
  font-size: 1.08rem;
  line-height: 1.68;
  color: var(--ink);
}

.text-link {
  color: var(--ink);
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: var(--accent-line);
  text-underline-offset: 4px;
  text-decoration-thickness: 1.5px;
  transition: opacity var(--t-in) var(--ease-ui);
}

.text-link:hover {
  opacity: 0.8;
}

.about-body {
  margin-top: 18px;
  font-size: 1rem;
  line-height: 1.68;
  color: var(--muted);
}

.principle-list {
  border-top: 1.5px solid var(--ink);
}

.principle-item {
  padding: 24px 0;
  border-bottom: 1px solid var(--hairline);
}

.principle-item:last-child {
  border-bottom: none;
}

.principle-item h3 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.38rem;
  letter-spacing: -0.015em;
  color: var(--ink);
  margin-bottom: 6px;
}

.principle-item p {
  font-size: 0.96rem;
  line-height: 1.6;
  color: var(--muted);
}

/* ==========================================================================
   SECTION 03: FLAGSHIP MOTIQ (Bold Deep Cobalt Band)
   ========================================================================== */
.section--cobalt {
  position: relative;
  overflow: clip;
  background:
    radial-gradient(85% 95% at 15% 15%, var(--inv-band-glow) 0%, rgba(6, 43, 138, 0) 64%),
    var(--inv-bg);
  color: var(--inv-ink);
}

html[data-theme="dark"] .section--cobalt {
  border-top: 1px solid var(--hairline);
  border-bottom: 1px solid var(--hairline);
}

.section--cobalt > .wrap {
  position: relative;
  z-index: 1;
}

.band-sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
  contain: strict;
}

.band-beam {
  position: absolute;
  top: -35%;
  bottom: -35%;
  left: -20%;
  width: 58%;
  background: var(--band-beam);
  transform: translate3d(0, 0, 0) skewX(-18deg);
  will-change: transform;
}

.band-beam--squad {
  left: 18%;
  width: 52%;
}

.motiq-grid {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: clamp(40px, 6vw, 84px);
  align-items: start;
}

.motiq-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(3rem, 5vw, 4.3rem);
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--inv-ink);
}

.motiq-lead {
  margin-top: 22px;
  margin-bottom: 30px;
  font-size: 1.05rem;
  line-height: 1.68;
  color: var(--inv-muted);
  max-width: 44ch;
}

.motiq-flow {
  margin-top: 44px;
  padding-top: 24px;
  border-top: 1px solid var(--inv-rule);
}

.motiq-flow-label {
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--inv-ink);
  margin-bottom: 8px;
}

.motiq-flow-steps {
  font-size: 0.95rem;
  line-height: 1.65;
  color: var(--inv-muted);
}

.motiq-flow-note {
  margin-top: 14px;
  font-size: 0.85rem;
  color: var(--inv-muted);
  opacity: 0.9;
}

.motiq-features {
  list-style: none;
  border-top: 1.5px solid var(--inv-ink);
}

.motiq-feat {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 12px;
  padding: 22px 0;
  border-bottom: 1px solid var(--inv-rule);
}

.mf-num {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--inv-ink);
  padding-top: 5px;
}

.motiq-feat h3 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.38rem;
  letter-spacing: -0.015em;
  color: var(--inv-bright);
  margin-bottom: 6px;
}

.motiq-feat p {
  font-size: 0.95rem;
  line-height: 1.58;
  color: var(--inv-muted);
}

/* ==========================================================================
   SECTION 04: TOOLS & EKSTENSI LAINNYA
   ========================================================================== */
.tools-head {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 24px 48px;
  align-items: end;
  margin-bottom: 44px;
}

.tools-head .section-lead {
  margin-top: 0;
}

.tools-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.tool-card,
.tool-wide {
  background: var(--card-surface);
  border: 1px solid var(--hairline);
  border-radius: 18px;
  padding: 26px 28px 28px;
}

.tool-card {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.tool-card-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--hairline);
}

.tool-card-top--bare {
  padding-bottom: 0;
  border-bottom: none;
  margin-bottom: 10px;
}

.tool-meta {
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--muted-soft);
}

.tool-ver {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--ink);
}

.tool-card-body {
  display: grid;
  grid-template-columns: minmax(185px, 244px) minmax(0, 1fr);
  gap: 24px;
  align-items: center;
  flex: 1;
}

.tool-bezel {
  background: var(--bezel);
  padding: 8px;
  border-radius: 12px;
  overflow: hidden;
}

.tool-bezel img {
  width: 100%;
  border-radius: 8px;
}

.tool-info h3,
.tool-wide-content h3 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 2.1rem;
  letter-spacing: -0.025em;
  line-height: 1.1;
  color: var(--ink);
}

.tool-wide-content h3 {
  font-size: clamp(1.9rem, 2.6vw, 2.35rem);
}

.tool-desc {
  margin-top: 10px;
  font-size: 0.95rem;
  line-height: 1.56;
  color: var(--muted);
}

.tool-list {
  list-style: none;
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tool-list li {
  position: relative;
  padding-left: 14px;
  font-size: 0.89rem;
  line-height: 1.42;
  color: var(--ink);
}

.tool-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.56em;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--ink);
}

.tool-card-foot {
  padding-top: 18px;
  border-top: 1px solid var(--hairline);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tool-note {
  font-size: 0.88rem;
  line-height: 1.5;
  color: var(--muted);
}

/* Studio Download Horizontal Showcase */
.tool-wide {
  display: grid;
  grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
  gap: clamp(24px, 3.5vw, 44px);
  align-items: center;
}

.sd-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 24px;
  margin: 22px 0 26px;
}

.sd-item h4 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 0.98rem;
  color: var(--ink);
  margin-bottom: 3px;
}

.sd-item p {
  font-size: 0.84rem;
  line-height: 1.48;
  color: var(--muted);
}

/* ==========================================================================
   SECTION 05: HARU SQUAD (Single Clean Cobalt Panel, No Nested Box)
   ========================================================================== */
.squad-panel {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(75% 110% at 85% 20%, var(--inv-band-glow) 0%, rgba(6, 43, 138, 0) 65%),
    var(--inv-bg);
  color: var(--inv-ink);
  border-radius: 22px;
  padding: clamp(32px, 5vw, 52px);
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 4.5fr);
  gap: clamp(28px, 4vw, 56px);
  align-items: center;
}

html[data-theme="dark"] .squad-panel {
  border: 1px solid var(--hairline);
}

.squad-panel > .squad-copy,
.squad-panel > .squad-action {
  position: relative;
  z-index: 1;
}

.squad-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(2.2rem, 3.8vw, 3.3rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--inv-ink);
}

.squad-desc {
  margin-top: 16px;
  font-size: 1.04rem;
  line-height: 1.65;
  color: var(--inv-muted);
  max-width: 52ch;
}

.squad-action {
  padding-left: clamp(24px, 4vw, 48px);
  border-left: 1px solid var(--inv-rule);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.squad-invite-label {
  font-size: 0.86rem;
  color: var(--inv-muted);
}

.squad-code {
  font-family: var(--font-mono);
  font-size: clamp(1.15rem, 1.8vw, 1.48rem);
  font-weight: 500;
  color: var(--inv-bright);
  margin-bottom: 10px;
  word-break: break-all;
}

/* ==========================================================================
   SECTION 06: KONTAK + WORDMARK EmEF + FOOTER
   ========================================================================== */
.closing {
  padding: clamp(64px, 7vw, 96px) 0 40px;
}

.closing > .wrap {
  padding-top: clamp(56px, 6vw, 80px);
  border-top: 1px solid var(--hairline);
}

.contact-grid {
  display: grid;
  grid-template-columns: minmax(0, 5.5fr) minmax(0, 6fr);
  gap: clamp(36px, 5vw, 72px);
  align-items: start;
}

.contact-copy .action-row {
  margin-top: 28px;
}

.contact-list {
  border-top: 1.5px solid var(--ink);
}

.contact-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  gap: 12px 16px;
  align-items: center;
  min-height: 58px;
  padding: 12px 4px;
  border-bottom: 1px solid var(--hairline);
  transition: background-color var(--t-in) var(--ease-ui);
}

a.contact-row:hover {
  background: var(--row-hover);
}

a.contact-row:hover .ext-arrow {
  transform: translate(2px, -2px);
}

.contact-key {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--muted-soft);
}

.contact-val {
  font-size: 1rem;
  font-weight: 500;
  color: var(--ink);
  word-break: break-word;
}

.contact-val--link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.contact-act {
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--ink);
}

.copy-btn {
  min-height: 44px;
  min-width: 68px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid var(--hairline);
  background: var(--card);
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--ink);
  transition: background-color var(--t-in) var(--ease-ui), border-color var(--t-in) var(--ease-ui), color var(--t-in) var(--ease-ui);
}

.copy-btn:hover {
  border-color: var(--ink);
}

.copy-btn.is-copied {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--sand);
}

.close-wordmark {
  margin-top: clamp(56px, 7vw, 84px);
  padding: clamp(32px, 4vw, 48px) 0;
  border-top: 1px solid var(--hairline);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.wordmark-giant {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(4.8rem, 13vw, 11rem);
  line-height: 0.88;
  letter-spacing: -0.045em;
  color: var(--ink);
  user-select: none;
  will-change: transform;
}

.wordmark-meta {
  text-align: right;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--muted);
}

.wordmark-tools {
  font-size: 0.92rem;
  color: var(--muted-soft);
}

.footer-bar {
  padding-top: 22px;
  border-top: 1.5px solid var(--ink);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.footer-copy {
  font-size: 0.88rem;
  color: var(--muted);
}

.footer-nav {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--ink);
}

.footer-nav a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* ==========================================================================
   HERO ENTRANCE MOTION (Once on load, GPU-only transform + opacity)
   ========================================================================== */
@keyframes rise-line {
  from { transform: translateY(105%); }
  to { transform: translateY(0); }
}

@keyframes settle-fade {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes settle-media {
  from { transform: scale(0.985); }
  to { transform: scale(1); }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slide-in-right {
  from { transform: translateX(24px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

@media (prefers-reduced-motion: no-preference) {
  html.js-ready:not(.enter-done) .line-inner {
    animation: rise-line 680ms var(--ease-enter) both;
  }
  html.js-ready:not(.enter-done) .line-mask:nth-child(2) .line-inner {
    animation-delay: 80ms;
  }
  html.js-ready:not(.enter-done) .line-mask:nth-child(3) .line-inner {
    animation-delay: 160ms;
  }
  html.js-ready:not(.enter-done) .enter-fade {
    animation: settle-fade 520ms var(--ease-enter) 220ms both;
  }
  html.js-ready:not(.enter-done) .enter-media {
    animation: settle-media 820ms var(--ease-enter) both;
  }

  /* Crisp kinetic GPU arrival on sections (never hides text at opacity 0) */
  html.js-ready [data-reveal] {
    transform: translate3d(0, 14px, 0);
    transition: transform 580ms cubic-bezier(0.16, 1, 0.3, 1);
  }
  html.js-ready [data-reveal-delay="1"] {
    transition-delay: 70ms;
  }
  html.js-ready [data-reveal].is-visible {
    transform: translate3d(0, 0, 0);
  }
}

/* ==========================================================================
   RESPONSIVE BREAKPOINTS (1024 / 768 / 390 / 320)
   ========================================================================== */
@media (max-width: 1180px) {
  .hero-dock {
    gap: 8px;
  }
  .dock-tab {
    gap: 6px;
    padding: 9px 9px;
  }
  .dock-tab.is-active {
    padding: 8px 8px;
  }
  .dock-name {
    font-size: 0.88rem;
  }
  .dock-sub {
    font-size: 0.7rem;
  }
}

@media (max-width: 1140px) {
  .hero-grid {
    grid-template-columns: minmax(0, 4.7fr) minmax(0, 7.3fr);
    gap: 32px;
  }
  .hero-title {
    font-size: clamp(2.45rem, 3.8vw, 3.25rem);
  }
  .tools-pair,
  .tool-wide {
    grid-template-columns: 1fr;
  }
  .split-asymmetric,
  .about-grid,
  .motiq-grid,
  .contact-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .tools-head {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .squad-panel {
    grid-template-columns: 1fr;
  }
  .squad-action {
    padding-left: 0;
    padding-top: 24px;
    border-left: none;
    border-top: 1px solid var(--inv-rule);
  }
}

@media (max-width: 960px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .hero {
    min-height: auto;
    padding-top: 112px;
  }
  .hero-lead {
    max-width: 58ch;
  }
}

@media (max-width: 900px) {
  .primary-nav,
  .btn-nav {
    display: none;
  }
  .menu-toggle {
    display: inline-flex;
  }
  .glass-nav {
    height: 62px;
    padding: 0 8px 0 18px;
    border-radius: 16px;
  }
  .lang-btn {
    min-width: 44px;
    height: 44px;
  }
  .theme-btn,
  .motion-btn {
    width: 44px;
    height: 44px;
  }
  .dir-row {
    grid-template-columns: 36px minmax(0, 1fr);
    gap: 8px 14px;
  }
  .dir-desc,
  .dir-cta {
    grid-column: 2;
  }
  .hero-dock {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  :root {
    --gut: 20px;
  }
  .city-celestial {
    top: 58px;
    right: -36px;
    width: 144px;
    height: 144px;
    opacity: 0.48;
  }
  .city-beam--a {
    opacity: 0.48;
  }
  .city-layer {
    left: -35vw;
    width: 170vw;
  }
  .city-layer--far {
    height: 36vh;
  }
  .city-layer--mid {
    height: 32vh;
  }
  .city-layer--near,
  .city-layer--streaks {
    height: 22vh;
  }
  .city-beam--b {
    display: none;
  }
  .site-header {
    top: 12px;
  }
  .glass-nav {
    width: calc(100% - 24px);
    height: 60px;
    padding: 0 7px 0 14px;
    gap: 8px;
    border-radius: 15px;
  }
  .brand-word {
    font-size: 1.32rem;
  }
  .nav-actions {
    gap: 5px;
    flex-shrink: 0;
  }
  .nav-actions .lang-switch {
    padding: 2px;
    gap: 2px;
  }
  .nav-actions .lang-btn {
    min-width: 34px;
    height: 44px;
    padding: 0 7px;
    font-size: 0.76rem;
  }
  .brand-handle,
  .motion-btn--nav {
    display: none;
  }
  .hero {
    padding: 96px 0 44px;
  }
  .stage-platform {
    white-space: normal;
  }
  .hero-actions,
  .action-row {
    flex-direction: column;
  }
  .hero-actions .btn,
  .action-row .btn,
  .squad-action .btn {
    width: 100%;
  }
  .hero-links {
    margin-top: 28px;
    padding-top: 12px;
    gap: 4px 20px;
  }
  .inline-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  .hero-footnote {
    margin-top: 20px;
  }
  .tool-card,
  .tool-wide {
    padding: 20px;
  }
  .tool-card-top:has(.kurv-top-right) {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  .kurv-top-right {
    width: 100%;
    justify-content: space-between;
  }
  .kurv-mode-btn {
    white-space: nowrap;
    font-size: 0.74rem;
    padding: 0 10px;
  }
  .tool-card-body {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .tool-bezel--portrait,
  .tool-bezel--kurv {
    max-width: 310px;
    margin-inline: auto;
  }
  .sd-grid {
    grid-template-columns: 1fr;
  }
  .contact-row {
    grid-template-columns: 64px minmax(0, 1fr) auto;
    gap: 8px 10px;
  }
  .contact-val {
    overflow-wrap: anywhere;
  }
  .wordmark-meta {
    text-align: left;
  }
  .footer-nav {
    gap: 4px 16px;
  }
  .footer-nav a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  .ver-pill,
  .stage-ver-btn {
    min-height: 44px;
    padding: 0 12px;
  }
  .lightbox-foot .lb-nav-btn span:not([aria-hidden]) {
    display: none;
  }
  .release-foot .btn {
    width: 100%;
  }
}

/* ==========================================================================
   STATIC / ZERO-MOTION MODE (User Toggle data-motion="off" + prefers-reduced-motion)
   Stops ALL scroll parallax, ALL hover transforms, cursor ring, and navbar blur
   for maximum zero-lag lightness on any browser or GPU.
   ========================================================================== */
html[data-motion="off"] {
  scroll-behavior: auto !important;
}

html[data-motion="off"] *,
html[data-motion="off"] *::before,
html[data-motion="off"] *::after {
  animation: none !important;
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition: none !important;
  transition-duration: 0.01ms !important;
}

html[data-motion="off"] .glass-nav {
  background: var(--nav-solid);
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

html[data-motion="off"] .nav-progress,
html[data-motion="off"] .cursor-ring {
  display: none !important;
}

html[data-motion="off"] [data-reveal],
html[data-motion="off"] .btn:hover,
html[data-motion="off"] .btn:active,
html[data-motion="off"] .theme-btn:hover,
html[data-motion="off"] .theme-btn:active,
html[data-motion="off"] .motion-btn:hover,
html[data-motion="off"] .motion-btn:active,
html[data-motion="off"] .dock-tab:hover,
html[data-motion="off"] .dock-tab:active,
html[data-motion="off"] .dir-row:hover,
html[data-motion="off"] .dir-row:hover .ext-arrow,
html[data-motion="off"] a.contact-row:hover .ext-arrow,
html[data-motion="off"] .city-celestial,
html[data-motion="off"] .city-stars,
html[data-motion="off"] .city-layer,
html[data-motion="off"] .band-beam,
html[data-motion="off"] .wordmark-giant {
  transform: none !important;
  will-change: auto !important;
}

html[data-motion="off"] .city-beam--a {
  transform: rotate(-20deg) !important;
  will-change: auto !important;
}

html[data-motion="off"] .city-beam--b {
  transform: rotate(16deg) !important;
  will-change: auto !important;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .cursor-ring {
    display: none !important;
  }
  .btn:hover,
  .btn:active,
  .theme-btn:hover,
  .theme-btn:active,
  .motion-btn:hover,
  .motion-btn:active,
  .dock-tab:hover,
  .dock-tab:active,
  .dir-row:hover,
  .dir-row:hover .ext-arrow,
  a.contact-row:hover .ext-arrow,
  .city-celestial,
  .city-stars,
  .city-layer,
  .band-beam,
  .wordmark-giant {
    transform: none !important;
  }
}

/* ==========================================================================
   CURATED 5-BATCH STUDIO-GRADE UPGRADES (Anti-Slop · Zero Trend-Stacking)
   ========================================================================== */
[hidden] {
  display: none !important;
}

.svg-defs-hidden {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
}

/* Native View Transitions API: crisp 180ms crossfade for Light/Dark theme switch */
::view-transition,
::view-transition-group(*),
::view-transition-image-pair(*),
::view-transition-old(*),
::view-transition-new(*) {
  pointer-events: none;
}
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 180ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

/* 0. Pure-CSS Ambient Editorial Depth (0 JS · 0 WebGL · replaces empty backdrop cleanly) */
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(62% 48% at 14% 6%, rgba(255, 252, 246, 0.72) 0%, rgba(255, 252, 246, 0) 68%),
    radial-gradient(54% 46% at 88% 14%, rgba(6, 43, 138, 0.055) 0%, rgba(6, 43, 138, 0) 70%);
}
html[data-theme="dark"] body::before {
  background:
    radial-gradient(58% 44% at 82% 8%, rgba(44, 102, 240, 0.14) 0%, rgba(9, 14, 28, 0) 68%),
    radial-gradient(48% 40% at 14% 18%, rgba(236, 228, 213, 0.045) 0%, rgba(9, 14, 28, 0) 72%);
}

/* 1. 3D Origami Bird Companion Sprite (Dedicated 128x128 WebGL2 GPU Layer) */
.bird-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 128px;
  height: 128px;
  z-index: 42;
  pointer-events: none;
  will-change: transform;
  transform: translate3d(-200px, -200px, 0);
}

/* 2. Dynamic Island Gooey Notification Toast (4-Stage Choreographed GPU Motion) */
@keyframes gooeyIslandEnter {
  0% {
    opacity: 0;
    transform: translateX(-50%) translateY(-30px) scaleX(0.58) scaleY(0.74);
  }
  56% {
    opacity: 1;
    transform: translateX(-50%) translateY(4px) scaleX(1.04) scaleY(0.96);
  }
  100% {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

@keyframes gooeyIslandLeave {
  0% {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
  42% {
    opacity: 1;
    transform: translateX(-50%) translateY(2px) scaleX(0.92) scaleY(0.98);
  }
  100% {
    opacity: 0;
    transform: translateX(-50%) translateY(-26px) scaleX(0.64) scaleY(0.76);
  }
}

@keyframes gooeyOrbDetach {
  0% {
    transform: translateX(-58px) scale(0.52);
  }
  34% {
    transform: translateX(-24px) scaleX(1.28) scaleY(0.80);
  }
  66% {
    transform: translateX(11px) scaleX(0.90) scaleY(1.10);
  }
  85% {
    transform: translateX(-3px) scaleX(1.04) scaleY(0.97);
  }
  100% {
    transform: translateX(0) scale(1);
  }
}

@keyframes gooeyOrbBreathe {
  0%, 100% { transform: translateX(0) scale(1); }
  36% { transform: translateX(-6px) scaleX(1.08) scaleY(0.94); }
  70% { transform: translateX(5px) scaleX(0.96) scaleY(1.06); }
}

@keyframes gooeyCheckBreathe {
  0%, 100% { transform: translateX(0) scale(1); }
  36% { transform: translateX(-6px) scale(0.96); }
  70% { transform: translateX(5px) scale(1.06); }
}

@keyframes gooeyOrbRetract {
  0% { transform: translateX(0) scale(1); }
  45% { transform: translateX(-24px) scaleX(1.22) scaleY(0.82); }
  100% { transform: translateX(-58px) scale(0.52); }
}

@keyframes gooeyCheckDraw {
  0% { stroke-dashoffset: 26; opacity: 0; }
  20% { opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: 1; }
}

@keyframes gooeyCheckPop {
  0% { opacity: 0; transform: translateX(-24px) scale(0.42) rotate(-20deg); }
  62% { opacity: 1; transform: translateX(11px) scale(1.12) rotate(6deg); }
  84% { opacity: 1; transform: translateX(-3px) scale(0.98) rotate(-2deg); }
  100% { opacity: 1; transform: translateX(0) scale(1) rotate(0deg); }
}

@keyframes gooeyContentIn {
  0% { opacity: 0; transform: translateY(5px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes gooeyPillSheen {
  0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
  18% { opacity: 1; }
  82% { opacity: 1; }
  100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
}

.gooey-toast {
  --orb: 38px;
  --gap: 10px;
  position: fixed;
  top: 86px;
  left: 50%;
  transform: translateX(-50%) translateY(-20px) scale(0.88);
  z-index: 120;
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 calc(var(--orb) + var(--gap) + 18px) 0 20px;
  max-width: calc(100vw - 32px);
  opacity: 0;
  pointer-events: none;
  will-change: transform, opacity;
}
.gooey-toast.is-open {
  opacity: 1;
  transform: translateX(-50%) translateY(0) scale(1);
  animation: gooeyIslandEnter 480ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.gooey-toast.is-leaving {
  animation: gooeyIslandLeave 460ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
.gooey-toast-layer {
  position: absolute;
  inset: -16px;
  filter: url(#emef-gooey);
  pointer-events: none;
}
.gooey-toast-pill {
  position: absolute;
  top: 16px;
  bottom: 16px;
  left: 16px;
  right: calc(16px + var(--orb) + var(--gap));
  border-radius: 999px;
  background: #07122D;
}
html[data-theme="dark"] .gooey-toast-pill {
  background: #162857;
}
.gooey-toast-sheen {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: calc(var(--orb) + var(--gap));
  border-radius: 999px;
  overflow: hidden;
  z-index: 1;
  pointer-events: none;
}
.gooey-toast-sheen::after {
  content: '';
  position: absolute;
  top: -8px;
  bottom: -8px;
  left: 0;
  width: 46%;
  background: linear-gradient(90deg, transparent, rgba(239, 232, 218, 0.22), rgba(114, 162, 255, 0.16), transparent);
  transform: translateX(-160%) skewX(-22deg);
  opacity: 0;
  will-change: transform, opacity;
}
.gooey-toast.is-open .gooey-toast-sheen::after {
  animation: gooeyPillSheen 1500ms cubic-bezier(0.22, 1, 0.36, 1) 420ms infinite;
}
.gooey-toast-orb {
  position: absolute;
  top: 50%;
  right: 16px;
  width: var(--orb);
  height: var(--orb);
  margin-top: calc(var(--orb) * -0.5);
  border-radius: 50%;
  background: #062B8A;
  transform: translateX(-58px) scale(0.52);
  will-change: transform;
}
html[data-theme="dark"] .gooey-toast-orb {
  background: #4E82FF;
}
.gooey-toast.is-open .gooey-toast-orb {
  animation:
    gooeyOrbDetach 660ms cubic-bezier(0.22, 1, 0.36, 1) 120ms forwards,
    gooeyOrbBreathe 1600ms ease-in-out 800ms infinite;
}
.gooey-toast.is-leaving .gooey-toast-orb {
  animation: gooeyOrbRetract 340ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
.gooey-toast-content {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #F5EFE4;
  font-size: 0.84rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gooey-toast.is-open .gooey-toast-content {
  animation: gooeyContentIn 280ms ease-out 80ms both;
}
.gooey-toast-sub {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #B7D4FF;
}
.gooey-toast-check {
  position: absolute;
  top: 50%;
  right: 0;
  z-index: 3;
  width: var(--orb);
  height: var(--orb);
  margin-top: calc(var(--orb) * -0.5);
  display: grid;
  place-items: center;
  color: #F5EFE4;
  opacity: 0;
  will-change: transform, opacity;
}
.gooey-check-path {
  stroke-dasharray: 26;
  stroke-dashoffset: 26;
}
.gooey-toast.is-open .gooey-toast-check {
  animation:
    gooeyCheckPop 520ms cubic-bezier(0.22, 1, 0.36, 1) 260ms forwards,
    gooeyCheckBreathe 1600ms ease-in-out 800ms infinite;
}
.gooey-toast.is-open .gooey-check-path {
  animation: gooeyCheckDraw 360ms ease-out 360ms forwards;
}
.gooey-toast.is-leaving .gooey-toast-check {
  opacity: 0;
  transform: translateX(-28px) scale(0.5);
  transition: opacity 150ms ease, transform 220ms ease;
}
html[data-motion="off"] .gooey-toast.is-open .gooey-toast-orb,
html[data-motion="off"] .gooey-toast.is-open .gooey-toast-check {
  animation: none !important;
  transform: translateX(0) scale(1) !important;
  opacity: 1 !important;
}
html[data-motion="off"] .gooey-toast.is-open .gooey-check-path {
  animation: none !important;
  stroke-dashoffset: 0 !important;
}
html[data-motion="off"] .gooey-toast-sheen {
  display: none !important;
}
@media (prefers-reduced-motion: reduce) {
  .gooey-toast.is-open .gooey-toast-orb,
  .gooey-toast.is-open .gooey-toast-check {
    animation: none !important;
    transform: translateX(0) scale(1) !important;
    opacity: 1 !important;
  }
  .gooey-toast.is-open .gooey-check-path {
    animation: none !important;
    stroke-dashoffset: 0 !important;
  }
  .gooey-toast-sheen {
    display: none !important;
  }
}

/* 3. Split-Text Roll & Kinetic Variable Font Lens (0 WebGL) */
.roll-track {
  display: inline-flex;
  overflow: hidden;
  line-height: 1.2;
  height: 1.2em;
}
.roll-col {
  display: inline-flex;
  flex-direction: column;
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: var(--rd, 0ms);
}
.roll-col span {
  display: block;
  height: 1.2em;
  line-height: 1.2em;
}
@media (hover: hover) and (pointer: fine) {
  [data-roll]:hover .roll-col,
  [data-roll]:focus-visible .roll-col {
    transform: translateY(-1.2em);
  }
}

.hero-title[data-font-lens] {
  font-family: 'Archivo', var(--font-display);
  font-size: clamp(2.35rem, 3.65vw, 3.55rem);
}
@media (min-width: 640px) {
  .hero-title[data-font-lens] .line-inner {
    white-space: nowrap;
  }
}
.hero-title[data-font-lens] .line-mask {
  overflow-x: visible;
  overflow-y: clip;
}
.lens-word {
  display: inline-block;
  white-space: nowrap;
}
.lens-char {
  display: inline-block;
  font-variation-settings: "wght" var(--cw, 650), "wdth" var(--cd, 100);
  will-change: font-variation-settings;
}

/* 4. Scroll Word Reveal (#tentang story) */
.sw-word {
  opacity: var(--wo, 1);
  transition: opacity 200ms ease-out;
}
html.js-ready:not([data-motion="off"]) [data-word-reveal].is-word-ready .sw-word {
  opacity: var(--wo, 0.34);
}

/* 5. S_DissolveLuma Hero Transition Canvas */
.stage-viewport {
  position: relative;
}
.luma-stage-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  transition: opacity 140ms ease;
}
.luma-stage-canvas.is-active {
  opacity: 1;
}

/* 6. Motiq Section: Pure CSS @property Light Beam (0 JS · 0 WebGL) */
@property --beam-pos {
  syntax: '<percentage>';
  inherits: false;
  initial-value: -35%;
}
@keyframes emefBeamSweep {
  0% { --beam-pos: -35%; }
  50% { --beam-pos: 115%; }
  100% { --beam-pos: -35%; }
}

.band-beam--css {
  left: 0;
  width: 100%;
  background: linear-gradient(
    108deg,
    transparent calc(var(--beam-pos) - 22%),
    rgba(196, 222, 255, 0.08) calc(var(--beam-pos) - 6%),
    rgba(248, 244, 236, 0.22) var(--beam-pos),
    rgba(196, 222, 255, 0.08) calc(var(--beam-pos) + 6%),
    transparent calc(var(--beam-pos) + 22%)
  );
  mix-blend-mode: difference;
  opacity: 0.58;
  transform: none;
  animation: emefBeamSweep 14s ease-in-out infinite;
}

/* 7. 3D Liquid Glass Frame on Tool Screenshots (NO glare · NO empty bezel shell · NO text overlap!) */
.tool-bezel.lg-host {
  background: transparent;
  padding: 0;
  border-radius: 14px;
}
.lg-host {
  position: relative;
  isolation: isolate;
  overflow: visible;
}
.lg-host .zoom-trigger {
  position: relative;
  z-index: 2;
  display: block;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  background: var(--bezel);
  border: 1.5px solid var(--bezel-border);
  will-change: transform;
  transform-origin: center center;
  transition: box-shadow 200ms var(--ease-ui);
}
.lg-host:hover .zoom-trigger {
  box-shadow: 0 18px 34px -14px rgba(4, 12, 36, 0.52);
}
.lg-host.is-grabbed .zoom-trigger {
  box-shadow: 0 24px 44px -14px rgba(4, 12, 36, 0.68);
}
.lg-gl-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
  border-radius: 14px;
}
.lg-host.is-gl-active .zoom-trigger img {
  opacity: 0.01;
}
.lg-host.is-grabbed {
  cursor: grabbing;
}

/* 8. Embedded Live Mini-Kurv inside Kurv Card */
.kurv-top-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.kurv-mode-switch {
  display: inline-flex;
  gap: 3px;
  padding: 3px;
  border-radius: 9px;
  background: var(--sand);
  border: 1px solid var(--hairline);
}
.kurv-mode-btn {
  min-height: 30px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--muted);
  transition: background-color 140ms var(--ease-ui), color 140ms var(--ease-ui);
}
.kurv-mode-btn.is-active {
  background: var(--ink);
  color: var(--sand);
}

.kurv-live-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}
.mk-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mk-preset {
  min-height: 34px;
  padding: 0 11px;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 500;
  border: 1px solid var(--hairline);
  background: var(--sand);
  color: var(--ink);
}
.mk-preset.is-active {
  background: var(--ink);
  color: var(--sand);
  border-color: var(--ink);
}
.mk-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 12px;
  align-items: stretch;
}
.mk-graph-box {
  position: relative;
  min-height: 252px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--hairline);
  background: var(--sand);
}
.mk-graph-box canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
  touch-action: none;
}
.mk-graph-box canvas:active {
  cursor: grabbing;
}
.mk-preview-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: space-between;
}
.mk-track {
  position: relative;
  height: 44px;
  border-radius: 10px;
  border: 1px solid var(--hairline);
  background: var(--sand);
  padding: 0 24px;
  display: flex;
  align-items: center;
  overflow: hidden;
}
.mk-ball {
  position: relative;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--ink);
  will-change: transform;
}
.mk-speed {
  display: block;
  width: 100%;
  height: 82px;
  border-radius: 10px;
  border: 1px solid var(--hairline);
  background: var(--sand);
}
.mk-code-row {
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--hairline);
  background: var(--sand);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--ink);
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mk-btns {
  display: flex;
  gap: 8px;
}
.mk-btn {
  flex: 1;
  min-height: 38px;
  padding: 0 10px;
  border-radius: 9px;
  font-size: 0.78rem;
  font-weight: 600;
  border: 1.5px solid var(--ink);
  color: var(--ink);
  background: transparent;
}
.mk-btn--primary {
  background: var(--ink);
  color: var(--sand);
}

/* 9. Haru Squad Holographic 3D Specular Foil Card (0 WebGL · CSS 3D) */
.squad-panel[data-holo-card] {
  --mx: 50%;
  --my: 50%;
  --rx: 0deg;
  --ry: 0deg;
  --holo-pos: 50%;
  --holo-op: 0.16;
  transform: perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 180ms ease-out;
  will-change: transform;
}
.squad-panel[data-holo-card]::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background: repeating-linear-gradient(
    115deg,
    rgba(92, 168, 255, 0.28) 0%,
    rgba(216, 236, 255, 0.36) 16%,
    rgba(248, 224, 178, 0.26) 32%,
    rgba(120, 226, 214, 0.28) 48%,
    rgba(92, 168, 255, 0.28) 64%
  );
  background-size: 230% 230%;
  background-position: var(--holo-pos) 50%;
  mix-blend-mode: color-dodge;
  opacity: var(--holo-op);
  transition: opacity 240ms ease;
}
.squad-panel[data-holo-card]::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background: radial-gradient(circle 280px at var(--mx) var(--my), rgba(255, 255, 255, 0.2), transparent 70%);
  mix-blend-mode: overlay;
}

/* 10. Footer Live Kinetic ASCII Wordmark (Cursor-Radius Color Inversion) */
.wordmark-ascii-wrap {
  position: relative;
  display: inline-block;
  width: min(100%, 560px);
  min-height: 156px;
}
.wordmark-ascii-wrap.is-ascii-live .wordmark-giant {
  opacity: 0;
  pointer-events: none;
}
.ascii-wordmark {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  border-radius: 14px;
  cursor: crosshair;
  pointer-events: auto;
}

/* 11. SVG Optical Filter on Motiq Title Hover */
.motiq-title--opt {
  display: inline-block;
  filter: url(#emef-optical);
}

/* 12. Zero-JS CSS Scroll-Driven 3D Sticky Card Stack (#tentang) + Motiq Depth */
@keyframes emefCardRecede {
  0% { transform: perspective(900px) scale(1) translateY(0); opacity: 1; }
  100% { transform: perspective(900px) scale(0.95) translateY(-6px); opacity: 0.84; }
}
@keyframes emefScrollDepth {
  0% { transform: perspective(900px) translateY(16px) scale(0.98); opacity: 0.78; }
  30% { transform: perspective(900px) translateY(0) scale(1); opacity: 1; }
  100% { transform: perspective(900px) translateY(0) scale(1); opacity: 1; }
}

.principles .principle-list {
  display: grid;
  gap: 14px;
  border-top: none;
  padding-top: 6px;
}
.principles .principle-item {
  padding: 22px 24px;
  border-radius: 16px;
  border: 1px solid var(--hairline);
  background: var(--card);
  box-shadow: 0 10px 24px -16px rgba(6, 43, 138, 0.14);
  transform-origin: center top;
}
.principles .principle-item:nth-child(2) {
  background: var(--card-surface);
}
.principles .principle-item:nth-child(3) {
  background: var(--card-tint);
}
html[data-theme="dark"] .principles .principle-item:nth-child(1) {
  background: #10182C;
}
html[data-theme="dark"] .principles .principle-item:nth-child(2) {
  background: #14203B;
}
html[data-theme="dark"] .principles .principle-item:nth-child(3) {
  background: #19284A;
}

@media (min-width: 960px) {
  .about-story {
    position: sticky;
    top: 112px;
  }
  html:not([data-motion="off"]) .principles .principle-item {
    position: sticky;
  }
  html:not([data-motion="off"]) .principles .principle-item:nth-child(1) { top: 108px; }
  html:not([data-motion="off"]) .principles .principle-item:nth-child(2) { top: 122px; }
  html:not([data-motion="off"]) .principles .principle-item:nth-child(3) { top: 136px; }
}

@supports (animation-timeline: view()) {
  html:not([data-motion="off"]) .principles .principle-item:not(:last-child) {
    animation: emefCardRecede linear both;
    animation-timeline: view();
    animation-range: exit -15% exit 75%;
  }
  html:not([data-motion="off"]) .motiq-feat {
    animation: emefScrollDepth linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 26%;
  }
}

/* 14. Momentum 3D Curved Gallery (#tools top) */
.tgal-wrap {
  margin-bottom: 28px;
}
.tgal-stage {
  position: relative;
  width: 100%;
  height: clamp(250px, 34vw, 340px);
  perspective: 1100px;
  overflow: hidden;
  border-radius: 20px;
  border: 1px solid var(--hairline);
  background: radial-gradient(
    ellipse 64% 84% at 50% 50%,
    rgba(10, 56, 176, 0.86) 0%,
    rgba(38, 102, 228, 0.42) 38%,
    rgba(244, 241, 234, 0.85) 72%,
    #FAF7F2 100%
  );
  display: grid;
  place-items: center;
  cursor: grab;
  user-select: none;
  touch-action: pan-y;
}
html[data-theme="dark"] .tgal-stage {
  background: radial-gradient(
    ellipse 62% 82% at 50% 50%,
    rgba(28, 88, 224, 0.34) 0%,
    rgba(12, 32, 92, 0.42) 45%,
    #070E22 86%
  );
}
.tgal-stage.is-dragging {
  cursor: grabbing;
}
.tgal-card {
  position: absolute;
  width: clamp(205px, 26vw, 290px);
  aspect-ratio: 4 / 3;
  border-radius: 14px;
  overflow: hidden;
  border: 1.5px solid rgba(195, 218, 255, 0.24);
  background: #0D1836;
  color: #F5EFE4;
  box-shadow: 0 18px 40px -14px rgba(2, 6, 20, 0.7);
  will-change: transform, opacity;
  text-decoration: none;
}
.tgal-card.is-center {
  border-color: rgba(130, 188, 255, 0.85);
}
.tgal-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}
.tgal-cap {
  position: absolute;
  inset: auto 0 0 0;
  padding: 10px 12px;
  background: linear-gradient(180deg, transparent, rgba(5, 11, 28, 0.92) 55%);
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.tgal-num {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: #8AC2FF;
}
.tgal-cap strong {
  font-size: 0.94rem;
  color: #F5EFE4;
}
.tgal-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.tgal-nav {
  display: inline-flex;
  gap: 8px;
}
.tgal-btn {
  min-width: 40px;
  min-height: 36px;
  border-radius: 9px;
  border: 1px solid var(--hairline);
  background: var(--card);
  color: var(--ink);
  font-weight: 600;
}
.tgal-btn:hover {
  border-color: var(--ink);
}
.tgal-count {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--muted);
}

/* 15. Resizable Split-Pane on Studio Download (.tool-wide) */
@media (min-width: 960px) {
  .tool-wide {
    --sd-split: 49%;
    grid-template-columns: minmax(260px, var(--sd-split)) 14px minmax(0, 1fr);
    gap: 16px;
  }
  .tool-card-body--split {
    --sd-split: 42%;
    grid-template-columns: minmax(170px, var(--sd-split)) 14px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
  }
}
.sd-split-gutter {
  display: none;
}
@media (min-width: 960px) {
  .sd-split-gutter {
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: stretch;
    cursor: col-resize;
    border-radius: 8px;
    touch-action: none;
  }
  .sd-split-gutter::before {
    content: "";
    width: 3px;
    height: 48px;
    border-radius: 99px;
    background: var(--hairline);
    transition: background-color 140ms ease, height 140ms ease;
  }
  .sd-split-gutter:hover::before,
  .sd-split-gutter.is-active::before,
  .sd-split-gutter:focus-visible::before {
    background: var(--ink);
    height: 72px;
  }
}

/* 16. Modern Studio Music Player Popover (Adaptive Light/Dark + OLED Spectrum) */
.audio-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--hairline);
  background: var(--card);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease, transform 120ms ease;
}
.audio-btn:hover,
.audio-btn.is-playing {
  background: var(--ink);
  color: var(--sand);
  border-color: var(--ink);
}
.audio-btn:active {
  transform: scale(0.95);
}

.audio-popover {
  --ap-bg: #F7F2E9;
  --ap-ink: #062B8A;
  --ap-muted: #425B9A;
  --ap-line: rgba(6, 43, 138, 0.14);
  --ap-soft: rgba(6, 43, 138, 0.06);
  --ap-soft-hover: rgba(6, 43, 138, 0.12);
  --ap-active-row: rgba(6, 43, 138, 0.10);
  --ap-accent: #1D5BFF;
  --ap-primary-bg: #062B8A;
  --ap-primary-fg: #F7F2E9;
  --ap-track-bg: rgba(6, 43, 138, 0.16);
  --ap-scroll: rgba(6, 43, 138, 0.24);
  --ap-scroll-hover: rgba(6, 43, 138, 0.44);
  position: absolute;
  top: calc(100% + 10px);
  right: var(--gut);
  width: min(392px, calc(100vw - 24px));
  padding: 16px 16px 12px;
  border-radius: 18px;
  background: var(--ap-bg);
  color: var(--ap-ink);
  border: 1px solid var(--ap-line);
  box-shadow: 0 24px 54px -16px rgba(6, 26, 78, 0.24), 0 4px 12px rgba(6, 26, 78, 0.06);
  z-index: 120;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  opacity: 0;
  transform: translateY(-8px) scale(0.985);
  transform-origin: top right;
  transition: opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform, opacity;
}
.audio-popover.is-open {
  opacity: 1;
  transform: translateY(0) scale(1);
}
html[data-motion="off"] .audio-popover {
  transition: none !important;
  transform: none !important;
  opacity: 1;
}
html[data-theme="dark"] .audio-popover {
  --ap-bg: #0B1326;
  --ap-ink: #F5EFE4;
  --ap-muted: #98B1DC;
  --ap-line: rgba(176, 206, 255, 0.16);
  --ap-soft: rgba(255, 255, 255, 0.06);
  --ap-soft-hover: rgba(140, 184, 255, 0.14);
  --ap-active-row: rgba(56, 118, 255, 0.20);
  --ap-accent: #5BA4FF;
  --ap-primary-bg: #ECE4D5;
  --ap-primary-fg: #062B8A;
  --ap-track-bg: rgba(176, 206, 255, 0.18);
  --ap-scroll: rgba(164, 198, 255, 0.24);
  --ap-scroll-hover: rgba(164, 198, 255, 0.48);
  box-shadow: 0 28px 60px -14px rgba(2, 6, 20, 0.84), 0 0 0 1px rgba(176, 206, 255, 0.08);
}

.audio-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.audio-pop-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.audio-eq-mini {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
  width: 13px;
  flex-shrink: 0;
}
.audio-eq-mini span {
  display: block;
  width: 3px;
  height: 4px;
  border-radius: 2px;
  background: var(--ap-muted);
  transform-origin: bottom;
  transition: background-color 180ms ease;
}
.audio-eq-mini span:nth-child(2) { height: 7px; }
.audio-eq-mini span:nth-child(3) { height: 5px; }
.audio-popover.is-playing .audio-eq-mini span {
  background: var(--ap-accent);
  animation: eqPulse 780ms ease-in-out infinite alternate;
}
.audio-popover.is-playing .audio-eq-mini span:nth-child(1) { height: 11px; animation-delay: 0ms; }
.audio-popover.is-playing .audio-eq-mini span:nth-child(2) { height: 12px; animation-delay: -260ms; }
.audio-popover.is-playing .audio-eq-mini span:nth-child(3) { height: 10px; animation-delay: -520ms; }
@keyframes eqPulse {
  0% { transform: scaleY(0.28); }
  100% { transform: scaleY(1); }
}
html[data-motion="off"] .audio-popover.is-playing .audio-eq-mini span {
  animation: none !important;
  transform: scaleY(0.8);
}

.audio-pop-idx {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--ap-muted);
  font-variant-numeric: tabular-nums;
}
.audio-track-status {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--ap-accent);
  flex-shrink: 0;
}
.audio-pop-acts {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.audio-mode-pill {
  display: inline-flex;
  padding: 2px;
  border-radius: 8px;
  background: var(--ap-soft);
  border: 1px solid var(--ap-line);
}
.audio-mode-btn {
  min-height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  color: var(--ap-muted);
  transition: background-color 140ms ease, color 140ms ease;
}
.audio-mode-btn:hover {
  color: var(--ap-ink);
}
.audio-mode-btn.is-active {
  background: var(--ap-primary-bg);
  color: var(--ap-primary-fg);
  font-weight: 600;
}
.audio-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--ap-soft);
  color: var(--ap-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 140ms ease, color 140ms ease, transform 120ms ease;
}
.audio-close-btn:hover {
  background: var(--ap-soft-hover);
  color: var(--ap-ink);
}
.audio-close-btn:active {
  transform: scale(0.94);
}

.audio-now {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.audio-now-title {
  font-family: var(--font-body);
  font-size: 0.96rem;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.audio-song-main {
  font-weight: 600;
  color: var(--ap-ink);
}
.audio-song-sep,
.audio-song-artist {
  font-weight: 400;
  color: var(--ap-muted);
}
.audio-pop-time {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ap-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}

.audio-wave-box {
  height: 82px;
  border-radius: 12px;
  overflow: hidden;
  background: #060D21;
  border: 1px solid rgba(130, 174, 255, 0.2);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  cursor: ew-resize;
}
.audio-wave-box canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.audio-transport {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.audio-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: transparent;
  color: var(--ap-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 140ms ease, color 140ms ease, transform 120ms ease;
}
.audio-icon-btn:hover {
  background: var(--ap-soft);
  color: var(--ap-ink);
}
.audio-icon-btn:active {
  transform: scale(0.93);
}
.audio-shuf-btn.is-active,
.audio-mute-btn.is-muted {
  background: var(--ap-active-row);
  color: var(--ap-accent);
}
.audio-mute-btn .icon-vol-off { display: none; }
.audio-mute-btn.is-muted .icon-vol-on { display: none; }
.audio-mute-btn.is-muted .icon-vol-off { display: block; }

.audio-play-btn {
  flex: 1;
  min-height: 40px;
  padding: 0 18px;
  border-radius: 11px;
  background: var(--ap-primary-bg);
  color: var(--ap-primary-fg);
  font-family: var(--font-body);
  font-size: 0.84rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: opacity 140ms ease, transform 120ms ease;
}
.audio-play-btn:hover {
  opacity: 0.92;
}
.audio-play-btn:active {
  transform: scale(0.97);
}
.audio-play-btn .icon-pause { display: none; }
.audio-play-btn[aria-pressed="true"] .icon-play { display: none; }
.audio-play-btn[aria-pressed="true"] .icon-pause { display: block; }

.audio-sliders {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  padding: 2px 2px 0;
}
.audio-slider-unit {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.audio-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.04em;
  color: var(--ap-muted);
}
.audio-slider-head output {
  color: var(--ap-ink);
  font-variant-numeric: tabular-nums;
}
.audio-range {
  --val: 72%;
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 20px;
  background: transparent;
  cursor: pointer;
  margin: 0;
}
.audio-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 99px;
  background: linear-gradient(to right, var(--ap-accent) 0%, var(--ap-accent) var(--val), var(--ap-track-bg) var(--val), var(--ap-track-bg) 100%);
}
.audio-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5px;
  border-radius: 50%;
  background: var(--ap-primary-bg);
  border: 2px solid var(--ap-bg);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  transition: transform 120ms ease;
}
.audio-range:hover::-webkit-slider-thumb {
  transform: scale(1.16);
}
.audio-range::-moz-range-track {
  height: 4px;
  border-radius: 99px;
  background: var(--ap-track-bg);
}
.audio-range::-moz-range-progress {
  height: 4px;
  border-radius: 99px;
  background: var(--ap-accent);
}
.audio-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--ap-primary-bg);
  border: 2px solid var(--ap-bg);
}

.audio-list-section {
  border-top: 1px solid var(--ap-line);
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.audio-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--ap-muted);
}
.audio-playlist {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0 6px 0 0;
  max-height: 176px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
@-moz-document url-prefix() {
  .audio-playlist {
    scrollbar-width: thin;
    scrollbar-color: var(--ap-scroll) transparent;
  }
}
.audio-playlist::-webkit-scrollbar {
  width: 5px;
}
.audio-playlist::-webkit-scrollbar-track {
  background: transparent;
}
.audio-playlist::-webkit-scrollbar-thumb {
  background: var(--ap-scroll);
  border-radius: 99px;
}
.audio-playlist::-webkit-scrollbar-thumb:hover {
  background: var(--ap-scroll-hover);
}
.audio-playlist::-webkit-scrollbar-button {
  display: none;
  height: 0;
  width: 0;
}

.audio-track-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
  border-radius: 9px;
  text-align: left;
  font-family: var(--font-body);
  font-size: 0.8rem;
  color: var(--ap-muted);
  background: transparent;
  transition: background-color 130ms ease, color 130ms ease;
}
.audio-track-item:hover {
  background: var(--ap-soft);
  color: var(--ap-ink);
}
.audio-track-item.is-active {
  background: var(--ap-active-row);
  color: var(--ap-ink);
}
.audio-track-num {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--ap-muted);
  font-variant-numeric: tabular-nums;
  width: 18px;
  flex-shrink: 0;
  text-align: right;
}
.audio-track-item.is-active .audio-track-num {
  color: var(--ap-accent);
  font-weight: 600;
}
.audio-track-label {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.audio-track-label .tr-main {
  font-weight: 500;
  color: var(--ap-ink);
}
.audio-track-item.is-active .audio-track-label .tr-main {
  font-weight: 600;
}
.audio-track-label .tr-artist {
  color: var(--ap-muted);
}
.audio-track-dur {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--ap-muted);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

/* 10. Scroll-Scrubbed Motiq Pipeline Showcase (0 WebGL · Canvas 2D Warp Interpolate) */
.motiq-scrub-section {
  margin-top: clamp(56px, 6vw, 84px);
  padding-top: clamp(44px, 5vw, 64px);
  border-top: 1px solid rgba(239, 232, 218, 0.16);
}
.scrub-track {
  position: relative;
  height: 155vh;
  min-height: 760px;
}
.scrub-sticky {
  position: sticky;
  top: 84px;
}
.motiq-scrub-card {
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 12px;
  border-radius: 18px;
  background: var(--bezel);
  border: 1.5px solid var(--bezel-border);
  box-shadow: var(--shadow-hero);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.scrub-head-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 14px;
  padding: 2px 6px;
}
.scrub-head-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.scrub-bar-kicker {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--inv-muted);
}
.scrub-stage-badge {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--inv-bright);
}
.scrub-tc {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.03em;
  color: #8FC0FF;
}
.scrub-canvas-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 960 / 592;
  border-radius: 10px;
  overflow: hidden;
  background: #050B1D;
}
.scrub-canvas-wrap canvas {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: pan-y;
}
.scrub-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 6px 2px;
}
.scrub-steps {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.scrub-step-btn,
.scrub-play-btn {
  min-height: 36px;
  padding: 0 13px;
  border-radius: 9px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 500;
  color: var(--inv-muted);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(190, 214, 255, 0.2);
  transition: border-color 140ms ease;
}
.scrub-step-btn:hover,
.scrub-play-btn:hover {
  color: var(--inv-bright);
  border-color: rgba(190, 214, 255, 0.48);
}
.scrub-step-btn.is-active {
  background: var(--inv-ink);
  color: #07122D;
  border-color: var(--inv-ink);
  font-weight: 600;
}
.scrub-play-btn {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #B4D4FF;
  border-color: rgba(114, 168, 255, 0.42);
}
.scrub-play-btn.is-playing {
  background: #255BFF;
  color: #F5EFE4;
  border-color: #6CA4FF;
}
.scrub-play-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.scrub-bar-row {
  display: flex;
  align-items: center;
  gap: 12px 18px;
  flex-wrap: wrap;
}
.scrub-slider {
  flex: 1 1 240px;
  min-width: 180px;
  height: 22px;
  accent-color: #6EA4FF;
  cursor: ew-resize;
}
.scrub-note {
  flex: 1 1 280px;
  font-size: 0.84rem;
  line-height: 1.48;
  color: var(--inv-muted);
}

@media (max-width: 900px) {
  .scrub-track {
    height: auto;
    min-height: 0;
  }
  .scrub-sticky {
    position: static;
  }
}

/* 17. Batch 1 Audio-Reactive Timeline & Beat Visualizer Dock (Slides up ONLY when music plays) */
.beat-viz-dock {
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 95;
  pointer-events: auto;
  width: min(760px, calc(100vw - 24px));
  padding: 8px 10px 10px;
  border-radius: 16px;
  background: #070E22;
  border: 1.5px solid rgba(154, 192, 255, 0.3);
  box-shadow: 0 22px 48px -14px rgba(2, 6, 20, 0.78);
  color: #F5EFE4;
  display: flex;
  flex-direction: column;
  gap: 6px;
  opacity: 0;
  transform: translateX(-50%) translateY(28px) scale(0.97);
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
  will-change: transform, opacity;
}
.beat-viz-dock.is-open {
  opacity: 1;
  transform: translateX(-50%) translateY(0) scale(1);
}
.beat-viz-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 4px;
}
.beat-viz-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}
.beat-viz-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #5BA4FF;
  box-shadow: 0 0 8px rgba(91, 164, 255, 0.75);
  flex-shrink: 0;
}
.beat-viz-title {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: #F5EFE4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
  max-width: min(340px, 46vw);
}
.beat-viz-readout {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: #9BBBF0;
  white-space: nowrap;
  flex-shrink: 0;
}
.beat-viz-acts {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.beat-viz-btn {
  min-height: 30px;
  padding: 0 11px;
  border-radius: 8px;
  font-family: var(--font-body);
  font-size: 0.74rem;
  font-weight: 500;
  color: #C7DCFF;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(180, 206, 255, 0.2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease, transform 120ms ease;
}
.beat-viz-btn--icon {
  width: 30px;
  padding: 0;
}
.beat-viz-btn:hover {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(180, 206, 255, 0.45);
}
.beat-viz-btn:active {
  transform: scale(0.95);
}
.beat-viz-btn--pause {
  background: #ECE4D5;
  color: #062B8A;
  border-color: #ECE4D5;
  font-weight: 600;
}
.beat-viz-btn--pause:hover {
  background: #F7F2E9;
  color: #062B8A;
}
.beat-viz-canvas {
  display: block;
  width: 100%;
  height: 82px;
  border-radius: 9px;
  border: 1px solid rgba(154, 192, 255, 0.16);
  cursor: ew-resize;
}
@media (max-width: 720px) {
  .audio-popover {
    left: 12px;
    right: 12px;
    width: auto;
    max-height: calc(100svh - 86px);
    overflow-y: auto;
  }
  .audio-wave-box {
    height: 70px;
  }
  .audio-playlist {
    max-height: 152px;
  }
  .audio-icon-btn,
  .audio-play-btn,
  .audio-close-btn {
    min-height: 44px;
    min-width: 44px;
  }
  .audio-range {
    height: 36px;
  }
  .beat-viz-dock {
    bottom: 10px;
    padding: 9px 10px 10px;
    gap: 8px;
  }
  .beat-viz-head {
    flex-direction: column;
    align-items: stretch;
    gap: 7px;
    padding: 0 2px;
  }
  .beat-viz-left {
    width: 100%;
    flex-wrap: nowrap;
  }
  .beat-viz-title {
    flex: 1;
    max-width: none;
  }
  .beat-viz-left .stage-sep {
    display: none;
  }
  .beat-viz-readout {
    margin-left: auto;
  }
  .beat-viz-acts {
    width: 100%;
    display: grid;
    grid-template-columns: 44px 44px 1fr 1.25fr;
    gap: 6px;
  }
  .beat-viz-btn--icon {
    width: 100%;
  }
  .beat-viz-canvas {
    height: 64px;
  }
  .beat-viz-btn {
    min-height: 44px;
    padding: 0 10px;
  }
  .tgal-btn {
    width: 44px;
    height: 44px;
  }
}
body.has-audio-dock {
  padding-bottom: 152px;
}
@media (max-width: 720px) {
  body.has-audio-dock {
    padding-bottom: 184px;
  }
}
@media (max-width: 355px) {
  .nav-actions .lang-switch {
    display: none;
  }
}
html[data-motion="off"] .beat-viz-dock {
  transition: none !important;
}

@media (max-width: 720px) {
  .scrub-canvas-wrap {
    aspect-ratio: 1176 / 795;
  }
  .scrub-step-btn,
  .scrub-play-btn {
    min-height: 44px;
    padding: 0 12px;
  }
  .scrub-play-btn {
    margin-left: 0;
  }
  .mk-grid {
    grid-template-columns: 1fr;
  }
  .kurv-mode-btn {
    min-height: 40px;
    padding: 0 12px;
  }
  .wordmark-ascii-wrap {
    width: 100%;
    min-height: 112px;
  }
  .bird-canvas {
    display: none;
  }
  .audio-btn {
    width: 44px;
    height: 44px;
  }
}

/* Motion Off: cleanly stop & hide every WebGL/canvas effect with instant static fallbacks */
html[data-motion="off"] .bird-canvas,
html[data-motion="off"] .luma-stage-canvas,
html[data-motion="off"] .lg-gl-canvas,
html[data-motion="off"] .ascii-wordmark {
  display: none !important;
}
html[data-motion="off"] .lg-host.is-gl-active .zoom-trigger img,
html[data-motion="off"] .wordmark-ascii-wrap.is-ascii-live .wordmark-giant {
  opacity: 1 !important;
}
html[data-motion="off"] .squad-panel[data-holo-card] {
  transform: none !important;
}
html[data-motion="off"] .squad-panel[data-holo-card]::before,
html[data-motion="off"] .squad-panel[data-holo-card]::after {
  display: none !important;
}
html[data-motion="off"] .sw-word {
  opacity: 1 !important;
}
html[data-motion="off"] .roll-col {
  transform: none !important;
}
html[data-motion="off"] .scrub-track {
  height: auto !important;
  min-height: 0 !important;
}
html[data-motion="off"] .scrub-sticky {
  position: static !important;
}
@media (prefers-reduced-motion: reduce) {
  .scrub-track {
    height: auto;
    min-height: 0;
  }
  .scrub-sticky {
    position: static;
  }
}
"#;
