// ============================================================================
// EmEF Production Footer Live Kinetic ASCII Wordmark ("E m E F")
// Hand-crafted pixel-exact geometric bitmap: Blue base glyphs that smoothly
// flip to Golden Yellow inside the cursor radius (NO solid circle backdrop,
// NO horizontal color wave). Includes click shockwave ripples.
// ============================================================================

const GLYPH_E = [
  '########',
  '########',
  '##......',
  '##......',
  '#######.',
  '##......',
  '##......',
  '########',
  '########',
];

const GLYPH_m = [
  '...........',
  '...........',
  '##.###.###.',
  '###########',
  '##..###..##',
  '##..###..##',
  '##..###..##',
  '##..###..##',
  '##..###..##',
];

const GLYPH_F = [
  '########',
  '########',
  '##......',
  '##......',
  '#######.',
  '##......',
  '##......',
  '##......',
  '##......',
];

const WORD_ROWS = GLYPH_E.map((_, r) =>
  `...${GLYPH_E[r]}...${GLYPH_m[r]}...${GLYPH_E[r]}...${GLYPH_F[r]}...`
);
const GRID_H = WORD_ROWS.length + 4; // 13 rows
const GRID_W = WORD_ROWS[0].length;  // 50 cols

const LETTER_GLYPHS = ['#', '%', '@', '#'];
const HOT_GLYPHS = ['@', '#', '*', '%'];
const BG_GLYPHS = [' ', '·', ':', '.'];

function lerpRgb(a, b, t, alpha = 1) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return alpha >= 0.999 ? `rgb(${r},${g},${bl})` : `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
}

export function initAsciiWordmark(state) {
  const wrap = document.getElementById('wordmark-ascii-wrap');
  const canvas = document.getElementById('ascii-wordmark');
  if (!wrap || !canvas) return { setMotion() {}, setTheme() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setMotion() {}, setTheme() {} };

  let cw = 540, ch = 156;
  let visible = false;
  let hovering = false;
  let mx = -999, my = -999;
  let smx = -999, smy = -999;
  let hoverBlend = 0;
  let ripples = [];
  let rafId = 0;
  let t0 = performance.now();

  function isLetterCell(col, row) {
    const gr = row - 2;
    if (gr < 0 || gr >= WORD_ROWS.length) return false;
    return WORD_ROWS[gr][col] === '#';
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(r.width);
    ch = Math.round(r.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function draw(now) {
    if (!state.motion) return;
    const t = (now - t0) * 0.002;
    const dark = state.dark;

    // Instant crisp cursor tracking inside the ASCII field (zero lag behind pointer)
    hoverBlend += ((hovering ? 1 : 0) - hoverBlend) * 0.45;
    if (hovering) {
      smx = mx;
      smy = my;
    }

    // Blue base -> Vibrant Golden Yellow inside cursor radius (zero giant backdrop disk!)
    const blueLetter = dark ? [78, 139, 255] : [6, 43, 138];
    const yellowLetter = dark ? [255, 214, 68] : [236, 170, 0];
    const blueDot = dark ? [90, 148, 255] : [22, 68, 176];
    const yellowDot = dark ? [255, 212, 74] : [224, 158, 0];

    ctx.clearRect(0, 0, cw, ch);

    const cellW = cw / GRID_W;
    const cellH = ch / GRID_H;
    const fontPx = Math.max(8, Math.min(cellH * 0.95, cellW * 1.48));
    ctx.font = `700 ${fontPx.toFixed(1)}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const radius = Math.min(92, Math.max(62, ch * 0.56));
    ripples = ripples.filter((rp) => now - rp.born < 1300);

    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        const px = (x + 0.5) * cellW;
        const py = (y + 0.5) * cellH;
        const lit = isLetterCell(x, y);

        let shock = 0;
        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          const age = (now - rp.born) / 1000;
          const d = Math.hypot(px - rp.x, py - rp.y);
          shock += Math.exp(-Math.pow((d - age * 280) * 0.042, 2)) * (1 - age / 1.3);
        }

        // Radial cursor influence: crisp core + smooth edge falloff (1.0 inside -> 0.0 outside)
        let focus = 0;
        if (hoverBlend > 0.01) {
          const dist = Math.hypot(px - smx, py - smy);
          if (dist < radius) {
            const norm = 1 - dist / radius;
            focus = Math.min(1, norm * 1.65) * hoverBlend;
          }
        }
        const yellowMix = Math.min(1, Math.max(focus, shock * 0.85));

        if (lit) {
          const pool = yellowMix > 0.45 ? HOT_GLYPHS : LETTER_GLYPHS;
          const idx = Math.floor(Math.abs(Math.sin(x * 0.31 + y * 0.47 + t * 0.95)) * pool.length) % pool.length;
          const glyph = shock > 0.3 ? '+' : pool[idx];
          ctx.fillStyle = lerpRgb(blueLetter, yellowLetter, yellowMix, 1);
          ctx.fillText(glyph, px, py);
        } else {
          const wave = Math.sin(x * 0.2 + y * 0.35 + t);
          const showDot = shock > 0.2 || focus > 0.14 || ((x + y) % 2 === 0 && wave > -0.15);
          if (!showDot) continue;
          const glyph = shock > 0.28 ? '*' : (focus > 0.35 ? ':' : BG_GLYPHS[(x + y) % BG_GLYPHS.length]);
          if (glyph === ' ') continue;
          const baseAlpha = dark ? 0.24 : 0.18;
          const hotAlpha = dark ? 0.62 : 0.48;
          const alpha = baseAlpha + (hotAlpha - baseAlpha) * yellowMix;
          ctx.fillStyle = lerpRgb(blueDot, yellowDot, yellowMix, alpha);
          ctx.fillText(glyph, px, py);
        }
      }
    }
  }

  let lastDrawAt = 0;

  function loop(now) {
    rafId = 0;
    if (!visible || !state.motion || document.hidden) return;
    const minInterval = hovering || hoverBlend > 0.02 || ripples.length > 0 ? 0 : 48;
    if (now - lastDrawAt >= minInterval) {
      lastDrawAt = now;
      draw(now);
    }
    rafId = requestAnimationFrame(loop);
  }

  function syncActive() {
    wrap.classList.toggle('is-ascii-live', state.motion);
    if (state.motion && visible && !document.hidden) {
      if (!rafId) rafId = requestAnimationFrame(loop);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  document.addEventListener('visibilitychange', syncActive);

  window.addEventListener('pointermove', (e) => {
    if (!visible || !state.motion) return;
    const r = canvas.getBoundingClientRect();
    const pad = 42;
    const inside =
      e.clientX >= r.left - pad &&
      e.clientX <= r.right + pad &&
      e.clientY >= r.top - pad &&
      e.clientY <= r.bottom + pad;
    if (inside) {
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      smx = mx;
      smy = my;
      hovering = true;
      hoverBlend = 1;
      draw(performance.now());
    } else if (hovering) {
      hovering = false;
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => {
    hovering = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, born: performance.now() });
  });

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? false;
    syncActive();
  }, { threshold: 0.05 }).observe(wrap);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resize);
  }
  resize();
  syncActive();

  return {
    setMotion() { syncActive(); },
    setTheme() { if (visible && state.motion) draw(performance.now()); },
  };
}
