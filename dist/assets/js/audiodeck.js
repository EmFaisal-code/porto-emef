// ============================================================================
// EmEF Modern Studio 25-Track Music Player + Batch-1 Audio-Reactive Dock
// Streams real .m4a tracks lazily (preload="none") through Web Audio API:
// MediaElementAudioSourceNode -> BiquadFilterNode (Tone) -> AnalyserNode (FFT
// + Oscilloscope) -> GainNode (Vol) -> destination.
// Strictly muted by default; Batch-1 Beat Visualizer Dock appears ONLY while
// music is actively playing!
// ============================================================================

const TRACKS = [
  { file: 'assets/song/01-company.m4a', label: 'company - justin bieber', dur: 39 },
  { file: 'assets/song/02-say-my-name.m4a', label: 'say my name - david guetta, bebe rexha & j balvin', dur: 249 },
  { file: 'assets/song/03-dracula.m4a', label: 'dracula - tame impala', dur: 210 },
  { file: 'assets/song/04-gabriela.m4a', label: 'gabriela - katseye', dur: 197 },
  { file: 'assets/song/05-heaven-and-back.m4a', label: 'heaven and back - chase atlantic', dur: 248 },
  { file: 'assets/song/06-is-there-someone-else.m4a', label: 'is there someone else - the weeknd', dur: 217 },
  { file: 'assets/song/07-a-little-messed-up.m4a', label: 'a little messed up - june', dur: 170 },
  { file: 'assets/song/08-love-nwantiti.m4a', label: "love nwantiti - ckay (feat. dj yo! & ax'el)", dur: 188 },
  { file: 'assets/song/09-manele-on-streets.m4a', label: 'manele on streets - doja cat & serena', dur: 175 },
  { file: 'assets/song/10-mi-gente.m4a', label: 'mi gente - j balvin & willy william', dur: 185 },
  { file: 'assets/song/11-out-out.m4a', label: 'out out - joel corry & jax jones (feat. charli xcx & saweetie)', dur: 163 },
  { file: 'assets/song/12-outside.m4a', label: 'outside - calvin harris (feat. ellie goulding)', dur: 227 },
  { file: 'assets/song/13-parano-x-peligrosa.m4a', label: 'parano x peligrosa - frozy & floyy menor', dur: 141 },
  { file: 'assets/song/14-paro.m4a', label: "paro - nej'", dur: 205 },
  { file: 'assets/song/15-make-it-to-the-morning.m4a', label: 'make it to the morning - partynextdoor', dur: 169 },
  { file: 'assets/song/16-people.m4a', label: 'people - libianca', dur: 185 },
  { file: 'assets/song/17-introvert.m4a', label: 'introvert - rich brian ft. joji', dur: 222 },
  { file: 'assets/song/18-rodeo-remix.m4a', label: 'rodeo (remix) - lah pat & flo milli', dur: 246 },
  { file: 'assets/song/19-dancing-with-a-stranger.m4a', label: 'dancing with a stranger - sam smith & normani', dur: 196 },
  { file: 'assets/song/20-stereo-love-x-on-the-floor.m4a', label: 'stereo love x on the floor - edward maya & jennifer lopez', dur: 301 },
  { file: 'assets/song/21-the-machine.m4a', label: 'the machine - reed wonder & aurora olivas', dur: 192 },
  { file: 'assets/song/22-what-you-know.m4a', label: 'what you know - two door cinema club', dur: 192 },
  { file: 'assets/song/23-woman.m4a', label: 'woman - doja cat', dur: 173 },
  { file: 'assets/song/24-wyw-my-sweetie.m4a', label: 'wyw my sweetie - nissi & 25hzz', dur: 95 },
  { file: 'assets/song/25-yeah.m4a', label: 'yeah! - usher (feat. lil jon & ludacris)', dur: 250 },
];

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function splitLabel(label) {
  const idx = label.indexOf(' - ');
  if (idx === -1) return { main: label, artist: '' };
  return { main: label.slice(0, idx), artist: label.slice(idx + 3) };
}

function buildTrackBars(seedIdx, count = 64) {
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = Math.sin((i + 1) * (0.41 + seedIdx * 0.03) + seedIdx * 1.7);
    const b = Math.cos((i + 3) * (0.83 + seedIdx * 0.02));
    const beat = Math.exp(-Math.pow(((i % 8) - 1) * 0.7, 2)) * 0.34;
    out[i] = Math.min(0.95, Math.max(0.18, 0.32 + Math.abs(a) * 0.28 + Math.abs(b) * 0.16 + beat));
  }
  return out;
}

function fillRoundedBar(c, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
  c.fill();
}

export function initAudioDeckPopover(state) {
  const toggleBtn = document.getElementById('audio-deck-toggle');
  const popover = document.getElementById('audio-popover');
  const closeBtn = document.getElementById('audio-close');
  const playBtn = document.getElementById('deck-play');
  const playLabelEl = document.getElementById('deck-play-label');
  const prevBtn = document.getElementById('deck-prev');
  const nextBtn = document.getElementById('deck-next');
  const shufBtn = document.getElementById('deck-shuffle');
  const muteBtn = document.getElementById('deck-mute');
  const idxEl = document.getElementById('deck-idx');
  const trackNameEl = document.getElementById('deck-track-name');
  const titleMainEl = document.getElementById('deck-title-main');
  const titleArtistEl = document.getElementById('deck-title-artist');
  const statusEl = document.getElementById('deck-status');
  const playlistEl = document.getElementById('deck-playlist');
  const waveCanvas = document.getElementById('deck-wave');
  const beatEl = document.getElementById('deck-beat');
  const volInput = document.getElementById('knob-vol');
  const toneInput = document.getElementById('knob-tone');
  const volVal = document.getElementById('knob-vol-val');
  const toneVal = document.getElementById('knob-tone-val');
  const modeBtns = Array.from(document.querySelectorAll('[data-deck-mode]'));

  // Floating Batch 1 Audio-Reactive Timeline & Beat Visualizer Dock (visible ONLY while playing!)
  const dockEl = document.getElementById('beat-viz-dock');
  const dockCanvas = document.getElementById('beat-viz-canvas');
  const dockTrackEl = document.getElementById('beat-viz-track');
  const dockReadoutEl = document.getElementById('beat-viz-readout');
  const dockPrevBtn = document.getElementById('beat-viz-prev');
  const dockNextBtn = document.getElementById('beat-viz-next');
  const dockDeckBtn = document.getElementById('beat-viz-deck');
  const dockPauseBtn = document.getElementById('beat-viz-pause');

  if (!toggleBtn || !popover || !waveCanvas || !playBtn) return { setMotion() {} };
  const ctx = waveCanvas.getContext('2d');
  if (!ctx) return { setMotion() {} };
  const dCtx = dockCanvas ? dockCanvas.getContext('2d') : null;

  // Real lazy-loaded HTML5 Audio element (0 bytes downloaded until Play is clicked!)
  const audio = new Audio();
  audio.preload = 'none';
  audio.crossOrigin = 'anonymous';

  const AUDIO_PREF_KEY = 'emef-audio-enabled';
  const AUDIO_LAST_KEY = 'emef-audio-last';

  function readPref() {
    try { return localStorage.getItem(AUDIO_PREF_KEY) === '1'; } catch (_) { return false; }
  }
  function writePref(on) {
    try { localStorage.setItem(AUDIO_PREF_KEY, on ? '1' : '0'); } catch (_) {}
  }
  function pickRandomStartIdx() {
    let prev = -1;
    try { prev = parseInt(localStorage.getItem(AUDIO_LAST_KEY) || '-1', 10); } catch (_) {}
    let idx = Math.floor(Math.random() * TRACKS.length);
    if (TRACKS.length > 1 && idx === prev) {
      idx = (idx + 1 + Math.floor(Math.random() * (TRACKS.length - 1))) % TRACKS.length;
    }
    try { localStorage.setItem(AUDIO_LAST_KEY, String(idx)); } catch (_) {}
    return idx;
  }

  let trackIdx = pickRandomStartIdx();
  let playing = false;
  let shuffle = false;
  let muted = false;
  let savedVol = 0.72;
  let vizMode = 'wave'; // 'wave' | 'fft'
  let volume = 0.72;
  let tone = 1.0; // Default 20kHz wide open
  let bars = buildTrackBars(trackIdx, 64);
  let hoverProg = -1;
  let autoResumeHandler = null;

  let ac = null, srcNode = null, filterNode = null, analyser = null, masterGain = null;
  let freqData = null;
  let timeData = null;
  const peaks = new Float32Array(28);
  let rafId = 0, lastT = performance.now(), simClock = 0;
  let dockHideTimer = 0;
  let popHideTimer = 0;
  let cw = 356, ch = 82;
  let dw = 720, dh = 82;

  function toneHz(v) {
    return Math.round(450 * Math.pow(20000 / 450, v));
  }

  function ensureWebAudio() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return true;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
      ac = new Ctx();
      srcNode = ac.createMediaElementSource(audio);
      filterNode = ac.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.value = toneHz(tone);

      analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      timeData = new Uint8Array(analyser.fftSize);

      masterGain = ac.createGain();
      masterGain.gain.value = muted ? 0 : volume;

      srcNode.connect(filterNode);
      filterNode.connect(analyser);
      analyser.connect(masterGain);
      masterGain.connect(ac.destination);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Render 25-track lowercase playlist with song-title hierarchy + duration
  const trackButtons = [];
  if (playlistEl) {
    const frag = document.createDocumentFragment();
    TRACKS.forEach((tr, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'audio-track-item' + (idx === trackIdx ? ' is-active' : '');
      btn.setAttribute('aria-current', idx === trackIdx ? 'true' : 'false');
      btn.title = tr.label;

      const num = document.createElement('span');
      num.className = 'audio-track-num';
      num.textContent = String(idx + 1).padStart(2, '0');

      const lbl = document.createElement('span');
      lbl.className = 'audio-track-label';
      const parts = splitLabel(tr.label);
      const mainSp = document.createElement('span');
      mainSp.className = 'tr-main';
      mainSp.textContent = parts.main;
      lbl.appendChild(mainSp);
      if (parts.artist) {
        const artSp = document.createElement('span');
        artSp.className = 'tr-artist';
        artSp.textContent = ' - ' + parts.artist;
        lbl.appendChild(artSp);
      }

      const dur = document.createElement('span');
      dur.className = 'audio-track-dur';
      dur.textContent = fmtTime(tr.dur);

      btn.append(num, lbl, dur);
      btn.addEventListener('click', () => loadTrack(idx, true));
      li.appendChild(btn);
      frag.appendChild(li);
      trackButtons.push(btn);
    });
    playlistEl.appendChild(frag);
  }

  function currentDuration() {
    if (Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
    return TRACKS[trackIdx].dur || 180;
  }

  function currentProgress() {
    const dur = currentDuration();
    return dur > 0 ? Math.max(0, Math.min(1, audio.currentTime / dur)) : 0;
  }

  function syncTrackMeta() {
    const tr = TRACKS[trackIdx];
    const parts = splitLabel(tr.label);
    const numStr = `${String(trackIdx + 1).padStart(2, '0')} / ${TRACKS.length}`;
    const timeStr = `${fmtTime(audio.currentTime)} / ${fmtTime(currentDuration())}`;

    if (idxEl) idxEl.textContent = numStr;
    if (titleMainEl) titleMainEl.textContent = parts.main;
    if (titleArtistEl) titleArtistEl.textContent = parts.artist;
    if (trackNameEl) trackNameEl.title = tr.label;
    if (dockTrackEl) {
      dockTrackEl.textContent = tr.label;
      dockTrackEl.title = tr.label;
    }
    if (beatEl) beatEl.textContent = timeStr;
    if (dockReadoutEl) dockReadoutEl.textContent = timeStr;

    trackButtons.forEach((b, i) => {
      const on = i === trackIdx;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg || '';
  }

  function showDock(on) {
    if (!dockEl) return;
    clearTimeout(dockHideTimer);
    document.body.classList.toggle('has-audio-dock', !!on);
    if (on) {
      dockEl.hidden = false;
      void dockEl.offsetWidth;
      dockEl.classList.add('is-open');
      requestAnimationFrame(resizeDock);
    } else {
      dockEl.classList.remove('is-open');
      const delay = state && !state.motion ? 0 : 260;
      dockHideTimer = window.setTimeout(() => {
        if (!playing) dockEl.hidden = true;
      }, delay);
    }
  }

  function syncPlayUi() {
    toggleBtn.classList.toggle('is-playing', playing);
    popover.classList.toggle('is-playing', playing);
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    if (playLabelEl) playLabelEl.textContent = playing ? 'Pause' : 'Play';
    showDock(playing);
  }

  function scrollTrackIntoView(btn) {
    if (!playlistEl || !btn) return;
    const top = btn.offsetTop;
    const bottom = top + btn.offsetHeight;
    if (top < playlistEl.scrollTop) {
      playlistEl.scrollTop = top;
    } else if (bottom > playlistEl.scrollTop + playlistEl.clientHeight) {
      playlistEl.scrollTop = bottom - playlistEl.clientHeight;
    }
  }

  function loadTrack(idx, autoPlay) {
    trackIdx = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
    bars = buildTrackBars(trackIdx, 64);
    peaks.fill(0);
    const tr = TRACKS[trackIdx];
    audio.src = tr.file;
    audio.load();
    setStatus(autoPlay ? 'loading...' : '');
    syncTrackMeta();

    const activeBtn = trackButtons[trackIdx];
    if (activeBtn && !popover.hidden) {
      scrollTrackIntoView(activeBtn);
    }

    if (autoPlay) {
      startPlayback();
    } else {
      if (!popover.hidden) drawPopover();
    }
  }

  function clearAutoResume() {
    if (!autoResumeHandler) return;
    window.removeEventListener('pointerdown', autoResumeHandler, true);
    window.removeEventListener('keydown', autoResumeHandler, true);
    autoResumeHandler = null;
  }

  function armAutoResume() {
    if (autoResumeHandler) return;
    autoResumeHandler = (e) => {
      clearAutoResume();
      // If user clicked Play or a playlist item directly, that click handler starts playback itself
      if (e.target && (playBtn.contains(e.target) || (playlistEl && playlistEl.contains(e.target)))) {
        return;
      }
      if (!playing && readPref()) {
        startPlayback(false);
      }
    };
    window.addEventListener('pointerdown', autoResumeHandler, { capture: true, passive: true });
    window.addEventListener('keydown', autoResumeHandler, { capture: true, passive: true });
  }

  function startPlayback(fromUser = true) {
    clearAutoResume();
    if (fromUser) writePref(true);
    if (!audio.getAttribute('src')) {
      audio.src = TRACKS[trackIdx].file;
    }
    ensureWebAudio();
    if (!ac) audio.volume = muted ? 0 : volume;
    playing = true;
    syncPlayUi();
    setStatus('loading...');

    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (playing) {
          setStatus('');
          if (!rafId) {
            lastT = performance.now();
            rafId = requestAnimationFrame(step);
          }
        }
      }).catch(() => {
        playing = false;
        syncPlayUi();
        if (!fromUser && readPref()) {
          setStatus('tap to resume');
          armAutoResume();
        } else {
          setStatus('tap play');
        }
      });
    } else if (!rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  function pausePlayback() {
    clearAutoResume();
    writePref(false);
    playing = false;
    audio.pause();
    setStatus('');
    syncPlayUi();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (!popover.hidden) drawPopover();
  }

  function togglePlay() {
    if (playing) pausePlayback();
    else startPlayback(true);
  }

  function nextTrack(dir = 1) {
    let next = trackIdx + dir;
    if (shuffle && TRACKS.length > 1) {
      do { next = Math.floor(Math.random() * TRACKS.length); } while (next === trackIdx);
    }
    loadTrack(next, true);
  }

  audio.addEventListener('loadedmetadata', () => {
    syncTrackMeta();
    if (!popover.hidden) drawPopover();
  });
  audio.addEventListener('playing', () => setStatus(''));
  audio.addEventListener('waiting', () => { if (playing) setStatus('buffering...'); });
  audio.addEventListener('error', () => {
    setStatus('load error');
    playing = false;
    syncPlayUi();
  });
  audio.addEventListener('ended', () => nextTrack(1));

  function resizePopover() {
    const r = waveCanvas.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(r.width);
    ch = Math.round(r.height);
    waveCanvas.width = Math.round(cw * dpr);
    waveCanvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPopover();
  }

  function resizeDock() {
    if (!dockCanvas || !dCtx) return;
    const r = dockCanvas.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dw = Math.round(r.width);
    dh = Math.round(r.height);
    dockCanvas.width = Math.round(dw * dpr);
    dockCanvas.height = Math.round(dh * dpr);
    dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawDock();
  }

  let hasLiveAudioSignal = false;
  function sampleAudio() {
    hasLiveAudioSignal = false;
    if (playing && analyser && freqData && timeData) {
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);
      for (let i = 0; i < 48; i++) {
        if (freqData[i] > 3) { hasLiveAudioSignal = true; break; }
      }
    }
  }

  function drawPopover() {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#060D21';
    ctx.fillRect(0, 0, cw, ch);

    const prog = currentProgress();
    syncTrackMeta();

    if (vizMode === 'fft') {
      const bins = 28;
      const padX = 10;
      const usableW = cw - padX * 2;
      const slotW = usableW / bins;
      const barW = Math.max(3, slotW - 3.5);
      const grad = ctx.createLinearGradient(0, ch, 0, 8);
      grad.addColorStop(0, '#1D5BFF');
      grad.addColorStop(0.62, '#6FB4FF');
      grad.addColorStop(1, '#F5EFE4');

      for (let i = 0; i < bins; i++) {
        const frac = i / (bins - 1);
        let energy = 0.08 + 0.04 * Math.abs(Math.sin(i * 0.45));
        if (playing) {
          if (hasLiveAudioSignal) {
            const binIdx = Math.min(freqData.length - 1, Math.floor(Math.pow(frac, 1.35) * 86));
            energy = Math.max(0.06, Math.min(1, (freqData[binIdx] / 255) * 1.15));
          } else {
            const pulse = Math.exp(-((simClock * 2.0) % 1) * 4.2);
            energy = Math.min(1, 0.12 + Math.exp(-frac * 3.0) * pulse * 0.72 + Math.abs(Math.sin(simClock * 4.5 + i * 0.4)) * 0.28);
          }
        }
        peaks[i] = Math.max(energy, peaks[i] * 0.94);

        const h = Math.max(4, energy * (ch - 18));
        const ph = Math.max(4, peaks[i] * (ch - 18));
        const x = padX + i * slotW + 1.5;

        ctx.fillStyle = playing ? grad : 'rgba(111, 180, 255, 0.26)';
        fillRoundedBar(ctx, x, ch - 8 - h, barW, h, 2);
        ctx.fillStyle = playing ? '#F5EFE4' : 'rgba(245, 239, 228, 0.34)';
        fillRoundedBar(ctx, x, ch - 11 - ph, barW, 2, 1);
      }

      ctx.fillStyle = 'rgba(245, 239, 228, 0.14)';
      ctx.fillRect(0, 0, cw, 2.5);
      ctx.fillStyle = '#6FB4FF';
      ctx.fillRect(0, 0, cw * prog, 2.5);
      return;
    }

    // Modern Rounded-Cap Waveform Scrubber + Hover Guide + Live Pulse
    const padX = 10;
    const usableW = cw - padX * 2;
    const midY = ch * 0.5;
    const maxAmp = ch * 0.35;
    const sw = usableW / bars.length;
    const bw = Math.max(2, sw - 2.2);

    const activeGrad = ctx.createLinearGradient(0, midY - maxAmp, 0, midY + maxAmp);
    activeGrad.addColorStop(0, '#8CC4FF');
    activeGrad.addColorStop(0.5, '#4A93FF');
    activeGrad.addColorStop(1, '#1E5BFF');

    for (let i = 0; i < bars.length; i++) {
      const f = i / bars.length;
      const active = f <= prog;
      const hovered = hoverProg >= 0 && !active && f <= hoverProg;
      const fftLift = playing && hasLiveAudioSignal ? (freqData[i % 48] / 255) * 0.16 : 0;
      const amp = Math.max(3, Math.min(1, bars[i] + fftLift) * maxAmp);
      ctx.fillStyle = active ? activeGrad : (hovered ? 'rgba(140, 196, 255, 0.45)' : 'rgba(210, 226, 255, 0.22)');
      fillRoundedBar(ctx, padX + i * sw + 1, midY - amp, bw, amp * 2, bw * 0.5);
    }

    if (hoverProg >= 0) {
      const hx = padX + hoverProg * usableW;
      ctx.fillStyle = 'rgba(245, 239, 228, 0.32)';
      ctx.fillRect(hx - 0.5, 6, 1, ch - 12);
    }

    const headX = padX + prog * usableW;
    ctx.fillStyle = '#F5EFE4';
    fillRoundedBar(ctx, headX - 1.25, 6, 2.5, ch - 12, 1.25);
  }

  // Batch 1 Authentic Audio-Reactive Timeline & Beat Visualizer driven by REAL song FFT + Oscilloscope!
  function drawDock() {
    if (!dCtx || !dockEl || dockEl.hidden) return;
    const w = dw;
    const h = dh;
    const prog = currentProgress();
    dCtx.clearRect(0, 0, w, h);
    dCtx.fillStyle = '#070E22';
    dCtx.fillRect(0, 0, w, h);

    const barCount = w < 460 ? 40 : 64;
    const bins = new Float32Array(barCount);
    let bassEnergy = 0;

    if (state && !state.motion) {
      for (let i = 0; i < barCount; i++) {
        bins[i] = 0.24 + 0.14 * Math.abs(Math.sin(i * 0.34));
      }
      bassEnergy = 0.25;
    } else if (hasLiveAudioSignal && freqData) {
      for (let i = 0; i < barCount; i++) {
        const f = i / (barCount - 1);
        const binIdx = Math.min(freqData.length - 1, Math.floor(Math.pow(f, 1.32) * 92));
        const val = Math.min(1, Math.max(0.05, (freqData[binIdx] / 255) * 1.12));
        bins[i] = val;
        if (i < 6) bassEnergy += val;
      }
      bassEnergy /= 6;
    } else {
      const beat = (simClock * 2.0) % 1;
      const kick = Math.exp(-beat * 3.8);
      bassEnergy = kick * 0.72;
      for (let i = 0; i < barCount; i++) {
        const f = i / (barCount - 1);
        const low = Math.exp(-f * 3.2) * (0.24 + kick * 0.68);
        const mid = Math.exp(-Math.pow((f - 0.38) * 3.5, 2)) * (0.34 + 0.34 * Math.abs(Math.sin(simClock * 4.6 + i * 0.34)));
        bins[i] = Math.min(1, 0.08 + low + mid);
      }
    }

    // 1. Beat-reactive radial cobalt pulse behind timeline
    const pulseGrad = dCtx.createRadialGradient(w * 0.5, h * 0.52, 8, w * 0.5, h * 0.52, w * 0.48);
    pulseGrad.addColorStop(0, `rgba(62, 124, 255, ${(0.08 + bassEnergy * 0.28).toFixed(3)})`);
    pulseGrad.addColorStop(1, 'rgba(7, 14, 34, 0)');
    dCtx.fillStyle = pulseGrad;
    dCtx.fillRect(0, 0, w, h);

    // 2. 64-bar Cobalt-to-Sand Spectrum Equalizer + Mirror Reflection (exact Batch 1 palette!)
    const padX = 16;
    const gap = w < 460 ? 2 : 3;
    const barW = Math.max(2, (w - padX * 2 - gap * (barCount - 1)) / barCount);
    const baseY = h * 0.64;
    const maxH = h * 0.55;

    for (let i = 0; i < barCount; i++) {
      const val = bins[i];
      const bh = Math.max(3, val * maxH);
      const x = padX + i * (barW + gap);
      dCtx.fillStyle = val > 0.64 ? '#F2ECE0' : (val > 0.35 ? '#5C9BFF' : '#2656C8');
      dCtx.fillRect(x, baseY - bh, barW, bh);
      dCtx.fillStyle = 'rgba(92, 155, 255, 0.22)';
      dCtx.fillRect(x, baseY + 2, barW, bh * 0.24);
    }

    // 3. Real-Time Oscilloscope Waveform Ribbon along bottom timeline
    dCtx.beginPath();
    const waveY = h * 0.85;
    const samples = 96;
    let hasWave = false;
    if (hasLiveAudioSignal && timeData) {
      for (let k = 0; k < 32; k++) {
        if (Math.abs(timeData[k] - 128) > 2) { hasWave = true; break; }
      }
    }
    for (let i = 0; i < samples; i++) {
      const frac = i / (samples - 1);
      const x = padX + frac * (w - padX * 2);
      let v = 0;
      if (state && !state.motion) {
        v = 0;
      } else if (hasWave) {
        v = (timeData[Math.floor(frac * (timeData.length - 1))] - 128) / 128;
      } else {
        v = Math.sin(i * 0.3 + simClock * 10) * (0.2 + bassEnergy * 0.5) * Math.sin(frac * Math.PI);
      }
      const y = waveY + v * 14;
      if (i === 0) dCtx.moveTo(x, y);
      else dCtx.lineTo(x, y);
    }
    dCtx.strokeStyle = 'rgba(242, 236, 224, 0.84)';
    dCtx.lineWidth = 1.6;
    dCtx.stroke();

    // 4. Moving Editor Playhead Cursor synced directly to song playback progress
    const headX = padX + prog * (w - padX * 2);
    dCtx.strokeStyle = 'rgba(242, 236, 224, 0.65)';
    dCtx.lineWidth = 1.25;
    dCtx.beginPath();
    dCtx.moveTo(headX, 6);
    dCtx.lineTo(headX, h - 6);
    dCtx.stroke();
    dCtx.fillStyle = '#F2ECE0';
    dCtx.beginPath();
    dCtx.moveTo(headX - 4, 4);
    dCtx.lineTo(headX + 4, 4);
    dCtx.lineTo(headX, 10);
    dCtx.closePath();
    dCtx.fill();
  }

  function step(now) {
    rafId = 0;
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    if (playing) {
      simClock += dt;
      if (!document.hidden) {
        sampleAudio();
        syncTrackMeta();
        if (!popover.hidden) drawPopover();
        if (dockEl && !dockEl.hidden) drawDock();
      }
      rafId = requestAnimationFrame(step);
    }
  }

  function setMode(mode) {
    vizMode = mode === 'fft' ? 'fft' : 'wave';
    modeBtns.forEach((b) => {
      const on = b.dataset.deckMode === vizMode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (!popover.hidden) drawPopover();
  }

  function applyVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    const pct = Math.round(volume * 100);
    muted = pct === 0;
    if (volInput) {
      volInput.value = String(pct);
      volInput.style.setProperty('--val', `${pct}%`);
    }
    if (volVal) volVal.textContent = `${pct}%`;
    if (muteBtn) {
      muteBtn.classList.toggle('is-muted', muted);
      muteBtn.setAttribute('aria-pressed', String(muted));
      muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
    }
    if (masterGain && ac) masterGain.gain.setTargetAtTime(muted ? 0 : volume, ac.currentTime, 0.02);
    else audio.volume = muted ? 0 : volume;
  }

  function applyTone(v) {
    tone = Math.max(0, Math.min(1, v));
    const pct = Math.round(tone * 100);
    const hz = toneHz(tone);
    if (toneInput) {
      toneInput.value = String(pct);
      toneInput.style.setProperty('--val', `${pct}%`);
    }
    if (toneVal) toneVal.textContent = hz >= 1000 ? `${(hz / 1000).toFixed(hz >= 10000 ? 0 : 1)}kHz` : `${hz}Hz`;
    if (filterNode && ac) filterNode.frequency.setTargetAtTime(hz, ac.currentTime, 0.02);
  }

  modeBtns.forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.deckMode)));
  playBtn.addEventListener('click', togglePlay);
  prevBtn?.addEventListener('click', () => nextTrack(-1));
  nextBtn?.addEventListener('click', () => nextTrack(1));
  dockPrevBtn?.addEventListener('click', () => nextTrack(-1));
  dockNextBtn?.addEventListener('click', () => nextTrack(1));
  dockPauseBtn?.addEventListener('click', pausePlayback);
  dockDeckBtn?.addEventListener('click', () => setOpen(!popover.classList.contains('is-open')));

  shufBtn?.addEventListener('click', () => {
    shuffle = !shuffle;
    shufBtn.classList.toggle('is-active', shuffle);
    shufBtn.setAttribute('aria-pressed', String(shuffle));
  });

  muteBtn?.addEventListener('click', () => {
    if (muted || volume === 0) {
      applyVolume(savedVol > 0.05 ? savedVol : 0.72);
    } else {
      savedVol = volume;
      applyVolume(0);
    }
  });

  volInput?.addEventListener('input', () => {
    const v = Number(volInput.value) / 100;
    if (v > 0.02) savedVol = v;
    applyVolume(v);
  });
  toneInput?.addEventListener('input', () => {
    applyTone(Number(toneInput.value) / 100);
  });

  function setOpen(open) {
    clearTimeout(popHideTimer);
    if (open) {
      popover.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      void popover.offsetWidth;
      popover.classList.add('is-open');
      requestAnimationFrame(() => {
        resizePopover();
        scrollTrackIntoView(trackButtons[trackIdx]);
      });
    } else {
      popover.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      const delay = state && !state.motion ? 0 : 190;
      popHideTimer = window.setTimeout(() => {
        if (!popover.classList.contains('is-open')) popover.hidden = true;
      }, delay);
    }
  }

  // Stop pointerdown inside popover or dock so clicks/drags/scrollbars NEVER trigger outside-close!
  popover.addEventListener('pointerdown', (e) => e.stopPropagation());
  if (dockEl) dockEl.addEventListener('pointerdown', (e) => e.stopPropagation());

  toggleBtn.addEventListener('click', () => setOpen(!popover.classList.contains('is-open')));
  closeBtn?.addEventListener('click', () => { setOpen(false); toggleBtn.focus(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popover.hidden) { setOpen(false); toggleBtn.focus(); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (
      !popover.hidden &&
      !popover.contains(e.target) &&
      !toggleBtn.contains(e.target) &&
      !(dockEl && dockEl.contains(e.target))
    ) {
      setOpen(false);
    }
  });

  function bindScrub(el, padX = 0, trackHover = false) {
    let scrubbing = false;
    function getFrac(cx) {
      const r = el.getBoundingClientRect();
      return Math.max(0, Math.min(0.999, (cx - r.left - padX) / Math.max(r.width - padX * 2, 1)));
    }
    function scrubAt(cx) {
      const frac = getFrac(cx);
      const dur = currentDuration();
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = frac * dur;
      }
      syncTrackMeta();
      if (!popover.hidden) drawPopover();
      if (dockEl && !dockEl.hidden) drawDock();
    }
    el.addEventListener('pointerdown', (e) => {
      scrubbing = true;
      try { el.setPointerCapture?.(e.pointerId); } catch (_) {}
      scrubAt(e.clientX);
    });
    el.addEventListener('pointermove', (e) => {
      if (scrubbing) {
        scrubAt(e.clientX);
      } else if (trackHover) {
        hoverProg = getFrac(e.clientX);
        if (!playing && !popover.hidden) drawPopover();
      }
    });
    if (trackHover) {
      el.addEventListener('pointerleave', () => {
        hoverProg = -1;
        if (!playing && !popover.hidden) drawPopover();
      });
    }
    function end(e) {
      scrubbing = false;
      try { if (e && el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  bindScrub(waveCanvas, 10, true);
  if (dockCanvas) {
    bindScrub(dockCanvas, 16, false);
    new ResizeObserver(resizeDock).observe(dockCanvas);
  }

  applyVolume(volume);
  applyTone(tone);
  syncTrackMeta();

  // Returning visitor who previously turned music ON -> auto-resume on a random track
  if (readPref()) {
    startPlayback(false);
  }

  window.__emefAudioDeck = {
    open: (flag = true) => setOpen(flag),
    togglePlay,
    nextTrack,
    loadTrack,
    setMode,
    tracks: TRACKS,
  };

  return {
    setMotion() {
      if (dockEl && !dockEl.hidden) drawDock();
    },
  };
}
