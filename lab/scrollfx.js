// ============================================================================
// 04. SCROLL-SCRUBBED WORD REVEAL + CLIP-PATH WIPE & RGB CHROMATIC SPLIT
// Zero WebGL. Keeps software screenshots 100% sharp; RGB impact flashes only
// for ~200ms during transitions, then locks back to crisp native WebP.
// ============================================================================

const SHOTS = [
  { src: 'img/motiq-detect-frame.webp', alt: 'Pratinjau Motiq v1.3.3', label: 'Motiq v1.3.3 · 100% Sharp UI' },
  { src: 'img/studio-download-analyzer.webp', alt: 'Pratinjau Studio Download v2.0', label: 'Studio Download v2.0 · 100% Sharp UI' },
];

export function initScrollFx(motion) {
  // Part A: Scroll-Scrubbed Word Highlight
  const quoteEl = document.getElementById('scrub-quote');
  const meterEl = document.getElementById('scrub-meter');
  let wordSpans = [];

  if (quoteEl) {
    const raw = quoteEl.textContent.replace(/\s+/g, ' ').trim();
    const words = raw.split(' ');
    quoteEl.textContent = '';
    wordSpans = words.map((w, i) => {
      const sp = document.createElement('span');
      sp.className = 'scrub-word';
      sp.textContent = w;
      quoteEl.append(sp);
      if (i < words.length - 1) quoteEl.append(' ');
      return sp;
    });
  }

  function updateScrub() {
    if (!quoteEl || !wordSpans.length) return;
    if (!motion.ok) {
      wordSpans.forEach((w) => w.classList.add('is-lit'));
      if (meterEl) meterEl.textContent = 'Scroll Progress: 100% (Static)';
      return;
    }
    const r = quoteEl.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    // Lights up smoothly from when quote enters lower 82% to upper 28% of viewport
    const progress = Math.max(0, Math.min(1, (vh * 0.84 - r.top) / (vh * 0.56)));
    const litCount = Math.round(progress * wordSpans.length);
    wordSpans.forEach((sp, idx) => {
      sp.classList.toggle('is-lit', idx < litCount);
    });
    if (meterEl) meterEl.textContent = `Scroll Progress: ${Math.round(progress * 100)}%`;
  }

  window.addEventListener('scroll', updateScrub, { passive: true });
  window.addEventListener('resize', updateScrub, { passive: true });
  motion.onChange(updateScrub);
  updateScrub();

  // Part B: Clip-Path Diagonal Wipe + Velocity RGB Chromatic Split
  const monitor = document.getElementById('wipe-monitor');
  const baseImg = document.getElementById('wipe-base');
  const topImg = document.getElementById('wipe-top');
  const rgbR = document.getElementById('wipe-rgb-r');
  const rgbB = document.getElementById('wipe-rgb-b');
  const statusEl = document.getElementById('wipe-status');
  const wipeBtns = [...document.querySelectorAll('[data-wipe-idx]')];
  let currentIdx = 0;
  let wipeTimer = 0;

  function fireRgb(src) {
    if (!monitor || !motion.ok) return;
    if (rgbR) rgbR.src = src;
    if (rgbB) rgbB.src = src;
    monitor.classList.remove('is-rgb');
    void monitor.offsetWidth;
    monitor.classList.add('is-rgb');
  }

  function switchShot(nextIdx) {
    const item = SHOTS[nextIdx];
    if (!item || !baseImg || !topImg) return;
    wipeBtns.forEach((b) => {
      const active = Number(b.getAttribute('data-wipe-idx')) === nextIdx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (nextIdx === currentIdx) {
      fireRgb(item.src);
      return;
    }

    currentIdx = nextIdx;
    if (!motion.ok) {
      baseImg.src = item.src;
      baseImg.alt = item.alt;
      if (statusEl) statusEl.textContent = item.label;
      return;
    }

    clearTimeout(wipeTimer);
    topImg.src = item.src;
    topImg.classList.remove('is-wiping');
    void topImg.offsetWidth;
    topImg.classList.add('is-wiping');
    fireRgb(item.src);
    if (statusEl) statusEl.textContent = 'Clip-Path Wipe + RGB Split...';

    wipeTimer = window.setTimeout(() => {
      baseImg.src = item.src;
      baseImg.alt = item.alt;
      topImg.classList.remove('is-wiping');
      if (statusEl) statusEl.textContent = item.label;
    }, 470);
  }

  wipeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchShot(Number(btn.getAttribute('data-wipe-idx') || '0'));
    });
  });

  return {
    triggerRgbImpact() {
      fireRgb(SHOTS[currentIdx].src);
    },
  };
}
