// ============================================================================
// BATCH 3 · 01. S_DISSOLVELUMA VFX SHADER — Pure Raw WebGL2
// Authentic luminance-keyed dissolve (Sapphire AE style) with feather softness,
// organic luma matte blend, invert luma, and luminous threshold rim glow.
// Zero GPU load at rest; 100% sharp UI at progress 0% and 100%.
// ============================================================================

const VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FS = `#version 300 es
precision highp float;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uProgress;
uniform float uSoft;
uniform float uGlow;
uniform float uInvert;

in vec2 vUv;
out vec4 outColor;

float h21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
    mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 4.3;
    a *= 0.5;
  }
  return s;
}

void main() {
  vec3 colA = texture(uTexA, vUv).rgb;
  vec3 colB = texture(uTexB, vUv).rgb;

  // Exact Rec.709 luminance key (outgoing + incoming blended with subtle organic matte)
  float lumaA = dot(colA, vec3(0.2126, 0.7152, 0.0722));
  float lumaB = dot(colB, vec3(0.2126, 0.7152, 0.0722));
  float organic = fbm(vUv * 5.2 + vec2(1.3, 2.7));
  float key = clamp(mix(lumaA * 0.65 + lumaB * 0.35, organic, 0.26), 0.0, 1.0);
  if (uInvert > 0.5) key = 1.0 - key;

  float p = clamp(uProgress, 0.0, 1.0);
  float edge = p * (1.0 + uSoft * 2.0) - uSoft;
  float mask = smoothstep(edge - uSoft, edge + uSoft, key);
  // mask = 1 -> show A (key brighter than threshold), mask = 0 -> show B
  float mixB = 1.0 - mask;

  // Subtle luminous Sapphire-style contour glow right along the active luma threshold
  float isActive = smoothstep(0.0, 0.05, p) * smoothstep(1.0, 0.95, p);
  float rim = 4.0 * mask * (1.0 - mask) * isActive;
  vec3 rimCol = mix(vec3(0.28, 0.62, 1.0), vec3(0.98, 0.94, 0.84), pow(rim, 0.8));

  vec3 col = mix(colA, colB, mixB) + rimCol * rim * uGlow;
  outColor = vec4(col, 1.0);
}
`;

export function initLumaDissolve(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const mk = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('Luma shader error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  };
  const vs = mk(gl.VERTEX_SHADER, VS);
  const fs = mk(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = Object.fromEntries(
    ['uTexA', 'uTexB', 'uProgress', 'uSoft', 'uGlow', 'uInvert'].map((k) => [k, gl.getUniformLocation(prog, k)])
  );

  let readyCount = 0;
  function loadTex(unit, src) {
    const tex = gl.createTexture();
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      readyCount++;
      if (readyCount >= 2) render();
    };
    img.src = src;
    return tex;
  }

  const texA = loadTex(0, 'img/motiq-detect-frame.webp');
  const texB = loadTex(1, 'img/studio-download-analyzer.webp');

  const scrubEl = document.getElementById('luma-progress');
  const scrubVal = document.getElementById('luma-progress-val');
  const softEl = document.getElementById('luma-soft');
  const softVal = document.getElementById('luma-soft-val');
  const glowEl = document.getElementById('luma-glow');
  const glowVal = document.getElementById('luma-glow-val');
  const invertBtn = document.getElementById('luma-invert-btn');
  const playBtn = document.getElementById('luma-play-btn');
  const badge = document.getElementById('luma-badge');

  let progress = 0;
  let softness = 0.16;
  let glow = 0.85;
  let invert = false;
  let animRaf = 0;
  let animFrom = 0;
  let animTo = 1;
  let animStart = 0;

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (readyCount >= 2) render();
  }

  function updateBadge() {
    if (!badge) return;
    if (progress <= 0.005) badge.textContent = 'Motiq v1.3.3 · 100% Sharp';
    else if (progress >= 0.995) badge.textContent = 'Studio Download v2.0 · 100% Sharp';
    else badge.textContent = `S_DissolveLuma · ${Math.round(progress * 100)}%`;
  }

  function render() {
    if (readyCount < 2) return;
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(u.uTexA, 0);
    gl.uniform1i(u.uTexB, 1);
    gl.uniform1f(u.uProgress, progress);
    gl.uniform1f(u.uSoft, softness);
    gl.uniform1f(u.uGlow, glow);
    gl.uniform1f(u.uInvert, invert ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    updateBadge();
    hooks.onTick?.();
  }

  function setProgress(v) {
    progress = Math.max(0, Math.min(1, v));
    if (scrubEl) scrubEl.value = progress.toFixed(3);
    if (scrubVal) scrubVal.textContent = `${Math.round(progress * 100)}%`;
    render();
  }

  function animateDissolve() {
    cancelAnimationFrame(animRaf);
    animFrom = progress;
    animTo = progress < 0.5 ? 1 : 0;
    if (!motion.ok) {
      setProgress(animTo);
      return;
    }
    animStart = performance.now();
    const dur = 980;
    function step(now) {
      const t = Math.min(1, (now - animStart) / dur);
      // Smooth ease-in-out cubic
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(animFrom + (animTo - animFrom) * e);
      if (t < 1 && motion.ok) animRaf = requestAnimationFrame(step);
      else animRaf = 0;
    }
    animRaf = requestAnimationFrame(step);
  }

  scrubEl?.addEventListener('input', () => {
    cancelAnimationFrame(animRaf);
    setProgress(parseFloat(scrubEl.value));
  });
  softEl?.addEventListener('input', () => {
    softness = parseFloat(softEl.value);
    if (softVal) softVal.textContent = softness.toFixed(2);
    render();
  });
  glowEl?.addEventListener('input', () => {
    glow = parseFloat(glowEl.value);
    if (glowVal) glowVal.textContent = glow.toFixed(2);
    render();
  });
  invertBtn?.addEventListener('click', () => {
    invert = !invert;
    invertBtn.classList.toggle('is-active', invert);
    invertBtn.setAttribute('aria-pressed', invert ? 'true' : 'false');
    render();
  });
  playBtn?.addEventListener('click', animateDissolve);

  resize();
  new ResizeObserver(resize).observe(stage);

  return { animateDissolve, setProgress };
}
