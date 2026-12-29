// ============================================================================
// Batch 5 Exp 01: 3D Liquid Glass Image (Adjustable Radius + Cursor Command)
// WebGL2 Rounded-SDF Liquid Glass Refraction + Spring 3D Tilt + Press-Drag
// ============================================================================

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uTexSize;
uniform vec2 uMouse;      // 0..1 normalized over glass slab
uniform vec2 uVel;        // drag / hover velocity
uniform float uRadius;    // border radius in CSS pixels mapped to canvas
uniform float uGlass;     // 0..1 liquid refraction strength
uniform float uPress;     // 0..1 press/hold intensity
uniform float uTime;
uniform float uHover;     // 0..1 hover presence

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec2 coverUv(vec2 uv, vec2 boxSize, vec2 texSize) {
  float boxAspect = boxSize.x / max(boxSize.y, 1.0);
  float texAspect = texSize.x / max(texSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (boxAspect > texAspect) {
    scale.y = texAspect / boxAspect;
  } else {
    scale.x = boxAspect / texAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 px = (vUv - 0.5) * uRes;
  vec2 halfSize = uRes * 0.5 - vec2(1.5);
  float maxR = min(halfSize.x, halfSize.y) - 1.0;
  float r = clamp(uRadius, 0.0, maxR);

  float d = sdRoundedBox(px, halfSize, r);
  float aa = 1.35;
  float mask = 1.0 - smoothstep(-aa, aa, d);
  if (mask <= 0.001) discard;

  // Approximate outward SDF gradient for curved liquid-glass bevel normal
  vec2 eps = vec2(2.0, 0.0);
  vec2 grad = vec2(
    sdRoundedBox(px + eps.xy, halfSize, r) - sdRoundedBox(px - eps.xy, halfSize, r),
    sdRoundedBox(px + eps.yx, halfSize, r) - sdRoundedBox(px - eps.yx, halfSize, r)
  );
  float gLen = length(grad);
  vec2 edgeDir = gLen > 0.0001 ? grad / gLen : vec2(0.0);

  // Curved glass bezel thickness scales gently with radius & glass strength
  float bevelW = mix(18.0, 48.0, clamp(r / 80.0, 0.0, 1.0)) * (0.55 + 0.55 * uGlass);
  float edgeDepth = clamp(-d / max(bevelW, 1.0), 0.0, 1.0);
  float rimFactor = pow(1.0 - edgeDepth, 2.2);

  // Cursor lens & liquid ripple when hovering or holding/dragging
  vec2 mPx = (uMouse - 0.5) * uRes;
  vec2 toCursor = px - mPx;
  float distCursor = length(toCursor);
  float lensRadius = mix(140.0, 210.0, uPress);
  float lensFalloff = exp(-(distCursor * distCursor) / (lensRadius * lensRadius));
  vec2 cursorDir = distCursor > 0.001 ? toCursor / distCursor : vec2(0.0);

  // Subtle concentric liquid glass wave during hold/drag
  float ripple = sin(distCursor * 0.065 - uTime * 6.5) * exp(-distCursor * 0.008) * (0.006 * uPress + length(uVel) * 0.004);

  // Internal 3D parallax offset (gives real depth behind the glass surface)
  vec2 parallax = (uMouse - 0.5) * (-0.022 * (0.45 + 0.55 * uGlass)) - uVel * 0.006;

  // Liquid rim refraction bends image inward like thick convex crystal
  vec2 rimRefract = -edgeDir * rimFactor * (0.048 * uGlass);
  // Cursor liquid dome lens magnification + ripple
  vec2 lensRefract = -cursorDir * lensFalloff * (0.016 * uGlass * (0.4 + 0.9 * uPress)) + cursorDir * ripple * uGlass;

  vec2 baseUv = coverUv(vUv, uRes, uTexSize) + parallax;
  vec2 sampleUv = baseUv + rimRefract + lensRefract;

  // Subtle RGB chromatic dispersion concentrated on the curved glass rim & press lens
  float dispAmt = (rimFactor * 0.0065 + lensFalloff * 0.0032 * uPress) * uGlass;
  vec2 dispVec = (edgeDir * rimFactor + cursorDir * lensFalloff * uPress);

  vec2 uvR = clamp(sampleUv + dispVec * dispAmt, vec2(0.002), vec2(0.998));
  vec2 uvG = clamp(sampleUv, vec2(0.002), vec2(0.998));
  vec2 uvB = clamp(sampleUv - dispVec * dispAmt, vec2(0.002), vec2(0.998));

  float cr = texture(uTex, vec2(uvR.x, 1.0 - uvR.y)).r;
  float cg = texture(uTex, vec2(uvG.x, 1.0 - uvG.y)).g;
  float cb = texture(uTex, vec2(uvB.x, 1.0 - uvB.y)).b;
  vec3 col = vec3(cr, cg, cb);

  // Liquid glass interior clarity + cool optical tint on the curved edge
  vec3 glassTint = vec3(0.76, 0.88, 1.0);
  col = mix(col, col * glassTint + vec3(0.04, 0.08, 0.16), rimFactor * 0.32 * uGlass);

  // 3D surface normal combining curved rim & gentle cursor dome
  vec3 N = normalize(vec3(
    edgeDir.x * rimFactor * 1.15 + cursorDir.x * lensFalloff * 0.35 * uGlass,
    edgeDir.y * rimFactor * 1.15 + cursorDir.y * lensFalloff * 0.35 * uGlass,
    1.0
  ));

  // Dynamic cursor key light + top-left studio rim light
  vec3 L1 = normalize(vec3((uMouse.x - 0.5) * 2.2, (uMouse.y - 0.5) * 2.2, 0.85));
  vec3 L2 = normalize(vec3(-0.65, 0.78, 0.65));
  vec3 V = vec3(0.0, 0.0, 1.0);

  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);

  float spec1 = pow(max(dot(N, H1), 0.0), 42.0) * (0.35 + 0.55 * uHover + 0.35 * uPress);
  float spec2 = pow(max(dot(N, H2), 0.0), 24.0) * 0.32;

  // Glossy liquid sheen sweep across the glass face
  float sheen = exp(-pow(dot(vUv - uMouse, vec2(0.7, 0.7)) * 2.8, 2.0)) * 0.14 * uGlass * (0.4 + 0.6 * uHover);

  // Razor-sharp Fresnel liquid rim highlight (Apple Liquid Glass signature)
  float outerStroke = smoothstep(-5.5, -0.4, d) * mask;
  float innerBevelLight = smoothstep(-14.0, -2.5, d) * (1.0 - smoothstep(-2.5, -0.2, d));
  float rimAngleLight = 0.42 + 0.58 * clamp(dot(edgeDir, normalize(vec2(uMouse.x - 0.5, uMouse.y - 0.5) + vec2(-0.2, 0.35))), 0.0, 1.0);

  col += vec3(0.95, 0.98, 1.0) * (spec1 * 0.65 + spec2 * 0.45 + sheen) * uGlass;
  col += vec3(0.92, 0.97, 1.0) * outerStroke * (0.38 + 0.52 * rimAngleLight) * (0.45 + 0.55 * uGlass);
  col += vec3(0.55, 0.78, 1.0) * innerBevelLight * (0.18 + 0.28 * rimAngleLight) * uGlass;

  // Subtle dark contact rim at very outer pixel for crisp edge contrast on Sand background
  float darkLine = smoothstep(-1.4, 0.0, d) * 0.22;
  col = mix(col, vec3(0.03, 0.09, 0.24), darkLine);

  fragColor = vec4(col, mask);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'Liquid glass shader compile failed');
  }
  return s;
}

export function initLiquidGlass(state) {
  const stage = document.getElementById('lg-stage');
  const card = document.getElementById('lg-card');
  const canvas = document.getElementById('lg-canvas');
  const shadowEl = document.getElementById('lg-shadow');
  const radiusInput = document.getElementById('lg-radius');
  const radiusVal = document.getElementById('lg-radius-val');
  const glassInput = document.getElementById('lg-strength');
  const glassVal = document.getElementById('lg-strength-val');
  const statusEl = document.getElementById('lg-status');
  const resetBtn = document.getElementById('lg-reset-btn');
  const imgBtns = Array.from(document.querySelectorAll('[data-lg-img]'));
  const modeBtns = Array.from(document.querySelectorAll('[data-lg-mode]'));

  if (!stage || !card || !canvas) return { setMotion() {} };

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return { setMotion() {} };

  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'Link error');
    }
  } catch (err) {
    console.warn('[LiquidGlass]', err);
    return { setMotion() {} };
  }

  const vao = gl.createVertexArray();
  const u = {
    tex: gl.getUniformLocation(prog, 'uTex'),
    res: gl.getUniformLocation(prog, 'uRes'),
    texSize: gl.getUniformLocation(prog, 'uTexSize'),
    mouse: gl.getUniformLocation(prog, 'uMouse'),
    vel: gl.getUniformLocation(prog, 'uVel'),
    radius: gl.getUniformLocation(prog, 'uRadius'),
    glass: gl.getUniformLocation(prog, 'uGlass'),
    press: gl.getUniformLocation(prog, 'uPress'),
    time: gl.getUniformLocation(prog, 'uTime'),
    hover: gl.getUniformLocation(prog, 'uHover'),
  };

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let texW = 1600;
  let texH = 1029;
  let texReady = false;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let radiusCss = Number(radiusInput?.value || 34);
  let glassStrength = Number(glassInput?.value || 82) / 100;
  let followMode = 'elastic'; // 'elastic' | 'free'

  // Spring physics state
  let mx = 0.5, my = 0.5;
  let tmx = 0.5, tmy = 0.5;
  let hover = 0, tHover = 0;
  let press = 0, tPress = 0;

  let tx = 0, ty = 0, ttx = 0, tty = 0;
  let baseTx = 0, baseTy = 0;
  let vx = 0, vy = 0;
  let rx = 0, ry = 0, rz = 0;
  let trx = 0, try_ = 0, trz = 0;
  let scale = 1, tScale = 1;

  let dragging = false;
  let dragStartX = 0, dragStartY = 0;
  let dragOriginX = 0, dragOriginY = 0;
  let lastPtrX = 0, lastPtrY = 0;
  let velX = 0, velY = 0;

  let visible = true;
  let rafId = 0;
  let t0 = performance.now();

  function loadImage(src) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      texW = img.naturalWidth || 1600;
      texH = img.naturalHeight || 1029;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      texReady = true;
      renderFrame(performance.now());
    };
    img.src = src;
  }

  function resize() {
    const rect = card.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    if (shadowEl) shadowEl.style.borderRadius = `${radiusCss}px`;
    renderFrame(performance.now());
  }

  function updateStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function applyCardTransform() {
    card.style.transform =
      `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) ` +
      `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) ` +
      `scale(${scale.toFixed(4)})`;

    if (shadowEl) {
      const shX = tx * 0.85 - ry * 1.4;
      const shY = ty * 0.85 + 22 + rx * 1.2 + press * 14;
      const shScale = 0.94 + press * 0.04;
      shadowEl.style.transform = `translate3d(${shX.toFixed(2)}px, ${shY.toFixed(2)}px, 0) scale(${shScale.toFixed(3)})`;
      shadowEl.style.opacity = (0.34 + hover * 0.12 + press * 0.18).toFixed(3);
      shadowEl.style.borderRadius = `${radiusCss}px`;
    }
  }

  function renderFrame(now) {
    if (!texReady) return;
    const elapsed = (now - t0) * 0.001;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.tex, 0);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.texSize, texW, texH);
    gl.uniform2f(u.mouse, mx, my);
    gl.uniform2f(u.vel, velX, velY);
    gl.uniform1f(u.radius, radiusCss * dpr);
    gl.uniform1f(u.glass, glassStrength);
    gl.uniform1f(u.press, press);
    gl.uniform1f(u.time, elapsed);
    gl.uniform1f(u.hover, hover);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function step(now) {
    rafId = 0;
    if (!visible) return;
    state.tickFps(now);

    const k = state.motion ? 0.14 : 0.35;
    mx += (tmx - mx) * 0.18;
    my += (tmy - my) * 0.18;
    hover += (tHover - hover) * 0.12;
    press += (tPress - press) * 0.18;

    // Springy position follow
    const ax = (ttx - tx) * (dragging ? 0.24 : 0.13);
    const ay = (tty - ty) * (dragging ? 0.24 : 0.13);
    vx = (vx + ax) * (dragging ? 0.64 : 0.72);
    vy = (vy + ay) * (dragging ? 0.64 : 0.72);
    tx += vx;
    ty += vy;

    // Dynamic velocity-assisted 3D tilt when held & commanded
    const dynRy = dragging ? Math.max(-22, Math.min(22, vx * 0.85 + try_)) : try_;
    const dynRx = dragging ? Math.max(-18, Math.min(18, -vy * 0.75 + trx)) : trx;
    const dynRz = dragging ? Math.max(-8, Math.min(8, vx * 0.24)) : trz;

    rx += (dynRx - rx) * k;
    ry += (dynRy - ry) * k;
    rz += (dynRz - rz) * k;
    scale += (tScale - scale) * 0.16;

    velX *= 0.86;
    velY *= 0.86;

    applyCardTransform();
    renderFrame(now);

    const moving =
      dragging ||
      hover > 0.01 ||
      press > 0.01 ||
      Math.abs(tx - ttx) > 0.15 ||
      Math.abs(ty - tty) > 0.15 ||
      Math.abs(vx) > 0.08 ||
      Math.abs(vy) > 0.08 ||
      Math.abs(rx - dynRx) > 0.05 ||
      Math.abs(ry - dynRy) > 0.05;

    if (moving && state.motion) {
      rafId = requestAnimationFrame(step);
    }
  }

  function wake() {
    if (!visible) return;
    if (!state.motion) {
      tx = ttx; ty = tty; rx = 0; ry = 0; rz = 0; scale = 1;
      mx = tmx; my = tmy; press = tPress; hover = tHover;
      applyCardTransform();
      renderFrame(performance.now());
      return;
    }
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  function updateLocalMouse(clientX, clientY) {
    const rect = card.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
    const ny = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / Math.max(rect.height, 1)));
    tmx = nx;
    tmy = ny;
    return { nx, ny };
  }

  stage.addEventListener('pointermove', (e) => {
    const { nx, ny } = updateLocalMouse(e.clientX, e.clientY);
    tHover = 1;

    if (dragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      const maxX = Math.min(160, stage.clientWidth * 0.22);
      const maxY = Math.min(72, stage.clientHeight * 0.18);
      ttx = Math.max(-maxX, Math.min(maxX, dragOriginX + dx * 0.78));
      tty = Math.max(-maxY, Math.min(maxY, dragOriginY + dy * 0.78));

      velX = Math.max(-3, Math.min(3, (e.clientX - lastPtrX) * 0.12));
      velY = Math.max(-3, Math.min(3, -(e.clientY - lastPtrY) * 0.12));
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;

      try_ = (nx - 0.5) * 20;
      trx = (ny - 0.5) * 16;
      updateStatus(`Klik Tahan Aktif · Posisi (${Math.round(ttx)}px, ${Math.round(tty)}px)`);
    } else {
      // Gentle magnetic hover tilt & micro-follow
      try_ = (nx - 0.5) * 15;
      trx = (ny - 0.5) * 12;
      ttx = baseTx + (nx - 0.5) * 18;
      tty = baseTy + (0.5 - ny) * 12;
      velX = (e.clientX - lastPtrX) * 0.04;
      velY = -(e.clientY - lastPtrY) * 0.04;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
    }
    wake();
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    tPress = 1;
    tScale = 1.038;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragOriginX = baseTx;
    dragOriginY = baseTy;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    updateLocalMouse(e.clientX, e.clientY);
    card.classList.add('is-grabbed');
    try { stage.setPointerCapture?.(e.pointerId); } catch (_) {}
    updateStatus('Klik Tahan Aktif · Geser untuk menggerakkan kaca 3D');
    wake();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    tPress = 0;
    tScale = 1;
    card.classList.remove('is-grabbed');
    try {
      if (e && stage.hasPointerCapture?.(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    } catch (_) {}
    if (followMode === 'free') {
      baseTx = ttx;
      baseTy = tty;
      updateStatus(`Posisi Dikunci (${Math.round(baseTx)}px, ${Math.round(baseTy)}px) · Klik Reset untuk kembali`);
    } else {
      baseTx = 0;
      baseTy = 0;
      ttx = 0;
      tty = 0;
      updateStatus('Radius & Liquid Glass siap · Hover atau klik tahan + geser gambar');
    }
    wake();
  }

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', () => {
    if (!dragging) {
      tHover = 0;
      tmx = 0.5;
      tmy = 0.5;
      trx = 0;
      try_ = 0;
      trz = 0;
      ttx = baseTx;
      tty = baseTy;
      wake();
    }
  });

  radiusInput?.addEventListener('input', () => {
    radiusCss = Number(radiusInput.value);
    if (radiusVal) radiusVal.textContent = `${radiusCss}px`;
    if (shadowEl) shadowEl.style.borderRadius = `${radiusCss}px`;
    renderFrame(performance.now());
  });

  glassInput?.addEventListener('input', () => {
    const pct = Number(glassInput.value);
    glassStrength = pct / 100;
    if (glassVal) glassVal.textContent = `${pct}%`;
    renderFrame(performance.now());
  });

  imgBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      imgBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      loadImage(btn.dataset.lgImg);
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      followMode = btn.dataset.lgMode;
      modeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (followMode === 'elastic') {
        baseTx = 0; baseTy = 0; ttx = 0; tty = 0;
        wake();
      }
      updateStatus(
        followMode === 'free'
          ? 'Mode Bebas · Klik tahan & geser untuk memindahkan kaca ke posisi pilihanmu'
          : 'Mode Elastis · Klik tahan & tarik, lalu lepaskan untuk pantulan pegas halus'
      );
    });
  });

  resetBtn?.addEventListener('click', () => {
    baseTx = 0; baseTy = 0; ttx = 0; tty = 0;
    trx = 0; try_ = 0; trz = 0;
    updateStatus('Posisi direset ke tengah · Hover atau klik tahan untuk menggerakkan');
    wake();
  });

  const ro = new ResizeObserver(resize);
  ro.observe(card);

  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) wake();
    else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }, { threshold: 0.02 });
  io.observe(stage);

  loadImage('img/motiq-detect-frame.webp');
  resize();

  return {
    setMotion(on) {
      if (!on && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      wake();
    },
  };
}
