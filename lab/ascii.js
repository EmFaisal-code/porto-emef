// ============================================================================
// Batch 5 Exp 07: Live Kinetic ASCII / Typographic Field (Canvas 2D · 0 WebGL)
// Renders interactive 3D wave & EmEF typographic contour using monospace glyphs
// ============================================================================

const CHARS = ' ·.:-=+*#%@';

export function initAsciiField(state) {
  const stage = document.getElementById('ascii-stage');
  const canvas = document.getElementById('ascii-canvas');
  const modeBtns = Array.from(document.querySelectorAll('[data-ascii-mode]'));
  const badge = document.getElementById('ascii-badge');

  if (!stage || !canvas) return { setMotion() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setMotion() {} };

  let cw = 960;
  let ch = 360;
  let cols = 76;
  let rows = 24;
  let cellW = 12;
  let cellH = 15;
  let mode = 'wave'; // 'wave' | 'emef' | 'matrix'

  let mx = 0.5;
  let my = 0.5;
  let ripples = [];
  let visible = false;
  let rafId = 0;
  let t0 = performance.now();

  // Pre-rendered offscreen mask for "EmEF" bold contour mode
  const maskCanvas = document.createElement('canvas');
  const maskCtx = maskCanvas.getContext('2d');
  let maskData = null;

  function buildTextMask() {
    maskCanvas.width = cols;
    maskCanvas.height = rows;
    maskCtx.clearRect(0, 0, cols, rows);
    maskCtx.fillStyle = '#000';
    maskCtx.fillRect(0, 0, cols, rows);
    maskCtx.fillStyle = '#fff';
    const fontSize = Math.max(10, Math.round(Math.min(rows * 0.72, cols * 0.24)));
    maskCtx.font = `900 ${fontSize}px "Archivo", sans-serif`;
    maskCtx.textAlign = 'center';
    maskCtx.textBaseline = 'middle';
    const letters = ['E', 'm', 'E', 'F'];
    const span = cols * 0.56;
    const startX = cols * 0.5 - span * 0.5;
    letters.forEach((ch, idx) => {
      maskCtx.fillText(ch, startX + (span * idx) / (letters.length - 1), rows * 0.52);
    });
    maskData = maskCtx.getImageData(0, 0, cols, rows).data;
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(rect.width);
    ch = Math.round(rect.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cellW = cw < 560 ? 11 : 13;
    cellH = cw < 560 ? 14 : 16;
    cols = Math.max(24, Math.floor(cw / cellW));
    rows = Math.max(12, Math.floor(ch / cellH));
    buildTextMask();
    draw(performance.now());
  }

  function draw(now) {
    const t = (now - t0) * 0.0014;
    ctx.fillStyle = '#070D1F';
    ctx.fillRect(0, 0, cw, ch);

    ctx.font = `500 ${cellH - 3}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const ox = (cw - cols * cellW) * 0.5 + cellW * 0.5;
    const oy = (ch - rows * cellH) * 0.5 + cellH * 0.5;

    // Age shockwave ripples
    ripples = ripples.filter((r) => now - r.born < 1800);

    for (let y = 0; y < rows; y++) {
      const ny = y / rows;
      for (let x = 0; x < cols; x++) {
        const nx = x / cols;
        const dx = nx - mx;
        const dy = (ny - my) * (ch / cw);
        const dist = Math.hypot(dx, dy);

        let v = 0;
        if (mode === 'wave') {
          const w1 = Math.sin(nx * 9.5 + t * 1.9 + Math.cos(ny * 6.0 - t));
          const w2 = Math.cos((nx - ny) * 8.0 - t * 1.3);
          v = 0.42 + (w1 * 0.28 + w2 * 0.2);
        } else if (mode === 'emef') {
          const idx = (y * cols + x) * 4;
          const letter = maskData ? maskData[idx] / 255 : 0;
          const bg = 0.12 + 0.08 * Math.sin(nx * 9 + t * 1.4 + ny * 4);
          v = letter > 0.28 ? 0.78 + 0.22 * Math.sin(nx * 14 - t * 2.8) : bg;
        } else {
          // Ripple matrix grid
          const pulse = Math.sin(dist * 24 - t * 4.2) * Math.exp(-dist * 2.2);
          v = 0.28 + 0.45 * Math.abs(pulse) + 0.14 * Math.sin(x * 0.4 + t);
        }

        // Cursor spotlight uplift
        const cursorBoost = Math.exp(-(dist * dist) * 28) * 0.58;
        v += cursorBoost;

        // Click expanding shockwaves
        for (let i = 0; i < ripples.length; i++) {
          const r = ripples[i];
          const age = (now - r.born) / 1000;
          const rd = Math.hypot(nx - r.x, (ny - r.y) * (ch / cw));
          const ring = Math.exp(-Math.pow((rd - age * 0.65) * 14, 2)) * (1 - age / 1.8);
          v += ring * 0.72;
        }

        const clamped = Math.max(0, Math.min(1, v));
        const chIdx = Math.min(CHARS.length - 1, Math.floor(clamped * CHARS.length));
        if (chIdx === 0) continue;

        if (clamped > 0.76) {
          ctx.fillStyle = '#F5EFE4';
        } else if (clamped > 0.5) {
          ctx.fillStyle = '#6FB4FF';
        } else {
          ctx.fillStyle = 'rgba(72, 128, 232, 0.58)';
        }
        ctx.fillText(CHARS[chIdx], ox + x * cellW, oy + y * cellH);
      }
    }
  }

  function loop(now) {
    rafId = 0;
    if (!visible || !state.motion) return;
    state.tickFps(now);
    draw(now);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (!visible) return;
    if (!state.motion) {
      draw(performance.now());
      return;
    }
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    mx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    my = (e.clientY - rect.top) / Math.max(rect.height, 1);
    if (!state.motion) draw(performance.now());
  });

  stage.addEventListener('pointerdown', (e) => {
    const rect = stage.getBoundingClientRect();
    ripples.push({
      x: (e.clientX - rect.left) / Math.max(rect.width, 1),
      y: (e.clientY - rect.top) / Math.max(rect.height, 1),
      born: performance.now(),
    });
    if (!state.motion) draw(performance.now());
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.asciiMode;
      modeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (badge) {
        badge.textContent = `Canvas 2D · Klik untuk gelombang kejut · Mode: ${btn.textContent.trim()}`;
      }
      draw(performance.now());
    });
  });

  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? false;
    if (visible) start();
    else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }, { threshold: 0.05 });
  io.observe(stage);

  resize();

  return {
    setMotion(on) {
      if (!on && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      start();
    },
  };
}
