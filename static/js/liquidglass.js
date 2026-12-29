// ============================================================================
// EmEF Production 3D Liquid Glass Frame (NO white glare · NO Z-plane clipping)
// WebGL2 Rounded-SDF curved glass bevel + spring 3D tilt + press-drag command.
// Strictly on-demand GPU rendering (0 FPS when stationary) & split-pane safe.
// Short clicks still cleanly open the full-resolution Lightbox.
// ============================================================================

const VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uRadius;
uniform float uPress;
uniform float uHover;
uniform float uTime;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 px = (vUv - 0.5) * uRes;
  vec2 halfSize = uRes * 0.5 - vec2(1.0);
  float r = clamp(uRadius, 0.0, min(halfSize.x, halfSize.y) - 1.0);

  float d = sdRoundedBox(px, halfSize, r);
  float mask = 1.0 - smoothstep(-1.25, 1.25, d);
  if (mask <= 0.001) discard;

  vec2 eps = vec2(2.0, 0.0);
  vec2 grad = vec2(
    sdRoundedBox(px + eps.xy, halfSize, r) - sdRoundedBox(px - eps.xy, halfSize, r),
    sdRoundedBox(px + eps.yx, halfSize, r) - sdRoundedBox(px - eps.yx, halfSize, r)
  );
  float gLen = length(grad);
  vec2 edgeDir = gLen > 0.0001 ? grad / gLen : vec2(0.0);

  // Curved optical bevel strictly along outer glass rim (interior stays 100% razor-sharp)
  float bevelW = 22.0;
  float edgeDepth = clamp(-d / bevelW, 0.0, 1.0);
  float rimFactor = pow(1.0 - edgeDepth, 2.5);

  // Subtle concentric liquid wave ONLY while actively holding/dragging
  vec2 mPx = (uMouse - 0.5) * uRes;
  vec2 toC = px - mPx;
  float distC = length(toC);
  vec2 cDir = distC > 0.001 ? toC / distC : vec2(0.0);
  float ripple = sin(distC * 0.068 - uTime * 6.2) * exp(-distC * 0.011) * 0.0045 * uPress;

  // Gentle internal depth parallax + edge liquid lens refraction (rich inside glass, zero layout collision)
  vec2 parallax = (uMouse - 0.5) * (-0.022 * uHover - 0.014 * uPress);
  vec2 refractUv = vUv + parallax - edgeDir * rimFactor * 0.024 + cDir * ripple;

  // Minimal optical dispersion strictly on the curved bevel edge
  float disp = rimFactor * 0.0028;
  vec2 uvR = clamp(refractUv + edgeDir * disp, vec2(0.002), vec2(0.998));
  vec2 uvG = clamp(refractUv, vec2(0.002), vec2(0.998));
  vec2 uvB = clamp(refractUv - edgeDir * disp, vec2(0.002), vec2(0.998));

  vec3 col = vec3(
    texture(uTex, vec2(uvR.x, 1.0 - uvR.y)).r,
    texture(uTex, vec2(uvG.x, 1.0 - uvG.y)).g,
    texture(uTex, vec2(uvB.x, 1.0 - uvB.y)).b
  );

  // ZERO milky white face glare! Only a crisp 2.5px glass rim hairline along outer edge
  float thinRim = smoothstep(-2.8, -0.4, d) * mask;
  float rimDir = 0.35 + 0.65 * clamp(dot(edgeDir, normalize(vec2(uMouse.x - 0.5, uMouse.y - 0.5) + vec2(-0.2, 0.3))), 0.0, 1.0);
  col += vec3(0.68, 0.84, 1.0) * thinRim * (0.18 + 0.28 * rimDir);

  fragColor = vec4(col, mask);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('lg err');
  return s;
}

function attachHost(host, state) {
  const trigger = host.querySelector('.zoom-trigger');
  const img = trigger ? trigger.querySelector('img') : null;
  if (!trigger || !img) return { setMotion() {} };

  const canvas = document.createElement('canvas');
  canvas.className = 'lg-gl-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  trigger.appendChild(canvas);

  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) {
    canvas.remove();
    return { setMotion() {} };
  }

  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('lg link');
  } catch (_) {
    canvas.remove();
    return { setMotion() {} };
  }

  const vao = gl.createVertexArray();
  const u = {
    tex: gl.getUniformLocation(prog, 'uTex'),
    res: gl.getUniformLocation(prog, 'uRes'),
    mouse: gl.getUniformLocation(prog, 'uMouse'),
    radius: gl.getUniformLocation(prog, 'uRadius'),
    press: gl.getUniformLocation(prog, 'uPress'),
    hover: gl.getUniformLocation(prog, 'uHover'),
    time: gl.getUniformLocation(prog, 'uTime'),
  };

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const radiusCss = Number(host.dataset.lgRadius || 12);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let ready = false;
  let visible = false;
  let rafId = 0;
  let t0 = performance.now();

  let mx = 0.5, my = 0.5, tmx = 0.5, tmy = 0.5;
  let hover = 0, tHover = 0, press = 0, tPress = 0;
  let tx = 0, ty = 0, ttx = 0, tty = 0;
  let rx = 0, ry = 0, trx = 0, try_ = 0;
  let dragging = false, startX = 0, startY = 0, movedPx = 0;

  function uploadTex() {
    if (!img.complete || img.naturalWidth === 0) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    ready = true;
    host.classList.add('is-gl-active');
    resize();
  }

  // Use clientWidth/clientHeight (untransformed layout box) so 3D tilt never shrinks the canvas!
  function resize() {
    const cw = trigger.clientWidth;
    const ch = trigger.clientHeight;
    if (cw < 10 || ch < 10) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(cw * dpr);
    const h = Math.round(ch * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    render(performance.now());
  }

  function render(now) {
    if (!ready || !state.motion) return;
    if (canvas.width < 2 || canvas.height < 2) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.tex, 0);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.mouse, mx, my);
    gl.uniform1f(u.radius, radiusCss * dpr);
    gl.uniform1f(u.press, press);
    gl.uniform1f(u.hover, hover);
    gl.uniform1f(u.time, (now - t0) * 0.001);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function step(now) {
    rafId = 0;
    if (!visible || !state.motion) return;
    mx += (tmx - mx) * 0.18;
    my += (tmy - my) * 0.18;
    hover += (tHover - hover) * 0.16;
    press += (tPress - press) * 0.2;
    tx += (ttx - tx) * 0.22;
    ty += (tty - ty) * 0.22;
    rx += (trx - rx) * 0.18;
    ry += (try_ - ry) * 0.18;

    const sc = 1 + press * 0.018;
    const isNeutral =
      !dragging &&
      Math.abs(tx) < 0.08 &&
      Math.abs(ty) < 0.08 &&
      Math.abs(rx) < 0.04 &&
      Math.abs(ry) < 0.04 &&
      press < 0.005;

    // Perspective directly on trigger (transparent flat parent) -> ZERO Z-plane clipping & ZERO black shell behind!
    trigger.style.transform = isNeutral
      ? ''
      : `perspective(1050px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;

    render(now);

    // Strictly on-demand: stop rAF immediately (0% GPU) once settled!
    const needsNext =
      dragging ||
      Math.abs(tmx - mx) > 0.0015 ||
      Math.abs(tmy - my) > 0.0015 ||
      Math.abs(tHover - hover) > 0.006 ||
      Math.abs(tPress - press) > 0.006 ||
      Math.abs(ttx - tx) > 0.12 ||
      Math.abs(tty - ty) > 0.12 ||
      Math.abs(trx - rx) > 0.04 ||
      Math.abs(try_ - ry) > 0.04;

    if (needsNext) {
      rafId = requestAnimationFrame(step);
    }
  }

  function wake() {
    if (!visible || !state.motion) return;
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  trigger.addEventListener('pointermove', (e) => {
    if (!state.motion) return;
    const r = host.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(r.width, 1)));
    const ny = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / Math.max(r.height, 1)));
    tmx = nx; tmy = ny; tHover = 1;

    if (dragging) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      movedPx = Math.max(movedPx, Math.hypot(dx, dy));
      // Keep physical shift tightly inside column gutter so card NEVER overlaps adjacent copy!
      ttx = Math.max(-8, Math.min(8, dx * 0.14));
      tty = Math.max(-7, Math.min(7, dy * 0.14));
      try_ = Math.max(-13, Math.min(13, (nx - 0.5) * 14 + dx * 0.045));
      trx = Math.max(-11, Math.min(11, (ny - 0.5) * 12 - dy * 0.045));
    } else {
      try_ = (nx - 0.5) * 9.5;
      trx = (ny - 0.5) * 8.0;
      ttx = (nx - 0.5) * 2.5;
      tty = (0.5 - ny) * 2.2;
    }
    wake();
  });

  trigger.addEventListener('pointerdown', (e) => {
    if (!state.motion || (e.button !== 0 && e.pointerType === 'mouse')) return;
    dragging = true;
    movedPx = 0;
    startX = e.clientX;
    startY = e.clientY;
    tPress = 1;
    host.classList.add('is-grabbed');
    // Prevent mouse drag from leaving a floating focus ring (keyboard Tab focus stays 100% intact)
    if (e.pointerType === 'mouse') trigger.blur();
    wake();
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    tPress = 0;
    ttx = 0; tty = 0;
    trx = 0; try_ = 0;
    host.classList.remove('is-grabbed');
    if (movedPx >= 7) trigger.blur();
    wake();
  }

  window.addEventListener('pointerup', endDrag, { passive: true });
  trigger.addEventListener('pointerleave', () => {
    if (!dragging) {
      tHover = 0; trx = 0; try_ = 0; ttx = 0; tty = 0; tmx = 0.5; tmy = 0.5;
      wake();
    }
  });

  // Short clicks open full-resolution Lightbox; intentional drags do not
  trigger.addEventListener('click', (e) => {
    if (movedPx >= 7) {
      e.preventDefault();
      e.stopImmediatePropagation();
      movedPx = 0;
    }
  }, true);

  if (img.complete) uploadTex();
  else img.addEventListener('load', uploadTex, { once: true });

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  ro.observe(trigger);

  new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? false;
    if (visible && ready) resize();
    else if (!visible && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }, { threshold: 0.04 }).observe(host);

  return {
    setMotion(on) {
      if (!on) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        trigger.style.transform = '';
      } else if (ready) {
        resize();
      }
    },
  };
}

export function initLiquidGlassFrames(state) {
  const hosts = Array.from(document.querySelectorAll('[data-liquid-glass]'));
  const finePointer =
    window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches ||
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hosts.length || !finePointer) return { setMotion() {} };

  // Lazy-attach WebGL2 per host only when scrolled near viewport (keeps initial GPU contexts <= 2!)
  const ctrls = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !ctrls.has(entry.target)) {
        ctrls.set(entry.target, attachHost(entry.target, state));
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '300px 0px' });
  hosts.forEach((h) => io.observe(h));

  return {
    setMotion(on) {
      ctrls.forEach((c) => c.setMotion(on));
    },
  };
}
