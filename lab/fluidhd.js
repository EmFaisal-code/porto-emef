// ============================================================================
// BATCH 4 · 06. HD 100% GPU PING-PONG FBO NAVIER-STOKES FLUID SIMULATION
// 512px HD Dye FBO + 256px Velocity/Pressure/Curl FBOs running wholly on GPU.
// 7 dedicated WebGL2 GLSL programs (Splat, Curl, Vorticity, Divergence,
// Pressure Jacobi, Gradient Subtract, Advection, Specular Display).
// ============================================================================

const BASE_VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const SPLAT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
out vec4 outCol;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture(uTarget, vUv).xyz;
  outCol = vec4(base + splat, 1.0);
}
`;

const ADVECT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
out vec4 outCol;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  vec4 res = texture(uSource, clamp(coord, vec2(0.001), vec2(0.999)));
  outCol = res / (1.0 + uDissipation * uDt);
}
`;

const CURL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outCol;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float vort = R - L - T + B;
  outCol = vec4(0.5 * vort, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uCurlAmt;
uniform float uDt;
out vec4 outCol;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlAmt * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * uDt;
  outCol = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}
`;

const DIV_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outCol;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vUv.x - uTexel.x < 0.0) L = -C.x;
  if (vUv.x + uTexel.x > 1.0) R = -C.x;
  if (vUv.y + uTexel.y > 1.0) T = -C.y;
  if (vUv.y - uTexel.y < 0.0) B = -C.y;
  outCol = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}
`;

const PRESSURE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
out vec4 outCol;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float div = texture(uDivergence, vUv).x;
  outCol = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}
`;

const GRADSUB_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outCol;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  outCol = vec4(vel, 0.0, 1.0);
}
`;

const DISPLAY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uDye;
uniform vec2 uTexel;
out vec4 outCol;
void main() {
  vec3 c = texture(uDye, vUv).rgb;
  // Crisp GPU specular liquid-ink highlight computed from HD dye gradient
  float lL = length(texture(uDye, vUv - vec2(uTexel.x, 0.0)).rgb);
  float lR = length(texture(uDye, vUv + vec2(uTexel.x, 0.0)).rgb);
  float lB = length(texture(uDye, vUv - vec2(0.0, uTexel.y)).rgb);
  float lT = length(texture(uDye, vUv + vec2(0.0, uTexel.y)).rgb);
  vec3 n = normalize(vec3((lL - lR) * 3.0, (lB - lT) * 3.0, 0.35));
  float spec = pow(max(dot(n, normalize(vec3(-0.35, 0.65, 0.72))), 0.0), 22.0);
  vec3 bg = vec3(0.016, 0.04, 0.125);
  vec3 col = bg + c * 1.15 + vec3(0.95, 0.96, 1.0) * spec * clamp(length(c), 0.0, 1.0) * 0.42;
  col = 1.0 - exp(-col * 1.25);
  outCol = vec4(col, 1.0);
}
`;

export function initFluidHd(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const infoEl = document.getElementById('fhd-info');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) {
    if (infoEl) infoEl.textContent = 'WebGL2 tidak tersedia';
    return null;
  }

  const hasFloat = !!gl.getExtension('EXT_color_buffer_float');
  if (!hasFloat) {
    if (infoEl) infoEl.textContent = 'GPU tidak mendukung EXT_color_buffer_float';
    return null;
  }

  function makeProg(fsSrc) {
    const mk = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('FluidHD shader err:', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = mk(gl.VERTEX_SHADER, BASE_VS);
    const fs = mk(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      if (info) u[info.name] = gl.getUniformLocation(p, info.name);
    }
    return { p, u };
  }

  const P = {
    splat: makeProg(SPLAT_FS),
    advect: makeProg(ADVECT_FS),
    curl: makeProg(CURL_FS),
    vorticity: makeProg(VORTICITY_FS),
    div: makeProg(DIV_FS),
    pressure: makeProg(PRESSURE_FS),
    gradSub: makeProg(GRADSUB_FS),
    display: makeProg(DISPLAY_FS),
  };
  if (Object.values(P).some((x) => !x)) return null;

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  function createFbo(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h, tx: 1 / w, ty: 1 / h };
  }

  function createDoubleFbo(w, h) {
    let a = createFbo(w, h);
    let b = createFbo(w, h);
    return {
      get read() { return a; },
      get write() { return b; },
      swap() { const tmp = a; a = b; b = tmp; },
      w, h, tx: 1 / w, ty: 1 / h,
    };
  }

  const coarse = matchMedia('(pointer: coarse)').matches;
  const SIM_W = coarse ? 160 : 256;
  const SIM_H = coarse ? 96 : 128;
  const DYE_W = coarse ? 384 : 640;
  const DYE_H = coarse ? 224 : 320;

  const velocity = createDoubleFbo(SIM_W, SIM_H);
  const dye = createDoubleFbo(DYE_W, DYE_H);
  const pressure = createDoubleFbo(SIM_W, SIM_H);
  const divergence = createFbo(SIM_W, SIM_H);
  const curlFbo = createFbo(SIM_W, SIM_H);

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    if (infoEl) infoEl.textContent = 'RGBA16F FBO tidak didukung';
    return null;
  }
  if (infoEl) infoEl.textContent = `GPU RGBA16F · Dye ${DYE_W}x${DYE_H} · Sim ${SIM_W}x${SIM_H}`;

  function blit(target, progObj) {
    gl.useProgram(progObj.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const aPos = gl.getAttribLocation(progObj.p, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.w, target.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function bindTex(unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    return unit;
  }

  const PALETTE = [
    [0.24, 0.58, 1.0],
    [0.98, 0.90, 0.72],
    [0.10, 0.82, 1.0],
    [0.48, 0.40, 1.0],
  ];
  let palIdx = 0;

  function splat(x, y, dx, dy, customCol = null) {
    const aspect = canvas.width / Math.max(canvas.height, 1);
    const col = customCol || PALETTE[palIdx++ % PALETTE.length];

    gl.useProgram(P.splat.p);
    gl.uniform1i(P.splat.u.uTarget, bindTex(0, velocity.read.tex));
    gl.uniform1f(P.splat.u.uAspect, aspect);
    gl.uniform2f(P.splat.u.uPoint, x, y);
    gl.uniform3f(P.splat.u.uColor, dx, dy, 0.0);
    gl.uniform1f(P.splat.u.uRadius, 0.0024);
    blit(velocity.write, P.splat);
    velocity.swap();

    gl.useProgram(P.splat.p);
    gl.uniform1i(P.splat.u.uTarget, bindTex(0, dye.read.tex));
    gl.uniform1f(P.splat.u.uAspect, aspect);
    gl.uniform2f(P.splat.u.uPoint, x, y);
    gl.uniform3f(P.splat.u.uColor, col[0] * 0.95, col[1] * 0.95, col[2] * 0.95);
    gl.uniform1f(P.splat.u.uRadius, 0.0028);
    blit(dye.write, P.splat);
    dye.swap();
  }

  function stepGpu(dt) {
    // 1. Curl
    gl.useProgram(P.curl.p);
    gl.uniform2f(P.curl.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.curl.u.uVelocity, bindTex(0, velocity.read.tex));
    blit(curlFbo, P.curl);

    // 2. Vorticity confinement
    gl.useProgram(P.vorticity.p);
    gl.uniform2f(P.vorticity.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.vorticity.u.uVelocity, bindTex(0, velocity.read.tex));
    gl.uniform1i(P.vorticity.u.uCurl, bindTex(1, curlFbo.tex));
    gl.uniform1f(P.vorticity.u.uCurlAmt, 28.0);
    gl.uniform1f(P.vorticity.u.uDt, dt);
    blit(velocity.write, P.vorticity);
    velocity.swap();

    // 3. Divergence
    gl.useProgram(P.div.p);
    gl.uniform2f(P.div.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.div.u.uVelocity, bindTex(0, velocity.read.tex));
    blit(divergence, P.div);

    // 4. Pressure Jacobi solver (18 iterations on GPU!)
    gl.useProgram(P.pressure.p);
    gl.uniform2f(P.pressure.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.pressure.u.uDivergence, bindTex(1, divergence.tex));
    for (let i = 0; i < 18; i++) {
      gl.uniform1i(P.pressure.u.uPressure, bindTex(0, pressure.read.tex));
      blit(pressure.write, P.pressure);
      pressure.swap();
    }

    // 5. Subtract pressure gradient
    gl.useProgram(P.gradSub.p);
    gl.uniform2f(P.gradSub.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.gradSub.u.uPressure, bindTex(0, pressure.read.tex));
    gl.uniform1i(P.gradSub.u.uVelocity, bindTex(1, velocity.read.tex));
    blit(velocity.write, P.gradSub);
    velocity.swap();

    // 6. Advect velocity
    gl.useProgram(P.advect.p);
    gl.uniform2f(P.advect.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.advect.u.uVelocity, bindTex(0, velocity.read.tex));
    gl.uniform1i(P.advect.u.uSource, bindTex(1, velocity.read.tex));
    gl.uniform1f(P.advect.u.uDt, dt);
    gl.uniform1f(P.advect.u.uDissipation, 0.28);
    blit(velocity.write, P.advect);
    velocity.swap();

    // 7. Advect HD Dye
    gl.useProgram(P.advect.p);
    gl.uniform2f(P.advect.u.uTexel, velocity.tx, velocity.ty);
    gl.uniform1i(P.advect.u.uVelocity, bindTex(0, velocity.read.tex));
    gl.uniform1i(P.advect.u.uSource, bindTex(1, dye.read.tex));
    gl.uniform1f(P.advect.u.uDt, dt);
    gl.uniform1f(P.advect.u.uDissipation, 0.45);
    blit(dye.write, P.advect);
    dye.swap();
  }

  function display() {
    gl.useProgram(P.display.p);
    gl.uniform1i(P.display.u.uDye, bindTex(0, dye.read.tex));
    gl.uniform2f(P.display.u.uTexel, dye.tx, dye.ty);
    blit(null, P.display);
  }

  function injectHdBurst() {
    splat(0.24, 0.50, 920, 320, PALETTE[0]);
    splat(0.76, 0.50, -920, -320, PALETTE[1]);
    splat(0.50, 0.24, 240, 820, PALETTE[2]);
    splat(0.50, 0.76, -240, -820, PALETTE[3]);
    kick();
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    display();
  }

  let lx = null, ly = null;
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(r.width, 1);
    const ny = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
    if (lx !== null) {
      const dx = (nx - lx) * 4800;
      const dy = (ny - ly) * 4800;
      if (Math.hypot(dx, dy) > 12) splat(nx, ny, dx, dy);
    }
    lx = nx; ly = ny;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { lx = ly = null; });

  let visible = false, rafId = 0, prev = 0, seeded = false;

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.025) : 1 / 60;
    prev = now;
    stepGpu(dt);
    display();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  document.getElementById('fhd-splat-btn')?.addEventListener('click', injectHdBurst);
  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !seeded) { seeded = true; injectHdBurst(); }
    kick();
  }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return { injectHdBurst };
}
