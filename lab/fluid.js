// ============================================================================
// BATCH 3 · 03. NAVIER-STOKES 2D REAL-TIME FLUID SIMULATION
// Jos Stam Stable Fluids solver (Advection + Vorticity Confinement + Pressure
// Projection ∇·u = 0) uploaded to a WebGL2 hardware-filtered sheen shader.
// 100% compatible on every desktop/mobile GPU without float FBO crashes.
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

uniform sampler2D uFluid;
uniform vec2 uTexel;

in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 c = texture(uFluid, vUv);
  // Subtle pseudo-3D fluid sheen from dye density gradient
  float lL = length(texture(uFluid, vUv - vec2(uTexel.x, 0.0)).rgb);
  float lR = length(texture(uFluid, vUv + vec2(uTexel.x, 0.0)).rgb);
  float lD = length(texture(uFluid, vUv - vec2(0.0, uTexel.y)).rgb);
  float lU = length(texture(uFluid, vUv + vec2(0.0, uTexel.y)).rgb);
  vec3 n = normalize(vec3((lL - lR) * 2.2, (lD - lU) * 2.2, 0.45));
  float spec = pow(max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0), 18.0);

  vec3 base = vec3(0.018, 0.044, 0.13);
  vec3 col = base + c.rgb * 1.15 + vec3(0.92, 0.94, 1.0) * spec * min(1.0, length(c.rgb)) * 0.35;
  col = 1.0 - exp(-col * 1.25);
  outColor = vec4(col, 1.0);
}
`;

export function initFluid(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const mk = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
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

  const uFluid = gl.getUniformLocation(prog, 'uFluid');
  const uTexel = gl.getUniformLocation(prog, 'uTexel');

  // 2D Eulerian Fluid Grid (84 x 50 -> blazing fast + lush organic vortices)
  const NX = 84;
  const NY = 50;
  const N = NX * NY;
  const IX = (x, y) => x + y * NX;

  let u = new Float32Array(N);
  let v = new Float32Array(N);
  let u0 = new Float32Array(N);
  let v0 = new Float32Array(N);
  let div = new Float32Array(N);
  let p = new Float32Array(N);
  let curl = new Float32Array(N);
  let r = new Float32Array(N);
  let g = new Float32Array(N);
  let b = new Float32Array(N);
  let r0 = new Float32Array(N);
  let g0 = new Float32Array(N);
  let b0 = new Float32Array(N);
  const rgba = new Uint8Array(N * 4);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NX, NY, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);

  let curlStrength = 18;
  let decay = 0.986;

  function setBounds(mode, arr) {
    for (let x = 1; x < NX - 1; x++) {
      arr[IX(x, 0)] = mode === 2 ? -arr[IX(x, 1)] : arr[IX(x, 1)];
      arr[IX(x, NY - 1)] = mode === 2 ? -arr[IX(x, NY - 2)] : arr[IX(x, NY - 2)];
    }
    for (let y = 1; y < NY - 1; y++) {
      arr[IX(0, y)] = mode === 1 ? -arr[IX(1, y)] : arr[IX(1, y)];
      arr[IX(NX - 1, y)] = mode === 1 ? -arr[IX(NX - 2, y)] : arr[IX(NX - 2, y)];
    }
  }

  function advect(mode, dst, src, velX, velY, dt) {
    const dtX = dt * (NX - 2);
    const dtY = dt * (NY - 2);
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const idx = IX(x, y);
        let sx = x - dtX * velX[idx];
        let sy = y - dtY * velY[idx];
        if (sx < 0.5) sx = 0.5;
        if (sx > NX - 1.5) sx = NX - 1.5;
        if (sy < 0.5) sy = 0.5;
        if (sy > NY - 1.5) sy = NY - 1.5;
        const i0 = sx | 0, i1 = i0 + 1;
        const j0 = sy | 0, j1 = j0 + 1;
        const s1 = sx - i0, s0 = 1 - s1;
        const t1 = sy - j0, t0 = 1 - t1;
        dst[idx] =
          s0 * (t0 * src[IX(i0, j0)] + t1 * src[IX(i0, j1)]) +
          s1 * (t0 * src[IX(i1, j0)] + t1 * src[IX(i1, j1)]);
      }
    }
    setBounds(mode, dst);
  }

  function project(velX, velY) {
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const idx = IX(x, y);
        div[idx] = -0.5 * (
          velX[IX(x + 1, y)] - velX[IX(x - 1, y)] +
          velY[IX(x, y + 1)] - velY[IX(x, y - 1)]
        );
        p[idx] = 0;
      }
    }
    setBounds(0, div);
    setBounds(0, p);
    for (let k = 0; k < 14; k++) {
      for (let y = 1; y < NY - 1; y++) {
        for (let x = 1; x < NX - 1; x++) {
          const idx = IX(x, y);
          p[idx] = (div[idx] + p[IX(x - 1, y)] + p[IX(x + 1, y)] + p[IX(x, y - 1)] + p[IX(x, y + 1)]) * 0.25;
        }
      }
      setBounds(0, p);
    }
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const idx = IX(x, y);
        velX[idx] -= 0.5 * (p[IX(x + 1, y)] - p[IX(x - 1, y)]);
        velY[idx] -= 0.5 * (p[IX(x, y + 1)] - p[IX(x, y - 1)]);
      }
    }
    setBounds(1, velX);
    setBounds(2, velY);
  }

  function applyVorticity(dt) {
    if (curlStrength <= 0.1) return;
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const du_dy = (u[IX(x, y + 1)] - u[IX(x, y - 1)]) * 0.5;
        const dv_dx = (v[IX(x + 1, y)] - v[IX(x - 1, y)]) * 0.5;
        curl[IX(x, y)] = dv_dx - du_dy;
      }
    }
    const eps = curlStrength * dt * 0.08;
    for (let y = 2; y < NY - 2; y++) {
      for (let x = 2; x < NX - 2; x++) {
        const idx = IX(x, y);
        let dx = Math.abs(curl[IX(x + 1, y)]) - Math.abs(curl[IX(x - 1, y)]);
        let dy = Math.abs(curl[IX(x, y + 1)]) - Math.abs(curl[IX(x, y - 1)]);
        const len = Math.hypot(dx, dy) + 1e-5;
        dx /= len; dy /= len;
        const c = curl[idx];
        u[idx] += dy * c * eps;
        v[idx] -= dx * c * eps;
      }
    }
  }

  const PALETTE = [
    [0.24, 0.56, 1.0],  // Electric Cobalt
    [0.98, 0.90, 0.74], // Warm Sand Gold
    [0.12, 0.78, 0.98], // Ice Cyan
    [0.44, 0.42, 1.0],  // Indigo Pulse
  ];
  let colorIdx = 0;

  function splat(nx, ny, fx, fy, customColor = null) {
    const cx = Math.floor(nx * (NX - 2)) + 1;
    const cy = Math.floor(ny * (NY - 2)) + 1;
    const col = customColor || PALETTE[colorIdx++ % PALETTE.length];
    const rad = 4;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 1 || x >= NX - 1 || y < 1 || y >= NY - 1) continue;
        const w = Math.exp(-(dx * dx + dy * dy) / 5.5);
        const idx = IX(x, y);
        u[idx] += fx * w;
        v[idx] += fy * w;
        r[idx] += col[0] * w * 1.45;
        g[idx] += col[1] * w * 1.45;
        b[idx] += col[2] * w * 1.45;
      }
    }
  }

  function injectVortexBurst() {
    splat(0.28, 0.48, 2.2, 0.9, PALETTE[0]);
    splat(0.72, 0.52, -2.2, -0.9, PALETTE[1]);
    splat(0.50, 0.30, 0.4, 2.1, PALETTE[2]);
    splat(0.50, 0.70, -0.4, -2.1, PALETTE[3]);
    kick();
  }

  function stepSim(dt) {
    applyVorticity(dt);
    project(u, v);
    advect(1, u0, u, u, v, dt);
    advect(2, v0, v, u, v, dt);
    [u, u0] = [u0, u];
    [v, v0] = [v0, v];
    project(u, v);

    advect(0, r0, r, u, v, dt);
    advect(0, g0, g, u, v, dt);
    advect(0, b0, b, u, v, dt);
    [r, r0] = [r0, r];
    [g, g0] = [g0, g];
    [b, b0] = [b0, b];

    for (let i = 0; i < N; i++) {
      u[i] *= 0.992;
      v[i] *= 0.992;
      r[i] *= decay;
      g[i] *= decay;
      b[i] *= decay;
      const o = i * 4;
      rgba[o] = Math.min(255, (r[i] * 255) | 0);
      rgba[o + 1] = Math.min(255, (g[i] * 255) | 0);
      rgba[o + 2] = Math.min(255, (b[i] * 255) | 0);
      rgba[o + 3] = 255;
    }
  }

  function render() {
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    gl.uniform1i(uFluid, 0);
    gl.uniform2f(uTexel, 1 / NX, 1 / NY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    const rct = stage.getBoundingClientRect();
    if (!rct.width || !rct.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(rct.width * dpr);
    canvas.height = Math.round(rct.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    render();
  }

  let lastX = null, lastY = null;
  stage.addEventListener('pointermove', (e) => {
    const rct = stage.getBoundingClientRect();
    const nx = (e.clientX - rct.left) / Math.max(rct.width, 1);
    const ny = 1 - (e.clientY - rct.top) / Math.max(rct.height, 1);
    if (lastX !== null) {
      const fx = Math.max(-3.5, Math.min(3.5, (nx - lastX) * 48));
      const fy = Math.max(-3.5, Math.min(3.5, (ny - lastY) * 48));
      if (Math.hypot(fx, fy) > 0.04) splat(nx, ny, fx, fy);
    }
    lastX = nx; lastY = ny;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { lastX = lastY = null; });
  stage.addEventListener('pointerdown', (e) => {
    const rct = stage.getBoundingClientRect();
    const nx = (e.clientX - rct.left) / Math.max(rct.width, 1);
    const ny = 1 - (e.clientY - rct.top) / Math.max(rct.height, 1);
    splat(nx, ny, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
    kick();
  });

  let visible = false, rafId = 0, prev = 0, seeded = false;

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.033) : 1 / 60;
    prev = now;
    stepSim(dt);
    render();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  const curlEl = document.getElementById('fluid-curl');
  const curlVal = document.getElementById('fluid-curl-val');
  curlEl?.addEventListener('input', () => {
    curlStrength = parseFloat(curlEl.value);
    if (curlVal) curlVal.textContent = String(curlStrength);
  });

  const fadeEl = document.getElementById('fluid-fade');
  const fadeVal = document.getElementById('fluid-fade-val');
  fadeEl?.addEventListener('input', () => {
    decay = parseFloat(fadeEl.value);
    if (fadeVal) fadeVal.textContent = decay.toFixed(3);
  });

  document.getElementById('fluid-splat-btn')?.addEventListener('click', injectVortexBurst);
  document.getElementById('fluid-clear-btn')?.addEventListener('click', () => {
    u.fill(0); v.fill(0); r.fill(0); g.fill(0); b.fill(0); rgba.fill(0);
    render();
  });

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !seeded) {
      seeded = true;
      injectVortexBurst();
    }
    kick();
  }, { rootMargin: '80px 0px' }).observe(stage);

  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return { injectVortexBurst };
}
