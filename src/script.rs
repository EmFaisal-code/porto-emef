//! Minimal progressive-enhancement JS generated directly from Rust content.rs.
//! Handles: ID/EN language toggle, Hero Frosted Glass Dock switcher, Copy Email,
//! accessible Mobile Drawer, and IntersectionObserver nav active state.

use crate::content::build_i18n_json;

pub fn render_app_js() -> String {
    let data_json = build_i18n_json();
    format!(
        r##"(() => {{
  const DATA = {data_json};
  const STORAGE_KEY = 'emef-lang';
  const THEME_KEY = 'emef-theme';
  const MOTION_KEY = 'emef-motion';
  let currentLang = 'en';
  let currentToolIdx = 0;

  const docEl = document.documentElement;
  const langButtons = Array.from(document.querySelectorAll('[data-lang]'));
  const themeButtons = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  const motionButtons = Array.from(document.querySelectorAll('[data-motion-toggle]'));
  const motionLabels = Array.from(document.querySelectorAll('[data-motion-label]'));
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const i18nNodes = Array.from(document.querySelectorAll('[data-i18n]'));
  const dockTabs = Array.from(document.querySelectorAll('.dock-tab'));
  const stageImg = document.getElementById('stage-img');
  const stageName = document.getElementById('stage-name');
  const stageMeta = document.getElementById('stage-meta');
  const stagePlatform = document.getElementById('stage-platform');
  const stageSpecs = document.getElementById('stage-specs');
  const stageVer = document.getElementById('stage-ver');
  const stagePanel = document.getElementById('hero-stage-panel');

  function applyTool(idx, animate) {{
    const prevIdx = currentToolIdx;
    const prevTool = DATA.tools[prevIdx];
    const tool = DATA.tools[idx];
    if (!tool || !stageImg) return;
    currentToolIdx = idx;

    dockTabs.forEach((btn, i) => {{
      const active = i === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.setAttribute('tabindex', active ? '0' : '-1');
      const subNode = btn.querySelector('.dock-sub');
      const item = DATA.tools[i];
      if (subNode && item) {{
        subNode.textContent = currentLang === 'en' ? item.card_sub_en : item.card_sub_id;
      }}
    }});

    if (stagePanel) {{
      stagePanel.setAttribute('aria-labelledby', 'tab-' + tool.id);
    }}

    const sub = currentLang === 'en' ? tool.subtitle_en : tool.subtitle_id;
    const plat = currentLang === 'en' ? tool.platform_en : tool.platform_id;
    const specs = currentLang === 'en' ? tool.foot_specs_en : tool.foot_specs_id;
    const alt = currentLang === 'en' ? tool.alt_en : tool.alt_id;

    if (stageName) {{
      stageName.textContent = tool.name;
      stageName.setAttribute('href', tool.href);
    }}
    if (stageMeta) stageMeta.textContent = sub;
    if (stagePlatform) stagePlatform.textContent = plat;
    if (stageSpecs) stageSpecs.textContent = specs;
    if (stageVer) {{
      stageVer.textContent = tool.version;
      stageVer.setAttribute('data-release-repo', tool.repo);
      stageVer.setAttribute('data-gh-ver', tool.repo);
    }}
    const stageZoom = document.getElementById('stage-zoom-btn');
    if (stageZoom) {{
      stageZoom.setAttribute('aria-label', (currentLang === 'en' ? 'Zoom screenshot: ' : 'Perbesar tangkapan layar ') + tool.name);
    }}

    const swap = () => {{
      stageImg.src = tool.img;
      stageImg.width = tool.w;
      stageImg.height = tool.h;
      stageImg.alt = alt;
      stageImg.classList.toggle('is-portrait', !!tool.portrait);
      stageImg.classList.remove('is-swapping');
    }};

    const reduced = isMotionOff();
    const lumaHandled = animate && !reduced && prevIdx !== idx && typeof window.__emefLumaSwap === 'function' && window.__emefLumaSwap(prevTool, tool, swap);
    if (!lumaHandled) {{
      if (animate && !reduced) {{
        stageImg.classList.add('is-swapping');
        window.setTimeout(swap, 120);
      }} else {{
        swap();
      }}
    }}
    window.dispatchEvent(new CustomEvent('emef:tool', {{ detail: {{ prevIdx, idx, tool, animate }} }}));
  }}

  function applyLang(lang) {{
    const dict = DATA[lang];
    if (!dict) return;
    currentLang = lang;
    docEl.lang = lang;
    if (dict.doc_title) document.title = dict.doc_title;

    i18nNodes.forEach((el) => {{
      const key = el.getAttribute('data-i18n');
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {{
        el.textContent = dict[key];
      }}
    }});

    langButtons.forEach((btn) => {{
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }});

    const menuToggle = document.getElementById('menu-toggle');
    const drawerClose = document.getElementById('drawer-close');
    if (menuToggle && dict.menu_open) menuToggle.setAttribute('aria-label', dict.menu_open);
    if (drawerClose && dict.menu_close) drawerClose.setAttribute('aria-label', dict.menu_close);
    const lbCloseBtn = document.getElementById('lb-close');
    const relCloseBtn = document.getElementById('rel-close');
    if (lbCloseBtn && dict.lb_close) lbCloseBtn.setAttribute('aria-label', dict.lb_close);
    if (relCloseBtn && dict.rel_close) relCloseBtn.setAttribute('aria-label', dict.rel_close);
    const audioBtn = document.getElementById('audio-deck-toggle');
    if (audioBtn && dict.audio_open) {{
      audioBtn.setAttribute('aria-label', dict.audio_open);
      audioBtn.setAttribute('title', dict.audio_open);
    }}
    document.querySelectorAll('[data-release-repo]').forEach((el) => {{
      if (dict.rel_btn_hint) el.setAttribute('title', dict.rel_btn_hint);
    }});
    document.querySelectorAll('[data-zoom-index]').forEach((btn) => {{
      const zIdx = parseInt(btn.getAttribute('data-zoom-index') || '0', 10);
      const tItem = DATA.tools[zIdx];
      if (!tItem) return;
      btn.setAttribute('aria-label', (lang === 'en' ? 'Zoom screenshot: ' : 'Perbesar tangkapan layar ') + tItem.name);
      const imgEl = btn.querySelector('img');
      if (imgEl) imgEl.alt = lang === 'en' ? tItem.alt_en : tItem.alt_id;
    }});
    syncThemeButtons();
    syncMotionButtons();

    applyTool(currentToolIdx, false);
    window.dispatchEvent(new CustomEvent('emef:lang', {{ detail: {{ lang, dict }} }}));
    try {{
      localStorage.setItem(STORAGE_KEY, lang);
    }} catch (_) {{}}
  }}

  function isDark() {{
    return docEl.dataset.theme === 'dark';
  }}

  function isMotionOff() {{
    return docEl.dataset.motion === 'off';
  }}

  function syncThemeButtons() {{
    const dark = isDark();
    const dict = DATA[currentLang] || DATA.en;
    const label = dark ? dict.theme_to_light : dict.theme_to_dark;
    themeButtons.forEach((btn) => {{
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      if (label) {{
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }}
    }});
  }}

  function syncMotionButtons() {{
    const off = isMotionOff();
    const dict = DATA[currentLang] || DATA.en;
    const label = off ? dict.motion_to_on : dict.motion_to_off;
    const text = off ? dict.motion_label_off : dict.motion_label_on;
    motionButtons.forEach((btn) => {{
      btn.setAttribute('aria-pressed', off ? 'true' : 'false');
      if (label) {{
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }}
    }});
    motionLabels.forEach((el) => {{
      if (text) el.textContent = text;
    }});
  }}

  let stopEngines = () => {{}};
  let startEngines = () => {{}};

  function applyMotion(mode, persist) {{
    if (mode === 'off') {{
      docEl.dataset.motion = 'off';
      docEl.classList.add('enter-done');
      stopEngines();
    }} else {{
      delete docEl.dataset.motion;
      startEngines();
    }}
    syncMotionButtons();
    window.dispatchEvent(new CustomEvent('emef:motion', {{ detail: {{ off: isMotionOff() }} }}));
    if (persist) {{
      try {{
        localStorage.setItem(MOTION_KEY, mode);
      }} catch (_) {{}}
    }}
  }}

  motionButtons.forEach((btn) => {{
    btn.addEventListener('click', () => {{
      applyMotion(isMotionOff() ? 'on' : 'off', true);
    }});
  }});
  syncMotionButtons();

  function applyTheme(theme, persist) {{
    if (theme === 'dark') {{
      docEl.dataset.theme = 'dark';
      if (themeMeta) themeMeta.content = '#090E1C';
    }} else {{
      delete docEl.dataset.theme;
      if (themeMeta) themeMeta.content = '#ECE4D5';
    }}
    syncThemeButtons();
    window.dispatchEvent(new CustomEvent('emef:theme', {{ detail: {{ dark: isDark() }} }}));
    if (persist) {{
      try {{
        localStorage.setItem(THEME_KEY, theme);
      }} catch (_) {{}}
    }}
  }}

  themeButtons.forEach((btn) => {{
    btn.addEventListener('click', () => {{
      const nextTheme = isDark() ? 'light' : 'dark';
      if (!isMotionOff() && typeof document.startViewTransition === 'function') {{
        try {{
          const vt = document.startViewTransition(() => applyTheme(nextTheme, true));
          vt.finished.catch(() => {{}});
          return;
        }} catch (_) {{}}
      }}
      applyTheme(nextTheme, true);
    }});
  }});
  syncThemeButtons();

  // Language switcher
  langButtons.forEach((btn) => {{
    btn.addEventListener('click', () => {{
      const lang = btn.getAttribute('data-lang');
      if (lang && lang !== currentLang) applyLang(lang);
    }});
  }});

  // Hero Glass Dock Tabs (click + WAI-ARIA arrow keys)
  dockTabs.forEach((btn, idx) => {{
    btn.addEventListener('click', () => applyTool(idx, true));
    btn.addEventListener('keydown', (e) => {{
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % dockTabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + dockTabs.length) % dockTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = dockTabs.length - 1;
      if (next !== null) {{
        e.preventDefault();
        dockTabs[next].focus();
        applyTool(next, true);
      }}
    }});
  }});

  // Copy Email button with accessible status announcement
  const copyBtn = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');
  let copyTimer = null;
  if (copyBtn) {{
    copyBtn.addEventListener('click', async () => {{
      const email = copyBtn.getAttribute('data-email') || 'emfaisal.work@gmail.com';
      let ok = false;
      try {{
        if (navigator.clipboard && navigator.clipboard.writeText) {{
          await navigator.clipboard.writeText(email);
          ok = true;
        }}
      }} catch (_) {{}}
      if (!ok) {{
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {{ ok = document.execCommand('copy'); }} catch (_) {{}}
        document.body.removeChild(ta);
      }}
      const dict = DATA[currentLang];
      copyBtn.classList.add('is-copied');
      copyBtn.textContent = dict.copied_label;
      if (copyStatus) copyStatus.textContent = dict.copied_announce;
      window.dispatchEvent(new CustomEvent('emef:toast', {{ detail: {{ label: dict.copied_label, sub: email }} }}));
      clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {{
        copyBtn.classList.remove('is-copied');
        copyBtn.textContent = DATA[currentLang].copy_label;
      }}, 1800);
    }});
  }}

  // Accessible Mobile Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = Array.from(document.querySelectorAll('.drawer-link'));

  function setDrawer(open, restoreFocus = true) {{
    if (!drawer || !menuToggle) return;
    drawer.hidden = !open;
    document.body.classList.toggle('drawer-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && drawerClose) {{
      drawerClose.focus();
    }} else if (!open && restoreFocus) {{
      menuToggle.focus();
    }}
  }}

  if (menuToggle && drawer) {{
    menuToggle.addEventListener('click', () => setDrawer(drawer.hidden, true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false, true));
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawer(false, true));
    drawerLinks.forEach((link) => link.addEventListener('click', () => setDrawer(false, false)));
    document.addEventListener('keydown', (e) => {{
      if (e.key === 'Escape' && !drawer.hidden) setDrawer(false, true);
    }});
  }}

  // Active nav indicator via IntersectionObserver (clears on Hero)
  const navLinks = Array.from(document.querySelectorAll('.primary-nav [data-nav]'));
  const observedIds = ['hero', 'karya', 'tentang', 'motiq', 'tools', 'squad', 'kontak'];
  const sections = observedIds.map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {{
    const io = new IntersectionObserver(
      (entries) => {{
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        navLinks.forEach((a) => {{
          if (id !== 'hero' && a.getAttribute('data-nav') === id) {{
            a.setAttribute('aria-current', 'location');
          }} else {{
            a.removeAttribute('aria-current');
          }}
        }});
      }},
      {{ rootMargin: '-22% 0px -55% 0px', threshold: [0.1, 0.4] }}
    );
    sections.forEach((sec) => io.observe(sec));
  }}

  // Zero-Paint GPU Kinetic Scroll Engine + Keyframe Cursor (instantly haltable via Motion toggle)
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  const navProgress = document.getElementById('nav-progress');
  const cityCelestial = document.getElementById('city-celestial');
  const cityStars = document.getElementById('city-stars');
  const cityBeamA = document.getElementById('city-beam-a');
  const cityBeamB = document.getElementById('city-beam-b');
  const cityFar = document.getElementById('city-far');
  const cityMid = document.getElementById('city-mid');
  const cityNear = document.getElementById('city-near');
  const streaksA = document.getElementById('city-streaks-a');
  const streaksB = document.getElementById('city-streaks-b');
  const motiqEl = document.getElementById('motiq');
  const motiqBeam = document.getElementById('motiq-beam');
  const squadEl = document.getElementById('squad');
  const squadBeam = document.getElementById('squad-beam');
  const closeEl = document.getElementById('kontak');
  const giantWordmark = document.getElementById('wordmark-giant');
  const cursorRing = document.getElementById('cursor-ring');
  const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches || window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let motiqVis = false;
  let squadVis = false;
  let closeVis = false;
  if ('IntersectionObserver' in window) {{
    const revealIo = new IntersectionObserver(
      (entries, obs) => {{
        entries.forEach((en) => {{
          if (en.isIntersecting) {{
            en.target.classList.add('is-visible');
            obs.unobserve(en.target);
          }}
        }});
      }},
      {{ rootMargin: '0px 0px -6% 0px', threshold: 0.05 }}
    );
    revealNodes.forEach((el) => {{
      const r = el.getBoundingClientRect();
      if (isMotionOff() || r.top < window.innerHeight * 0.96) el.classList.add('is-visible');
      else revealIo.observe(el);
    }});

    const visIo = new IntersectionObserver((entries) => {{
      entries.forEach((en) => {{
        if (en.target === motiqEl) motiqVis = en.isIntersecting;
        else if (en.target === squadEl) squadVis = en.isIntersecting;
        else if (en.target === closeEl) closeVis = en.isIntersecting;
      }});
    }}, {{ rootMargin: '140px 0px' }});
    if (motiqEl) visIo.observe(motiqEl);
    if (squadEl) visIo.observe(squadEl);
    if (closeEl) visIo.observe(closeEl);
  }} else {{
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  }}

  let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  let smoothP = 0;
  let targetP = 0;
  let smoothV = 0;
  let lastY = window.scrollY || 0;
  let rafId = 0;
  let scrollAttached = false;

  function updateMetrics() {{
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }}

  function onScroll() {{
    if (isMotionOff()) return;
    const y = window.scrollY || 0;
    targetP = Math.min(1, Math.max(0, y / maxScroll));
    const delta = y - lastY;
    lastY = y;
    const impulse = Math.max(-1, Math.min(1, delta / 52));
    smoothV = smoothV * 0.62 + impulse * 0.38;
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }}

  function onResize() {{
    updateMetrics();
    onScroll();
  }}

  function tick() {{
    if (isMotionOff()) {{
      rafId = 0;
      return;
    }}
    smoothP += (targetP - smoothP) * 0.16;
    smoothV *= 0.88;

    if (navProgress) {{
      navProgress.style.transform = 'scaleX(' + smoothP.toFixed(4) + ')';
    }}
    if (cityCelestial) {{
      cityCelestial.style.transform =
        'translate3d(' + (-smoothP * 44).toFixed(1) + 'px,' + (smoothP * 38).toFixed(1) + 'px,0)';
    }}
    if (cityStars) {{
      cityStars.style.transform = 'translate3d(' + (-smoothP * 26).toFixed(1) + 'px,0,0)';
    }}
    if (cityBeamA) {{
      const aDeg = (-20 + smoothP * 24 + smoothV * 4).toFixed(2);
      cityBeamA.style.transform = 'rotate(' + aDeg + 'deg)';
    }}
    if (cityBeamB) {{
      const bDeg = (16 - smoothP * 22 - smoothV * 4).toFixed(2);
      cityBeamB.style.transform = 'rotate(' + bDeg + 'deg)';
    }}
    if (cityFar) {{
      cityFar.style.transform =
        'translate3d(' + (-smoothP * 42).toFixed(1) + 'px,' + (smoothP * 14).toFixed(1) + 'px,0)';
    }}
    if (cityMid) {{
      cityMid.style.transform =
        'translate3d(' + (-smoothP * 112 - smoothV * 10).toFixed(1) + 'px,' + (smoothP * 6).toFixed(1) + 'px,0)';
    }}
    if (cityNear) {{
      cityNear.style.transform =
        'translate3d(' + (-smoothP * 195 - smoothV * 18).toFixed(1) + 'px,0,0)';
    }}
    if (streaksA) {{
      const sxA = (smoothP * 260 + smoothV * 65 - 120).toFixed(1);
      streaksA.style.transform = 'translate3d(' + sxA + 'px,0,0)';
    }}
    if (streaksB) {{
      const sxB = (-smoothP * 280 - smoothV * 70 + 130).toFixed(1);
      streaksB.style.transform = 'translate3d(' + sxB + 'px,0,0)';
    }}
    if (motiqVis && motiqBeam && motiqEl) {{
      const r = motiqEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const mp = Math.max(-1, Math.min(1, (vh * 0.5 - (r.top + r.height * 0.5)) / (vh + r.height)));
      motiqBeam.style.transform = 'translate3d(' + (mp * 420 + 240).toFixed(1) + 'px,0,0) skewX(-18deg)';
    }}
    if (squadVis && squadBeam && squadEl) {{
      const r = squadEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const sp = Math.max(-1, Math.min(1, (vh * 0.5 - (r.top + r.height * 0.5)) / (vh + r.height)));
      squadBeam.style.transform = 'translate3d(' + (sp * 280).toFixed(1) + 'px,0,0) skewX(-18deg)';
    }}
    if (closeVis && giantWordmark && closeEl) {{
      const r = closeEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const cp = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.72)));
      giantWordmark.style.transform = 'translate3d(' + ((1 - cp) * -22).toFixed(1) + 'px,0,0)';
    }}

    if (Math.abs(targetP - smoothP) > 0.0004 || Math.abs(smoothV) > 0.002) {{
      rafId = window.requestAnimationFrame(tick);
    }} else {{
      smoothP = targetP;
      smoothV = 0;
      if (navProgress) navProgress.style.transform = 'scaleX(' + smoothP.toFixed(4) + ')';
      rafId = 0;
    }}
  }}

  let cx = -100;
  let cy = -100;
  let tx = -100;
  let ty = -100;
  let curVisible = false;
  let curHovering = false;
  let curPressed = false;
  let curRaf = 0;
  let cursorAttached = false;
  const interactiveSel = 'a[href], button:not(:disabled), [role="tab"], [role="button"]';

  function renderCursor() {{
    if (isMotionOff() || !cursorRing) {{
      curRaf = 0;
      return;
    }}
    cx += (tx - cx) * 0.24;
    cy += (ty - cy) * 0.24;
    const scale = curPressed ? 0.78 : curHovering ? 1.38 : 1;
    const rot = curHovering ? 45 : 0;
    cursorRing.style.transform =
      'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + rot + 'deg) scale(' + scale + ')';

    if (Math.abs(tx - cx) > 0.25 || Math.abs(ty - cy) > 0.25) {{
      curRaf = window.requestAnimationFrame(renderCursor);
    }} else {{
      cx = tx;
      cy = ty;
      cursorRing.style.transform =
        'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + rot + 'deg) scale(' + scale + ')';
      curRaf = 0;
    }}
  }}

  function kickCursor() {{
    if (!curRaf && !isMotionOff()) curRaf = window.requestAnimationFrame(renderCursor);
  }}

  function onPointerMove(e) {{
    if (isMotionOff() || (e.pointerType && e.pointerType !== 'mouse')) return;
    tx = e.clientX;
    ty = e.clientY;
    if (!curVisible) {{
      cx = tx;
      cy = ty;
      curVisible = true;
      cursorRing.classList.add('is-visible');
    }}
    const hit = e.target && e.target.closest ? !!e.target.closest(interactiveSel) : false;
    if (hit !== curHovering) {{
      curHovering = hit;
      cursorRing.classList.toggle('is-hover', curHovering);
    }}
    kickCursor();
  }}

  function onPointerDown(e) {{
    if (isMotionOff() || (e.pointerType && e.pointerType !== 'mouse')) return;
    curPressed = true;
    kickCursor();
  }}

  function onPointerUp() {{
    if (!curPressed) return;
    curPressed = false;
    kickCursor();
  }}

  function onMouseLeave() {{
    curVisible = false;
    curHovering = false;
    curPressed = false;
    if (cursorRing) cursorRing.classList.remove('is-visible', 'is-hover');
  }}

  stopEngines = () => {{
    if (rafId) {{ window.cancelAnimationFrame(rafId); rafId = 0; }}
    if (curRaf) {{ window.cancelAnimationFrame(curRaf); curRaf = 0; }}
    if (scrollAttached) {{
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      scrollAttached = false;
    }}
    if (cursorAttached) {{
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      cursorAttached = false;
    }}
    onMouseLeave();
    revealNodes.forEach((el) => el.classList.add('is-visible'));
    [cityCelestial, cityStars, cityBeamA, cityBeamB, cityFar, cityMid, cityNear, streaksA, streaksB, motiqBeam, squadBeam, giantWordmark, navProgress]
      .forEach((el) => {{ if (el) el.style.transform = ''; }});
  }};

  startEngines = () => {{
    if (!scrollAttached) {{
      window.addEventListener('scroll', onScroll, {{ passive: true }});
      window.addEventListener('resize', onResize, {{ passive: true }});
      scrollAttached = true;
    }}
    if (finePointer && cursorRing && !cursorAttached) {{
      document.addEventListener('pointermove', onPointerMove, {{ passive: true }});
      document.addEventListener('pointerdown', onPointerDown, {{ passive: true }});
      document.addEventListener('pointerup', onPointerUp, {{ passive: true }});
      document.addEventListener('mouseleave', onMouseLeave);
      cursorAttached = true;
    }}
    lastY = window.scrollY || 0;
    updateMetrics();
    onScroll();
  }};

  if (isMotionOff()) {{
    stopEngines();
  }} else {{
    startEngines();
  }}

  // =========================================================================
  // FULL-RESOLUTION SCREENSHOT LIGHTBOX (Click any tool image + Escape/Arrows)
  // =========================================================================
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbMeta = document.getElementById('lb-meta');
  const lbGhLink = document.getElementById('lb-gh-link');
  const lbCount = document.getElementById('lb-count');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let lbIndex = 0;
  let lbReturnFocus = null;

  function renderLightbox(idx) {{
    const tool = DATA.tools[idx];
    if (!tool || !lbImg) return;
    lbIndex = idx;
    const sub = currentLang === 'en' ? tool.subtitle_en : tool.subtitle_id;
    const alt = currentLang === 'en' ? tool.alt_en : tool.alt_id;
    lbImg.src = tool.img;
    lbImg.width = tool.w;
    lbImg.height = tool.h;
    lbImg.alt = alt;
    if (lbTitle) lbTitle.textContent = tool.name;
    if (lbMeta) lbMeta.textContent = tool.version + ' · ' + sub;
    if (lbGhLink) lbGhLink.href = tool.releases_url;
    if (lbCount) lbCount.textContent = (idx + 1) + ' / ' + DATA.tools.length;
  }}

  function openLightbox(idx, triggerEl) {{
    if (!lightbox) return;
    lbReturnFocus = triggerEl || document.activeElement;
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.classList.add('drawer-open');
    if (lbClose) lbClose.focus();
  }}

  function closeLightbox() {{
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('drawer-open');
    if (lbReturnFocus && lbReturnFocus.focus) lbReturnFocus.focus();
  }}

  const stageZoomBtn = document.getElementById('stage-zoom-btn');
  if (stageZoomBtn) {{
    stageZoomBtn.addEventListener('click', () => openLightbox(currentToolIdx, stageZoomBtn));
  }}
  document.querySelectorAll('[data-zoom-index]').forEach((btn) => {{
    btn.addEventListener('click', () => {{
      const idx = parseInt(btn.getAttribute('data-zoom-index') || '0', 10);
      openLightbox(isNaN(idx) ? 0 : idx, btn);
    }});
  }});
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  document.querySelectorAll('[data-close-lightbox]').forEach((el) => el.addEventListener('click', closeLightbox));
  if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox((lbIndex - 1 + DATA.tools.length) % DATA.tools.length));
  if (lbNext) lbNext.addEventListener('click', () => renderLightbox((lbIndex + 1) % DATA.tools.length));

  // =========================================================================
  // LIVE GITHUB RELEASES SYNC & CHANGELOG MODAL (30-min cache + offline-safe)
  // =========================================================================
  const GH_CACHE_KEY = 'emef-gh-releases-v1';
  const GH_TTL_MS = 30 * 60 * 1000;
  const releaseCache = Object.create(null);

  function loadCachedReleases() {{
    try {{
      const raw = localStorage.getItem(GH_CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.ts || Date.now() - parsed.ts > GH_TTL_MS || !parsed.items) return false;
      Object.assign(releaseCache, parsed.items);
      return true;
    }} catch (_) {{
      return false;
    }}
  }}

  function saveCachedReleases() {{
    try {{
      localStorage.setItem(GH_CACHE_KEY, JSON.stringify({{ ts: Date.now(), items: releaseCache }}));
    }} catch (_) {{}}
  }}

  function cleanReleaseBody(raw) {{
    if (!raw || typeof raw !== 'string') return '';
    return raw
      .replace(/\r/g, '')
      .replace(/^#{{1,6}}\s*/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim()
      .slice(0, 1200);
  }}

  function applyLiveVersion(repo, tag) {{
    if (!repo || !tag) return;
    DATA.tools.forEach((t) => {{
      if (t.repo === repo) t.version = tag;
    }});
    document.querySelectorAll('[data-gh-ver="' + repo + '"]').forEach((el) => {{
      el.textContent = tag;
    }});
  }}

  async function fetchRepoRelease(repo) {{
    if (releaseCache[repo]) return releaseCache[repo];
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 4500) : null;
    try {{
      const res = await fetch('https://api.github.com/repos/EmFaisal-code/' + repo + '/releases/latest', {{
        headers: {{ Accept: 'application/vnd.github+json' }},
        signal: ctrl ? ctrl.signal : undefined,
      }});
      if (timer) clearTimeout(timer);
      if (!res.ok) return null;
      const json = await res.json();
      const assets = Array.isArray(json.assets) ? json.assets : [];
      const installer = assets.find((a) => /\.(exe|msi|zip)$/i.test(a.name || '')) || assets[0] || null;
      const info = {{
        tag: json.tag_name || '',
        name: json.name || json.tag_name || '',
        date: json.published_at || '',
        body: cleanReleaseBody(json.body || ''),
        html_url: json.html_url || ('https://github.com/EmFaisal-code/' + repo + '/releases'),
        dl_url: installer && installer.browser_download_url ? installer.browser_download_url : (json.html_url || ''),
      }};
      if (info.tag) {{
        releaseCache[repo] = info;
        applyLiveVersion(repo, info.tag);
        saveCachedReleases();
      }}
      return info;
    }} catch (_) {{
      if (timer) clearTimeout(timer);
      return null;
    }}
  }}

  function syncAllReleasesInBackground() {{
    const hasFresh = loadCachedReleases();
    if (hasFresh) {{
      Object.keys(releaseCache).forEach((repo) => applyLiveVersion(repo, releaseCache[repo].tag));
      return;
    }}
    if (typeof fetch !== 'function') return;
    Promise.allSettled(DATA.tools.map((t) => fetchRepoRelease(t.repo)));
  }}

  const relModal = document.getElementById('release-modal');
  const relTitle = document.getElementById('rel-title');
  const relDate = document.getElementById('rel-date');
  const relBody = document.getElementById('rel-body');
  const relDlLink = document.getElementById('rel-dl-link');
  const relGhLink = document.getElementById('rel-gh-link');
  const relClose = document.getElementById('rel-close');
  let relReturnFocus = null;

  function formatIsoDate(iso) {{
    if (!iso) return '';
    try {{
      const d = new Date(iso);
      return d.toLocaleDateString(currentLang === 'en' ? 'en-US' : 'id-ID', {{
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }});
    }} catch (_) {{
      return iso.slice(0, 10);
    }}
  }}

  async function openReleaseModal(repo, triggerEl) {{
    if (!relModal) return;
    const tool = DATA.tools.find((t) => t.repo === repo) || DATA.tools[0];
    const dict = DATA[currentLang] || DATA.en;
    relReturnFocus = triggerEl || document.activeElement;

    if (relTitle) relTitle.textContent = tool.name + ' ' + tool.version;
    if (relDate) relDate.textContent = '';
    if (relBody) relBody.textContent = dict.rel_loading;
    if (relDlLink) relDlLink.href = tool.releases_url;
    if (relGhLink) relGhLink.href = tool.releases_url;

    relModal.hidden = false;
    document.body.classList.add('drawer-open');
    if (relClose) relClose.focus();

    const info = await fetchRepoRelease(tool.repo);
    if (relModal.hidden) return;
    const dNow = DATA[currentLang] || DATA.en;
    if (info && info.tag) {{
      if (relTitle) relTitle.textContent = tool.name + ' ' + info.tag;
      if (relDate) relDate.textContent = info.date ? (dNow.rel_published + ': ' + formatIsoDate(info.date)) : '';
      if (relBody) relBody.textContent = info.body || dNow.rel_empty;
      if (relDlLink) relDlLink.href = info.dl_url || info.html_url;
      if (relGhLink) relGhLink.href = info.html_url;
    }} else {{
      if (relBody) relBody.textContent = dNow.rel_fallback;
    }}
  }}

  function closeReleaseModal() {{
    if (!relModal || relModal.hidden) return;
    relModal.hidden = true;
    document.body.classList.remove('drawer-open');
    if (relReturnFocus && relReturnFocus.focus) relReturnFocus.focus();
  }}

  document.querySelectorAll('[data-release-repo]').forEach((btn) => {{
    btn.addEventListener('click', () => {{
      const repo = btn.getAttribute('data-release-repo');
      if (repo) openReleaseModal(repo, btn);
    }});
  }});
  if (relClose) relClose.addEventListener('click', closeReleaseModal);
  document.querySelectorAll('[data-close-release]').forEach((el) => el.addEventListener('click', closeReleaseModal));

  document.addEventListener('keydown', (e) => {{
    if (lightbox && !lightbox.hidden) {{
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') renderLightbox((lbIndex + 1) % DATA.tools.length);
      else if (e.key === 'ArrowLeft') renderLightbox((lbIndex - 1 + DATA.tools.length) % DATA.tools.length);
    }} else if (relModal && !relModal.hidden && e.key === 'Escape') {{
      closeReleaseModal();
    }}
  }});

  if (typeof requestIdleCallback === 'function') {{
    requestIdleCallback(syncAllReleasesInBackground, {{ timeout: 1800 }});
  }} else {{
    window.setTimeout(syncAllReleasesInBackground, 1000);
  }}

  // Restore saved language preference (first visit stays English by default)
  try {{
    const saved = localStorage.getItem(STORAGE_KEY);
    if ((saved === 'id' || saved === 'en') && saved !== currentLang) {{
      applyLang(saved);
    }}
  }} catch (_) {{}}
}})();
"##
    )
}
