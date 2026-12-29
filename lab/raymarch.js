// ============================================================================
// BATCH 4 · 04. REAL-TIME 3D RAYMARCHING GLASS REFRACTION (0 POLYGONS!)
// 48-step sphere tracing on pure 3D mathematical Torus + Octahedron SDF
// with Snell's Law Refraction + RGB Chromatic Dispersion + Fresnel Reflection.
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
uniform float uDisp;

out vec4 outColor;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdOcta(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float mapScene(vec3 p) {
  vec3 q = p;
  q.xz *= rot(uT * 0.45 + uMouse.x * 1.4);
  q.xy *= rot(0.55 + uMouse.y * 0.9);
  float torus = sdTorus(q, vec2(0.95, 0.30));

  vec3 c = p;
  c.xz *= rot(-uT * 0.72);
  c.yz *= rot(uT * 0.5);
  float crystal = sdOcta(c, 0.56) - 0.04;

  return smin(torus, crystal, 0.14);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.002, -0.002);
  return normalize(
    e.xyy * mapScene(p + e.xyy) +
    e.yyx * mapScene(p + e.yyx) +
    e.yxy * mapScene(p + e.yxy) +
    e.xxx * mapScene(p + e.xxx)
  );
}

// Architectural Cobalt & Warm Sand studio backdrop bent through the glass
vec3 envBg(vec3 rd) {
  float stripe = sin(rd.x * 18.0 + rd.y * 9.0 + uT * 0.6);
  float band = smoothstep(0.05, 0.16, stripe);
  vec3 deep = vec3(0.025, 0.065, 0.20);
  vec3 cobalt = vec3(0.07, 0.26, 0.76);
  vec3 sand = vec3(0.94, 0.89, 0.79);

  float horizon = smoothstep(-0.35, 0.55, rd.y);
  vec3 base = mix(deep, cobalt, horizon);
  // Crisp warm sand architectural ribs so refraction bending is dramatically visible
  float rib = smoothstep(0.82, 0.92, abs(sin(rd.x * 12.0 - rd.y * 6.0)));
  vec3 col = mix(base, sand, rib * 0.72 * (0.4 + 0.6 * band));
  // Soft studio key glow
  float sun = pow(max(dot(rd, normalize(vec3(-0.35, 0.5, 0.8))), 0.0), 14.0);
  col += vec3(0.96, 0.94, 0.88) * sun * 0.55;
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / max(uRes.y, 1.0);
  vec3 ro = vec3(0.0, 0.0, 3.35);
  vec3 rd = normalize(vec3(uv, -1.65));

  float t = 0.0;
  float hit = 0.0;
  for (int i = 0; i < 48; i++) {
    vec3 p = ro + rd * t;
    float d = mapScene(p);
    if (d < 0.002) { hit = 1.0; break; }
    t += d;
    if (t > 8.0) break;
  }

  vec3 col = envBg(rd);
  if (hit > 0.5) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);

    // Snell's Law Refraction with RGB Chromatic Dispersion
    float ior = 1.46;
    vec3 rR = refract(rd, n, 1.0 / (ior - uDisp));
    vec3 rG = refract(rd, n, 1.0 / ior);
    vec3 rB = refract(rd, n, 1.0 / (ior + uDisp));

    vec3 refrCol = vec3(
      envBg(rR).r,
      envBg(rG).g,
      envBg(rB).b
    );

    vec3 reflCol = envBg(reflect(rd, n));
    float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    vec3 lightDir = normalize(vec3(-0.5, 0.72, 0.65));
    float spec = pow(max(dot(reflect(-lightDir, n), -rd), 0.0), 48.0);

    col = mix(refrCol * vec3(0.92, 0.96, 1.04), reflCol, 0.16 + 0.72 * fresnel);
    col += vec3(1.0, 0.98, 0.94) * spec * 1.15;
    col += vec3(0.32, 0.62, 1.0) * fresnel * 0.35;
  }

  col = 1.0 - exp(-col * 1.1);
  outColor = vec4(col, 1.0);
}
`;

export function initRaymarch(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const mk = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('Raymarch shader error:', gl.getShaderInfoLog(sh));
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

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uT = gl.getUniformLocation(prog, 'uT');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uDisp = gl.getUniformLocation(prog, 'uDisp');

  let w = 1, h = 1, simT = 1.2, disp = 0.06;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const sc = matchMedia('(pointer: coarse)').matches ? 0.45 : 0.65;
    w = Math.max(1, Math.round(r.width * sc));
    h = Math.max(1, Math.round(r.height * sc));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    render();
  }

  function render() {
    gl.useProgram(prog);
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uT, simT);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uDisp, disp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2.0;
    mouse.ty = ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2.0;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { mouse.tx = 0; mouse.ty = 0; });

  const dispEl = document.getElementById('ray-disp');
  const dispVal = document.getElementById('ray-disp-val');
  dispEl?.addEventListener('input', () => {
    disp = parseFloat(dispEl.value);
    if (dispVal) dispVal.textContent = disp.toFixed(2);
    render();
  });

  let visible = false, rafId = 0, prev = 0;

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    simT += dt;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 5);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 5);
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

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);
}
