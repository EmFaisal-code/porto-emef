// ============================================================================
// 02. ZERO-WEBGL TACTILE MICRO-INTERACTIONS (Editor-Native CTA Replacement)
// - Magnetic Pull Buttons (Spring-Damper Physics + Inner Label Parallax)
// - Kinetic Split-Text Roll (After Effects Text Animator character stagger)
// - Timecode / Scramble Decode (SMPTE frame scramble on hover/replay)
// ============================================================================

const TIMECODE_GLYPHS = '0123456789:./+-<>[]';

function setupMagnetic(btn, motion) {
  const inner = btn.querySelector('.btn-inner');
  let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0;
  let rafId = 0, prev = 0, over = false;

  function tick(now) {
    rafId = 0;
    if (!motion.ok) {
      btn.style.transform = '';
      if (inner) inner.style.transform = '';
      return;
    }
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    const k = over ? 240 : 180;
    const d = over ? 20 : 17;
    vx += (k * (tx - x) - d * vx) * dt;
    vy += (k * (ty - y) - d * vy) * dt;
    x += vx * dt;
    y += vy * dt;

    btn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (inner) inner.style.transform = `translate3d(${(x * 0.38).toFixed(2)}px, ${(y * 0.38).toFixed(2)}px, 0)`;

    if (over || Math.abs(x) > 0.08 || Math.abs(y) > 0.08 || Math.abs(vx) > 0.4 || Math.abs(vy) > 0.4) {
      rafId = requestAnimationFrame(tick);
    } else {
      x = y = vx = vy = 0;
      btn.style.transform = '';
      if (inner) inner.style.transform = '';
    }
  }

  function kick() {
    if (!rafId && motion.ok) { prev = 0; rafId = requestAnimationFrame(tick); }
  }

  btn.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || !motion.ok) return;
    over = true;
    kick();
  });

  btn.addEventListener('pointermove', (e) => {
    if (!over || !motion.ok) return;
    const r = btn.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    tx = Math.max(-1, Math.min(1, dx)) * 10;
    ty = Math.max(-1, Math.min(1, dy)) * 7;
    kick();
  }, { passive: true });

  btn.addEventListener('pointerleave', () => {
    over = false; tx = 0; ty = 0;
    kick();
  });

  motion.onChange(() => {
    if (!motion.ok) {
      over = false; tx = ty = x = y = vx = vy = 0;
      btn.style.transform = '';
      if (inner) inner.style.transform = '';
    }
  });
}

function setupSplitRoll(btn) {
  const host = btn.querySelector('.btn-inner') || btn;
  const label = host.textContent.trim();
  if (!label) return;
  btn.setAttribute('aria-label', label);

  const track = document.createElement('span');
  track.className = 'roll-track';
  track.setAttribute('aria-hidden', 'true');

  [...label].forEach((ch, idx) => {
    const col = document.createElement('span');
    col.className = 'roll-col';
    col.style.setProperty('--rd', `${Math.min(idx * 16, 220)}ms`);
    const s1 = document.createElement('span');
    const s2 = document.createElement('span');
    s1.textContent = ch === ' ' ? '\u00A0' : ch;
    s2.textContent = ch === ' ' ? '\u00A0' : ch;
    col.append(s1, s2);
    track.append(col);
  });

  host.textContent = '';
  host.append(track);
}

function setupTimecodeDecode(el, motion) {
  const original = el.getAttribute('data-decode') || el.textContent.trim();
  let timer = 0;

  function play() {
    if (!motion.ok) {
      el.textContent = original;
      return;
    }
    cancelAnimationFrame(timer);
    const start = performance.now();
    const dur = 380;

    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const locked = Math.floor(p * original.length);
      let out = '';
      for (let i = 0; i < original.length; i++) {
        const ch = original[i];
        if (i < locked || ch === ' ' || ch === '·') {
          out += ch;
        } else {
          out += TIMECODE_GLYPHS[(Math.floor(now / 32) + i * 7) % TIMECODE_GLYPHS.length];
        }
      }
      el.textContent = out;
      if (p < 1 && motion.ok) timer = requestAnimationFrame(step);
      else el.textContent = original;
    }
    timer = requestAnimationFrame(step);
  }

  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'touch') play();
  });
  el.addEventListener('click', play);

  return { play };
}

export function initMicro(motion) {
  document.querySelectorAll('[data-magnetic]').forEach((el) => setupMagnetic(el, motion));
  document.querySelectorAll('[data-roll]').forEach((el) => setupSplitRoll(el));
  const decoders = [...document.querySelectorAll('[data-decode]')].map((el) => setupTimecodeDecode(el, motion));

  return {
    replayAllDecodes() {
      decoders.forEach((d, i) => window.setTimeout(() => d.play(), i * 95));
    },
  };
}
