// ============================================================================
// EmEF Production Hero S_DissolveLuma (WebGL2 Sapphire AE Luminance Dissolve)
// Only renders during the 620ms transition when switching Hero 4-tool previews
// Zero idle GPU cost when resting on the native <img>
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

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uSizeA;
uniform vec2 uSizeB;
uniform vec2 uRes;
uniform float uProgress;

vec2 containUv(vec2 uv, vec2 box, vec2 tex, out float inside) {
  float ba = box.x / max(box.y, 1.0);
  float ta = tex.x / max(tex.y, 1.0);
  vec2 p = uv - 0.5;
  if (ba > ta) {
    p.x *= ba / ta;
  } else {
    p.y *= ta / ba;
  }
  vec2 outUv = p + 0.5;
  inside = step(0.0, outUv.x) * step(outUv.x, 1.0) * step(0.0, outUv.y) * step(outUv.y, 1.0);
  return clamp(outUv, 0.001, 0.999);
}

vec3 sampleContain(sampler2D t, vec2 uv, vec2 box, vec2 tex) {
  float inside;
  vec2 cuv = containUv(uv, box, tex, inside);
  vec3 c = texture(t, vec2(cuv.x, 1.0 - cuv.y)).rgb;
  return mix(vec3(0.043, 0.075, 0.169), c, inside);
}

void main() {
  vec3 colA = sampleContain(uTexA, vUv, uRes, uSizeA);
  vec3 colB = sampleContain(uTexB, vUv, uRes, uSizeB);

  float luma = dot(colA, vec3(0.299, 0.587, 0.114));
  float sweep = vUv.x * 0.22 + vUv.y * 0.08;
  float key = mix(luma, 1.0 - sweep, 0.28);

  float soft = 0.14;
  float thresh = mix(-soft, 1.0 + soft, uProgress);
  float m = smoothstep(thresh - soft, thresh + soft, key);

  // Subtle Sapphire cobalt-white luminance dissolve rim
  float edge = 4.0 * m * (1.0 - m);
  float isActive = smoothstep(0.01, 0.08, uProgress) * (1.0 - smoothstep(0.92, 0.99, uProgress));
  vec3 col = mix(colB, colA, m);
  col += vec3(0.32, 0.62, 1.0) * edge * 0.34 * isActive;

  fragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'luma shader err');
  return s;
}

export function initLumaStage(state) {
  const canvas = document.getElementById('luma-stage-canvas');
  const viewport = document.getElementById('hero-stage-panel');
  if (!canvas || !viewport) return { setMotion() {} };

  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return { setMotion() {} };

  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('luma link err');
  } catch (_) {
    return { setMotion() {} };
  }

  const vao = gl.createVertexArray();
  const u = {
    texA: gl.getUniformLocation(prog, 'uTexA'),
    texB: gl.getUniformLocation(prog, 'uTexB'),
    sizeA: gl.getUniformLocation(prog, 'uSizeA'),
    sizeB: gl.getUniformLocation(prog, 'uSizeB'),
    res: gl.getUniformLocation(prog, 'uRes'),
    progress: gl.getUniformLocation(prog, 'uProgress'),
  };

  const texCache = new Map();
  let animRaf = 0;

  function loadTex(src) {
    if (texCache.has(src)) return Promise.resolve(texCache.get(src));
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        const entry = { tex, w: img.naturalWidth || 1600, h: img.naturalHeight || 1029 };
        texCache.set(src, entry);
        resolve(entry);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function resize() {
    const r = viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }

  window.__emefLumaSwap = (prevTool, nextTool, swapCb) => {
    if (!state.motion || !prevTool || !nextTool || prevTool.img === nextTool.img) return false;
    cancelAnimationFrame(animRaf);
    resize();

    Promise.all([loadTex(prevTool.img), loadTex(nextTool.img)]).then(([a, b]) => {
      if (!a || !b || !state.motion) {
        swapCb();
        return;
      }
      canvas.classList.add('is-active');
      const start = performance.now();
      const dur = 580;
      let swapped = false;

      function frame(now) {
        const raw = Math.min(1, (now - start) / dur);
        const ease = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

        if (!swapped && raw > 0.55) {
          swapped = true;
          swapCb();
        }

        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, a.tex);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, b.tex);
        gl.uniform1i(u.texA, 0);
        gl.uniform1i(u.texB, 1);
        gl.uniform2f(u.sizeA, a.w, a.h);
        gl.uniform2f(u.sizeB, b.w, b.h);
        gl.uniform2f(u.res, canvas.width, canvas.height);
        gl.uniform1f(u.progress, ease);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (raw < 1 && state.motion) {
          animRaf = requestAnimationFrame(frame);
        } else {
          if (!swapped) swapCb();
          canvas.classList.remove('is-active');
        }
      }
      animRaf = requestAnimationFrame(frame);
    });
    return true;
  };

  return {
    setMotion(on) {
      if (!on) {
        cancelAnimationFrame(animRaf);
        canvas.classList.remove('is-active');
      }
    },
  };
}
