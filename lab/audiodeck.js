// ============================================================================
// Batch 5 Exp 05: Hardware-Inspired Tactile Audio Deck (0 MP3 · Web Audio API)
// Interactive Waveform Scrubber + Schwi Beat Sync Markers + Rotary Dial Knobs
// ============================================================================

const LOOP_BEATS = 16; // 4 bars of 4/4
const CHORDS = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
];

export function initAudioDeck(state) {
  const waveCanvas = document.getElementById('deck-wave');
  const playBtn = document.getElementById('deck-play');
  const beatEl = document.getElementById('deck-beat');
  const timeEl = document.getElementById('deck-time');
  const volKnob = document.getElementById('knob-vol');
  const toneKnob = document.getElementById('knob-tone');
  const volOut = document.getElementById('knob-vol-val');
  const toneOut = document.getElementById('knob-tone-val');

  if (!waveCanvas || !playBtn) return { setMotion() {} };
  const ctx = waveCanvas.getContext('2d');
  if (!ctx) return { setMotion() {} };

  // Deterministic waveform profile aligned with 16 beat markers
  const BAR_COUNT = 96;
  const bars = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    const beatPos = (i / BAR_COUNT) * LOOP_BEATS;
    const distBeat = Math.abs(beatPos - Math.round(beatPos));
    const kickBoost = Math.exp(-distBeat * distBeat * 28) * 0.48;
    const harmonic = 0.28 + 0.22 * Math.abs(Math.sin(i * 0.37)) + 0.14 * Math.abs(Math.cos(i * 0.83));
    bars.push(Math.min(0.96, harmonic + kickBoost));
  }

  let playing = false;
  let progress = 0.18; // 0..1 across 16-beat loop
  let volume = 0.72;   // 0..1
  let tone = 0.68;     // 0..1 (low-pass filter cutoff)
  const bpm = 116;
  const loopSec = (60 / bpm) * LOOP_BEATS;

  let ac = null;
  let masterGain = null;
  let filterNode = null;
  let lastBeatFired = -1;
  let lastTime = performance.now();
  let rafId = 0;
  let cw = 720;
  let ch = 128;

  function ensureAudio() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ac = new Ctx();
    filterNode = ac.createBiquadFilter();
    filterNode.type = 'lowpass';
    filterNode.frequency.value = 500 + tone * 3800;

    masterGain = ac.createGain();
    masterGain.gain.value = volume * 0.35;

    filterNode.connect(masterGain);
    masterGain.connect(ac.destination);
    return ac;
  }

  function triggerBeat(beatIdx) {
    if (!ac || !filterNode) return;
    const now = ac.currentTime;

    // Soft punchy Lo-Fi kick on every beat (0,1,2,3...)
    const kOsc = ac.createOscillator();
    const kGain = ac.createGain();
    kOsc.type = 'sine';
    kOsc.frequency.setValueAtTime(118, now);
    kOsc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    kGain.gain.setValueAtTime(0.45, now);
    kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    kOsc.connect(kGain);
    kGain.connect(filterNode);
    kOsc.start(now);
    kOsc.stop(now + 0.19);

    // Subtle crisp hi-hat on off-beats / every beat
    const hOsc = ac.createOscillator();
    const hGain = ac.createGain();
    hOsc.type = 'triangle';
    hOsc.frequency.setValueAtTime(beatIdx % 2 === 0 ? 4200 : 5600, now);
    hGain.gain.setValueAtTime(0.04, now);
    hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    hOsc.connect(hGain);
    hGain.connect(filterNode);
    hOsc.start(now);
    hOsc.stop(now + 0.035);

    // Warm electric-piano chord every bar (every 4 beats)
    if (beatIdx % 4 === 0) {
      const chord = CHORDS[Math.floor(beatIdx / 4) % CHORDS.length];
      chord.forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (60 / bpm) * 3.8);
        osc.connect(g);
        g.connect(filterNode);
        osc.start(now);
        osc.stop(now + (60 / bpm) * 3.9);
      });
    }
  }

  function resize() {
    const rect = waveCanvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(rect.width);
    ch = Math.round(rect.height);
    waveCanvas.width = Math.round(cw * dpr);
    waveCanvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#091229';
    ctx.fillRect(0, 0, cw, ch);

    // Schwi Beat Sync vertical markers (16 beats)
    for (let b = 0; b < LOOP_BEATS; b++) {
      const x = (b / LOOP_BEATS) * cw;
      const isBar = b % 4 === 0;
      ctx.strokeStyle = isBar ? 'rgba(112, 181, 255, 0.36)' : 'rgba(112, 181, 255, 0.14)';
      ctx.lineWidth = isBar ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ch);
      ctx.stroke();

      // Beat diamond marker at top (Schwi v2 style)
      ctx.fillStyle = b <= Math.floor(progress * LOOP_BEATS) ? '#55B8FF' : 'rgba(180, 204, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(x, 5);
      ctx.lineTo(x + 4, 10);
      ctx.lineTo(x, 15);
      ctx.lineTo(x - 4, 10);
      ctx.closePath();
      ctx.fill();
    }

    // Waveform bars
    const midY = ch * 0.56;
    const maxAmp = ch * 0.34;
    const stepW = cw / BAR_COUNT;
    const barW = Math.max(2, stepW - 2.2);

    for (let i = 0; i < BAR_COUNT; i++) {
      const frac = i / BAR_COUNT;
      const active = frac <= progress;
      const amp = bars[i] * maxAmp * (0.45 + 0.55 * volume);
      const x = i * stepW + 1;
      ctx.fillStyle = active ? '#5BA4FF' : 'rgba(220, 230, 252, 0.25)';
      ctx.fillRect(x, midY - amp, barW, amp * 2);
    }

    // Playhead vertical line
    const phX = progress * cw;
    ctx.fillStyle = '#F5EFE4';
    ctx.fillRect(phX - 1, 0, 2, ch);

    const curSec = progress * loopSec;
    const curBeat = Math.floor(progress * LOOP_BEATS) + 1;
    if (beatEl) beatEl.textContent = `BEAT ${String(curBeat).padStart(2, '0')} / ${LOOP_BEATS} · ${bpm} BPM`;
    if (timeEl) timeEl.textContent = `00:0${curSec.toFixed(1)} / 00:0${loopSec.toFixed(1)}`;
  }

  function step(now) {
    rafId = 0;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (playing) {
      progress = (progress + dt / loopSec) % 1;
      const beatIdx = Math.floor(progress * LOOP_BEATS);
      if (beatIdx !== lastBeatFired) {
        lastBeatFired = beatIdx;
        triggerBeat(beatIdx);
      }
      draw();
      rafId = requestAnimationFrame(step);
    }
  }

  function togglePlay() {
    playing = !playing;
    if (playing) {
      ensureAudio();
      lastTime = performance.now();
      lastBeatFired = -1;
      playBtn.textContent = '⏸ Pause Loop';
      playBtn.setAttribute('aria-pressed', 'true');
      rafId = requestAnimationFrame(step);
    } else {
      playBtn.textContent = '▶ Play Lo-Fi Loop';
      playBtn.setAttribute('aria-pressed', 'false');
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }
  }

  playBtn.addEventListener('click', togglePlay);

  // Waveform scrubbing via pointer click / drag
  let scrubbing = false;
  function scrubAt(clientX) {
    const rect = waveCanvas.getBoundingClientRect();
    progress = Math.max(0, Math.min(0.999, (clientX - rect.left) / Math.max(rect.width, 1)));
    lastBeatFired = -1;
    draw();
  }

  waveCanvas.addEventListener('pointerdown', (e) => {
    scrubbing = true;
    try { waveCanvas.setPointerCapture?.(e.pointerId); } catch (_) {}
    scrubAt(e.clientX);
  });
  waveCanvas.addEventListener('pointermove', (e) => {
    if (scrubbing) scrubAt(e.clientX);
  });
  waveCanvas.addEventListener('pointerup', (e) => {
    scrubbing = false;
    try {
      if (waveCanvas.hasPointerCapture?.(e.pointerId)) waveCanvas.releasePointerCapture(e.pointerId);
    } catch (_) {}
  });
  waveCanvas.addEventListener('pointercancel', () => { scrubbing = false; });

  // Tactile Hardware Rotary Knob binder
  function bindKnob(el, initVal, onChange) {
    if (!el) return;
    let val = initVal;
    let dragging = false;
    let startY = 0;
    let startVal = val;

    function update(v) {
      val = Math.max(0, Math.min(1, v));
      const deg = -135 + val * 270;
      el.style.setProperty('--knob-deg', `${deg.toFixed(1)}deg`);
      el.setAttribute('aria-valuenow', String(Math.round(val * 100)));
      onChange(val);
    }

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      startVal = val;
      el.classList.add('is-active');
      try { el.setPointerCapture?.(e.pointerId); } catch (_) {}
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      update(startVal + dy / 140);
    });
    function end(e) {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-active');
      try {
        if (e && el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); update(val + 0.05); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); update(val - 0.05); }
    });

    update(val);
  }

  bindKnob(volKnob, volume, (v) => {
    volume = v;
    if (volOut) volOut.textContent = `${Math.round(v * 100)}%`;
    if (masterGain && ac) masterGain.gain.setTargetAtTime(v * 0.35, ac.currentTime, 0.02);
    draw();
  });

  bindKnob(toneKnob, tone, (v) => {
    tone = v;
    const hz = Math.round(500 + v * 3800);
    if (toneOut) toneOut.textContent = `${hz} Hz`;
    if (filterNode && ac) filterNode.frequency.setTargetAtTime(hz, ac.currentTime, 0.02);
  });

  const ro = new ResizeObserver(resize);
  ro.observe(waveCanvas);
  resize();

  return {
    setMotion() {},
  };
}
