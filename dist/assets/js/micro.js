// ============================================================================
// EmEF Production Micro-Interactions & Zero-WebGL Studio Polish
// 1. Magnetic Pull + Split-Text Roll (CTA buttons)
// 2. Timecode Decode (Version pills)
// 3. Kinetic Variable Font Lens (Hero H1)
// 4. Scroll Word Reveal (#tentang story paragraphs)
// 5. Dynamic Island Gooey Toast (Native SVG feColorMatrix)
// 6. Holographic 3D Specular Foil Card (#squad Haru Squad)
// ============================================================================

const DIGITS = '0123456789.:';

export function initMicroSuite(state) {
  const finePointer =
    window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches ||
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --- 1. Split-Text Roll ---
  const rollTargets = Array.from(document.querySelectorAll('[data-roll]'));
  function buildRoll(el) {
    const raw = (el.dataset.rollRaw || el.textContent || '').trim();
    if (!raw) return;
    el.dataset.rollRaw = raw;
    el.setAttribute('aria-label', raw);
    el.innerHTML = '';
    const track = document.createElement('span');
    track.className = 'roll-track';
    track.setAttribute('aria-hidden', 'true');
    Array.from(raw).forEach((ch, idx) => {
      const col = document.createElement('span');
      col.className = 'roll-col';
      col.style.setProperty('--rd', `${Math.min(idx * 16, 170)}ms`);
      const s1 = document.createElement('span');
      const s2 = document.createElement('span');
      s1.textContent = ch === ' ' ? '\u00A0' : ch;
      s2.textContent = ch === ' ' ? '\u00A0' : ch;
      col.append(s1, s2);
      track.appendChild(col);
    });
    el.appendChild(track);
  }
  rollTargets.forEach((el) => buildRoll(el));

  // --- 2. Magnetic Pull ---
  const magTargets = Array.from(document.querySelectorAll('[data-magnetic]'));
  if (finePointer) {
    magTargets.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (!state.motion) return;
        const r = el.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width * 0.5)) / Math.max(r.width * 0.5, 1)) * 6;
        const dy = ((e.clientY - (r.top + r.height * 0.5)) / Math.max(r.height * 0.5, 1)) * 4;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  // --- 3. Timecode Decode on Version Pills ---
  const tcTargets = Array.from(document.querySelectorAll('[data-timecode]'));
  tcTargets.forEach((el) => {
    let timer = 0;
    function scramble() {
      if (!state.motion) return;
      const target = el.dataset.tcOrig || el.textContent.trim();
      el.dataset.tcOrig = target;
      let frame = 0;
      clearInterval(timer);
      timer = window.setInterval(() => {
        frame += 1;
        let out = '';
        for (let i = 0; i < target.length; i++) {
          if (i < frame * 0.7 || target[i] === 'v' || target[i] === '.') {
            out += target[i];
          } else {
            out += DIGITS[(frame * 3 + i * 5) % DIGITS.length];
          }
        }
        el.textContent = out;
        if (frame >= target.length * 1.6) {
          clearInterval(timer);
          el.textContent = target;
        }
      }, 28);
    }
    el.addEventListener('pointerenter', scramble);
  });

  // --- 4. Kinetic Variable Font Lens on Hero H1 ---
  const lensRoot = document.querySelector('[data-font-lens]');
  let lensChars = [];
  let lensRaf = 0;
  let lensX = -999;
  let lensY = -999;
  let lensActive = false;

  function buildFontLens() {
    if (!lensRoot) return;
    lensChars = [];
    const lines = Array.from(lensRoot.querySelectorAll('.line-inner'));
    lines.forEach((line) => {
      const text = line.textContent || '';
      if (!text.trim()) return;
      line.innerHTML = '';
      // Group each word inside a nowrap span so Variable Font expansion NEVER breaks mid-word ("tool" + "s")!
      const tokens = text.split(/(\s+)/);
      tokens.forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) {
          const sp = document.createElement('span');
          sp.className = 'lens-char lens-space';
          sp.textContent = '\u00A0';
          sp.style.setProperty('--cw', '660');
          sp.style.setProperty('--cd', '100');
          line.appendChild(sp);
          lensChars.push({ el: sp, w: 660, d: 100 });
          return;
        }
        const wordWrap = document.createElement('span');
        wordWrap.className = 'lens-word';
        Array.from(tok).forEach((ch) => {
          const sp = document.createElement('span');
          sp.className = 'lens-char';
          sp.textContent = ch;
          sp.style.setProperty('--cw', '660');
          sp.style.setProperty('--cd', '100');
          wordWrap.appendChild(sp);
          lensChars.push({ el: sp, w: 660, d: 100 });
        });
        line.appendChild(wordWrap);
      });
    });
  }

  function stepLens() {
    lensRaf = 0;
    if (!state.motion) {
      lensChars.forEach((c) => {
        c.w = 660;
        c.d = 100;
        c.el.style.setProperty('--cw', '660');
        c.el.style.setProperty('--cd', '100');
      });
      return;
    }
    let moving = false;
    for (let i = 0; i < lensChars.length; i++) {
      const c = lensChars[i];
      let tw = 660;
      let td = 100;
      if (lensActive) {
        const r = c.el.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const dist = Math.hypot(cx - lensX, cy - lensY);
        const infl = Math.max(0, 1 - dist / 150);
        const smooth = infl * infl * (3 - 2 * infl);
        tw = 660 + smooth * 230;
        td = 100 + smooth * 10;
      }
      c.w += (tw - c.w) * 0.22;
      c.d += (td - c.d) * 0.22;
      if (Math.abs(tw - c.w) > 0.6 || Math.abs(td - c.d) > 0.15) moving = true;
      c.el.style.setProperty('--cw', c.w.toFixed(0));
      c.el.style.setProperty('--cd', c.d.toFixed(1));
    }
    if (moving) lensRaf = requestAnimationFrame(stepLens);
  }

  if (lensRoot) {
    buildFontLens();
    if (finePointer) {
      lensRoot.addEventListener('pointermove', (e) => {
        if (!state.motion) return;
        lensX = e.clientX;
        lensY = e.clientY;
        lensActive = true;
        if (!lensRaf) lensRaf = requestAnimationFrame(stepLens);
      });
      lensRoot.addEventListener('pointerleave', () => {
        lensActive = false;
        if (!lensRaf) lensRaf = requestAnimationFrame(stepLens);
      });
    }
  }

  // --- 5. Scroll Word Reveal (#tentang paragraphs) ---
  const wordBlocks = Array.from(document.querySelectorAll('[data-word-reveal]'));
  let allWords = [];

  function wrapWordsInNode(node) {
    const out = [];
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent || '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) {
            frag.appendChild(document.createTextNode(p));
          } else {
            const sp = document.createElement('span');
            sp.className = 'sw-word';
            sp.textContent = p;
            frag.appendChild(sp);
            out.push(sp);
          }
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if (child.tagName === 'A') {
          child.classList.add('sw-word');
          out.push(child);
        } else {
          out.push(...wrapWordsInNode(child));
        }
      }
    });
    return out;
  }

  function buildWordReveal() {
    allWords = [];
    wordBlocks.forEach((blk) => {
      const words = wrapWordsInNode(blk);
      blk.classList.add('is-word-ready');
      allWords.push({ blk, words });
    });
    updateWordReveal();
  }

  function updateWordReveal() {
    if (!state.motion) {
      allWords.forEach(({ words }) => words.forEach((w) => w.style.setProperty('--wo', '1')));
      return;
    }
    const vh = window.innerHeight || 800;
    // Calibrated reading zone: starts revealing near bottom (98% vh) and reaches 100% crisp
    // clarity by the time the paragraph top enters the main reading band (64% vh).
    const startY = vh * 0.98;
    const endY = vh * 0.64;
    const span = Math.max(160, startY - endY);
    allWords.forEach(({ blk, words }) => {
      const r = blk.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (startY - r.top) / span));
      const n = words.length || 1;
      for (let i = 0; i < n; i++) {
        const threshold = (i / n) * 0.72;
        const local = Math.max(0, Math.min(1, (prog - threshold) / 0.28));
        const op = 0.34 + local * 0.66;
        words[i].style.setProperty('--wo', op.toFixed(2));
      }
    });
  }

  if (wordBlocks.length) {
    buildWordReveal();
    let swTick = false;
    const scheduleWordReveal = () => {
      if (!swTick) {
        swTick = true;
        requestAnimationFrame(() => {
          swTick = false;
          updateWordReveal();
        });
      }
    };
    window.addEventListener('scroll', scheduleWordReveal, { passive: true });
    window.addEventListener('resize', scheduleWordReveal, { passive: true });
  }

  // --- 6. Dynamic Island Gooey Toast (4-Stage Choreographed Liquid Detach & Retract) ---
  const toastEl = document.getElementById('gooey-toast');
  const toastLabel = document.getElementById('gooey-toast-label');
  const toastSub = document.getElementById('gooey-toast-sub');
  let toastTimer = 0;
  let toastHideTimer = 0;

  function showToast(label, sub) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    if (toastLabel) toastLabel.textContent = label || '';
    if (toastSub) {
      toastSub.textContent = sub || '';
      toastSub.hidden = !sub;
    }
    toastEl.classList.remove('is-open', 'is-leaving');
    toastEl.hidden = false;
    // Force reflow so keyframe choreography restarts crisply on every click!
    void toastEl.offsetWidth;
    toastEl.classList.add('is-open');

    const holdMs = state.motion ? 3100 : 2000;
    toastTimer = window.setTimeout(() => {
      if (!state.motion) {
        toastEl.classList.remove('is-open');
        toastEl.hidden = true;
        return;
      }
      // Stage 4: liquid orb visibly retracts back INTO dark pill before capsule exits
      toastEl.classList.remove('is-open');
      toastEl.classList.add('is-leaving');
      toastHideTimer = window.setTimeout(() => {
        toastEl.classList.remove('is-leaving');
        toastEl.hidden = true;
      }, 480);
    }, holdMs);
  }

  window.addEventListener('emef:toast', (e) => {
    showToast(e.detail?.label, e.detail?.sub);
  });
  window.addEventListener('emef:tool', (e) => {
    if (e.detail?.animate && e.detail?.tool) {
      showToast(e.detail.tool.name, e.detail.tool.version);
    }
  });
  window.__emefToast = showToast;

  // --- 6B. Subtle SVG Optical Lens on #motiq-title hover (feDisplacementMap) ---
  const motiqTitle = document.getElementById('motiq-title');
  const feDisp = document.getElementById('fe-opt-disp');
  const feTurb = document.getElementById('fe-opt-turb');
  if (motiqTitle && feDisp && feTurb && finePointer) {
    motiqTitle.addEventListener('pointerenter', () => {
      if (!state.motion) return;
      feDisp.setAttribute('scale', '7');
    });
    motiqTitle.addEventListener('pointermove', (e) => {
      if (!state.motion) return;
      const r = motiqTitle.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(r.width, 1);
      const ny = (e.clientY - r.top) / Math.max(r.height, 1);
      feTurb.setAttribute('baseFrequency', `${(0.015 + nx * 0.018).toFixed(4)} ${(0.018 + ny * 0.02).toFixed(4)}`);
    });
    motiqTitle.addEventListener('pointerleave', () => {
      feDisp.setAttribute('scale', '0');
    });
  }

  // --- 7. Holographic 3D Specular Foil Card (#squad) ---
  const holoCards = Array.from(document.querySelectorAll('[data-holo-card]'));
  if (finePointer) {
    holoCards.forEach((card) => {
      function reset() {
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--holo-pos', '50%');
        card.style.setProperty('--holo-op', '0.16');
      }
      card.addEventListener('pointermove', (e) => {
        if (!state.motion) return;
        const r = card.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(r.width, 1)));
        const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(r.height, 1)));
        card.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
        card.style.setProperty('--rx', `${((0.5 - ny) * 6.5).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${((nx - 0.5) * 7.5).toFixed(2)}deg`);
        card.style.setProperty('--holo-pos', `${Math.round(nx * 100)}%`);
        card.style.setProperty('--holo-op', '0.46');
      });
      card.addEventListener('pointerleave', reset);
      reset();
    });
  }

  return {
    setMotion(on) {
      if (!on) {
        magTargets.forEach((el) => { el.style.transform = ''; });
        holoCards.forEach((c) => {
          c.style.setProperty('--rx', '0deg');
          c.style.setProperty('--ry', '0deg');
        });
      }
      stepLens();
      updateWordReveal();
    },
    setLang() {
      // Rebuild text wrappers cleanly after app.js replaces translated textContent
      rollTargets.forEach((el) => {
        delete el.dataset.rollRaw;
        buildRoll(el);
      });
      buildFontLens();
      buildWordReveal();
    },
  };
}
