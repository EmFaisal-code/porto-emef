// ============================================================================
// 08. AUDIO-REACTIVE TIMELINE & BEAT VISUALIZER — Web Audio API (AnalyserNode)
// Procedural chill synth beat (zero MP3 needed, zero autoplay!) + 64-bar FFT
// equalizer + oscilloscope waveform + beat-reactive playhead.
// Also supports Silent Visual Mode so users can test without sound.
// ============================================================================

export function initAudioVisualizer(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const ctx2d = canvas.getContext('2d');
  if (!ctx2d) return null;

  const playBtn = document.getElementById('audio-play-btn');
  const playLabel = document.getElementById('audio-play-label');
  const silentBtn = document.getElementById('audio-silent-btn');
  const silentLabel = document.getElementById('audio-silent-label');
  const volSlider = document.getElementById('audio-vol');
  const volVal = document.getElementById('audio-vol-val');
  const statusEl = document.getElementById('audio-status');

  let w = 640, h = 230, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  let freqData = null;
  let waveData = null;
  let stepTimer = 0;
  let stepIdx = 0;

  let mode = 'stopped'; // 'stopped' | 'audio' | 'silent'
  let visible = false;
  let rafId = 0;
  let simClock = 0;
  let prev = 0;
  let volume = 0.35;

  // Chill 112 BPM synth progression (Am9 -> Fmaj7 -> Cmaj7 -> G6)
  const CHORDS = [
    [220.0, 261.63, 329.63, 493.88],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 261.63, 329.63, 392.0],
    [196.0, 246.94, 293.66, 392.0],
  ];
  const ARP = [440, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];

  function ensureAudio() {
    if (audioCtx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = volume;
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
    waveData = new Uint8Array(analyser.fftSize);
    return true;
  }

  function triggerKick(t) {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.75, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  function triggerHat(t, accent) {
    const bufSize = Math.floor(audioCtx.sampleRate * 0.045);
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6800;
    const g = audioCtx.createGain();
    g.gain.value = accent ? 0.2 : 0.1;
    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(t);
  }

  function triggerPad(t, freqs) {
    for (const f of freqs) {
      const osc = audioCtx.createOscillator();
      const lp = audioCtx.createBiquadFilter();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.98);
    }
  }

  function triggerPluck(t, freq) {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  function scheduleBeatStep() {
    if (mode !== 'audio' || !audioCtx || audioCtx.state !== 'running') return;
    const t = audioCtx.currentTime + 0.02;
    const step = stepIdx % 16;
    if (step % 4 === 0 || step === 14) triggerKick(t);
    if (step % 2 === 1) triggerHat(t, step % 4 === 3);
    if (step % 8 === 0) triggerPad(t, CHORDS[Math.floor(stepIdx / 8) % CHORDS.length]);
    if (step % 2 === 0) triggerPluck(t, ARP[(step / 2 + Math.floor(stepIdx / 16)) % ARP.length]);
    stepIdx++;
  }

  function syncUi() {
    if (playBtn) playBtn.setAttribute('aria-pressed', mode === 'audio' ? 'true' : 'false');
    if (playLabel) playLabel.textContent = mode === 'audio' ? '■ Hentikan Synth Beat' : '▶ Putar Synth Beat (Suara)';
    if (silentBtn) silentBtn.setAttribute('aria-pressed', mode === 'silent' ? 'true' : 'false');
    if (silentLabel) silentLabel.textContent = mode === 'silent' ? '■ Hentikan Visual Demo' : '◉ Mode Visual Saja (Mute)';
    if (statusEl) {
      statusEl.textContent = mode === 'audio'
        ? 'Aktif · 112 BPM Real Web Audio FFT'
        : mode === 'silent'
          ? 'Aktif · Simulasi Visual 112 BPM (Mute)'
          : 'Diam · Klik tombol untuk mulai';
    }
  }

  function stopAll() {
    mode = 'stopped';
    clearInterval(stepTimer);
    stepTimer = 0;
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {});
    }
    syncUi();
    drawIdle();
  }

  function startAudioMode() {
    if (!motion.ok) return;
    if (!ensureAudio()) return;
    clearInterval(stepTimer);
    mode = 'audio';
    audioCtx.resume().then(() => {
      if (mode !== 'audio') return;
      scheduleBeatStep();
      stepTimer = window.setInterval(scheduleBeatStep, 134); // ~112 BPM 16th-note pulse
      kick();
    }).catch(() => {});
    syncUi();
    kick();
  }

  function startSilentMode() {
    if (!motion.ok) return;
    clearInterval(stepTimer);
    if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
    mode = 'silent';
    syncUi();
    kick();
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width;
    h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'stopped') drawIdle();
  }

  function drawIdle() {
    ctx2d.clearRect(0, 0, w, h);
    const bars = 64;
    const gap = 3;
    const barW = Math.max(2, (w - 40 - gap * (bars - 1)) / bars);
    for (let i = 0; i < bars; i++) {
      const x = 20 + i * (barW + gap);
      const bh = 6 + Math.sin(i * 0.35) * 3;
      ctx2d.fillStyle = 'rgba(130, 174, 255, 0.25)';
      ctx2d.fillRect(x, h * 0.62 - bh, barW, bh);
    }
    ctx2d.strokeStyle = 'rgba(239, 232, 218, 0.24)';
    ctx2d.lineWidth = 1.5;
    ctx2d.beginPath();
    ctx2d.moveTo(20, h * 0.8);
    ctx2d.lineTo(w - 20, h * 0.8);
    ctx2d.stroke();
  }

  function drawVisualizer(dt) {
    simClock += dt;
    ctx2d.clearRect(0, 0, w, h);

    const bars = 64;
    const bins = new Float32Array(bars);
    let bassEnergy = 0;

    if (mode === 'audio' && analyser && freqData && waveData) {
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(waveData);
      for (let i = 0; i < bars; i++) {
        bins[i] = freqData[i] / 255;
        if (i < 6) bassEnergy += bins[i];
      }
      bassEnergy /= 6;
    } else {
      // Deterministic procedural 112 BPM beat curve for Mute Visual Demo
      const beat = (simClock * (112 / 60)) % 1;
      const kick = Math.exp(-beat * 7.5);
      const hat = Math.exp(-(((beat + 0.5) % 1) * 14));
      bassEnergy = kick * 0.85;
      for (let i = 0; i < bars; i++) {
        const f = i / bars;
        const low = Math.exp(-f * 4.5) * kick;
        const mid = Math.exp(-Math.pow((f - 0.36) * 5.2, 2)) * (0.35 + 0.35 * Math.sin(simClock * 3.8 + i * 0.4));
        const hi = Math.exp(-Math.pow((f - 0.78) * 6.0, 2)) * hat * 0.7;
        bins[i] = Math.min(1, 0.08 + low + Math.max(0, mid) + hi);
      }
    }

    // Subtle beat-reactive radial pulse behind timeline
    const grad = ctx2d.createRadialGradient(w * 0.5, h * 0.55, 10, w * 0.5, h * 0.55, w * 0.48);
    grad.addColorStop(0, `rgba(62, 124, 255, ${(0.08 + bassEnergy * 0.24).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(6, 16, 43, 0)');
    ctx2d.fillStyle = grad;
    ctx2d.fillRect(0, 0, w, h);

    // 64-bar Cobalt-to-Sand Spectrum Equalizer
    const padX = 22;
    const gap = 3;
    const barW = Math.max(2, (w - padX * 2 - gap * (bars - 1)) / bars);
    const baseY = h * 0.66;
    const maxH = h * 0.52;

    for (let i = 0; i < bars; i++) {
      const val = bins[i];
      const bh = Math.max(4, val * maxH);
      const x = padX + i * (barW + gap);
      ctx2d.fillStyle = val > 0.62 ? '#F2ECE0' : (val > 0.34 ? '#5C9BFF' : '#2656C8');
      ctx2d.fillRect(x, baseY - bh, barW, bh);
      // Mirror reflection below baseline
      ctx2d.fillStyle = 'rgba(92, 155, 255, 0.22)';
      ctx2d.fillRect(x, baseY + 3, barW, bh * 0.24);
    }

    // Oscilloscope waveform ribbon along bottom timeline
    ctx2d.beginPath();
    const waveY = h * 0.85;
    const samples = 96;
    for (let i = 0; i < samples; i++) {
      const x = padX + (i / (samples - 1)) * (w - padX * 2);
      let v = 0;
      if (mode === 'audio' && waveData) {
        v = (waveData[Math.floor((i / samples) * waveData.length)] - 128) / 128;
      } else {
        v = Math.sin(i * 0.28 + simClock * 9) * (0.25 + bassEnergy * 0.65) * Math.sin((i / samples) * Math.PI);
      }
      const y = waveY + v * 20;
      if (i === 0) ctx2d.moveTo(x, y);
      else ctx2d.lineTo(x, y);
    }
    ctx2d.strokeStyle = 'rgba(242, 236, 224, 0.82)';
    ctx2d.lineWidth = 1.75;
    ctx2d.stroke();

    // Moving editor playhead indicator
    const headX = padX + (((simClock * 0.14) % 1) * (w - padX * 2));
    ctx2d.strokeStyle = 'rgba(242, 236, 224, 0.45)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    ctx2d.moveTo(headX, 14);
    ctx2d.lineTo(headX, h - 14);
    ctx2d.stroke();
  }

  function tick(now) {
    rafId = 0;
    if (mode === 'stopped' || !visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    drawVisualizer(dt);
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && mode !== 'stopped' && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  playBtn?.addEventListener('click', () => {
    if (mode === 'audio') stopAll();
    else startAudioMode();
  });

  silentBtn?.addEventListener('click', () => {
    if (mode === 'silent') stopAll();
    else startSilentMode();
  });

  volSlider?.addEventListener('input', () => {
    volume = parseFloat(volSlider.value);
    if (masterGain) masterGain.gain.value = volume;
    if (volVal) volVal.textContent = `${Math.round(volume * 100)}%`;
  });

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'audio') stopAll();
    else kick();
  });
  motion.onChange(() => {
    if (!motion.ok) stopAll();
  });

  syncUi();
  return { stopAll, startSilentMode };
}
