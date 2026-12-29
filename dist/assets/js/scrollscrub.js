// ============================================================================
// EmEF Production Scroll-Scrubbed Motiq Pipeline Showcase (0 WebGL, Canvas 2D)
// 4 Real Anime/Motiq Frames: Raw Clip -> ROI Scan -> Deadframe & Warp -> Master
// Features bidirectional strip-mesh optical-flow warp interpolation, live
// sub-frame readout, interactive AE timeline bar, and 0% idle CPU when settled.
// ============================================================================

const STAGE_COPY = {
  en: [
    {
      badge: '01 · RAW CLIP',
      fps: '24 FPS',
      note: 'Raw 24fps anime source with flagged deadframe (#40) before cleanup.',
    },
    {
      badge: '02 · ROI SCAN',
      fps: 'SCAN',
      note: 'Subject focus boxes (ROI) lock onto the character and detect motion vectors.',
    },
    {
      badge: '03 · DEADFRAME & WARP',
      fps: '1000+ FPS',
      note: 'Deadframe scene replaced and bridged with bidirectional AI optical-flow warp interpolation.',
    },
    {
      badge: '04 · MASTER EXPORT',
      fps: '1000+ FPS',
      note: 'Clean interpolated master frame ready for After Effects or TikTok export.',
    },
  ],
  id: [
    {
      badge: '01 · RAW CLIP',
      fps: '24 FPS',
      note: 'Source mentah 24fps dengan deadframe tertandai (#40) sebelum diproses.',
    },
    {
      badge: '02 · ROI SCAN',
      fps: 'SCAN',
      note: 'Kotak fokus ROI mengunci karakter dan memetakan arah vektor gerak.',
    },
    {
      badge: '03 · DEADFRAME & WARP',
      fps: '1000+ FPS',
      note: 'Scene deadframe diganti dan disambung halus dengan warp interpolasi AI lokal.',
    },
    {
      badge: '04 · MASTER EXPORT',
      fps: '1000+ FPS',
      note: 'Frame master bersih dan halus siap diekspor ke After Effects atau TikTok.',
    },
  ],
};

// Stage pill jump positions:
// 01 Raw Clip (0.06), 02 ROI Scan fully revealed (0.45), 03 Peak Deadframe & Warp (0.71), 04 Master Export (0.96)
const STEP_TARGETS = [0.06, 0.45, 0.71, 0.96];

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export function initScrollScrub(state) {
  const track = document.getElementById('scrub-track');
  const canvas = document.getElementById('scrub-canvas');
  const slider = document.getElementById('scrub-slider');
  const stageBadge = document.getElementById('scrub-stage-badge');
  const tcEl = document.getElementById('scrub-tc');
  const noteEl = document.getElementById('scrub-note');
  const playBtn = document.getElementById('scrub-play');
  const pills = Array.from(document.querySelectorAll('[data-scrub-step]'));

  if (!track || !canvas) return { setMotion() {}, setLang() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setMotion() {}, setLang() {} };

  const sources = {
    raw: 'assets/img/motiq-scrub-raw.webp',
    roi: 'assets/img/motiq-scrub-roi.webp',
    dead: 'assets/img/motiq-scrub-dead.webp',
    master: 'assets/img/motiq-scrub-master.webp',
  };
  const imgs = {};
  const loaded = { raw: false, roi: false, dead: false, master: false };

  Object.entries(sources).forEach(([key, src]) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
      loaded[key] = true;
      draw(currentP);
    };
    im.src = src;
    imgs[key] = im;
  });

  let targetP = 0.06;
  let currentP = 0.06;
  let manualOverride = false;
  let playing = false;
  let inView = false;
  let rafId = 0;
  let cw = 960;
  let ch = 592;
  let barH = 50;

  // Offscreen canvas for 100% opaque strip warping so alpha compositing has ZERO horizontal scanline seams!
  const warpBuf = document.createElement('canvas');
  const warpCtx = warpBuf.getContext('2d');

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(rect.width);
    ch = Math.round(rect.height);
    barH = cw < 520 ? 36 : 50;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const areaH = Math.max(110, ch - barH);
    warpBuf.width = Math.max(1, Math.round(cw * dpr));
    warpBuf.height = Math.max(1, Math.round(areaH * dpr));
    if (warpCtx) {
      warpCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      warpCtx.imageSmoothingEnabled = true;
      warpCtx.imageSmoothingQuality = 'high';
    }
    draw(currentP);
  }

  function coverBox(img, areaW, areaH, zoom = 1) {
    const iw = img.naturalWidth || 1176;
    const ih = img.naturalHeight || 662;
    const scale = Math.max(areaW / iw, areaH / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    return {
      iw,
      ih,
      dw,
      dh,
      dx: (areaW - dw) * 0.5,
      dy: (areaH - dh) * 0.5,
    };
  }

  function drawCover(img, areaW, areaH, zoom = 1, offX = 0, offY = 0) {
    const b = coverBox(img, areaW, areaH, zoom);
    ctx.drawImage(img, b.dx + offX, b.dy + offY, b.dw, b.dh);
  }

  // Seamless 96-slice bidirectional optical-flow warp rendered 100% opaque to offscreen buffer first
  // so alpha-compositing onto main canvas produces ZERO double-blended scanlines!
  function drawWarpedImage(img, areaW, areaH, strength, phase, alpha, zoom = 1.02) {
    if (!img || alpha <= 0.004 || !warpCtx) return;
    const b = coverBox(img, areaW, areaH, zoom);
    const slices = 96;
    const srcStripH = b.ih / slices;
    const dstStripH = b.dh / slices;

    warpCtx.clearRect(0, 0, areaW, areaH);
    warpCtx.globalAlpha = 1;
    for (let i = 0; i < slices; i++) {
      const ny = (i + 0.5) / slices;
      // Smooth envelope: zero warp at top HUD badge strip (0..0.12) so Frame #39/#41 stays crisp
      const edgeEnv = smoothstep(ny / 0.14) * smoothstep((1 - ny) / 0.08);
      const shear = (ny - 0.44) * 20;
      const wave = Math.sin(ny * Math.PI * 1.25 + phase * 3.2) * 14;
      const push = (22 + shear + wave) * strength * edgeEnv;
      const lift = (Math.cos(ny * Math.PI) * 5 - 2) * strength * edgeEnv;
      const stretch = 1 + Math.abs(strength) * edgeEnv * (0.032 + Math.sin(ny * Math.PI) * 0.045);
      const sw = b.dw * stretch;
      const dx = (areaW - sw) * 0.5 + push;
      const dy = b.dy + i * dstStripH + lift;

      warpCtx.drawImage(
        img,
        0,
        i * srcStripH,
        b.iw,
        srcStripH + 1.5,
        dx,
        dy,
        sw,
        dstStripH + 2.0
      );
    }

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.drawImage(warpBuf, 0, 0, areaW, areaH);
    ctx.restore();
  }

  function drawFlowVectors(areaW, areaH, env, phase) {
    if (env <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = env * 0.66;
    ctx.lineCap = 'round';
    const cols = 9;
    const rows = 5;
    for (let r = 1; r <= rows; r++) {
      const ny = r / (rows + 1);
      for (let c = 1; c <= cols; c++) {
        const nx = c / (cols + 1);
        const x = areaW * nx;
        const y = areaH * ny;
        const shear = (ny - 0.45) * 0.55;
        const wave = Math.sin(ny * 4.2 + nx * 2.1 + phase * 5.0) * 0.22;
        const ang = -0.18 + shear + wave;
        const mag = (16 + env * 24) * (0.72 + nx * 0.45);
        const ex = x + Math.cos(ang) * mag;
        const ey = y + Math.sin(ang) * mag;

        ctx.strokeStyle = 'rgba(125, 196, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // Crisp vector tip dot
        ctx.fillStyle = '#56F2C6';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function formatTC(p, stageIdx) {
    const total = Math.round(p * 120);
    const sec = Math.floor(total / 60);
    const f = total % 60;
    const base = `00:00:0${sec}:${String(f).padStart(2, '0')}`;
    if (stageIdx === 2) {
      const subT = clamp01((p - 0.5) / 0.34);
      return `${base} · WARP t=${subT.toFixed(2)} · 1000+ FPS`;
    }
    const list = STAGE_COPY[state.lang] || STAGE_COPY.en;
    return `${base} · ${list[stageIdx].fps}`;
  }

  function getStageIdx(p) {
    if (p < 0.22) return 0;
    if (p < 0.5) return 1;
    if (p < 0.84) return 2;
    return 3;
  }

  function syncPlayButton() {
    if (!playBtn) return;
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    playBtn.classList.toggle('is-playing', playing);
    const isId = state.lang === 'id';
    const label = playing ? (isId ? 'Jeda' : 'Pause') : (isId ? 'Putar Demo' : 'Play Demo');
    const txt = playBtn.querySelector('[data-scrub-play-text]');
    if (txt) txt.textContent = label;
    playBtn.setAttribute('aria-label', label);
  }

  function draw(p) {
    const areaH = Math.max(110, ch - barH);
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#050B1D';
    ctx.fillRect(0, 0, cw, ch);

    const stageIdx = getStageIdx(p);
    const motionOn = state.motion;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cw, areaH);
    ctx.clip();

    if (!motionOn) {
      // Motion Off: instant crisp static frame swap with zero warp distortion
      const staticImg =
        stageIdx === 0 ? imgs.raw :
        stageIdx === 1 ? imgs.roi :
        stageIdx === 2 ? imgs.dead : imgs.master;
      const staticKey = stageIdx === 0 ? 'raw' : stageIdx === 1 ? 'roi' : stageIdx === 2 ? 'dead' : 'master';
      if (loaded[staticKey]) {
        drawCover(staticImg, cw, areaH, 1.0);
      }
    } else if (p < 0.22) {
      // STAGE 0: RAW CLIP (203509.png - Frame #40 MARKED DEAD)
      if (loaded.raw) {
        const rawT = p / 0.22;
        const stepZoom = 1.0 + Math.floor(rawT * 4) * 0.003;
        ctx.filter = 'saturate(0.92) contrast(0.96)';
        drawCover(imgs.raw, cw, areaH, stepZoom);
        ctx.filter = 'none';
      }
    } else if (p < 0.5) {
      // STAGE 1: ROI SCAN (0.22..0.42 sweeping emerald laser -> 0.42..0.50 full ROI hold!)
      const t = smoothstep((p - 0.22) / 0.2);
      const scanX = cw * t;

      if (t < 0.995 && loaded.raw) {
        drawCover(imgs.raw, cw, areaH, 1.006);
      }
      if (loaded.roi) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, scanX, areaH);
        ctx.clip();
        drawCover(imgs.roi, cw, areaH, 1.006);
        ctx.restore();
      }

      // Luminous scanning beam during sweep
      const beamAlpha = Math.sin(t * Math.PI);
      if (beamAlpha > 0.01) {
        const g = ctx.createLinearGradient(scanX - 68, 0, scanX + 6, 0);
        g.addColorStop(0, 'rgba(79, 242, 200, 0)');
        g.addColorStop(0.72, `rgba(79, 242, 200, ${(0.24 * beamAlpha).toFixed(3)})`);
        g.addColorStop(1, `rgba(128, 212, 255, ${(0.62 * beamAlpha).toFixed(3)})`);
        ctx.fillStyle = g;
        ctx.fillRect(scanX - 68, 0, 74, areaH);

        ctx.strokeStyle = `rgba(116, 248, 214, ${(0.95 * beamAlpha).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(scanX, 0);
        ctx.lineTo(scanX, areaH);
        ctx.stroke();
      }
    } else if (p < 0.84) {
      // STAGE 2: DEADFRAME SCENE (203459.png) & SILKY BIDIRECTIONAL WARP INTERPOLATE -> MASTER (203422.png)
      const u = clamp01((p - 0.5) / 0.34);

      if (u < 0.36) {
        // Sub-phase 2A: ROI -> Deadframe blade-sweep frame via smooth optical-flow warp
        const tA = smoothstep(u / 0.36);
        const envA = Math.sin(tA * Math.PI);
        if (loaded.roi) {
          drawWarpedImage(imgs.roi, cw, areaH, tA * 0.85, u * 2.0, 1, 1.012 + envA * 0.018);
        }
        if (loaded.dead) {
          drawWarpedImage(imgs.dead, cw, areaH, -(1 - tA) * 0.85, u * 2.0, tA, 1.012 + envA * 0.018);
        }
        if (loaded.dead && envA > 0.08) {
          drawWarpedImage(imgs.dead, cw, areaH, (0.5 - tA) * 0.38, u * 2.1, envA * 0.16, 1.02);
        }
        drawFlowVectors(cw, areaH, envA * 0.62, u);
      } else {
        // Sub-phase 2B: PEAK WARP INTERPOLATE bridging Deadframe Scene -> Master Export!
        const tB = smoothstep((u - 0.36) / 0.64);
        const bell = Math.sin(tB * Math.PI);
        const zoom = 1.012 + bell * 0.028;

        // Forward-warped outgoing Deadframe scene
        if (loaded.dead) {
          drawWarpedImage(imgs.dead, cw, areaH, tB * 1.12, u * 2.8, 1, zoom);
        }
        // Backward-warped incoming Master Export locking smoothly into focus
        if (loaded.master) {
          drawWarpedImage(imgs.master, cw, areaH, -(1 - tB) * 1.12, u * 2.8, tB, zoom);
        }
        // Tight micro-stepped temporal flow echoes (silky 1000+ FPS motion blur ribbon, no harsh double-ghost)
        if (loaded.dead && loaded.master && bell > 0.06) {
          drawWarpedImage(imgs.dead, cw, areaH, (tB - 0.07) * 1.04, u * 2.8 - 0.12, bell * 0.16, zoom + 0.006);
          drawWarpedImage(imgs.master, cw, areaH, -(0.93 - tB) * 1.04, u * 2.8 + 0.12, bell * 0.18, zoom + 0.006);
        }
        // Subtle directional cobalt/mint optical-flow velocity shimmer
        if (bell > 0.04) {
          const wg = ctx.createLinearGradient(0, 0, cw, areaH);
          wg.addColorStop(0, `rgba(78, 130, 255, ${(0.07 * bell).toFixed(3)})`);
          wg.addColorStop(0.5, `rgba(86, 242, 198, ${(0.09 * bell).toFixed(3)})`);
          wg.addColorStop(1, 'rgba(6, 18, 48, 0)');
          ctx.fillStyle = wg;
          ctx.fillRect(0, 0, cw, areaH);
        }
        drawFlowVectors(cw, areaH, bell * 0.85, u);
      }
    } else {
      // STAGE 3: MASTER EXPORT (203422.png - Crystal Clear Finish)
      const env = smoothstep((p - 0.84) / 0.12);
      const settleZoom = 1.012 - env * 0.012;
      if (loaded.master) {
        ctx.filter = `contrast(${(1 + env * 0.05).toFixed(3)}) saturate(${(1 + env * 0.07).toFixed(3)})`;
        drawCover(imgs.master, cw, areaH, settleZoom);
        ctx.filter = 'none';
      }
    }

    // Gentle edge vignette to seat frame inside Midnight Bezel cleanly
    const vig = ctx.createRadialGradient(cw * 0.5, areaH * 0.5, cw * 0.28, cw * 0.5, areaH * 0.5, cw * 0.72);
    vig.addColorStop(0, 'rgba(5, 11, 29, 0)');
    vig.addColorStop(1, 'rgba(5, 11, 29, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, areaH);
    ctx.restore();

    // Bottom AE/Motiq Interactive Timeline Strip (responsive barH)
    ctx.fillStyle = '#091229';
    ctx.fillRect(0, areaH, cw, barH);
    ctx.strokeStyle = 'rgba(180, 206, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, areaH + 0.5);
    ctx.lineTo(cw, areaH + 0.5);
    ctx.stroke();

    const padX = cw < 520 ? 12 : 18;
    const barW = Math.max(40, cw - padX * 2);
    const flagY = Math.round(areaH + barH * 0.44);
    const flagH = Math.round(barH * 0.34);

    // Stage zone ticks on the timeline rail
    const zoneSplits = [0.22, 0.5, 0.84];
    ctx.strokeStyle = 'rgba(180, 206, 255, 0.2)';
    zoneSplits.forEach((zp) => {
      const zx = Math.round(padX + barW * zp) + 0.5;
      ctx.beginPath();
      ctx.moveTo(zx, areaH + 2);
      ctx.lineTo(zx, ch - 2);
      ctx.stroke();
    });

    // Warp Interpolate highlight band on timeline strip (0.50 -> 0.84)
    const warpX = padX + barW * 0.5;
    const warpW = barW * 0.34;
    ctx.fillStyle = stageIdx === 2 ? 'rgba(78, 130, 255, 0.2)' : 'rgba(78, 130, 255, 0.08)';
    ctx.fillRect(warpX, flagY - 2, warpW, flagH + 4);

    // Frame ticks & Deadframe flags (turn from coral-red to emerald-repaired past playhead)
    const ticks = cw < 520 ? 32 : 48;
    for (let i = 0; i <= ticks; i++) {
      const tx = padX + (barW * i) / ticks;
      const major = i % 6 === 0;
      ctx.strokeStyle = major ? 'rgba(218, 228, 255, 0.44)' : 'rgba(218, 228, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(tx, areaH + 4);
      ctx.lineTo(tx, areaH + (major ? Math.round(barH * 0.3) : Math.round(barH * 0.2)));
      ctx.stroke();

      if (i % 7 === 2 && i < ticks) {
        const frac = i / ticks;
        const repaired = p >= 0.82 || (p > 0.5 && frac <= p);
        ctx.fillStyle = repaired ? '#45E3B3' : '#F26B7F';
        ctx.fillRect(tx, flagY, Math.max(4, barW / ticks - 2), flagH);
      }
    }

    // Playhead needle
    const phX = padX + barW * p;
    ctx.fillStyle = '#F5EFE4';
    ctx.fillRect(phX - 1, areaH, 2, barH);
    ctx.beginPath();
    ctx.moveTo(phX - 5, areaH);
    ctx.lineTo(phX + 5, areaH);
    ctx.lineTo(phX, areaH + 7);
    ctx.closePath();
    ctx.fill();

    // Sync HUD text (outside image so Frame #39/#40/#41 badges stay 100% unobstructed!)
    const copyList = STAGE_COPY[state.lang] || STAGE_COPY.en;
    const st = copyList[stageIdx];
    if (stageBadge) stageBadge.textContent = st.badge;
    if (tcEl) tcEl.textContent = formatTC(p, stageIdx);
    if (noteEl) noteEl.textContent = st.note;
    if (slider && document.activeElement !== slider) {
      slider.value = String(Math.round(p * 1000));
    }
    pills.forEach((pill, i) => {
      const active = i === stageIdx;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  let lastTickT = performance.now();

  function tick(now) {
    rafId = 0;
    const dt = Math.min(0.05, Math.max(0.008, (now - lastTickT) / 1000));
    lastTickT = now;

    if (playing && state.motion && inView) {
      // Smooth continuous playback slower through Warp Interpolate so viewers savor the morph
      const inWarp = currentP >= 0.46 && currentP <= 0.84;
      const speed = inWarp ? 0.13 : 0.19;
      targetP += speed * dt;
      if (targetP >= 1.0) targetP = 0.0;
      currentP = targetP;
      draw(currentP);
      rafId = requestAnimationFrame(tick);
      return;
    }

    const diff = targetP - currentP;
    if (Math.abs(diff) < 0.0008 || !state.motion) {
      currentP = targetP;
      draw(currentP);
      return;
    }
    currentP += diff * (1 - Math.exp(-13 * dt));
    draw(currentP);
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId) {
      lastTickT = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function stopDemo() {
    if (playing) {
      playing = false;
      syncPlayButton();
    }
  }

  function onScroll() {
    if (!state.motion || window.innerWidth <= 900) return;
    const rect = track.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 32) return;
    if (rect.top <= window.innerHeight && rect.bottom >= 0) {
      if (playing) return;
      if (manualOverride && rect.top > 96) return;
      manualOverride = false;
      targetP = clamp01((-rect.top + 82) / scrollable);
      kick();
    }
  }

  slider?.addEventListener('input', () => {
    stopDemo();
    manualOverride = true;
    targetP = Number(slider.value) / 1000;
    currentP = targetP;
    draw(currentP);
  });

  pills.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      stopDemo();
      manualOverride = true;
      targetP = STEP_TARGETS[idx] ?? idx / 3;
      if (!state.motion) {
        currentP = targetP;
        draw(currentP);
      } else {
        kick();
      }
    });
  });

  playBtn?.addEventListener('click', () => {
    if (!state.motion) {
      // Motion Off: step forward cleanly through the 4 stages on click
      const next = (getStageIdx(currentP) + 1) % 4;
      manualOverride = true;
      targetP = STEP_TARGETS[next];
      currentP = targetP;
      draw(currentP);
      return;
    }
    playing = !playing;
    manualOverride = true;
    if (playing && currentP > 0.94) {
      currentP = 0;
      targetP = 0;
    }
    syncPlayButton();
    if (playing) kick();
  });

  // Direct pointer scrubbing on the bottom AE-style timeline bar inside the canvas
  let draggingBar = false;
  function scrubFromPointer(e) {
    const r = canvas.getBoundingClientRect();
    const padX = r.width < 520 ? 12 : 18;
    const barW = Math.max(40, r.width - padX * 2);
    const p = clamp01((e.clientX - r.left - padX) / barW);
    stopDemo();
    manualOverride = true;
    targetP = p;
    currentP = p;
    draw(currentP);
  }
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    if (e.clientY - r.top >= r.height - barH - 6) {
      draggingBar = true;
      canvas.setPointerCapture?.(e.pointerId);
      scrubFromPointer(e);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (draggingBar) scrubFromPointer(e);
  });
  canvas.addEventListener('pointerup', () => {
    draggingBar = false;
  });
  canvas.addEventListener('pointercancel', () => {
    draggingBar = false;
  });

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((en) => en.isIntersecting);
      if (inView && playing && state.motion) kick();
    },
    { threshold: 0.08 }
  );
  io.observe(track);

  window.addEventListener('scroll', onScroll, { passive: true });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  syncPlayButton();
  resize();

  return {
    setMotion(on) {
      if (!on) stopDemo();
      draw(currentP);
    },
    setLang() {
      syncPlayButton();
      draw(currentP);
    },
  };
}
