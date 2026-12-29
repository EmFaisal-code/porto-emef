// ============================================================================
// 03. KINETIC VARIABLE FONT LENS — Spring Physics + Line-Width Compensation
// Splits [data-lens] headings into characters while keeping screen-reader
// accessibility via aria-label. Zero layout jitter across line widths.
// ============================================================================

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function setupHeading(el, motion) {
  const text = el.textContent.replace(/\s+/g, ' ').trim();
  if (!text) return null;

  const baseSize = parseFloat(getComputedStyle(el).fontSize) || 32;
  const wrap = document.createElement('span');
  wrap.className = 'lens-wrap';
  wrap.setAttribute('aria-hidden', 'true');

  const chars = [];
  let wordEl = null;

  for (const ch of text) {
    if (ch === ' ') {
      wordEl = null;
      wrap.append(' ');
      continue;
    }
    if (!wordEl) {
      wordEl = document.createElement('span');
      wordEl.className = 'lens-word';
      wrap.append(wordEl);
    }
    const sp = document.createElement('span');
    sp.className = 'lens-char';
    sp.textContent = ch;
    wordEl.append(sp);
    chars.push({ el: sp, rest: 0.6, up: 0.14, down: -0.09, x: 0, v: 0, cell: 0.6, fix: 0, shown: -9 });
  }

  el.setAttribute('aria-label', text);
  el.textContent = '';
  el.append(wrap);

  function measure(fn) {
    chars.forEach((c) => {
      c.el.style.width = 'auto';
      fn(c.el);
    });
    const fs = parseFloat(getComputedStyle(el).fontSize) || baseSize;
    return chars.map((c) => c.el.getBoundingClientRect().width / fs);
  }

  let restW, maxW, minW;
  function recalibrate() {
    restW = measure((n) => { n.style.fontStretch = '100%'; n.style.fontWeight = '700'; });
    maxW = measure((n) => { n.style.fontStretch = '125%'; n.style.fontWeight = '900'; });
    minW = measure((n) => { n.style.fontStretch = '87.5%'; n.style.fontWeight = '500'; });
    chars.forEach((c, i) => {
      c.rest = restW[i] || 0.55;
      c.up = Math.max(0.06, (maxW[i] - restW[i]) + 0.03);
      c.down = Math.min(-0.04, (minW[i] - restW[i]) - 0.015);
      c.cell = c.rest;
      c.el.style.fontStretch = '';
      c.el.style.fontWeight = '';
      c.el.style.width = c.rest.toFixed(4) + 'em';
    });
  }
  recalibrate();

  let lines = [];
  function mapLines() {
    const r = el.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(el).fontSize) || baseSize;
    lines = [];
    let lastTop = -1e9;
    let accum = 0;
    for (const c of chars) {
      const cr = c.el.getBoundingClientRect();
      if (cr.top - lastTop > fs * 0.5) {
        lastTop = cr.top;
        accum = 0;
        lines.push([]);
      }
      c.fix = (cr.left - r.left) / fs - accum;
      accum += c.cell;
      lines[lines.length - 1].push(c);
    }
  }

  let active = false;
  let pointerX = 0;
  let rafId = 0;
  let prevSec = 0;
  let sweepStart = -1;

  function paintChar(c, val) {
    if (Math.abs(val - c.shown) < 0.002 && Math.abs((c.cellShown || 0) - c.cell) < 0.0004) return;
    c.shown = val;
    c.cellShown = c.cell;
    const s = c.el.style;
    s.width = c.cell.toFixed(4) + 'em';
    if (Math.abs(val) <= 0.002) {
      s.fontStretch = '';
      s.fontWeight = '';
      s.transform = '';
      s.color = '';
      return;
    }
    const pos = val > 0;
    const mag = Math.abs(val);
    s.fontStretch = (100 + (pos ? 25 : -12.5) * mag).toFixed(2) + '%';
    s.fontWeight = (700 + (pos ? 200 : -180) * mag).toFixed(0);
    s.transform = pos ? `translateY(${(-0.07 * mag).toFixed(4)}em)` : '';
    s.color = pos && mag > 0.25 ? 'var(--accent)' : '';
  }

  function reset() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    prevSec = 0;
    for (const c of chars) {
      c.x = 0;
      c.v = 0;
      c.cell = c.rest;
      paintChar(c, 0);
    }
  }

  function tick(now) {
    rafId = 0;
    if (!motion.ok || document.hidden) return reset();

    const sec = now / 1000;
    const dt = prevSec ? clamp(sec - prevSec, 0, 0.05) : 1 / 60;
    prevSec = sec;

    const fs = parseFloat(getComputedStyle(el).fontSize) || baseSize;
    if (sweepStart >= 0) {
      const p = (sec - sweepStart) / 1.35;
      if (p >= 1) {
        sweepStart = -1;
        active = false;
      } else {
        pointerX = -fs * 0.7 + p * (el.getBoundingClientRect().width + fs * 1.4);
      }
    }

    const pxEm = pointerX / fs;
    let moving = active;

    for (const line of lines) {
      let acc = 0;
      for (const c of line) {
        const dx = c.fix + acc + c.cell * 0.5 - pxEm;
        acc += c.cell;
        const target = active ? (-0.55 + 1.55 * Math.exp(-(dx * dx) / (2 * 1.05 * 1.05))) : 0;
        const k = active ? 410 : 185;
        const d = active ? 32 : 22;
        c.v += (k * (target - c.x) - d * c.v) * dt;
        c.x += c.v * dt;
        if (Math.abs(c.x) > 0.002 || Math.abs(c.v) > 0.01) moving = true;
      }
      // Normalize line widths so total line width stays rock-solid
      let sumRest = 0, sumRaw = 0;
      for (const c of line) {
        const cx = clamp(c.x, -1, 1);
        c.raw = c.rest + (cx > 0 ? c.up * cx : c.down * (-cx));
        sumRest += c.rest;
        sumRaw += c.raw;
      }
      const norm = sumRaw > 0 ? sumRest / sumRaw : 1;
      for (const c of line) {
        c.cell = c.raw * norm;
        paintChar(c, clamp(c.x, -1, 1));
      }
    }

    if (moving) rafId = requestAnimationFrame(tick);
    else reset();
  }

  function kick() {
    if (!rafId && motion.ok) {
      prevSec = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || !motion.ok) return;
    if (!rafId) {
      for (const c of chars) c.cell = c.rest;
      mapLines();
    }
    sweepStart = -1;
    active = true;
    pointerX = e.clientX - el.getBoundingClientRect().left;
    kick();
  });

  el.addEventListener('pointermove', (e) => {
    if (!active || sweepStart >= 0) return;
    pointerX = e.clientX - el.getBoundingClientRect().left;
  }, { passive: true });

  el.addEventListener('pointerleave', () => {
    if (sweepStart < 0) active = false;
  });

  window.addEventListener('resize', () => {
    reset();
    recalibrate();
  });

  motion.onChange(() => {
    if (!motion.ok) {
      active = false;
      sweepStart = -1;
      reset();
    }
  });

  return {
    sweep() {
      if (!motion.ok || document.hidden) return;
      for (const c of chars) c.cell = c.rest;
      mapLines();
      sweepStart = performance.now() / 1000;
      active = true;
      kick();
    },
  };
}

export function initLens(motion) {
  const nodes = [...document.querySelectorAll('[data-lens]')];
  let instances = [];

  const boot = () => {
    instances = nodes.map((el) => setupHeading(el, motion)).filter(Boolean);
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(boot).catch(boot);
  } else {
    boot();
  }

  return {
    sweepAll() {
      instances.forEach((inst, i) => {
        window.setTimeout(() => inst.sweep(), i * 160);
      });
    },
  };
}
