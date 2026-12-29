// ============================================================================
// EmEF Production Detailed 3D Origami Bird Companion (Raw WebGL2 · 0 Three.js)
// Authentic Batch-Experiment Behavior: autonomously perches on CTA buttons,
// folds wings cleanly on landing, tracks cursor with curious head yaw, gives
// playful 3-tap button pecks & hops, flies between sections on scroll, and
// steps politely aside in escort mode while you work inside canvas workspaces.
// Dedicated 128x128 HiDPI GPU sprite cuts fillrate by ~98% vs full-viewport.
// ============================================================================

const VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;
layout(location = 2) in float aMat;

uniform mat4 uProj;
uniform mat4 uModel;
uniform float uLift;
uniform float uSweep;
uniform float uTuck;
uniform float uLag;
uniform float uPerch;

out vec3 vNorm;
out float vMat;

void wingDeform(inout vec3 p, inout vec3 n) {
  // Wing articulation applies only outside the torso half-width (|z| > 0.25)
  // Exclude tail feathers (x < -0.78) so the forked swallowtail stays crisp & independent
  if (p.x < -0.78) {
    // Gentle tail balance tilt when perched vs level in flight
    float tAng = -0.14 * uPerch;
    float ct = cos(tAng), st = sin(tAng);
    vec2 tx = vec2(p.x + 0.78, p.y - 0.14);
    p.x = -0.78 + tx.x * ct - tx.y * st;
    p.y = 0.14 + tx.x * st + tx.y * ct;
    return;
  }

  float side = p.z < 0.0 ? -1.0 : 1.0;
  float d = abs(p.z) - 0.25;
  if (d <= 0.0) return;

  float w = smoothstep(0.0, 1.32, d);
  float far = clamp(d / 2.35, 0.0, 1.0);

  // Sweep backward & tuck cleanly along body when perched
  float a = uSweep * w;
  float ca = cos(a), sa = sin(a);
  vec2 q = vec2(p.x - 0.34, d * (1.0 - uTuck * 0.52 * w));
  q = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);
  vec2 nq = vec2(n.x, n.z * side);
  nq = vec2(nq.x * ca - nq.y * sa, nq.x * sa + nq.y * ca);

  // Dihedral lift + elastic feather-tip lag
  float b = (uLift + uLag * far) * w;
  float cb = cos(b), sb = sin(b);
  vec2 r = vec2(p.y - 0.14, q.y);
  r = vec2(r.x * cb + r.y * sb, -r.x * sb + r.y * cb);
  vec2 nr = vec2(n.y, nq.y);
  nr = vec2(nr.x * cb + nr.y * sb, -nr.x * sb + nr.y * cb);

  p = vec3(0.34 + q.x, 0.14 + r.x, side * (0.25 + r.y));
  n = normalize(vec3(nq.x, nr.x, side * nr.y));
}

void main() {
  vec3 p = aPos;
  vec3 n = aNorm;
  wingDeform(p, n);
  vec4 wp = uModel * vec4(p, 1.0);
  vNorm = normalize(mat3(uModel) * n);
  vMat = aMat;
  gl_Position = uProj * wp;
}`;

const FS = `#version 300 es
precision highp float;

in vec3 vNorm;
in float vMat;
uniform float uDark;
out vec4 outColor;

void main() {
  vec3 N = normalize(gl_FrontFacing ? vNorm : -vNorm);
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(-0.46, 0.78, 0.62));
  vec3 L2 = normalize(vec3(0.72, -0.32, 0.52));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 42.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);

  // 5 Crisp Origami Paper-Fold Materials:
  // 0: Primary royal cobalt / soft ice-silver torso & inner wing
  // 1: Mid-fold cerulean / pearl-cream secondary coverts & crest
  // 2: Deep indigo-navy / bright cobalt beak, eye facet & tail accent
  // 3: Crisp silver-cream / luminous sand paper crease & wingtip primaries
  // 4: Warm gold-amber / honey accent on beak ridge & crest tip
  vec3 baseLight;
  vec3 baseDark;
  if (vMat > 3.5) {
    baseLight = vec3(0.86, 0.62, 0.16);
    baseDark  = vec3(0.98, 0.84, 0.44);
  } else if (vMat > 2.5) {
    baseLight = vec3(0.80, 0.87, 0.98);
    baseDark  = vec3(0.96, 0.92, 0.84);
  } else if (vMat > 1.5) {
    baseLight = vec3(0.02, 0.07, 0.25);
    baseDark  = vec3(0.26, 0.54, 1.00);
  } else if (vMat > 0.5) {
    baseLight = vec3(0.14, 0.40, 0.92);
    baseDark  = vec3(0.84, 0.89, 0.98);
  } else {
    baseLight = vec3(0.04, 0.18, 0.58);
    baseDark  = vec3(0.56, 0.72, 0.96);
  }

  vec3 base = mix(baseLight, baseDark, uDark);
  vec3 rimCol = mix(vec3(0.86, 0.92, 1.0), vec3(0.46, 0.74, 1.0), uDark);
  vec3 bounce = mix(vec3(0.94, 0.89, 0.80), vec3(0.14, 0.26, 0.56), uDark);

  // Origami crease horizon contrast band to emphasize every sharp paper fold
  float crease = exp(-pow((N.y + 0.10) * 4.8, 2.0));
  vec3 col = base * (0.38 + 0.80 * diff1) + bounce * diff2 * 0.30;
  col *= (1.0 - 0.22 * crease);
  col += vec3(1.0, 0.99, 0.96) * spec * mix(0.64, 0.88, uDark);
  col += rimCol * fresnel * mix(0.50, 0.78, uDark);

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// High-Detail Sculpted 3D Origami Swallow / Crane (~112 flat-shaded origami facets)
function buildDetailedBirdGeom() {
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
  function mirror(a, b, c, mat) {
    tri(a, b, c, mat);
    tri([a[0], a[1], -a[2]], [c[0], c[1], -c[2]], [b[0], b[1], -b[2]], mat);
  }

  // --- 1. Sculpted Head, Beak, Eye Jewel & Origami Crown Crest ---
  const beakTip   = [1.78, 0.16, 0.0];
  const beakTop   = [1.26, 0.28, 0.0];
  const beakBot   = [1.24, 0.05, 0.0];
  const beakSide  = [1.24, 0.16, 0.09];
  const brow      = [1.04, 0.48, 0.0];
  const crown     = [0.64, 0.56, 0.0];
  const crestTip  = [0.34, 0.72, 0.0]; // swept origami head crest
  const nape      = [0.32, 0.44, 0.0];
  const eyeFront  = [1.06, 0.26, 0.15];
  const eyeTop    = [0.92, 0.36, 0.17];
  const eyeBack   = [0.80, 0.24, 0.18];
  const cheek     = [0.94, 0.10, 0.19];
  const throat    = [0.92, -0.06, 0.0];

  // Pointed upper & lower folded beak (warm gold/dark accent)
  mirror(beakTip, beakSide, beakTop, 4);
  mirror(beakTip, beakBot, beakSide, 2);
  // Forehead diamond & sculpted crown crest
  mirror(beakTop, beakSide, eyeFront, 3);
  mirror(beakTop, eyeFront, brow, 3);
  mirror(brow, eyeFront, eyeTop, 1);
  mirror(brow, eyeTop, crown, 1);
  mirror(crown, eyeTop, crestTip, 3);
  mirror(crestTip, eyeTop, nape, 1);
  // Crisp faceted dark origami eye & orbital cheek
  mirror(eyeFront, cheek, eyeTop, 2);
  mirror(eyeTop, cheek, eyeBack, 2);
  mirror(beakSide, beakBot, cheek, 0);
  mirror(beakBot, throat, cheek, 0);

  // --- 2. Multi-Faceted Neck, Breast Keel, Dorsal Spine & Tucked Feet ---
  const chestTop  = [0.58, -0.22, 0.0];
  const chestMid  = [0.16, -0.32, 0.0];
  const belly     = [-0.36, -0.22, 0.0];
  const vent      = [-0.82, -0.04, 0.0];
  const backFront = [0.06, 0.42, 0.0];
  const backMid   = [-0.42, 0.32, 0.0];
  const rump      = [-0.88, 0.18, 0.0];

  const neckSide  = [0.62, 0.20, 0.24];
  const shoulder  = [0.28, 0.22, 0.30];
  const rib       = [0.12, -0.06, 0.28];
  const flank     = [-0.34, 0.06, 0.25];
  const hip       = [-0.74, 0.08, 0.17];

  // Neck & sculpted chest keel folds
  mirror(crown, eyeBack, neckSide, 0);
  mirror(crown, neckSide, nape, 1);
  mirror(nape, neckSide, backFront, 1);
  mirror(eyeBack, cheek, neckSide, 0);
  mirror(cheek, throat, chestTop, 3);
  mirror(cheek, chestTop, neckSide, 0);
  mirror(neckSide, chestTop, rib, 3);
  mirror(neckSide, rib, shoulder, 0);
  mirror(backFront, neckSide, shoulder, 0);
  // Mid torso & tapered ventral keel
  mirror(backFront, shoulder, backMid, 1);
  mirror(backMid, shoulder, flank, 0);
  mirror(shoulder, rib, flank, 0);
  mirror(rib, chestTop, chestMid, 3);
  mirror(rib, chestMid, belly, 3);
  mirror(rib, belly, flank, 0);
  mirror(backMid, flank, rump, 1);
  mirror(flank, belly, hip, 0);
  mirror(flank, hip, rump, 0);
  mirror(belly, vent, hip, 3);
  mirror(hip, vent, rump, 1);

  // Subtle folded perch feet tucked cleanly beneath chest keel
  const footBase = [0.08, -0.28, 0.10];
  const footToe1 = [0.24, -0.44, 0.13];
  const footToe2 = [0.02, -0.44, 0.08];
  mirror(footBase, footToe2, footToe1, 2);

  // --- 3. Multi-Plume Forked Swallowtail (x < -0.78) ---
  const tailCenter = [-1.42, 0.18, 0.0];
  const tailNotch  = [-1.22, 0.14, 0.14];
  const tailMid    = [-1.52, 0.22, 0.28];
  const tailOuter  = [-2.06, 0.30, 0.56]; // long crisp swallowtail streamers
  const tailEdge   = [-1.30, 0.12, 0.34];

  mirror(rump, tailNotch, tailCenter, 3);
  mirror(rump, hip, tailEdge, 1);
  mirror(rump, tailEdge, tailNotch, 1);
  mirror(tailNotch, tailEdge, tailMid, 2);
  mirror(tailEdge, tailOuter, tailMid, 2);
  mirror(tailNotch, tailMid, tailOuter, 1);

  // --- 4. 3-Tier Articulated Origami Wings with Serrated Primary Tips ---
  const wL0 = [0.54, 0.21, 0.27], wM0 = [0.08, 0.24, 0.28], wT0 = [-0.40, 0.10, 0.26];
  const wL1 = [0.48, 0.29, 0.92], wM1 = [0.02, 0.30, 0.90], wT1 = [-0.52, 0.11, 0.86];
  const wL2 = [0.22, 0.27, 1.60], wM2 = [-0.22, 0.24, 1.56], wT2 = [-0.68, 0.09, 1.46];
  // 3 serrated swept primary wingtip feathers for unmistakable detailed silhouette!
  const tipA = [-0.46, 0.22, 2.52]; // outer leading primary
  const tipB = [-0.74, 0.17, 2.26]; // mid primary feather
  const tipC = [-0.90, 0.12, 1.88]; // inner trailing primary
  const notchAB = [-0.48, 0.18, 1.98];
  const notchBC = [-0.70, 0.13, 1.72];

  // Inner covert panels
  mirror(wL0, wL1, wM1, 0);
  mirror(wL0, wM1, wM0, 3);
  mirror(wM0, wM1, wT0, 0);
  mirror(wM1, wT1, wT0, 1);
  // Mid-wing sculpted fold ridge
  mirror(wL1, wL2, wM2, 0);
  mirror(wL1, wM2, wM1, 3);
  mirror(wM1, wM2, wT1, 1);
  mirror(wM2, wT2, wT1, 1);
  // Swept serrated primary wingtips
  mirror(wL2, tipA, notchAB, 3);
  mirror(wL2, notchAB, wM2, 1);
  mirror(wM2, notchAB, tipB, 1);
  mirror(wM2, tipB, notchBC, 0);
  mirror(wM2, notchBC, wT2, 1);
  mirror(wT2, notchBC, tipC, 2);

  return { data: new Float32Array(verts), count: verts.length / 7 };
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'bird shader err');
  return s;
}

function mat4Ortho(l, r, b, t, n, f) {
  const m = new Float32Array(16);
  m[0] = 2 / (r - l); m[5] = 2 / (t - b); m[10] = -2 / (f - n);
  m[12] = -(r + l) / (r - l); m[13] = -(t + b) / (t - b); m[14] = -(f + n) / (f - n); m[15] = 1;
  return m;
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

  return new Float32Array([
    fx * scale, fy * scale, fz * scale, 0,
    ux * scale, uy * scale, uz * scale, 0,
    lx * scale, ly * scale, lz * scale, 0,
    posX, posY, 0, 1,
  ]);
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;

const PERCH_SEL = [
  'a.btn:not(.btn-nav)',
  'button.btn',
  '.dock-tab',
  '.scrub-step-btn',
  '.scrub-play-btn',
  '.kurv-mode-btn',
  '.mk-btn--primary',
].join(', ');

const WORKSPACE_SEL = '#mk-graph, .lg-host, .tgal-stage, #ascii-wordmark, [data-split-gutter], #audio-popover, #beat-viz-dock, .scrub-canvas-wrap';

export function initOrigamiBird(state) {
  let canvas = document.getElementById('bird-canvas');
  const finePointer =
    window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches ||
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canvas || !finePointer) return { setMotion() {}, setTheme() {} };

  const geom = buildDetailedBirdGeom();
  const size = 128;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let gl = null;
  let prog = null;
  let vao = null;
  let u = null;
  let ctx2d = null;

  function setupCanvasDims(c) {
    c.style.width = `${size}px`;
    c.style.height = `${size}px`;
    c.width = Math.round(size * dpr);
    c.height = Math.round(size * dpr);
  }

  function initWebGL2() {
    const context = canvas.getContext('webgl2', {
      alpha: true, antialias: true, depth: true, premultipliedAlpha: true, powerPreference: 'low-power',
    });
    if (!context) return false;
    try {
      const p = context.createProgram();
      context.attachShader(p, compile(context, context.VERTEX_SHADER, VS));
      context.attachShader(p, compile(context, context.FRAGMENT_SHADER, FS));
      context.linkProgram(p);
      if (!context.getProgramParameter(p, context.LINK_STATUS)) throw new Error('bird link err');

      const v = context.createVertexArray();
      const b = context.createBuffer();
      context.bindVertexArray(v);
      context.bindBuffer(context.ARRAY_BUFFER, b);
      context.bufferData(context.ARRAY_BUFFER, geom.data, context.STATIC_DRAW);
      context.enableVertexAttribArray(0);
      context.vertexAttribPointer(0, 3, context.FLOAT, false, 28, 0);
      context.enableVertexAttribArray(1);
      context.vertexAttribPointer(1, 3, context.FLOAT, false, 28, 12);
      context.enableVertexAttribArray(2);
      context.vertexAttribPointer(2, 1, context.FLOAT, false, 28, 24);

      setupCanvasDims(canvas);
      context.viewport(0, 0, canvas.width, canvas.height);
      context.enable(context.DEPTH_TEST);

      gl = context;
      prog = p;
      vao = v;
      u = {
        proj: gl.getUniformLocation(prog, 'uProj'),
        model: gl.getUniformLocation(prog, 'uModel'),
        lift: gl.getUniformLocation(prog, 'uLift'),
        sweep: gl.getUniformLocation(prog, 'uSweep'),
        tuck: gl.getUniformLocation(prog, 'uTuck'),
        lag: gl.getUniformLocation(prog, 'uLag'),
        perch: gl.getUniformLocation(prog, 'uPerch'),
        dark: gl.getUniformLocation(prog, 'uDark'),
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  function switchTo2D() {
    gl = null;
    // A canvas bound to WebGL cannot also return a 2D context, so replace cleanly in-place
    const next = document.createElement('canvas');
    next.id = canvas.id;
    next.className = canvas.className;
    next.setAttribute('aria-hidden', 'true');
    setupCanvasDims(next);
    next.style.transform = canvas.style.transform;
    next.style.opacity = canvas.style.opacity;
    if (canvas.parentNode) canvas.parentNode.replaceChild(next, canvas);
    canvas = next;
    ctx2d = canvas.getContext('2d');
    if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (!initWebGL2()) {
    switchTo2D();
    if (!ctx2d) return { setMotion() {}, setTheme() {} };
  } else {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (!ctx2d) switchTo2D();
    });
  }

  // Pure CPU 3D-projected fallback (renders identical 112-facet Origami Swallow if WebGL2 is off/lost!)
  const MAT_LIGHT = [
    [10, 46, 148],
    [36, 102, 235],
    [6, 18, 64],
    [204, 222, 250],
    [219, 158, 41],
  ];
  const MAT_DARK = [
    [143, 184, 245],
    [214, 227, 250],
    [66, 138, 255],
    [245, 235, 214],
    [250, 214, 112],
  ];
  const triCount = (geom.count / 3) | 0;
  const sortList = new Array(triCount);
  for (let i = 0; i < triCount; i++) {
    sortList[i] = { z: 0, x0: 0, y0: 0, x1: 0, y1: 0, x2: 0, y2: 0, col: '' };
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function deformCpu(px0, py0, pz0, uLift, uSweep, uTuck, uLag, uPerch) {
    let x = px0, y = py0, z = pz0;
    if (x < -0.78) {
      const tAng = -0.14 * uPerch;
      const ct = Math.cos(tAng), st = Math.sin(tAng);
      const tx = x + 0.78, ty = y - 0.14;
      return [-0.78 + tx * ct - ty * st, 0.14 + tx * st + ty * ct, z];
    }
    const side = z < 0 ? -1 : 1;
    const d = Math.abs(z) - 0.25;
    if (d <= 0) return [x, y, z];
    const w = smoothstep(0, 1.32, d);
    const far = clamp(d / 2.35, 0, 1);
    const a = uSweep * w;
    const ca = Math.cos(a), sa = Math.sin(a);
    const qx0 = x - 0.34, qy0 = d * (1 - uTuck * 0.52 * w);
    const qx = qx0 * ca - qy0 * sa, qy = qx0 * sa + qy0 * ca;
    const b = (uLift + uLag * far) * w;
    const cb = Math.cos(b), sb = Math.sin(b);
    const rx0 = y - 0.14;
    const rx = rx0 * cb + qy * sb, ry = -rx0 * sb + qy * cb;
    return [0.34 + qx, 0.14 + rx, side * (0.25 + ry)];
  }

  function render2d(model, uLift, uSweep, uTuck, uLag, uPerch, dark) {
    if (!ctx2d) return;
    ctx2d.clearRect(0, 0, size, size);
    const data = geom.data;
    const pal = dark ? MAT_DARK : MAT_LIGHT;
    const half = size * 0.5;
    const m0 = model[0], m1 = model[1], m2 = model[2];
    const m4 = model[4], m5 = model[5], m6 = model[6];
    const m8 = model[8], m9 = model[9], m10 = model[10];
    const m12 = model[12], m13 = model[13], m14 = model[14];
    const l1x = -0.42, l1y = 0.71, l1z = 0.56;

    for (let i = 0; i < triCount; i++) {
      const o = i * 21;
      const p0 = deformCpu(data[o], data[o + 1], data[o + 2], uLift, uSweep, uTuck, uLag, uPerch);
      const p1 = deformCpu(data[o + 7], data[o + 8], data[o + 9], uLift, uSweep, uTuck, uLag, uPerch);
      const p2 = deformCpu(data[o + 14], data[o + 15], data[o + 16], uLift, uSweep, uTuck, uLag, uPerch);

      const x0 = m0 * p0[0] + m4 * p0[1] + m8 * p0[2] + m12;
      const y0 = m1 * p0[0] + m5 * p0[1] + m9 * p0[2] + m13;
      const z0 = m2 * p0[0] + m6 * p0[1] + m10 * p0[2] + m14;

      const x1 = m0 * p1[0] + m4 * p1[1] + m8 * p1[2] + m12;
      const y1 = m1 * p1[0] + m5 * p1[1] + m9 * p1[2] + m13;
      const z1 = m2 * p1[0] + m6 * p1[1] + m10 * p1[2] + m14;

      const x2 = m0 * p2[0] + m4 * p2[1] + m8 * p2[2] + m12;
      const y2 = m1 * p2[0] + m5 * p2[1] + m9 * p2[2] + m13;
      const z2 = m2 * p2[0] + m6 * p2[1] + m10 * p2[2] + m14;

      const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
      const vx0 = x2 - x0, vy0 = y2 - y0, vz0 = z2 - z0;
      let nx = uy * vz0 - uz * vy0;
      let ny = uz * vx0 - ux * vz0;
      let nz = ux * vy0 - uy * vx0;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }

      const diff = Math.max(0, nx * l1x + ny * l1y + nz * l1z);
      const shade = 0.42 + 0.68 * diff;
      const matIdx = clamp(Math.round(data[o + 6]), 0, 4);
      const rgb = pal[matIdx];
      const r = Math.min(255, Math.round(rgb[0] * shade));
      const g = Math.min(255, Math.round(rgb[1] * shade));
      const b = Math.min(255, Math.round(rgb[2] * shade));

      const slot = sortList[i];
      slot.z = (z0 + z1 + z2) / 3;
      slot.x0 = half + x0; slot.y0 = half - y0;
      slot.x1 = half + x1; slot.y1 = half - y1;
      slot.x2 = half + x2; slot.y2 = half - y2;
      slot.col = `rgb(${r},${g},${b})`;
    }

    sortList.sort((a, b) => a.z - b.z);
    for (let i = 0; i < triCount; i++) {
      const t = sortList[i];
      ctx2d.fillStyle = t.col;
      ctx2d.beginPath();
      ctx2d.moveTo(t.x0, t.y0);
      ctx2d.lineTo(t.x1, t.y1);
      ctx2d.lineTo(t.x2, t.y2);
      ctx2d.closePath();
      ctx2d.fill();
    }
  }

  const proj = mat4Ortho(-size / 2, size / 2, -size / 2, size / 2, -320, 320);
  const baseScale = size * 0.168;

  let rafId = 0;
  let lastT = 0;
  let px = Math.min(window.innerWidth * 0.25, 320);
  let py = 360;
  let vx = 0, vy = 0;
  let dirX = 1, dirY = 0;
  let prevAngle = 0, bankRoll = 0;
  let mouseX = window.innerWidth * 0.5;
  let lookYaw = 0, targetYaw = 0, nextLookAt = 0;
  let perchBlend = 0, wingAmp = 0.7, wingPhase = 0, flightClock = 0;
  let perched = false, nextPeckAt = 0, peckIndex = -1, nextHopAt = 0, hopStart = -1e9;
  let hoveredEl = null, inWorkspace = false, target = null, lastScrollAt = -1e9;

  const isTyping = () => !!document.activeElement?.matches?.('input, textarea, select');
  const isModalOpen = () => document.body.classList.contains('drawer-open');

  function spotOn(el) {
    if (!el || !el.isConnected) return null;
    const navBottom = document.querySelector('.glass-nav')?.getBoundingClientRect().bottom || 78;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    if (r.top < navBottom + 28 || r.bottom > window.innerHeight - 16) return null;
    const tx = clamp(r.right - Math.min(44, r.width * 0.26), 54, window.innerWidth - 54);
    const ty = r.top - 11;
    return { x: tx, y: ty, el, escort: false };
  }

  function escortSpot() {
    return {
      x: window.innerWidth - (window.innerWidth > 900 ? 74 : 58),
      y: clamp(window.innerHeight * 0.42, 126, window.innerHeight - 120),
      el: null,
      escort: true,
    };
  }

  function pickTarget() {
    if (isTyping() || inWorkspace) return escortSpot();
    if (hoveredEl) {
      const h = spotOn(hoveredEl);
      if (h) return h;
    }
    // Prefer primary CTA buttons first, then active tabs/pills closest to upper-middle reading zone
    let best = null;
    let bestScore = Infinity;
    const candidates = document.querySelectorAll(PERCH_SEL);
    const idealY = window.innerHeight * 0.48;
    for (const el of candidates) {
      const s = spotOn(el);
      if (!s) continue;
      const isPrimary = el.matches('.btn-primary, .btn-inv-primary, .dock-tab.is-active, .scrub-step-btn.is-active');
      const score = Math.abs(s.y - idealY) + (isPrimary ? 0 : 180);
      if (score < bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best || escortSpot();
  }

  // Start perched elegantly on the Hero primary CTA button right away!
  const initTarget = pickTarget();
  if (initTarget) {
    target = initTarget;
    px = initTarget.x;
    py = initTarget.y;
    if (!initTarget.escort) {
      perched = true;
      perchBlend = 1;
      nextPeckAt = performance.now() + 1800;
      nextHopAt = performance.now() + 6200;
    }
  }

  function frame(now) {
    rafId = 0;
    if (!state.motion || document.hidden || isModalOpen()) {
      canvas.style.opacity = '0';
      return;
    }
    canvas.style.opacity = '1';

    const dt = lastT ? Math.min((now - lastT) / 1000, 1 / 30) : 1 / 60;
    lastT = now;
    const sec = now / 1000;
    flightClock += dt;

    if (isTyping() || inWorkspace) {
      if (!target || !target.escort) {
        if (perched) vy -= 140;
        perched = false;
        target = escortSpot();
      }
    } else if (target?.el) {
      const upd = spotOn(target.el);
      if (upd) {
        target.x = upd.x;
        target.y = upd.y;
        if (perched) {
          px = target.x;
          py = target.y;
        }
      } else {
        if (perched) vy -= 140;
        perched = false;
        target = null;
      }
    }

    if (!target && now - lastScrollAt > 160) target = pickTarget();
    if (!target) target = escortSpot();

    const tx = target.x;
    const ty = target.y + (target.escort ? Math.sin(sec * 1.6) * 12 : 0);

    // Critically-damped spring flight physics (identical snappy organic arc from Batch 2!)
    const k = target.escort ? 24 : 46;
    const damp = 2 * Math.sqrt(k) * (target.escort ? 0.84 : 0.9);
    vx += ((tx - px) * k - vx * damp) * dt;
    vy += ((ty - py) * k - vy * damp) * dt;
    px += vx * dt;
    py += vy * dt;

    const speed = Math.hypot(vx, vy);
    const dist = Math.hypot(tx - px, ty - py);

    // Land & fold wings when arriving on a button!
    if (!target.escort && !perched && speed < 26 && dist < 5.5) {
      perched = true;
      nextPeckAt = now + 1100;
      peckIndex = -1;
      nextHopAt = now + 5200 + Math.random() * 3400;
      px = tx; py = ty; vx = 0; vy = 0;
    }

    // Occasional playful little hop while perched
    let hopArc = 0;
    if (perched) {
      if (now > nextHopAt && now > nextPeckAt + 700) {
        hopStart = now;
        nextHopAt = now + 6800 + Math.random() * 4800;
      }
      hopArc = Math.max(0, Math.sin(Math.PI * clamp((now - hopStart) / 500, 0, 1)));
    }

    // Playful 3-tap button peck (gives tactile micro-bounce to the perched button!)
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
        if (ps > 0.74) {
          nextPeckAt = now + 3400 + Math.random() * 2600;
          peckIndex = -1;
        }
      }
    }

    // Wing-fold & aerodynamic flapping envelope
    const targetPerch = perched ? (hopArc > 0.05 ? 0.16 : 1.0) : 0.0;
    perchBlend += (targetPerch - perchBlend) * Math.min(1, dt * (hopArc > 0.05 ? 11 : 6.8));

    const flapping = speed > 340 || (flightClock % 2.8) < 1.75;
    const approach = !perched ? clamp(1 - dist / 95, 0, 1) : 0;
    const desiredAmp = perched
      ? (hopArc > 0.05 ? 0.92 : 0.0)
      : (target.escort && speed < 110 ? 0.62 : (flapping ? clamp(speed / 320, 0.44, 1.0) : 0.08));
    wingAmp += (desiredAmp - wingAmp) * Math.min(1, dt * 7);
    const freq = hopArc > 0.05 ? 4.8 : (2.6 + 2.3 * Math.min(1, speed / 450)) * (flapping ? 1 : 0.38);
    wingPhase += dt * Math.PI * 2 * freq;

    const uLift = lerp(-0.16 + 0.24 * approach + wingAmp * 0.68 * Math.sin(wingPhase), -0.92, perchBlend);
    const uSweep = 1.04 * perchBlend;
    const uTuck = 0.86 * perchBlend;
    const uLag = lerp(0.50 * wingAmp * Math.sin(wingPhase - 1.05), 0.0, perchBlend);

    // Facing direction & curious cursor glance when perched
    if (perched) {
      dirX = px < window.innerWidth * 0.5 ? 1 : -1;
      dirY = 0;
      if (now > nextLookAt) {
        targetYaw = clamp(Math.sign(mouseX - px) * dirX * 0.44 + (Math.random() * 2 - 1) * 0.2, -0.56, 0.56);
        nextLookAt = now + 950 + Math.random() * 1600;
      }
    } else {
      targetYaw = 0;
      if (target.escort && speed < 80) {
        dirX = -0.92;
        dirY = 0.26;
      } else if (speed > 20) {
        dirX = vx / speed;
        dirY = -vy / speed;
      }
    }
    lookYaw += (targetYaw - lookYaw) * Math.min(1, dt * 5.2);

    const angle = Math.atan2(dirY, dirX);
    let dAngle = angle - prevAngle;
    dAngle = Math.atan2(Math.sin(dAngle), Math.cos(dAngle));
    prevAngle = angle;
    const desiredRoll = !perched ? clamp((-dAngle / Math.max(dt, 0.008)) * 0.14, -0.65, 0.65) : 0;
    bankRoll += (desiredRoll - bankRoll) * Math.min(1, dt * 5);

    const breathe = perched ? Math.sin(sec * 2.2) * 0.028 : 0;
    const bobY = perched ? hopArc * 10 - peckPulse * 3.0 : Math.sin(sec * 2.6) * 3.0;
    const tiltZ = lerp(0.46, 0.16, perchBlend);
    const peckPitch = -0.52 * peckPulse;

    const model = buildModelMatrix(
      dirX,
      clamp(dirY + 0.34 * approach, -0.65, 0.78),
      tiltZ,
      bankRoll,
      lookYaw * (1 - peckPulse),
      peckPitch,
      peckPulse * 2.4 * dirX,
      bobY,
      baseScale * (1 + breathe)
    );

    if (gl && !gl.isContextLost()) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(u.proj, false, proj);
      gl.uniformMatrix4fv(u.model, false, model);
      gl.uniform1f(u.lift, uLift);
      gl.uniform1f(u.sweep, uSweep);
      gl.uniform1f(u.tuck, uTuck);
      gl.uniform1f(u.lag, uLag);
      gl.uniform1f(u.perch, perchBlend);
      gl.uniform1f(u.dark, state.dark ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, geom.count);
    } else {
      if (!ctx2d) switchTo2D();
      render2d(model, uLift, uSweep, uTuck, uLag, perchBlend, state.dark);
    }

    canvas.style.transform = `translate3d(${(px - size / 2).toFixed(1)}px, ${(py - size / 2).toFixed(1)}px, 0)`;
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (!state.motion || document.hidden || isModalOpen()) return;
    if (!rafId) {
      lastT = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    canvas.style.opacity = '0';
  }

  function releaseTarget() {
    if (perched) vy -= 130;
    perched = false;
    target = null;
    start();
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') mouseX = e.clientX;
    const hitWs = !!(e.target && e.target.closest && e.target.closest(WORKSPACE_SEL));
    if (hitWs !== inWorkspace) {
      inWorkspace = hitWs;
      if (!inWorkspace && target?.escort) releaseTarget();
    }
  }, { passive: true });

  // Fly immediately to perch on ANY button the user hovers!
  document.addEventListener('pointerover', (e) => {
    const el = e.target?.closest?.(PERCH_SEL);
    if (el && el !== hoveredEl) {
      hoveredEl = el;
      if (target?.el !== el) {
        releaseTarget();
      } else if (perched) {
        hopStart = performance.now();
        nextPeckAt = performance.now() + 650;
        peckIndex = -1;
      }
    }
  }, { passive: true });

  document.addEventListener('pointerout', (e) => {
    if (hoveredEl && e.target?.closest?.(PERCH_SEL) === hoveredEl && !hoveredEl.contains(e.relatedTarget)) {
      hoveredEl = null;
    }
  }, { passive: true });

  window.addEventListener('scroll', () => {
    lastScrollAt = performance.now();
    // If current perched button scrolled near/out of viewport, fly to next visible button!
    if (target?.el && !spotOn(target.el)) releaseTarget();
    else start();
  }, { passive: true });

  window.addEventListener('resize', releaseTarget, { passive: true });
  document.addEventListener('focusin', start);
  document.addEventListener('focusout', () => {
    if (!isTyping() && target?.escort) releaseTarget();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  // Pause completely (0 rAF) while Lightbox / Release / Mobile Drawer modal is open
  new MutationObserver(() => {
    if (isModalOpen()) stop();
    else start();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  if (state.motion) start();

  return {
    setMotion(on) {
      if (on) start();
      else stop();
    },
    setTheme() {},
  };
}
