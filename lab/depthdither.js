// ============================================================================
// BATCH 4 · 03. 3D DEPTH-MAP PARALLAX + BAYER DITHER + HALFTONE LENS (WebGL2)
// 4 switchable modes:
//   0 = 3D Depth-Map Parallax (displacement by procedural foreground depth)
//   1 = Ordered 4x4 Bayer Dithering (Cobalt/Sand editorial print + color lens)
//   2 = Halftone Magazine Dots (rotated luminance dots + color cursor lens)
//   3 = Inspect Grayscale Depth Map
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

uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uMouse;      // 0..1 normalized cursor
uniform float uMouseOn;
uniform int uMode;

in vec2 vUv;
out vec4 outColor;

// Synthesize a clean multi-plane depth map for the Motiq screenshot:
// central anime character viewport closer (0.95), timeline mid (0.55), sidebars far (0.18).
float depthAt(vec2 uv) {
  vec3 c = texture(uTex, uv).rgb;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // Central character & viewport ellipse
  vec2 dSubj = (uv - vec2(0.45, 0.55)) * vec2(2.6, 2.2);
  float subj = exp(-dot(dSubj, dSubj) * 1.35);
  // Bottom timeline bar slightly forward
  float timeline = smoothstep(0.28, 0.16, uv.y) * smoothstep(0.16, 0.24, uv.x) * smoothstep(0.82, 0.72, uv.x) * 0.45;
  return clamp(0.16 + subj * 0.68 + luma * 0.22 + timeline, 0.0, 1.0);
}

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  int idx = y * 4 + x;
  // Classic 4x4 ordered Bayer threshold matrix (0..15 / 16)
  float m[16] = float[16](
     0.0,  8.0,  2.0, 10.0,
    12.0,  4.0, 14.0,  6.0,
     3.0, 11.0,  1.0,  9.0,
    15.0,  7.0, 13.0,  5.0
  );
  return (m[idx] + 0.5) / 16.0;
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);

  if (uMode == 3) {
    float d = depthAt(vUv);
    outColor = vec4(vec3(d), 1.0);
    return;
  }

  if (uMode == 0) {
    // 3D Depth-Map Parallax: foreground pixels shift more than background pixels
    vec2 mOffset = (uMouse - 0.5) * uMouseOn;
    float d0 = depthAt(vUv);
    // 2-step iterative parallax lookup for cleaner edge separation
    vec2 uv1 = clamp(vUv + mOffset * (d0 - 0.45) * 0.052, 0.003, 0.997);
    float d1 = depthAt(uv1);
    vec2 uv2 = clamp(vUv + mOffset * (d1 - 0.45) * 0.052, 0.003, 0.997);
    vec3 col = texture(uTex, uv2).rgb;
    // Subtle directional rim lift on foreground plane
    col += vec3(0.05, 0.08, 0.14) * smoothstep(0.6, 0.95, d1) * length(mOffset) * 0.8;
    outColor = vec4(col, 1.0);
    return;
  }

  vec3 orig = texture(uTex, vUv).rgb;
  float luma = dot(orig, vec3(0.2126, 0.7152, 0.0722));
  vec3 inkCol = vec3(0.024, 0.169, 0.541);   // EmEF Cobalt #062B8A
  vec3 sandCol = vec3(0.925, 0.894, 0.835);  // EmEF Sand #ECE4D5

  vec3 stylized;
  if (uMode == 1) {
    // Ordered 4x4 Bayer Dithering (2-pixel crisp retro print cells)
    float thr = bayer4(floor(gl_FragCoord.xy / 2.0));
    float bit = step(thr, pow(luma, 0.82));
    stylized = mix(inkCol, sandCol, bit);
  } else {
    // Rotated Print Halftone Dots
    float cell = 6.5;
    mat2 rot = mat2(0.883, -0.469, 0.469, 0.883);
    vec2 gp = rot * gl_FragCoord.xy / cell;
    vec2 cellUv = fract(gp) - 0.5;
    float dotR = sqrt(clamp(1.0 - pow(luma, 0.85), 0.0, 1.0)) * 0.62;
    float mask = 1.0 - smoothstep(dotR - 0.08, dotR + 0.08, length(cellUv));
    stylized = mix(sandCol, inkCol, mask);
  }

  // Smooth circular full-color reveal lens around pointer
  vec2 delta = (vUv - uMouse) * vec2(aspect, 1.0);
  float dist = length(delta);
  float lens = (1.0 - smoothstep(0.15, 0.24, dist)) * uMouseOn;
  float ring = smoothstep(0.245, 0.235, dist) * smoothstep(0.225, 0.235, dist) * uMouseOn;

  vec3 col = mix(stylized, orig, lens) + vec3(0.96, 0.94, 0.88) * ring * 0.65;
  outColor = vec4(col, 1.0);
}
`;

const MODE_LABELS = [
  'Gerakkan mouse di gambar · Mode: 3D Depth-Map Parallax',
  'Gerakkan mouse untuk membuka lensa warna · Mode: Bayer Dither (Cobalt/Sand)',
  'Gerakkan mouse untuk membuka lensa warna · Mode: Halftone Print Dots',
  'Inspeksi Peta Kedalaman (Terang = Depan, Gelap = Belakang)',
];

export function initDepthDither(stage, canvas, motion, sfx, hooks = {}) {
  if (!stage || !canvas) return null;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const mk = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('DepthDither shader error:', gl.getShaderInfoLog(sh));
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
    ['uTex', 'uRes', 'uMouse', 'uMouseOn', 'uMode'].map((k) => [k, gl.getUniformLocation(prog, k)])
  );

  const tex = gl.createTexture();
  let texReady = false;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    texReady = true;
    render();
    kick();
  };
  img.src = 'img/motiq-detect-frame.webp';

  let mode = 0;
  let w = 1, h = 1;
  let visible = false, rafId = 0, prev = 0, clock = 0;
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0.7, targetOn: 0.7, hovering: false };

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.round(r.width * dpr);
    h = Math.round(r.height * dpr);
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    if (texReady) render();
  }

  function render() {
    if (!texReady) return;
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.uTex, 0);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    gl.uniform1f(u.uMouseOn, mouse.on);
    gl.uniform1i(u.uMode, mode);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function tick(now) {
    rafId = 0;
    if (!visible || !texReady || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    clock += dt;

    if (!mouse.hovering) {
      // Gentle idle showcase sway so user immediately sees 3D depth / moving lens
      mouse.tx = 0.5 + Math.sin(clock * 0.9) * 0.24;
      mouse.ty = 0.52 + Math.cos(clock * 0.7) * 0.14;
      mouse.targetOn = 0.85;
    }

    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 8);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 8);
    mouse.on += (mouse.targetOn - mouse.on) * Math.min(1, dt * 6);

    render();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && texReady && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    } else if (texReady) {
      render();
    }
  }

  stage.addEventListener('pointerenter', () => { mouse.hovering = true; mouse.targetOn = 1; kick(); });
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    mouse.hovering = true;
    mouse.tx = (e.clientX - r.left) / Math.max(r.width, 1);
    mouse.ty = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
    mouse.targetOn = 1;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { mouse.hovering = false; });

  const badge = document.getElementById('depth-badge');
  const modeBtns = [...document.querySelectorAll('[data-depth-mode]')];
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = Number(btn.getAttribute('data-depth-mode') || '0');
      modeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (badge) badge.textContent = MODE_LABELS[mode] || '';
      sfx?.play('click');
      render();
      kick();
    });
  });

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return { setMode(m) { mode = m; render(); } };
}
