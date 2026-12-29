// ============================================================================
// 07. LIQUID COBALT METABALLS — Raw WebGL2 Polynomial Smooth-Minimum SDF
// Organic liquid mercury / glass blobs that merge smoothly via smin() and
// react directly to the cursor with Fresnel specular lighting.
// ============================================================================

const VS = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FS = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uT;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform float uBlend;
uniform float uDark;

out vec4 outColor;

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float sdCircle(vec2 p, vec2 c, float r) {
  return length(p - c) - r;
}

float scene(vec2 p) {
  float t = uT;
  float k = uBlend;

  vec2 c0 = vec2(sin(t * 0.72) * 0.72, cos(t * 0.56) * 0.36);
  vec2 c1 = vec2(cos(t * 0.58 + 1.4) * 0.85, sin(t * 0.84 + 0.5) * 0.34);
  vec2 c2 = vec2(sin(t * 0.44 + 2.8) * 0.55, cos(t * 0.76 + 2.1) * 0.42);
  vec2 c3 = vec2(cos(t * 0.66 + 4.1) * 0.92, sin(t * 0.51 + 3.4) * 0.30);
  vec2 c4 = vec2(sin(t * 0.91 + 0.9) * 0.32, cos(t * 0.62 + 1.7) * 0.28);

  float d = sdCircle(p, c0, 0.27);
  d = smin(d, sdCircle(p, c1, 0.24), k);
  d = smin(d, sdCircle(p, c2, 0.22), k);
  d = smin(d, sdCircle(p, c3, 0.20), k);
  d = smin(d, sdCircle(p, c4, 0.18), k);

  if (uMouseOn > 0.01) {
    float dm = sdCircle(p, uMouse, 0.21 * uMouseOn);
    d = smin(d, dm, k * 1.15);
  }
  return d;
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.0;

  float d = scene(p);
  float eps = 0.008;
  vec2 grad = normalize(vec2(
    scene(p + vec2(eps, 0.0)) - scene(p - vec2(eps, 0.0)),
    scene(p + vec2(0.0, eps)) - scene(p - vec2(0.0, eps))
  ) + 1e-5);

  // Subtle background surface (adapts to Light / Dark theme)
  vec3 bgLight = mix(vec3(0.925, 0.894, 0.835), vec3(0.88, 0.84, 0.77), uv.y);
  vec3 bgDark = mix(vec3(0.035, 0.055, 0.115), vec3(0.02, 0.035, 0.085), uv.y);
  vec3 bg = mix(bgLight, bgDark, uDark);

  // Soft outer cobalt aura shadow around the liquid edge
  float shadow = exp(-max(d, 0.0) * 9.0) * 0.22;
  bg = mix(bg, vec3(0.02, 0.12, 0.42), shadow * (1.0 - 0.35 * uDark));

  // Crisp anti-aliased edge mask
  float aa = 2.5 / max(uRes.y, 1.0);
  float inside = 1.0 - smoothstep(-aa, aa, d);

  // Pseudo-3D dome normal inside the liquid silhouette
  float height = clamp(-d * 3.4, 0.0, 1.0);
  float nz = sqrt(max(0.04, 1.0 - (1.0 - height) * (1.0 - height)));
  vec3 N = normalize(vec3(grad * (1.0 - height * 0.65), nz));
  vec3 L1 = normalize(vec3(-0.48, 0.68, 0.72));
  vec3 L2 = normalize(vec3(0.62, -0.42, 0.55));
  vec3 V = vec3(0.0, 0.0, 1.0);

  float diff = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 46.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

  vec3 deep = vec3(0.024, 0.12, 0.42);
  vec3 mid = vec3(0.08, 0.28, 0.80);
  vec3 bright = vec3(0.32, 0.60, 1.0);
  vec3 sand = vec3(0.96, 0.91, 0.82);

  vec3 blob = mix(deep, mid, smoothstep(0.08, 0.68, diff));
  blob = mix(blob, bright, fresnel * 0.72 + diff2 * 0.25);
  blob += sand * spec * 1.15;
  blob += vec3(0.78, 0.88, 1.0) * fresnel * 0.35;

  vec3 col = mix(bg, blob, inside);
  outColor = vec4(col, 1.0);
}
`;

export function initMetaballs(stage, canvas, motion, hooks = {}) {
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
  const posLoc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const u = Object.fromEntries(
    ['uRes', 'uT', 'uMouse', 'uMouseOn', 'uBlend', 'uDark'].map((k) => [k, gl.getUniformLocation(prog, k)])
  );

  let w = 1, h = 1;
  let blend = 0.32;
  let simTime = 1.8;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, targetOn: 0 };

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const scale = matchMedia('(pointer: coarse)').matches ? 0.55 : 0.75;
    w = Math.max(1, Math.round(r.width * scale));
    h = Math.max(1, Math.round(r.height * scale));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    render();
  }

  function render() {
    gl.useProgram(prog);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uT, simTime);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    gl.uniform1f(u.uMouseOn, mouse.on);
    gl.uniform1f(u.uBlend, blend);
    gl.uniform1f(u.uDark, document.documentElement.dataset.theme === 'dark' ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const aspect = r.width / Math.max(r.height, 1);
    mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * aspect * 2.0;
    mouse.ty = (0.5 - (e.clientY - r.top) / r.height) * 2.0;
    mouse.targetOn = 1;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { mouse.targetOn = 0; });

  let visible = false, rafId = 0, prev = 0;

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    simTime += dt;

    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 10);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 10);
    mouse.on += (mouse.targetOn - mouse.on) * Math.min(1, dt * 6);

    render();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    } else {
      render();
    }
  }

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return {
    setBlend(v) { blend = v; render(); },
    redraw: render,
  };
}
