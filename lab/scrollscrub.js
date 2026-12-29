// ============================================================================
// Batch 5 Exp 02: Apple-Style Scroll-Scrubbed Timeline Showcase (0 WebGL)
// Scroll progress directly scrubs Motiq's 4-stage frame breakdown on Canvas 2D
// ============================================================================

const STAGES = [
  { label: '01 · RAW CLIP', fps: '24 FPS', note: 'Source 24fps dengan deadframe duplikat pada timeline' },
  { label: '02 · DETECT FRAME & ROI', fps: 'SCAN', note: 'Kotak fokus ROI mengunci karakter & menandai frame mati' },
  { label: '03 · AI OPTICAL FLOW', fps: '1000 FPS', note: 'Vektor gerak AI mengisi celah antar frame secara lokal di GPU' },
  { label: '04 · FINAL MASTER', fps: '1440p', note: 'Hasil tajam & halus siap diekspor ke After Effects atau TikTok' },
];

export function initScrollScrub(state) {
  const track = document.getElementById('scrub-track');
  const canvas = document.getElementById('scrub-canvas');
  const slider = document.getElementById('scrub-slider');
  const tcEl = document.getElementById('scrub-tc');
  const stageEl = document.getElementById('scrub-stage-label');
  const noteEl = document.getElementById('scrub-note');
  const pills = Array.from(document.querySelectorAll('[data-scrub-step]'));

  if (!track || !canvas) return { setMotion() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setMotion() {} };

  const img = new Image();
  let imgReady = false;
  img.onload = () => {
    imgReady = true;
    draw(currentP);
  };
  img.src = 'img/motiq-detect-frame.webp';

  let targetP = 0.34;
  let currentP = 0.34;
  let manualOverride = false;
  let rafId = 0;
  let cw = 960;
  let ch = 540;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(rect.width);
    ch = Math.round(rect.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(currentP);
  }

  function formatTC(p) {
    const totalFrames = Math.round(p * 240);
    const sec = Math.floor(totalFrames / 60);
    const f = totalFrames % 60;
    return `00:00:0${sec}:${String(f).padStart(2, '0')}`;
  }

  function draw(p) {
    ctx.clearRect(0, 0, cw, ch);

    // Background slate
    ctx.fillStyle = '#070E22';
    ctx.fillRect(0, 0, cw, ch);

    // Subtle zoom + parallax driven strictly by scrub playhead
    const zoom = 1.02 + Math.sin(p * Math.PI) * 0.06;
    const panX = (p - 0.5) * -28;
    const frameAreaH = ch - 54;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cw, frameAreaH);
    ctx.clip();

    if (imgReady) {
      const iw = img.naturalWidth || 1600;
      const ih = img.naturalHeight || 1029;
      const scale = Math.max(cw / iw, frameAreaH / ih) * zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5 + panX;
      const dy = (frameAreaH - dh) * 0.5;

      // Stage 1: slightly muted / low-contrast raw look; progressively sharpens to Stage 4
      const clarity = Math.min(1, p * 1.4);
      ctx.filter = p < 0.25 ? 'saturate(0.65) contrast(0.88)' : p > 0.75 ? 'contrast(1.07) saturate(1.12)' : 'none';
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.filter = 'none';

      // Stage 3: Interpolated optical-flow ghost echoes
      if (p >= 0.48 && p <= 0.82) {
        const flowEnv = Math.sin(((p - 0.48) / 0.34) * Math.PI);
        ctx.globalAlpha = 0.22 * flowEnv;
        ctx.drawImage(img, dx - 14 * flowEnv, dy, dw, dh);
        ctx.drawImage(img, dx + 14 * flowEnv, dy, dw, dh);
        ctx.globalAlpha = 1;
      }

      // Subtle vignette
      const grad = ctx.createRadialGradient(cw * 0.5, frameAreaH * 0.5, cw * 0.2, cw * 0.5, frameAreaH * 0.5, cw * 0.72);
      grad.addColorStop(0, 'rgba(6, 14, 38, 0)');
      grad.addColorStop(1, `rgba(6, 14, 38, ${(0.38 - clarity * 0.12).toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, frameAreaH);
    }

    // Stage 2: Scanning laser line + ROI focus brackets
    if (p >= 0.2 && p <= 0.62) {
      const t = Math.max(0, Math.min(1, (p - 0.2) / 0.36));
      const scanX = cw * (0.08 + t * 0.84);

      const scanGrad = ctx.createLinearGradient(scanX - 55, 0, scanX + 4, 0);
      scanGrad.addColorStop(0, 'rgba(56, 130, 255, 0)');
      scanGrad.addColorStop(1, 'rgba(92, 168, 255, 0.45)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(scanX - 55, 0, 59, frameAreaH);

      ctx.strokeStyle = '#7DC4FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, frameAreaH);
      ctx.stroke();

      // ROI subject focus box locking in
      const roiAlpha = Math.sin(t * Math.PI);
      const bx = cw * 0.33;
      const by = frameAreaH * 0.18;
      const bw = cw * 0.3;
      const bh = frameAreaH * 0.58;
      ctx.save();
      ctx.globalAlpha = Math.min(1, roiAlpha * 1.4);
      ctx.strokeStyle = '#4FF2C8';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(6, 28, 60, 0.82)';
      ctx.fillRect(bx, by - 22, 164, 20);
      ctx.fillStyle = '#4FF2C8';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText('ROI SUBJECT LOCKED', bx + 8, by - 8);
      ctx.restore();
    }

    // Stage 3: Optical flow motion vectors
    if (p >= 0.46 && p <= 0.84) {
      const f = Math.sin(((p - 0.46) / 0.38) * Math.PI);
      ctx.save();
      ctx.globalAlpha = f * 0.85;
      ctx.strokeStyle = '#70B5FF';
      ctx.fillStyle = '#D6EBFF';
      ctx.lineWidth = 1.6;
      const cols = 10;
      const rows = 5;
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const x = (cw / (cols + 1)) * c;
          const y = (frameAreaH / (rows + 1)) * r;
          const ang = Math.sin(c * 0.55 + p * 8) * 0.55 - 0.25;
          const len = 14 + f * 22;
          const ex = x + Math.cos(ang) * len;
          const ey = y + Math.sin(ang) * len;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Stage 4: Clean cinema letterbox bars & render badge
    if (p >= 0.74) {
      const env = Math.min(1, (p - 0.74) / 0.2);
      const barH = Math.round(24 * env);
      ctx.fillStyle = '#050A18';
      ctx.fillRect(0, 0, cw, barH);
      ctx.fillRect(0, frameAreaH - barH, cw, barH);

      ctx.save();
      ctx.globalAlpha = env;
      ctx.fillStyle = 'rgba(6, 43, 138, 0.88)';
      ctx.fillRect(cw - 216, barH + 14, 198, 28);
      ctx.fillStyle = '#F5EFE4';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('EXPORT READY · 1440p', cw - 202, barH + 32);
      ctx.restore();
    }

    ctx.restore();

    // Bottom AE-style mini timeline strip synced to scroll
    ctx.fillStyle = '#0B132B';
    ctx.fillRect(0, frameAreaH, cw, 54);
    ctx.strokeStyle = 'rgba(180, 205, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, frameAreaH + 0.5);
    ctx.lineTo(cw, frameAreaH + 0.5);
    ctx.stroke();

    // Frame ticks + deadframe bars
    const ticks = 48;
    const padX = 18;
    const barW = cw - padX * 2;
    for (let i = 0; i <= ticks; i++) {
      const tx = padX + (barW * i) / ticks;
      const major = i % 6 === 0;
      ctx.strokeStyle = major ? 'rgba(218, 228, 255, 0.45)' : 'rgba(218, 228, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, frameAreaH + 6);
      ctx.lineTo(tx, frameAreaH + (major ? 17 : 12));
      ctx.stroke();

      // Highlight flagged deadframes that turn repaired green past playhead
      if (i % 7 === 2 && i < ticks) {
        const frac = i / ticks;
        const repaired = p > 0.55 && frac <= p;
        ctx.fillStyle = repaired ? '#3FE3B2' : '#F06A7E';
        ctx.fillRect(tx, frameAreaH + 24, Math.max(4, barW / ticks - 2), 18);
      }
    }

    // Playhead needle
    const phX = padX + barW * p;
    ctx.fillStyle = '#F5EFE4';
    ctx.fillRect(phX - 1, frameAreaH, 2, 54);
    ctx.beginPath();
    ctx.moveTo(phX - 6, frameAreaH);
    ctx.lineTo(phX + 6, frameAreaH);
    ctx.lineTo(phX, frameAreaH + 8);
    ctx.closePath();
    ctx.fill();

    // Sync HUD labels
    const idx = Math.min(3, Math.floor(p * 4));
    const st = STAGES[idx];
    if (tcEl) tcEl.textContent = `${formatTC(p)} · ${st.fps}`;
    if (stageEl) stageEl.textContent = st.label;
    if (noteEl) noteEl.textContent = st.note;
    if (slider && document.activeElement !== slider) {
      slider.value = String(Math.round(p * 100));
    }
    pills.forEach((pill, i) => pill.classList.toggle('is-active', i === idx));
  }

  let lastTickT = performance.now();

  function tick(now) {
    rafId = 0;
    const dt = Math.min(0.06, Math.max(0.008, (now - lastTickT) / 1000));
    lastTickT = now;
    const diff = targetP - currentP;
    if (Math.abs(diff) < 0.001 || !state.motion) {
      currentP = targetP;
      draw(currentP);
      return;
    }
    currentP += diff * (1 - Math.exp(-12 * dt));
    draw(currentP);
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId) {
      lastTickT = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function onScroll() {
    const rect = track.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 20) return;
    if (rect.top <= window.innerHeight && rect.bottom >= 0) {
      if (manualOverride && rect.top > 40) return;
      manualOverride = false;
      targetP = Math.max(0, Math.min(1, -rect.top / scrollable));
      kick();
    }
  }

  slider?.addEventListener('input', () => {
    manualOverride = true;
    targetP = Number(slider.value) / 100;
    kick();
  });

  pills.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      manualOverride = true;
      targetP = idx / 3;
      kick();
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    setMotion() {
      kick();
    },
  };
}
