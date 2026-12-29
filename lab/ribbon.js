// ============================================================================
// 06. INTERACTIVE KURV BEZIER RIBBON TRAIL — Canvas 2D Spring Chain
// Smooth velocity-responsive Bezier ribbon + AE keyframe diamond nodes.
// ============================================================================

export function initRibbon(stage, canvas, motion, hooks = {}) {
  if (!stage || !canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const POINTS = 42;
  const chain = Array.from({ length: POINTS }, () => ({ x: 0, y: 0 }));
  const keyNodes = []; // { x, y, life, size }

  let w = 640, h = 260, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let targetX = 320, targetY = 130;
  let lastX = 320, lastY = 130;
  let autoDemo = true;
  let visible = false;
  let rafId = 0;
  let clock = 0;
  let prev = 0;
  let nodeCooldown = 0;

  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width;
    h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    targetX = w * 0.5;
    targetY = h * 0.5;
    // Seed initial graceful S-curve so the ribbon is rich on frame 1
    for (let i = 0; i < POINTS; i++) {
      const t = i / (POINTS - 1);
      chain[i].x = w * (0.5 + 0.34 * Math.sin(-t * 2.1));
      chain[i].y = h * (0.5 + 0.28 * Math.sin(-t * 4.2));
    }
    lastX = chain[0].x;
    lastY = chain[0].y;
    drawFrame(0);
  }

  function drawGrid(dark) {
    ctx.strokeStyle = dark ? 'rgba(130, 168, 255, 0.08)' : 'rgba(6, 43, 138, 0.07)';
    ctx.lineWidth = 1;
    const step = 36;
    ctx.beginPath();
    for (let x = step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    // Subtle horizontal timeline center rule
    ctx.strokeStyle = dark ? 'rgba(130, 168, 255, 0.2)' : 'rgba(6, 43, 138, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();
  }

  function drawDiamond(x, y, r, fill, stroke) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r, 0);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFrame(dt) {
    const dark = document.documentElement.dataset.theme === 'dark';
    ctx.clearRect(0, 0, w, h);
    drawGrid(dark);

    if (autoDemo && motion.ok) {
      clock += dt;
      // Smooth figure-8 / Ease-In-Out S-curve demo
      targetX = w * (0.5 + 0.36 * Math.sin(clock * 1.45));
      targetY = h * (0.5 + 0.30 * Math.sin(clock * 2.9));
    }

    const follow = dt > 0 ? Math.min(1, dt * 16) : 1;
    chain[0].x += (targetX - chain[0].x) * follow;
    chain[0].y += (targetY - chain[0].y) * follow;

    // Trail history spacing so the ribbon always sweeps gracefully behind the head
    const segFollow = dt > 0 ? Math.min(0.42, dt * 12) : 0;
    if (segFollow > 0) {
      for (let i = POINTS - 1; i >= 1; i--) {
        chain[i].x += (chain[i - 1].x - chain[i].x) * segFollow;
        chain[i].y += (chain[i - 1].y - chain[i].y) * segFollow;
      }
    }

    const speed = Math.hypot(chain[0].x - lastX, chain[0].y - lastY);
    lastX = chain[0].x;
    lastY = chain[0].y;

    nodeCooldown -= dt;
    if (speed > 1.8 && nodeCooldown <= 0 && motion.ok) {
      keyNodes.push({ x: chain[0].x, y: chain[0].y, life: 1.0, size: Math.min(9.5, 5 + speed * 0.25) });
      if (keyNodes.length > 26) keyNodes.shift();
      nodeCooldown = 0.08;
    }

    // Draw tapering Bezier speed-graph ribbon (with soft glow halo + crisp core)
    for (let i = 0; i < POINTS - 2; i++) {
      const p0 = chain[i];
      const p1 = chain[i + 1];
      const p2 = chain[i + 2];
      const mx1 = (p0.x + p1.x) * 0.5;
      const my1 = (p0.y + p1.y) * 0.5;
      const mx2 = (p1.x + p2.x) * 0.5;
      const my2 = (p1.y + p2.y) * 0.5;
      const t = 1 - i / POINTS;

      ctx.beginPath();
      ctx.moveTo(mx1, my1);
      ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
      ctx.lineWidth = Math.max(1.8, (6.5 + Math.min(10, speed * 0.45)) * t * t);
      ctx.lineCap = 'round';
      ctx.strokeStyle = dark
        ? `rgba(92, 152, 255, ${(t * 0.95).toFixed(3)})`
        : `rgba(6, 43, 138, ${(t * 0.92).toFixed(3)})`;
      ctx.stroke();
    }

    // Draw Bezier tangent handle lines from head node
    const head = chain[0];
    const neck = chain[3];
    const tx = head.x + (head.x - neck.x) * 1.4;
    const ty = head.y + (head.y - neck.y) * 1.4;
    ctx.strokeStyle = dark ? 'rgba(239, 232, 218, 0.5)' : 'rgba(24, 73, 198, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(neck.x, neck.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = dark ? '#EFE8DA' : '#1849C6';
    ctx.fill();

    // Update & render trailing keyframe diamonds
    for (let i = keyNodes.length - 1; i >= 0; i--) {
      const n = keyNodes[i];
      n.life -= dt * 0.72;
      if (n.life <= 0) { keyNodes.splice(i, 1); continue; }
      const fill = dark
        ? `rgba(239, 232, 218, ${(n.life * 0.85).toFixed(3)})`
        : `rgba(6, 43, 138, ${(n.life * 0.75).toFixed(3)})`;
      drawDiamond(n.x, n.y, n.size * n.life, fill, null);
    }

    // Primary head keyframe diamond
    drawDiamond(
      head.x,
      head.y,
      8.5,
      dark ? '#EFE8DA' : '#062B8A',
      dark ? '#4E82FF' : '#ECE4D5'
    );
  }

  function tick(now) {
    rafId = 0;
    if (!visible || !motion.ok || document.hidden) return;
    const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 1 / 60;
    prev = now;
    drawFrame(dt);
    hooks.onTick?.();
    rafId = requestAnimationFrame(tick);
  }

  function kick() {
    if (!rafId && visible && motion.ok && !document.hidden) {
      prev = 0;
      rafId = requestAnimationFrame(tick);
    } else if (!motion.ok) {
      drawFrame(0);
    }
  }

  stage.addEventListener('pointerenter', () => { autoDemo = false; kick(); });
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    autoDemo = false;
    targetX = e.clientX - r.left;
    targetY = e.clientY - r.top;
    kick();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { autoDemo = true; });

  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  motion.onChange(kick);

  return {
    playAutoDemo() {
      autoDemo = true;
      kick();
    },
  };
}
