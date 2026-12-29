// ============================================================================
// 01. MORPHABLE 3D COMPANION — Pure Raw WebGL2 (Zero Three.js, Zero Assets)
// Live-switchable 3D VAOs: AE Keyframe Diamond | Origami Bird | Cinema Prism
// + GLSL Vertex Deformation + Spring-Damper Flight + DOM Perch & 3-Tap Peck.
// ============================================================================

const VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;
layout(location = 2) in float aMat;

uniform mat4 uProj;
uniform mat4 uModel;
uniform int uShape;   // 0 = keyframe, 1 = bird, 2 = prism
uniform float uLift;
uniform float uSweep;
uniform float uTuck;
uniform float uLag;
uniform float uSpin;

out vec3 vNorm;
out float vMat;

void emefWing(inout vec3 p, inout vec3 n) {
  float side = p.z < 0.0 ? -1.0 : 1.0;
  float d = abs(p.z) - 0.24;
  if (d <= 0.0) return;

  float w = smoothstep(0.0, 1.35, d);
  float far = clamp(d / 2.15, 0.0, 1.0);

  float a = uSweep * w;
  float ca = cos(a), sa = sin(a);
  vec2 q = vec2(p.x - 0.34, d * (1.0 - uTuck * 0.48 * w));
  q = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);

  vec2 nq = vec2(n.x, n.z * side);
  nq = vec2(nq.x * ca - nq.y * sa, nq.x * sa + nq.y * ca);

  float b = (uLift + uLag * far) * w;
  float cb = cos(b), sb = sin(b);
  vec2 r = vec2(p.y - 0.12, q.y);
  r = vec2(r.x * cb + r.y * sb, -r.x * sb + r.y * cb);

  vec2 nr = vec2(n.y, nq.y);
  nr = vec2(nr.x * cb + nr.y * sb, -nr.x * sb + nr.y * cb);

  p = vec3(0.34 + q.x, 0.12 + r.x, side * (0.24 + r.y));
  n = normalize(vec3(nq.x, nr.x, side * nr.y));
}

void rotY(inout vec3 v, float a) {
  float c = cos(a), s = sin(a);
  v = vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

void rotZ(inout vec3 v, float a) {
  float c = cos(a), s = sin(a);
  v = vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}

void main() {
  vec3 p = aPos;
  vec3 n = aNorm;

  if (uShape == 1) {
    emefWing(p, n);
  } else if (uShape == 0) {
    // AE Keyframe: core diamond gently rotates on Y, orbital ring (aMat >= 2.5) spins faster
    float ang = aMat > 2.5 ? uSpin * 1.65 : uSpin * 0.72;
    if (aMat > 2.5) {
      rotZ(p, 0.55);
      rotZ(n, 0.55);
    }
    rotY(p, ang);
    rotY(n, ang);
  } else {
    // Cinema Prism: counter-rotating satellites (aMat >= 2.5) + sleek crystal spin
    float ang = aMat > 2.5 ? -uSpin * 1.4 : uSpin * 0.85;
    rotY(p, ang);
    rotY(n, ang);
  }

  vec4 wp = uModel * vec4(p, 1.0);
  vNorm = normalize(mat3(uModel) * n);
  vMat = aMat;
  gl_Position = uProj * wp;
}
`;

const FS = `#version 300 es
precision highp float;

in vec3 vNorm;
in float vMat;

uniform float uDark;

out vec4 outColor;

void main() {
  vec3 N = normalize(gl_FrontFacing ? vNorm : -vNorm);
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(-0.48, 0.74, 0.64));
  vec3 L2 = normalize(vec3(0.68, -0.34, 0.54));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 38.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

  vec3 baseLight = vMat > 2.5
    ? vec3(0.24, 0.48, 0.96)
    : (vMat > 1.5
      ? vec3(0.03, 0.07, 0.24)
      : (vMat > 0.5 ? vec3(0.14, 0.38, 0.90) : vec3(0.04, 0.17, 0.56)));

  vec3 baseDark = vMat > 2.5
    ? vec3(0.95, 0.89, 0.76)
    : (vMat > 1.5
      ? vec3(0.32, 0.56, 1.0)
      : (vMat > 0.5 ? vec3(0.93, 0.89, 0.81) : vec3(0.64, 0.74, 0.92)));

  vec3 base = mix(baseLight, baseDark, uDark);
  vec3 rimCol = mix(vec3(0.84, 0.90, 1.0), vec3(0.38, 0.64, 1.0), uDark);
  vec3 bounce = mix(vec3(0.94, 0.89, 0.80), vec3(0.16, 0.26, 0.54), uDark);

  float hz = exp(-pow((N.y + 0.12) * 5.0, 2.0));
  vec3 col = base * (0.36 + 0.82 * diff1) + bounce * diff2 * 0.32;
  col *= (1.0 - 0.26 * hz);
  col += vec3(1.0, 0.99, 0.97) * spec * mix(0.68, 0.95, uDark);
  col += rimCol * fresnel * mix(0.55, 0.8, uDark);

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function makeTriHelper() {
  const verts = [];
  function tri(a, b, c, mat) {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2];
    let nx = aby * acz - abz * acy;
    let ny = abz * acx - abx * acz;
    let nz = abx * acy - aby * acx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    verts.push(
      a[0], a[1], a[2], nx, ny, nz, mat,
      b[0], b[1], b[2], nx, ny, nz, mat,
      c[0], c[1], c[2], nx, ny, nz, mat
    );
  }
  function quad(a, b, c, d, mat) {
    tri(a, b, c, mat);
    tri(a, c, d, mat);
  }
  function mirrorTri(a, b, c, mat) {
    tri(a, b, c, mat);
    tri([a[0], a[1], -a[2]], [c[0], c[1], -c[2]], [b[0], b[1], -b[2]], mat);
  }
  return { verts, tri, quad, mirrorTri };
}

// Geometry 0: 3D After Effects Keyframe Diamond + Orbiting Bezier Halo
function buildKeyframeGeometry() {
  const { verts, tri, quad } = makeTriHelper();
  const top = [0, 1.62, 0];
  const bot = [0, -1.62, 0];
  const rOut = 1.12;
  const rIn = 0.88;
  const hMid = 0.24;

  // Beveled 4-sided AE Easy-Ease Diamond
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = dirs[i];
    const [bx, bz] = dirs[(i + 1) % 4];
    const u1 = [ax * rIn, hMid, az * rIn];
    const u2 = [bx * rIn, hMid, bz * rIn];
    const m1 = [ax * rOut, 0, az * rOut];
    const m2 = [bx * rOut, 0, bz * rOut];
    const d1 = [ax * rIn, -hMid, az * rIn];
    const d2 = [bx * rIn, -hMid, bz * rIn];

    tri(top, u1, u2, i % 2 === 0 ? 0 : 1);
    quad(u1, m1, m2, u2, 1);
    quad(m1, d1, d2, m2, 0);
    tri(bot, d2, d1, i % 2 === 0 ? 1 : 0);
  }

  // Orbiting Bezier Handle Ring (mat = 3 -> orbits faster in VS)
  const segs = 20;
  const rRing = 1.88;
  const halfW = 0.085;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const p0 = [Math.cos(a0) * rRing, halfW, Math.sin(a0) * rRing];
    const p1 = [Math.cos(a1) * rRing, halfW, Math.sin(a1) * rRing];
    const p2 = [Math.cos(a1) * rRing, -halfW, Math.sin(a1) * rRing];
    const p3 = [Math.cos(a0) * rRing, -halfW, Math.sin(a0) * rRing];
    quad(p0, p1, p2, p3, 3);
  }

  // Two miniature Bezier Handle Diamond Nodes on opposite sides of the ring
  for (const s of [-1, 1]) {
    const cx = s * rRing;
    const sTop = [cx, 0.28, 0], sBot = [cx, -0.28, 0];
    const sA = [cx + 0.24, 0, 0], sB = [cx, 0, 0.24], sC = [cx - 0.24, 0, 0], sD = [cx, 0, -0.24];
    tri(sTop, sA, sB, 3); tri(sTop, sB, sC, 3); tri(sTop, sC, sD, 3); tri(sTop, sD, sA, 3);
    tri(sBot, sB, sA, 3); tri(sBot, sC, sB, 3); tri(sBot, sD, sC, 3); tri(sBot, sA, sD, 3);
  }

  return { data: new Float32Array(verts), count: verts.length / 7 };
}

// Geometry 1: 3D Faceted Origami Swift Bird
function buildBirdGeometry() {
  const { verts, mirrorTri } = makeTriHelper();
  const beak = [1.62, 0.14, 0.0], brow = [0.98, 0.44, 0.0], crown = [0.46, 0.48, 0.0];
  const back = [-0.26, 0.34, 0.0], rump = [-0.88, 0.18, 0.0], tailNotch = [-1.24, 0.14, 0.0];
  const throat = [0.84, -0.06, 0.0], chest = [0.42, -0.26, 0.0], belly = [-0.28, -0.22, 0.0];
  const cheek = [0.94, 0.14, 0.17], shoulder = [0.42, 0.16, 0.28], flank = [-0.24, 0.06, 0.24], tailTip = [-1.72, 0.24, 0.44];

  mirrorTri(beak, cheek, brow, 2); mirrorTri(beak, throat, cheek, 2);
  mirrorTri(brow, cheek, crown, 1); mirrorTri(crown, cheek, shoulder, 0);
  mirrorTri(cheek, throat, chest, 0); mirrorTri(cheek, chest, shoulder, 0);
  mirrorTri(crown, shoulder, back, 0); mirrorTri(back, shoulder, flank, 0);
  mirrorTri(back, flank, rump, 0); mirrorTri(shoulder, chest, belly, 0);
  mirrorTri(shoulder, belly, flank, 0); mirrorTri(flank, belly, rump, 0);
  mirrorTri(rump, flank, tailTip, 1); mirrorTri(rump, tailTip, tailNotch, 1);
  mirrorTri(tailNotch, tailTip, flank, 0);

  const wLead0 = [0.58, 0.17, 0.26], wTrail0 = [-0.34, 0.08, 0.25];
  const wLead1 = [0.46, 0.24, 0.94], wTrail1 = [-0.46, 0.10, 0.88], wMid1 = [0.06, 0.26, 0.92];
  const wLead2 = [0.16, 0.22, 1.62], wTrail2 = [-0.62, 0.08, 1.50], wTip = [-0.52, 0.16, 2.38];

  mirrorTri(wLead0, wLead1, wMid1, 0); mirrorTri(wLead0, wMid1, wTrail0, 0);
  mirrorTri(wMid1, wTrail1, wTrail0, 1); mirrorTri(wLead1, wLead2, wTrail1, 0);
  mirrorTri(wLead2, wTrail2, wTrail1, 1); mirrorTri(wLead2, wTip, wTrail2, 1);

  return { data: new Float32Array(verts), count: verts.length / 7 };
}

// Geometry 2: 3D Cinema Prism Crystal + 3 Floating Satellite Shards
function buildPrismGeometry() {
  const { verts, tri } = makeTriHelper();
  const top = [0, 1.78, 0];
  const bot = [0, -1.52, 0];
  const sides = 6;
  const ring = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const rad = i % 2 === 0 ? 1.05 : 0.78;
    ring.push([Math.cos(a) * rad, 0.12, Math.sin(a) * rad]);
  }
  for (let i = 0; i < sides; i++) {
    const a = ring[i], b = ring[(i + 1) % sides];
    tri(top, a, b, i % 2 === 0 ? 0 : 1);
    tri(bot, b, a, i % 2 === 0 ? 1 : 2);
  }
  // 3 orbiting crystal shards (mat = 3)
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const cx = Math.cos(a) * 1.65;
    const cy = (k - 1) * 0.45;
    const cz = Math.sin(a) * 1.65;
    const st = [cx, cy + 0.34, cz], sb = [cx, cy - 0.34, cz];
    const p1 = [cx + 0.2, cy, cz + 0.14], p2 = [cx - 0.2, cy, cz + 0.14], p3 = [cx, cy, cz - 0.22];
    tri(st, p1, p2, 3); tri(st, p2, p3, 3); tri(st, p3, p1, 3);
    tri(sb, p2, p1, 3); tri(sb, p3, p2, 3); tri(sb, p1, p3, 3);
  }
  return { data: new Float32Array(verts), count: verts.length / 7 };
}

function createVao(gl, geom) {
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, geom.data, gl.STATIC_DRAW);
  const stride = 7 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 24);
  return { vao, count: geom.count };
}

function mat4Ortho(l, r, b, t, n, f) {
  const out = new Float32Array(16);
  out[0] = 2 / (r - l); out[5] = 2 / (t - b); out[10] = -2 / (f - n);
  out[12] = -(r + l) / (r - l); out[13] = -(t + b) / (t - b); out[14] = -(f + n) / (f - n); out[15] = 1;
  return out;
}

function buildModelMatrix(dirX, dirY, tiltZ, roll, yawLocal, pitchLocal, posX, posY, scale) {
  let fx = dirX, fy = dirY, fz = 0;
  const fl = Math.hypot(fx, fy) || 1;
  fx /= fl; fy /= fl;
  let ux = -fy, uy = fx, uz = 0;
  if (uy < 0) { ux = -ux; uy = -uy; }
  ux *= (1 - tiltZ); uy *= (1 - tiltZ); uz = tiltZ;
  const ul = Math.hypot(ux, uy, uz) || 1;
  ux /= ul; uy /= ul; uz /= ul;
  let lx = fy * uz - fz * uy, ly = fz * ux - fx * uz, lz = fx * uy - fy * ux;
  const ll = Math.hypot(lx, ly, lz) || 1;
  lx /= ll; ly /= ll; lz /= ll;
  ux = ly * fz - lz * fy; uy = lz * fx - lx * fz; uz = lx * fy - ly * fx;

  if (Math.abs(roll) > 1e-4) {
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const nux = ux * cr + lx * sr, nuy = uy * cr + ly * sr, nuz = uz * cr + lz * sr;
    const nlx = -ux * sr + lx * cr, nly = -uy * sr + ly * cr, nlz = -uz * sr + lz * cr;
    ux = nux; uy = nuy; uz = nuz; lx = nlx; ly = nly; lz = nlz;
  }
  if (Math.abs(yawLocal) > 1e-4) {
    const cy = Math.cos(yawLocal), sy = Math.sin(yawLocal);
    const nfx = fx * cy + lx * sy, nfy = fy * cy + ly * sy, nfz = fz * cy + lz * sy;
    const nlx = -fx * sy + lx * cy, nly = -fy * sy + ly * cy, nlz = -fz * sy + lz * cy;
    fx = nfx; fy = nfy; fz = nfz; lx = nlx; ly = nly; lz = nlz;
  }
  if (Math.abs(pitchLocal) > 1e-4) {
    const cp = Math.cos(pitchLocal), sp = Math.sin(pitchLocal);
    const nfx = fx * cp + ux * sp, nfy = fy * cp + uy * sp, nfz = fz * cp + uz * sp;
    const nux = -fx * sp + ux * cp, nuy = -fy * sp + uy * cp, nuz = -fz * sp + uz * cp;
    fx = nfx; fy = nfy; fz = nfz; ux = nux; uy = nuy; uz = nuz;
  }

  const m = new Float32Array(16);
  m[0] = fx * scale; m[1] = fy * scale; m[2] = fz * scale;
  m[4] = ux * scale; m[5] = uy * scale; m[6] = uz * scale;
  m[8] = lx * scale; m[9] = ly * scale; m[10] = lz * scale;
  m[12] = posX; m[13] = posY; m[14] = 0; m[15] = 1;
  return m;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const SHAPE_MAP = { keyframe: 0, bird: 1, prism: 2 };

export function initCompanion(canvas, motion, hooks = {}) {
  if (!canvas) return null;
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: true, depth: true, premultipliedAlpha: true, powerPreference: 'low-power',
  });
  if (!gl) {
    hooks.onState?.('WebGL2 tidak tersedia', '-');
    return null;
  }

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

  const vaos = {
    keyframe: createVao(gl, buildKeyframeGeometry()),
    bird: createVao(gl, buildBirdGeometry()),
    prism: createVao(gl, buildPrismGeometry()),
  };

  const loc = Object.fromEntries(
    ['uProj', 'uModel', 'uShape', 'uLift', 'uSweep', 'uTuck', 'uLag', 'uSpin', 'uDark'].map((k) => [k, gl.getUniformLocation(prog, k)])
  );

  const coarse = matchMedia('(pointer: coarse)').matches;
  const size = coarse ? 104 : 120;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const proj = mat4Ortho(-size / 2, size / 2, -size / 2, size / 2, -300, 300);
  const baseScale = size * 0.165;

  let shape = 'keyframe';
  let enabled = true;
  let rafId = 0;
  let lastT = 0;

  let px = Math.min(window.innerWidth * 0.72, window.innerWidth - 90);
  let py = 170;
  let vx = 0, vy = 0;
  let dirX = 1, dirY = 0;
  let prevAngle = 0, bankRoll = 0;
  let mouseX = window.innerWidth * 0.5;
  let lookYaw = 0, targetYaw = 0, nextLookAt = 0;
  let perchBlend = 0, wingAmp = 0.7, wingPhase = 0, flightClock = 0, spinPhase = 0;
  let perched = false, nextPeckAt = 0, peckIndex = -1, nextHopAt = 0, hopStart = -1e9;
  let hoveredEl = null, target = null, lastScrollAt = -1e9;
  let repState = '', repTarget = '';

  const isTyping = () => !!document.activeElement?.matches?.('input, textarea, select');
  function report(st, tgt) {
    if (st !== repState || tgt !== repTarget) {
      repState = st; repTarget = tgt;
      hooks.onState?.(st, tgt);
    }
  }

  function spotOn(el) {
    if (!el) return null;
    const navBottom = document.querySelector('.lab-nav')?.getBoundingClientRect().bottom || 74;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    if (r.top < navBottom + 36 || r.bottom > window.innerHeight - 16) return null;
    const tx = clamp(r.right - Math.min(46, r.width * 0.25), 54, window.innerWidth - 54);
    const ty = r.top - 18;
    const probe = document.elementFromPoint(tx, Math.max(8, ty - 24));
    if (probe && !el.contains(probe) && probe.closest('a, button, input, textarea, select')) return null;
    return { x: tx, y: ty, el, label: el.getAttribute('data-perch') || el.textContent.trim().slice(0, 24), escort: false };
  }

  function escortSpot() {
    return {
      x: window.innerWidth - (window.innerWidth > 900 ? 74 : 58),
      y: clamp(window.innerHeight * 0.42, 120, window.innerHeight - 120),
      el: null, label: 'Tepi Layar (Escort)', escort: true,
    };
  }

  function pickTarget() {
    if (isTyping()) return escortSpot();
    if (hoveredEl) {
      const h = spotOn(hoveredEl);
      if (h) return h;
    }
    let best = null, bestD = Infinity;
    for (const el of document.querySelectorAll('[data-perch]')) {
      const s = spotOn(el);
      if (!s) continue;
      const d = Math.abs(s.y - window.innerHeight * 0.45);
      if (d < bestD) { bestD = d; best = s; }
    }
    return best || escortSpot();
  }

  function frame(now) {
    rafId = 0;
    if (!enabled || !motion.ok || document.hidden) {
      canvas.removeAttribute('data-live');
      report(enabled ? 'Dijeda (Motion Off)' : 'Dimatikan', '-');
      return;
    }

    const dt = lastT ? Math.min((now - lastT) / 1000, 1 / 30) : 1 / 60;
    lastT = now;
    const sec = now / 1000;
    flightClock += dt;

    if (isTyping()) {
      if (!target || !target.escort) {
        if (perched) vy -= 140;
        perched = false;
        target = escortSpot();
      }
    } else if (target?.el) {
      const upd = spotOn(target.el);
      if (upd) {
        target.x = upd.x; target.y = upd.y;
        if (perched) { px = target.x; py = target.y; }
      } else {
        if (perched) vy -= 140;
        perched = false; target = null;
      }
    }

    if (!target && now - lastScrollAt > 180) target = pickTarget();
    if (!target) target = escortSpot();

    const tx = target.x;
    const ty = target.y + (target.escort ? Math.sin(sec * 1.6) * 14 : 0);

    const k = target.escort ? 24 : 46;
    const d = 2 * Math.sqrt(k) * (target.escort ? 0.84 : 0.9);
    vx += ((tx - px) * k - vx * d) * dt;
    vy += ((ty - py) * k - vy * d) * dt;
    px += vx * dt; py += vy * dt;

    const speed = Math.hypot(vx, vy);
    const dist = Math.hypot(tx - px, ty - py);

    if (!target.escort && !perched && speed < 24 && dist < 5) {
      perched = true;
      nextPeckAt = now + 1100;
      peckIndex = -1;
      nextHopAt = now + 5500 + Math.random() * 3500;
      px = tx; py = ty; vx = 0; vy = 0;
    }

    let hopArc = 0;
    if (perched) {
      if (now > nextHopAt && now > nextPeckAt + 700) {
        hopStart = now;
        nextHopAt = now + 7000 + Math.random() * 5000;
      }
      hopArc = Math.max(0, Math.sin(Math.PI * clamp((now - hopStart) / 520, 0, 1)));
    }

    let peckPulse = 0;
    if (perched && target.el && hopArc < 0.05) {
      const ps = (now - nextPeckAt) / 1000;
      if (ps > 0) {
        for (let i = 0; i < 3; i++) {
          peckPulse += Math.max(0, 1 - Math.abs(ps - 0.08 - i * 0.2) / 0.08);
        }
        const idx = Math.min(2, Math.floor((ps - 0.08) / 0.2 + 0.5));
        if (ps >= 0.08 && idx > peckIndex) {
          peckIndex = idx;
          const btnEl = target.el;
          btnEl.style.translate = '0 2px';
          window.setTimeout(() => { if (btnEl) btnEl.style.translate = ''; }, 75);
        }
        if (ps > 0.74) { nextPeckAt = now + 3200 + Math.random() * 2400; peckIndex = -1; }
      }
    }

    const targetPerch = perched ? (hopArc > 0.05 ? 0.18 : 1.0) : 0.0;
    perchBlend += (targetPerch - perchBlend) * Math.min(1, dt * (hopArc > 0.05 ? 11 : 6.5));
    spinPhase += dt * (perched ? 1.1 + peckPulse * 4.0 : 2.6 + Math.min(2.5, speed / 220));

    const flapping = speed > 360 || (flightClock % 2.8) < 1.75;
    const approach = !perched ? clamp(1 - dist / 95, 0, 1) : 0;
    const desiredAmp = perched
      ? (hopArc > 0.05 ? 0.92 : 0.0)
      : (target.escort && speed < 110 ? 0.62 : (flapping ? clamp(speed / 340, 0.42, 1.0) : 0.08));
    wingAmp += (desiredAmp - wingAmp) * Math.min(1, dt * 7);
    const freq = hopArc > 0.05 ? 4.8 : (2.6 + 2.3 * Math.min(1, speed / 460)) * (flapping ? 1 : 0.38);
    wingPhase += dt * Math.PI * 2 * freq;

    const uLift = lerp(-0.18 + 0.25 * approach + wingAmp * 0.68 * Math.sin(wingPhase), -0.92, perchBlend);
    const uSweep = 1.05 * perchBlend;
    const uTuck = 0.85 * perchBlend;
    const uLag = lerp(0.52 * wingAmp * Math.sin(wingPhase - 1.05), 0.0, perchBlend);

    if (shape === 'bird') {
      if (perched) {
        dirX = px < window.innerWidth * 0.5 ? 1 : -1;
        dirY = 0;
        if (now > nextLookAt) {
          targetYaw = clamp(Math.sign(mouseX - px) * dirX * 0.42 + (Math.random() * 2 - 1) * 0.22, -0.58, 0.58);
          nextLookAt = now + 1100 + Math.random() * 1800;
        }
      } else {
        targetYaw = 0;
        if (target.escort && speed < 80) { dirX = -0.92; dirY = 0.28; }
        else if (speed > 20) { dirX = vx / speed; dirY = -vy / speed; }
      }
      lookYaw += (targetYaw - lookYaw) * Math.min(1, dt * 5);
    } else {
      // Keyframe / Prism stay gracefully upright, tilting into velocity
      dirX = 1;
      dirY = clamp(-vx / 1400, -0.35, 0.35);
      lookYaw = 0;
    }

    const angle = Math.atan2(dirY, dirX);
    let dAngle = angle - prevAngle;
    dAngle = Math.atan2(Math.sin(dAngle), Math.cos(dAngle));
    prevAngle = angle;
    const desiredRoll = (shape === 'bird' && !perched) ? clamp(-dAngle / Math.max(dt, 0.008) * 0.14, -0.65, 0.65) : 0;
    bankRoll += (desiredRoll - bankRoll) * Math.min(1, dt * 5);

    const breathe = perched ? Math.sin(sec * 2.2) * 0.03 : 0;
    const bobY = perched ? hopArc * 10 - peckPulse * 3.0 : Math.sin(sec * 2.6) * 3.0;
    const tiltZ = shape === 'bird' ? lerp(0.46, 0.16, perchBlend) : 0.22;
    const peckPitch = shape === 'bird' ? -0.52 * peckPulse : 0;

    const model = buildModelMatrix(
      dirX,
      shape === 'bird' ? clamp(dirY + 0.35 * approach, -0.65, 0.78) : dirY,
      tiltZ, bankRoll, lookYaw * (1 - peckPulse), peckPitch,
      shape === 'bird' ? peckPulse * 2.5 * dirX : 0,
      bobY,
      baseScale * (shape === 'bird' ? 1.0 : 0.92) * (1 + breathe)
    );

    const active = vaos[shape] || vaos.keyframe;
    gl.useProgram(prog);
    gl.bindVertexArray(active.vao);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.uniformMatrix4fv(loc.uProj, false, proj);
    gl.uniformMatrix4fv(loc.uModel, false, model);
    gl.uniform1i(loc.uShape, SHAPE_MAP[shape] ?? 0);
    gl.uniform1f(loc.uLift, uLift);
    gl.uniform1f(loc.uSweep, uSweep);
    gl.uniform1f(loc.uTuck, uTuck);
    gl.uniform1f(loc.uLag, uLag);
    gl.uniform1f(loc.uSpin, spinPhase);
    gl.uniform1f(loc.uDark, document.documentElement.dataset.theme === 'dark' ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, active.count);

    canvas.style.transform = `translate3d(${(px - size / 2).toFixed(1)}px, ${(py - size / 2).toFixed(1)}px, 0)`;
    canvas.setAttribute('data-live', '');

    const stLabel = isTyping()
      ? 'Escort Mode (Menyingkir)'
      : peckPulse > 0.15 ? 'Mengetuk Tombol (3x)'
      : hopArc > 0.15 ? 'Melompat Kecil'
      : perched ? 'Hinggap' : 'Terbang';
    report(stLabel, target.label);

    hooks.onTick?.();
    rafId = requestAnimationFrame(frame);
  }

  function kick() {
    if (!rafId && enabled && motion.ok && !document.hidden) {
      lastT = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  function releaseTarget() {
    if (perched) vy -= 130;
    perched = false; target = null;
    kick();
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') mouseX = e.clientX;
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const el = e.target?.closest?.('[data-perch]');
    if (el && el !== hoveredEl) {
      hoveredEl = el;
      if (target?.el !== el) releaseTarget();
      else if (perched) { hopStart = performance.now(); nextPeckAt = performance.now() + 700; peckIndex = -1; }
    }
  }, { passive: true });

  document.addEventListener('pointerout', (e) => {
    if (hoveredEl && e.target?.closest?.('[data-perch]') === hoveredEl && !hoveredEl.contains(e.relatedTarget)) hoveredEl = null;
  }, { passive: true });

  window.addEventListener('scroll', () => { lastScrollAt = performance.now(); kick(); }, { passive: true });
  window.addEventListener('resize', releaseTarget);
  document.addEventListener('focusin', kick);
  document.addEventListener('focusout', () => { if (!isTyping() && target?.escort) releaseTarget(); });
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  kick();

  return {
    setShape(next) {
      if (vaos[next]) {
        shape = next;
        hopStart = performance.now();
        kick();
      }
    },
    setEnabled(val) {
      enabled = !!val;
      canvas.hidden = !enabled;
      if (enabled) kick();
      else {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        canvas.removeAttribute('data-live');
        report('Dimatikan', '-');
      }
    },
    scatter() {
      const list = [...document.querySelectorAll('[data-perch]')].filter((el) => el !== target?.el && spotOn(el));
      if (list.length) {
        const next = list[Math.floor(Math.random() * list.length)];
        if (perched) vy -= 180;
        perched = false;
        target = spotOn(next);
        kick();
      } else {
        vy -= 260; vx += (Math.random() > 0.5 ? 1 : -1) * 260;
        perched = false; kick();
      }
    },
  };
}
