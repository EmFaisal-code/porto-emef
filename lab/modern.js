// ============================================================================
// BATCH 3 · 06. MODERN NATIVE BROWSER APIS
// A) Native View Transitions API (document.startViewTransition)
// B) Infinite Spatial Pan & Zoom Canvas (Figma / AE Node-Graph style)
// C) Difference-Blend Interactive Spotlight Orb (paired with CSS @property)
// ============================================================================

const TOOL_DETAILS = {
  motiq: {
    name: 'Motiq v1.3.3',
    tag: 'WINDOWS x64 · RUST + LOCAL AI',
    desc: 'Aplikasi video all-in-one lokal untuk AI Interpolate hingga 1000+ FPS (tergantung GPU), AI Upscale, Scene Split otomatis 2D/3D, Detect Frame dengan ROI, dan Clip Cutter 4K.',
  },
  schwi: {
    name: 'Schwi v2 v3.2.1',
    tag: 'AFTER EFFECTS EXTENSION · LOCAL AI',
    desc: 'Berbagai tools After Effects dalam satu panel: Beat Sync otomatis, hapus background lokal, Audio Upscale 48kHz, Depth Map 3D, Color Match, sampai Preset Manager.',
  },
  kurv: {
    name: 'Kurv v1.0.1',
    tag: 'AFTER EFFECTS EXTENSION · RUST',
    desc: 'Tools untuk mengatur kurva gerakan Bezier, Multi-Key, Elastic/Bounce, dan Motion Lab berisi 149+ preset animasi teks dan objek dengan pratinjau langsung.',
  },
  sd: {
    name: 'Studio Download v2.0',
    tag: 'WINDOWS APP + CHROME EXTENSION · RUST',
    desc: 'Aplikasi unduh video & audio dari berbagai platform (YouTube, TikTok tanpa watermark, Instagram) lengkap dengan pemotong video langsung di timeline dan format ProRes 422.',
  },
};

export function initModernApis(motion) {
  // ---- A. Native View Transitions API ----
  const vtGrid = document.getElementById('vt-grid');
  const vtDetail = document.getElementById('vt-detail');
  const vtSupport = document.getElementById('vt-support');
  const hasVT = typeof document.startViewTransition === 'function';

  if (vtSupport) {
    vtSupport.textContent = hasVT
      ? 'Browser Mendukung Native View Transitions API ✓'
      : 'Fallback Instan (Browser belum mendukung View Transitions)';
  }

  function runTransition(updateDom) {
    if (hasVT && motion.ok) {
      try {
        const vt = document.startViewTransition(updateDom);
        vt.finished.catch(() => {});
      } catch (_) {
        updateDom();
      }
    } else {
      updateDom();
    }
  }

  function openCard(id) {
    const item = TOOL_DETAILS[id];
    if (!item || !vtGrid || !vtDetail) return;
    runTransition(() => {
      vtGrid.hidden = true;
      vtDetail.hidden = false;
      vtDetail.style.viewTransitionName = `card-${id}`;
      vtDetail.innerHTML = `
        <div class="vt-detail-head">
          <div>
            <span class="vt-ver" style="color:inherit;opacity:0.75">${item.tag}</span>
            <h4>${item.name}</h4>
          </div>
          <button type="button" class="vt-close" id="vt-close-btn">← Kembali (Morph Balik)</button>
        </div>
        <p>${item.desc}</p>
      `;
      document.getElementById('vt-close-btn')?.addEventListener('click', closeCard);
    });
  }

  function closeCard() {
    if (!vtGrid || !vtDetail) return;
    runTransition(() => {
      vtDetail.hidden = true;
      vtDetail.style.viewTransitionName = '';
      vtGrid.hidden = false;
    });
  }

  document.querySelectorAll('[data-vt-id]').forEach((btn) => {
    btn.addEventListener('click', () => openCard(btn.getAttribute('data-vt-id')));
  });

  // ---- B. Infinite Spatial Pan & Zoom Canvas ----
  const vp = document.getElementById('spatial-viewport');
  const world = document.getElementById('spatial-world');
  const zoomLbl = document.getElementById('sp-zoom-lbl');
  let panX = 16, panY = -12, zoom = 0.92;
  let dragging = false, sx = 0, sy = 0, spx = 0, spy = 0;

  function applySpatial() {
    if (!world) return;
    world.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`;
    if (vp) {
      vp.style.backgroundPosition = `${panX.toFixed(1)}px ${panY.toFixed(1)}px`;
      vp.style.backgroundSize = `${(24 * zoom).toFixed(1)}px ${(24 * zoom).toFixed(1)}px`;
    }
    if (zoomLbl) zoomLbl.textContent = `${Math.round(zoom * 100)}%`;
  }

  function zoomBy(factor, cx = null, cy = null) {
    const next = Math.max(0.45, Math.min(2.0, zoom * factor));
    if (vp) {
      const r = vp.getBoundingClientRect();
      const ox = cx ?? r.width * 0.5;
      const oy = cy ?? r.height * 0.5;
      panX = ox - ((ox - panX) / zoom) * next;
      panY = oy - ((oy - panY) / zoom) * next;
    }
    zoom = next;
    applySpatial();
  }

  vp?.addEventListener('pointerdown', (e) => {
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    spx = panX; spy = panY;
    vp.setPointerCapture(e.pointerId);
  });
  vp?.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    panX = spx + (e.clientX - sx);
    panY = spy + (e.clientY - sy);
    applySpatial();
  });
  const stopPan = () => { dragging = false; };
  vp?.addEventListener('pointerup', stopPan);
  vp?.addEventListener('pointercancel', stopPan);

  vp?.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const r = vp.getBoundingClientRect();
    zoomBy(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  document.getElementById('sp-in')?.addEventListener('click', () => zoomBy(1.18));
  document.getElementById('sp-out')?.addEventListener('click', () => zoomBy(0.84));
  document.getElementById('sp-reset')?.addEventListener('click', () => {
    panX = 16; panY = -12; zoom = 0.92;
    applySpatial();
  });
  applySpatial();

  // ---- C. Interactive mix-blend-mode: difference Orb ----
  const diffCard = document.getElementById('diff-card');
  const diffOrb = document.getElementById('diff-orb');
  diffCard?.addEventListener('pointermove', (e) => {
    if (!diffOrb) return;
    const r = diffCard.getBoundingClientRect();
    diffOrb.style.left = `${(e.clientX - r.left).toFixed(1)}px`;
    diffOrb.style.top = `${(e.clientY - r.top).toFixed(1)}px`;
  }, { passive: true });
  diffCard?.addEventListener('pointerleave', () => {
    if (!diffOrb) return;
    diffOrb.style.left = '50%';
    diffOrb.style.top = '50%';
  });
}
