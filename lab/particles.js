// ============================================================================
// 05. INTERACTIVE GPU PARTICLE MORPHING — 3,600 WebGL2 Point-Cloud Particles
// Samples typography & AE Keyframe Diamond offscreen -> WebGL2 gl.POINTS
// with Spring Morphing + Interactive Cursor Repulsion Vortex.
// ============================================================================

const VS = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos;
layout(location = 1) in float aSize;
layout(location = 2) in float aAccent;

uniform vec2 uRes;
uniform float uDpr;

out float vAccent;

void main() {
  vec2 clip = (aPos / uRes) * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = aSize * uDpr;
  vAccent = aAccent;
}
`;

const FS = `#version 300 es
precision highp float;

in float vAccent;
out vec4 outColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.08, r);
  vec3 cobalt = vec3(0.36, 0.68, 1.0);
  vec3 sand = vec3(0.98, 0.93, 0.84);
  vec3 col = mix(cobalt, sand, vAccent);
  outColor = vec4(col, soft * 0.96);
}
`;

function sampleShape(shapeName, width, height, targetCount) {
  const off = document.createElement('canvas');
  const sw = 480;
  const sh = Math.max(180, Math.round((sw * height) / Math.max(width, 1)));
  off.width = sw;
  off.height = sh;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, sw, sh);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';

  if (shapeName === 'KEYFRAME') {
    const cx = sw * 0.5;
    const cy = sh * 0.5;
    const r = Math.min(sw, sh) * 0.34;
    // Bold beveled AE Easy-Ease Diamond + Bezier handles
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.95, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.95, cy);
    ctx.closePath();
    ctx.lineWidth = r * 0.24;
    ctx.stroke();

    // Inner core diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.42);
    ctx.lineTo(cx + r * 0.4, cy);
    ctx.lineTo(cx, cy + r * 0.42);
    ctx.lineTo(cx - r * 0.4, cy);
    ctx.closePath();
    ctx.fill();

    // Bezier horizontal curve bar + handle dots
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.9, cy);
    ctx.lineTo(cx - r * 1.12, cy);
    ctx.moveTo(cx + r * 1.12, cy);
    ctx.lineTo(cx + r * 1.9, cy);
    ctx.stroke();

    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + s * r * 1.9, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const fontSize = Math.min(sh * 0.62, sw / Math.max(shapeName.length * 0.64, 2.2));
    ctx.font = `900 ${Math.round(fontSize)}px Archivo, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shapeName, sw * 0.5, sh * 0.52);
  }

  const data = ctx.getImageData(0, 0, sw, sh).data;
  const pts = [];
  const step = 2;
  for (let y = 0; y < sh; y += step) {
    for (let x = 0; x < sw; x += step) {
      if (data[(y * sw + x) * 4 + 3] > 120) {
        pts.push((x / sw) * width, (y / sh) * height);
      }
    }
  }

  const out = new Float32Array(targetCount * 2);
  const avail = Math.max(1, pts.length / 2);
  for (let i = 0; i < targetCount; i++) {
    const pick = Math.floor((i * 1.6180339887 % 1) * avail) * 2;
    out[i * 2] = (pts[pick] ?? width * 0.5) + (Math.random() - 0.5) * 1.6;
    out[i * 2 + 1] = (pts[pick + 1] ?? height * 0.5) + (Math.random() - 0.5) * 1.6;
  }
  return out;
}

export function initParticles(stage, canvas, motion, hooks = {}) {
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

  const COUNT = matchMedia('(pointer: coarse)').matches ? 2200 : 3600;
  const px = new Float32Array(COUNT);
  const py = new Float32Array(COUNT);
  const vx = new Float32Array(COUNT);
  const vy = new Float32Array(COUNT);
  const tx = new Float32Array(COUNT);
  const ty = new Float32Array(COUNT);
  const sizes = new Float32Array(COUNT);
  const accent = new Float32Array(COUNT);
  const vboData = new Float32Array(COUNT * 4);

  let w = 640, h = 360, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let currentShape = 'EmEF';

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, vboData.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 8);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 16, 12);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uDpr = gl.getUniformLocation(prog, 'uDpr');

  function setTargetShape(name, instant = false) {
    currentShape = name;
    const sampled = sampleShape(name, w, h, COUNT);
    for (let i = 0; i < COUNT; i++) {
      tx[i] = sampled[i * 2];
      ty[i] = sampled[i * 2 + 1];
      if (instant) {
        px[i] = tx[i];
        py[i] = ty[i];
        vx[i] = 0;
        vy[i] = 0;
      } else {
        // Energetic swirl kick during morph transition
        const ang = Math.atan2(py[i] - h * 0.5, px[i] - w * 0.5) + 1.2;
        vx[i] += Math.cos(ang) * (70 + Math.random() * 90);
        vy[i] += Math.sin(ang) * (70 + Math.random() * 90);
      }
    }
  }

  for (let i = 0; i < COUNT; i++) {
    sizes[i] = 3.2 + Math.random() * 2.5;
    accent[i] = Math.random() < 0.42 ? 1.0 : 0.25 + Math.random() * 0.45;
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = Math.round(r.width);
    h = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    setTargetShape(currentShape, true);
    renderOnce();
  }

  const mouse = { x: -9999, y: -9999, active: false };
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.active = true;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { mouse.active = false; });
  stage.addEventListener('pointerdown', (e) => {
    const r = stage.getBoundingClientRect();
    burstAt(e.clientX - r.left, e.clientY - r.top);
  });

  function burstAt(bx, by) {
    for (let i = 0; i < COUNT; i++) {
      const dx = px[i] - bx;
      const dy = py[i] - by;
      const d = Math.hypot(dx, dy) + 12;
      const f = Math.min(680, 42000 / (d * d) + 140);
      vx[i] += (dx / d) * f + (Math.random() - 0.5) * 80;
      vy[i] += (dy / d) * f + (Math.random() - 0.5) * 80;
    }
    kick();
  }

  function renderOnce() {
    for (let i = 0; i < COUNT; i++) {
      const o = i * 4;
      vboData[o] = px[i];
      vboData[o + 1] = py[i];
      vboData[o + 2] = sizes[i];
      vboData[o + 3] = accent[i];
    }
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vboData);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.clearColor(0.02, 0.048, 0.145, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uDpr, dpr);
    gl.drawArrays(gl.POINTS, 0, COUNT);
  }

  let visible = false, rafId = 0, prev = 0;

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.04) : 1 / 60;
    prev = now;

    const stiffness = 28.0;
    const damp = Math.exp(-6.2 * dt);
    const radius = 92;
    const r2 = radius * radius;

    for (let i = 0; i < COUNT; i++) {
      let ax = (tx[i] - px[i]) * stiffness;
      let ay = (ty[i] - py[i]) * stiffness;

      if (mouse.active) {
        const dx = px[i] - mouse.x;
        const dy = py[i] - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 0.5) {
          const d = Math.sqrt(d2);
          const push = (1 - d / radius) * 1450;
          // Outward repulsion + gentle vortex swirl
          ax += (dx / d) * push - (dy / d) * push * 0.35;
          ay += (dy / d) * push + (dx / d) * push * 0.35;
        }
      }

      vx[i] = (vx[i] + ax * dt) * damp;
      vy[i] = (vy[i] + ay * dt) * damp;
      px[i] += vx[i] * dt;
      py[i] += vy[i] * dt;
    }

    renderOnce();
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    } else if (!motion.ok) {
      setTargetShape(currentShape, true);
      renderOnce();
    }
  }

  const readyBoot = () => {
    resize();
    new ResizeObserver(resize).observe(stage);
  };
  if (document.fonts?.ready) document.fonts.ready.then(readyBoot).catch(readyBoot);
  else readyBoot();

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  }, { rootMargin: '80px 0px' }).observe(stage);

  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  const countLabel = document.getElementById('particle-count');
  if (countLabel) countLabel.textContent = `${COUNT.toLocaleString('en-US')} particles · WebGL2`;

  return {
    morphTo(name) {
      setTargetShape(name, !motion.ok);
      if (!motion.ok) renderOnce();
      else kick();
    },
    burst() {
      burstAt(w * 0.5, h * 0.5);
    },
  };
}
