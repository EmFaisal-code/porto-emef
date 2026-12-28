//! Semantic HTML5 renderer for the EmEF (@em.n.ef) creator portfolio.

use crate::content::{
    text_id as t, CLOUDFLARE_BEACON_TOKEN, GOATCOUNTER_SITE, HERO_TOOLS, SITE_URL,
};
use crate::skyline::render_skyline_html;

pub const ICON_SVG: &str = r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#062B8A"/>
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-weight="700" font-size="21" fill="#ECE4D5" letter-spacing="-1">EmEF</text>
</svg>
"##;

pub fn render_manifest_json() -> String {
    r##"{
  "name": "EmEF (@em.n.ef) · Kreator Video & Pembuat Tools",
  "short_name": "EmEF",
  "description": "Portofolio kreator video EmEF (@em.n.ef) dan tools editing lokal: Motiq, Schwi v2, Kurv, dan Studio Download.",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#090E1C",
  "theme_color": "#062B8A",
  "icons": [
    {
      "src": "assets/img/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
"##
    .to_string()
}

pub fn render_robots_txt() -> String {
    match SITE_URL {
        Some(base) => {
            let clean = base.trim_end_matches('/');
            format!("User-agent: *\nAllow: /\n\nSitemap: {clean}/sitemap.xml\n")
        }
        None => "User-agent: *\nAllow: /\n".to_string(),
    }
}

pub fn render_sitemap_xml() -> String {
    let base = SITE_URL
        .unwrap_or("https://emfaisal-code.github.io/porto-emef")
        .trim_end_matches('/');
    format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>{base}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
"##
    )
}

pub fn render_404_html() -> String {
    r##"<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>404 · Halaman Tidak Ditemukan · EmEF</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#ECE4D5">
  <link rel="icon" type="image/svg+xml" href="assets/img/icon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@600;700&family=IBM+Plex+Mono:wght@500&family=Work+Sans:wght@400;500&display=swap" rel="stylesheet">
  <script>(function(){var d=document.documentElement;var t=null;try{t=localStorage.getItem('emef-theme');}catch(e){}if(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){t='dark';}if(t==='dark'){d.dataset.theme='dark';var m=document.querySelector('meta[name="theme-color"]');if(m)m.content='#090E1C';}})();</script>
  <style>
    :root { --bg:#ECE4D5; --card:#F5EFE4; --ink:#062B8A; --muted:#274388; --line:#CFC2AC; }
    html[data-theme="dark"] { --bg:#090E1C; --card:#10182C; --ink:#EFE8DA; --muted:#B7C4E0; --line:#223154; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body {
      min-height:100svh; background:var(--bg); color:var(--ink);
      font-family:'Work Sans',system-ui,sans-serif;
      display:flex; align-items:center; justify-content:center; padding:24px;
    }
    main {
      width:min(100%, 540px); background:var(--card); border:1px solid var(--line);
      border-radius:20px; padding:clamp(28px,5vw,44px);
    }
    .code { font-family:'IBM Plex Mono',monospace; font-size:0.85rem; color:var(--muted); margin-bottom:10px; }
    h1 { font-family:'Barlow',sans-serif; font-weight:600; font-size:clamp(2.2rem,6vw,3.1rem); line-height:1.06; letter-spacing:-0.03em; }
    p { margin-top:16px; color:var(--muted); line-height:1.62; }
    .actions { margin-top:28px; display:flex; flex-wrap:wrap; gap:12px; }
    a {
      display:inline-flex; align-items:center; justify-content:center; min-height:48px; padding:0 20px;
      border-radius:12px; font-weight:500; text-decoration:none; cursor:pointer;
    }
    .primary { background:var(--ink); color:var(--bg); border:1.5px solid var(--ink); }
    .outline { background:transparent; color:var(--ink); border:1.5px solid var(--ink); }
    a:focus-visible { outline:2px solid var(--ink); outline-offset:3px; }
    @media (max-width:520px) { .actions a { width:100%; } }
  </style>
</head>
<body>
  <main>
    <p class="code">404 · EmEF (@em.n.ef)</p>
    <h1>Halaman tidak ditemukan.</h1>
    <p>Tautan yang kamu buka mungkin sudah berpindah atau salah ketik. Kamu bisa kembali ke halaman utama atau langsung buka rilis tools di GitHub.</p>
    <div class="actions">
      <a class="primary" href="./">Kembali ke Beranda</a>
      <a class="outline" href="https://github.com/EmFaisal-code" target="_blank" rel="noopener noreferrer">Lihat GitHub</a>
    </div>
  </main>
</body>
</html>
"##
    .to_string()
}

fn render_analytics_head_tag() -> String {
    if let Some(token) = CLOUDFLARE_BEACON_TOKEN {
        return format!(
            r#"  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "{token}"}}'></script>"#
        );
    }
    if let Some(site) = GOATCOUNTER_SITE {
        return format!(
            r#"  <script data-goatcounter="https://{site}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>"#
        );
    }
    String::new()
}

pub fn render_index_html() -> String {
    let motiq = &HERO_TOOLS[0];
    let skyline_html = render_skyline_html();
    let analytics_tag = render_analytics_head_tag();
    let (canonical_tag, og_url_tag, og_img_url) = match SITE_URL {
        Some(base) => {
            let clean = base.trim_end_matches('/');
            (
                format!(r#"  <link rel="canonical" href="{clean}/">"#),
                format!(r#"  <meta property="og:url" content="{clean}/">"#),
                format!("{clean}/assets/img/og-card.png"),
            )
        }
        None => (String::new(), String::new(), "assets/img/og-card.png".to_string()),
    };

    let mut hero_tabs_html = String::new();
    for (idx, tool) in HERO_TOOLS.iter().enumerate() {
        let active = idx == 0;
        let selected = if active { "true" } else { "false" };
        let tab_index = if active { "0" } else { "-1" };
        let active_cls = if active { " is-active" } else { "" };
        hero_tabs_html.push_str(&format!(
            r#"<button type="button" class="dock-tab{active_cls}" role="tab" id="tab-{id}" aria-label="{full_name} {ver}" aria-selected="{selected}" aria-controls="hero-stage-panel" tabindex="{tab_index}" data-tool-index="{idx}">
                <span class="dock-num">{num}</span>
                <span class="dock-text">
                  <span class="dock-name">{short_name}</span>
                  <span class="dock-sub">{card_sub}</span>
                </span>
              </button>"#,
            active_cls = active_cls,
            id = tool.id,
            full_name = tool.name,
            ver = tool.version,
            selected = selected,
            tab_index = tab_index,
            idx = idx,
            num = tool.index,
            short_name = tool.short_name,
            card_sub = tool.card_sub_id,
        ));
    }

    format!(
        r##"<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{doc_title}</title>
  <meta name="description" content="Portofolio kreator video EmEF (@em.n.ef): Motiq v1.3.3, Schwi v2 v3.2.1, Kurv v1.0.1, Studio Download v2.0, dan komunitas Haru Squad.">
  <meta name="author" content="EmEF (Em Faisal)">
  <meta name="theme-color" content="#ECE4D5">

  <meta property="og:type" content="website">
{og_url_tag}
  <meta property="og:title" content="EmEF (@em.n.ef) · Kreator Video &amp; Pembuat Tools">
  <meta property="og:description" content="Konten edit video di TikTok @em.n.ef dan tools editing lokal: Motiq, Schwi v2, Kurv, dan Studio Download.">
  <meta property="og:image" content="{og_img_url}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Portofolio EmEF (@em.n.ef) dengan tampilan Motiq dan latar city skyline">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{og_img_url}">

{canonical_tag}
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" type="image/svg+xml" href="assets/img/icon.svg">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="preload" as="image" href="{hero_img}" type="image/webp" fetchpriority="high">
  <link rel="stylesheet" href="assets/style.css">
{analytics_tag}

  <script type="application/ld+json">{{"@context":"https://schema.org","@type":"Person","name":"EmEF (Em Faisal)","alternateName":"@em.n.ef","sameAs":["https://www.tiktok.com/@em.n.ef","https://github.com/EmFaisal-code","https://discord.gg/ezgQHaHWdf","https://payhip.com/EmEF"]}}</script>
  <script>(function(){{var d=document.documentElement;d.classList.add('js-ready');var t=null,m=null;try{{t=localStorage.getItem('emef-theme');m=localStorage.getItem('emef-motion');}}catch(e){{}}if(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){{t='dark';}}if(t==='dark'){{d.dataset.theme='dark';var mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.content='#090E1C';}}if(m==='off'||(!m&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)){{d.dataset.motion='off';d.classList.add('enter-done');}}else{{setTimeout(function(){{d.classList.add('enter-done');}},900);}}}})();</script>
</head>
<body id="top">
{skyline_html}

  <a class="skip-link" href="#main" data-i18n="skip_link">{skip_link}</a>

  <!-- Single Lightweight Frosted Glass Navbar + Kinetic Scroll Progress Beam -->
  <header class="site-header">
    <div class="glass-nav">
      <span class="nav-progress" id="nav-progress" aria-hidden="true"></span>
      <a class="brand" href="#top" aria-label="EmEF Beranda">
        <span class="brand-word">EmEF</span>
        <span class="brand-handle">@em.n.ef</span>
      </a>

      <nav class="primary-nav" aria-label="Navigasi utama">
        <a class="nav-link" href="#karya" data-nav="karya" data-i18n="nav_karya">{nav_karya}</a>
        <a class="nav-link" href="#tentang" data-nav="tentang" data-i18n="nav_tentang">{nav_tentang}</a>
        <a class="nav-link" href="#motiq" data-nav="motiq" data-i18n="nav_motiq">{nav_motiq}</a>
        <a class="nav-link" href="#tools" data-nav="tools" data-i18n="nav_tools">{nav_tools}</a>
        <a class="nav-link" href="#squad" data-nav="squad" data-i18n="nav_squad">{nav_squad}</a>
        <a class="nav-link" href="#kontak" data-nav="kontak" data-i18n="nav_kontak">{nav_kontak}</a>
      </nav>

      <div class="nav-actions">
        <button type="button" class="motion-btn motion-btn--nav" id="motion-toggle" data-motion-toggle aria-pressed="false" aria-label="{motion_to_off}" title="{motion_to_off}">
          <svg class="icon-motion-on" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 12c2.5-4.5 5.5-4.5 8 0s5.5 4.5 8 0"/>
            <path d="M3 17c2.5-3 5.5-3 8 0s5.5 3 8 0" opacity="0.55"/>
          </svg>
          <svg class="icon-motion-off" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1"/>
            <rect x="14" y="5" width="4" height="14" rx="1"/>
          </svg>
        </button>

        <button type="button" class="theme-btn" id="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="{theme_to_dark}" title="{theme_to_dark}">
          <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
          </svg>
          <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
          </svg>
        </button>

        <div class="lang-switch" role="group" aria-label="Pilih bahasa">
          <button type="button" class="lang-btn is-active" data-lang="id" aria-pressed="true">ID</button>
          <button type="button" class="lang-btn" data-lang="en" aria-pressed="false">EN</button>
        </div>

        <a class="btn btn-primary btn-nav" href="#motiq" data-i18n="nav_cta">{nav_cta}</a>

        <button type="button" class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="mobile-drawer" aria-label="{menu_open}">
          <span class="menu-bars" aria-hidden="true"><span></span><span></span></span>
        </button>
      </div>
    </div>
  </header>

  <!-- Accessible Mobile Navigation Drawer -->
  <div class="mobile-drawer" id="mobile-drawer" hidden>
    <div class="drawer-backdrop" id="drawer-backdrop"></div>
    <div class="drawer-sheet" role="dialog" aria-modal="true" aria-label="Menu navigasi">
      <div class="drawer-head">
        <span class="brand-word">EmEF</span>
        <button type="button" class="drawer-close" id="drawer-close" aria-label="{menu_close}">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16"/>
          </svg>
        </button>
      </div>
      <nav class="drawer-links" aria-label="Menu mobile">
        <a href="#karya" class="drawer-link" data-i18n="nav_karya">{nav_karya}</a>
        <a href="#tentang" class="drawer-link" data-i18n="nav_tentang">{nav_tentang}</a>
        <a href="#motiq" class="drawer-link" data-i18n="nav_motiq">{nav_motiq}</a>
        <a href="#tools" class="drawer-link" data-i18n="nav_tools">{nav_tools}</a>
        <a href="#squad" class="drawer-link" data-i18n="nav_squad">{nav_squad}</a>
        <a href="#kontak" class="drawer-link" data-i18n="nav_kontak">{nav_kontak}</a>
      </nav>
      <div class="drawer-foot">
        <button type="button" class="motion-drawer-btn" data-motion-toggle aria-pressed="false" aria-label="{motion_to_off}">
          <span class="motion-drawer-icon" aria-hidden="true">
            <svg class="icon-motion-on" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12c2.5-4.5 5.5-4.5 8 0s5.5 4.5 8 0"/>
              <path d="M3 17c2.5-3 5.5-3 8 0s5.5 3 8 0" opacity="0.55"/>
            </svg>
            <svg class="icon-motion-off" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="6" y="5" width="4" height="14" rx="1"/>
              <rect x="14" y="5" width="4" height="14" rx="1"/>
            </svg>
          </span>
          <span class="motion-drawer-text" data-motion-label>{motion_label_on}</span>
        </button>
        <div class="drawer-controls">
          <div class="lang-switch lang-switch--drawer" role="group" aria-label="Pilih bahasa">
            <button type="button" class="lang-btn is-active" data-lang="id" aria-pressed="true">ID</button>
            <button type="button" class="lang-btn" data-lang="en" aria-pressed="false">EN</button>
          </div>
          <button type="button" class="theme-btn" data-theme-toggle aria-pressed="false" aria-label="{theme_to_dark}">
            <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
            </svg>
            <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
            </svg>
          </button>
        </div>
        <a class="btn btn-primary btn-block" href="https://www.tiktok.com/@em.n.ef" target="_blank" rel="noopener noreferrer" data-i18n="hero_cta_tiktok">{hero_cta_tiktok}</a>
      </div>
    </div>
  </div>

  <main id="main">
    <!-- SECTION 00: HERO -->
    <section class="hero" id="hero" aria-labelledby="hero-title">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <h1 id="hero-title" class="hero-title">
            <span class="line-mask"><span class="line-inner" data-i18n="hero_h1_l1">{hero_h1_l1}</span></span>
            <span class="line-mask"><span class="line-inner" data-i18n="hero_h1_l2">{hero_h1_l2}</span></span>
            <span class="line-mask"><span class="line-inner" data-i18n="hero_h1_l3">{hero_h1_l3}</span></span>
          </h1>

          <p class="hero-lead enter-fade" data-i18n="hero_lead">{hero_lead}</p>

          <div class="hero-actions enter-fade">
            <a class="btn btn-primary" href="#motiq" data-i18n="hero_cta_primary">{hero_cta_primary}</a>
            <a class="btn btn-outline" href="https://www.tiktok.com/@em.n.ef" target="_blank" rel="noopener noreferrer" data-i18n="hero_cta_tiktok">{hero_cta_tiktok}</a>
          </div>

          <div class="hero-links enter-fade" aria-label="Tautan cepat">
            <a class="inline-link" href="https://github.com/EmFaisal-code" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a class="inline-link" href="https://discord.gg/ezgQHaHWdf" target="_blank" rel="noopener noreferrer">Haru Squad</a>
            <a class="inline-link" href="#kontak" data-i18n="nav_kontak">{nav_kontak}</a>
          </div>

          <p class="hero-footnote enter-fade" data-i18n="hero_foot_note">{hero_foot_note}</p>
        </div>

        <div class="hero-stage-wrap enter-media">
          <div class="hero-stage">
            <div class="stage-bar">
              <div class="stage-title-group">
                <span class="stage-dot" aria-hidden="true"></span>
                <a class="stage-name" id="stage-name" href="#motiq">{motiq_name}</a>
                <span class="stage-sep" aria-hidden="true">/</span>
                <span class="stage-meta" id="stage-meta">{motiq_sub}</span>
              </div>
              <span class="stage-platform" id="stage-platform">{motiq_plat}</span>
            </div>

            <div class="stage-viewport" id="hero-stage-panel" role="tabpanel" aria-labelledby="tab-motiq">
              <button type="button" class="zoom-trigger zoom-trigger--stage" id="stage-zoom-btn" data-zoom-current aria-label="Perbesar tangkapan layar Motiq">
                <img
                  id="stage-img"
                  class="stage-img"
                  src="{hero_img}"
                  alt="{hero_alt}"
                  width="{hero_w}"
                  height="{hero_h}"
                  fetchpriority="high"
                  decoding="async"
                >
                <span class="zoom-hint" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                  <span data-i18n="zoom_hint">{zoom_hint}</span>
                </span>
              </button>
            </div>

            <div class="stage-foot">
              <span class="stage-specs" id="stage-specs">{motiq_specs}</span>
              <button type="button" class="stage-ver-btn" id="stage-ver" data-release-repo="Motiq" data-gh-ver="Motiq" title="{rel_btn_hint}">{motiq_ver}</button>
            </div>
          </div>

          <!-- Separated 4-Card Switcher Strip below the dark monitor (Glass Surface 2 of 2 on active card) -->
          <div class="hero-dock" role="tablist" aria-label="Pilih pratinjau tools">
            {hero_tabs_html}
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 01: KARYA & KANAL (Open Ruled Editorial Directory) -->
    <section class="section" id="karya" aria-labelledby="karya-title">
      <div class="wrap split-asymmetric">
        <div class="split-head" data-reveal>
          <p class="section-kicker" data-i18n="karya_label">{karya_label}</p>
          <h2 id="karya-title" class="section-title">
            <span data-i18n="karya_h2_l1">{karya_h2_l1}</span><br>
            <span data-i18n="karya_h2_l2">{karya_h2_l2}</span>
          </h2>
          <p class="section-lead" data-i18n="karya_lead">{karya_lead}</p>
        </div>

        <div class="directory" data-reveal data-reveal-delay="1">
          <a class="dir-row" href="https://www.tiktok.com/@em.n.ef" target="_blank" rel="noopener noreferrer">
            <span class="dir-num">01</span>
            <span class="dir-id">
              <span class="dir-name">TikTok</span>
              <span class="dir-handle">@em.n.ef</span>
            </span>
            <span class="dir-desc" data-i18n="ch_tiktok_desc">{ch_tiktok_desc}</span>
            <span class="dir-cta"><span data-i18n="ch_tiktok_cta">{ch_tiktok_cta}</span> <span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>

          <a class="dir-row" href="https://github.com/EmFaisal-code" target="_blank" rel="noopener noreferrer">
            <span class="dir-num">02</span>
            <span class="dir-id">
              <span class="dir-name">GitHub</span>
              <span class="dir-handle">EmFaisal-code</span>
            </span>
            <span class="dir-desc" data-i18n="ch_github_desc">{ch_github_desc}</span>
            <span class="dir-cta"><span data-i18n="ch_github_cta">{ch_github_cta}</span> <span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>

          <a class="dir-row" href="https://discord.gg/ezgQHaHWdf" target="_blank" rel="noopener noreferrer">
            <span class="dir-num">03</span>
            <span class="dir-id">
              <span class="dir-name">Discord</span>
              <span class="dir-handle">Haru Squad</span>
            </span>
            <span class="dir-desc" data-i18n="ch_discord_desc">{ch_discord_desc}</span>
            <span class="dir-cta"><span data-i18n="ch_discord_cta">{ch_discord_cta}</span> <span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>
        </div>
      </div>
    </section>

    <!-- SECTION 02: TENTANG EmEF (Borderless Typographic Spread) -->
    <section class="section section--divided" id="tentang" aria-labelledby="about-title">
      <div class="wrap about-grid">
        <div class="about-story" data-reveal>
          <p class="section-kicker" data-i18n="about_label">{about_label}</p>
          <h2 id="about-title" class="section-title">
            <span data-i18n="about_h2_l1">{about_h2_l1}</span><br>
            <span data-i18n="about_h2_l2">{about_h2_l2}</span>
          </h2>
          <p class="about-lead"><span data-i18n="about_p1_a">{about_p1_a}</span><a class="text-link" href="https://www.tiktok.com/@em.n.ef" target="_blank" rel="noopener noreferrer">@em.n.ef</a><span data-i18n="about_p1_b">{about_p1_b}</span></p>
          <p class="about-body" data-i18n="about_p2">{about_p2}</p>
          <p class="about-body" data-i18n="about_p3">{about_p3}</p>
        </div>

        <div class="principles" data-reveal data-reveal-delay="1">
          <p class="section-kicker" data-i18n="about_right_label">{about_right_label}</p>
          <div class="principle-list">
            <div class="principle-item">
              <h3 data-i18n="prin_1_t">{prin_1_t}</h3>
              <p data-i18n="prin_1_d">{prin_1_d}</p>
            </div>
            <div class="principle-item">
              <h3 data-i18n="prin_2_t">{prin_2_t}</h3>
              <p data-i18n="prin_2_d">{prin_2_d}</p>
            </div>
            <div class="principle-item">
              <h3 data-i18n="prin_3_t">{prin_3_t}</h3>
              <p data-i18n="prin_3_d">{prin_3_d}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 03: FLAGSHIP MOTIQ v1.3.3 (Deep Cobalt Band + Sculptural Light Beam) -->
    <section class="section section--cobalt" id="motiq" aria-labelledby="motiq-title">
      <div class="band-sheen" aria-hidden="true">
        <div class="band-beam" id="motiq-beam"></div>
      </div>
      <div class="wrap motiq-grid">
        <div class="motiq-intro" data-reveal>
          <div class="kicker-row">
            <p class="section-kicker section-kicker--inv" data-i18n="motiq_label">{motiq_label}</p>
            <button type="button" class="ver-pill ver-pill--inv" id="motiq-ver-btn" data-release-repo="Motiq" data-gh-ver="Motiq" title="{rel_btn_hint}">v1.3.3</button>
          </div>
          <h2 id="motiq-title" class="motiq-title">Motiq</h2>
          <p class="motiq-lead" data-i18n="motiq_lead">{motiq_lead}</p>

          <div class="action-row">
            <a class="btn btn-inv-primary" href="https://github.com/EmFaisal-code/Motiq/releases" target="_blank" rel="noopener noreferrer" data-i18n="motiq_cta_dl">{motiq_cta_dl}</a>
            <a class="btn btn-inv-outline" href="https://github.com/EmFaisal-code/Motiq" target="_blank" rel="noopener noreferrer" data-i18n="motiq_cta_gh">{motiq_cta_gh}</a>
          </div>

          <div class="motiq-flow">
            <p class="motiq-flow-label" data-i18n="motiq_flow_label">{motiq_flow_label}</p>
            <p class="motiq-flow-steps" data-i18n="motiq_flow_steps">{motiq_flow_steps}</p>
            <p class="motiq-flow-note" data-i18n="motiq_flow_note">{motiq_flow_note}</p>
          </div>
        </div>

        <ol class="motiq-features" data-reveal data-reveal-delay="1">
          <li class="motiq-feat">
            <span class="mf-num">01</span>
            <div>
              <h3 data-i18n="mf_1_t">{mf_1_t}</h3>
              <p data-i18n="mf_1_d">{mf_1_d}</p>
            </div>
          </li>
          <li class="motiq-feat">
            <span class="mf-num">02</span>
            <div>
              <h3 data-i18n="mf_2_t">{mf_2_t}</h3>
              <p data-i18n="mf_2_d">{mf_2_d}</p>
            </div>
          </li>
          <li class="motiq-feat">
            <span class="mf-num">03</span>
            <div>
              <h3 data-i18n="mf_3_t">{mf_3_t}</h3>
              <p data-i18n="mf_3_d">{mf_3_d}</p>
            </div>
          </li>
          <li class="motiq-feat">
            <span class="mf-num">04</span>
            <div>
              <h3 data-i18n="mf_4_t">{mf_4_t}</h3>
              <p data-i18n="mf_4_d">{mf_4_d}</p>
            </div>
          </li>
          <li class="motiq-feat">
            <span class="mf-num">05</span>
            <div>
              <h3 data-i18n="mf_5_t">{mf_5_t}</h3>
              <p data-i18n="mf_5_d">{mf_5_d}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- SECTION 04: TOOLS & EKSTENSI LAINNYA -->
    <section class="section" id="tools" aria-labelledby="tools-title">
      <div class="wrap">
        <div class="tools-head" data-reveal>
          <div>
            <p class="section-kicker" data-i18n="tools_label">{tools_label}</p>
            <h2 id="tools-title" class="section-title" data-i18n="tools_h2">{tools_h2}</h2>
          </div>
          <p class="section-lead" data-i18n="tools_lead">{tools_lead}</p>
        </div>

        <div class="tools-pair">
          <!-- Schwi v2 (v3.2.1) -->
          <article class="tool-card" id="schwi" data-reveal>
            <div class="tool-card-top">
              <span class="tool-meta" data-i18n="schwi_meta">{schwi_meta}</span>
              <button type="button" class="ver-pill" data-release-repo="Schwi-v2" data-gh-ver="Schwi-v2" title="{rel_btn_hint}">v3.2.1</button>
            </div>

            <div class="tool-card-body">
              <div class="tool-bezel tool-bezel--portrait">
                <button type="button" class="zoom-trigger" data-zoom-index="1" aria-label="Perbesar tangkapan layar Schwi v2">
                  <img
                    src="assets/img/schwi-v2-tools.webp"
                    alt="Antarmuka panel ekstensi Schwi v2 di Adobe After Effects"
                    width="580"
                    height="712"
                    decoding="async"
                  >
                  <span class="zoom-hint" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                    <span data-i18n="zoom_hint">{zoom_hint}</span>
                  </span>
                </button>
              </div>

              <div class="tool-info">
                <h3>Schwi v2</h3>
                <p class="tool-desc" data-i18n="schwi_desc">{schwi_desc}</p>
                <ul class="tool-list">
                  <li data-i18n="sf_1">{sf_1}</li>
                  <li data-i18n="sf_2">{sf_2}</li>
                  <li data-i18n="sf_3">{sf_3}</li>
                  <li data-i18n="sf_4">{sf_4}</li>
                  <li data-i18n="sf_5">{sf_5}</li>
                  <li data-i18n="sf_6">{sf_6}</li>
                  <li data-i18n="sf_7">{sf_7}</li>
                </ul>
              </div>
            </div>

            <div class="tool-card-foot">
              <p class="tool-note" data-i18n="schwi_note">{schwi_note}</p>
              <div class="action-row">
                <a class="btn btn-primary" href="https://github.com/EmFaisal-code/Schwi-v2/releases" target="_blank" rel="noopener noreferrer" data-i18n="schwi_cta_dl">{schwi_cta_dl}</a>
                <a class="btn btn-outline" href="https://github.com/EmFaisal-code/Schwi-v2" target="_blank" rel="noopener noreferrer" data-i18n="schwi_cta_gh">{schwi_cta_gh}</a>
              </div>
            </div>
          </article>

          <!-- Kurv (v1.0.1) -->
          <article class="tool-card" id="kurv" data-reveal data-reveal-delay="1">
            <div class="tool-card-top">
              <span class="tool-meta" data-i18n="kurv_meta">{kurv_meta}</span>
              <button type="button" class="ver-pill" data-release-repo="Kurv" data-gh-ver="Kurv" title="{rel_btn_hint}">v1.0.1</button>
            </div>

            <div class="tool-card-body">
              <div class="tool-bezel tool-bezel--kurv">
                <button type="button" class="zoom-trigger" data-zoom-index="2" aria-label="Perbesar tangkapan layar Kurv">
                  <img
                    src="assets/img/kurv-parametric-curves.webp"
                    alt="Editor kurva parametrik pada ekstensi Kurv v1.0.1"
                    width="573"
                    height="814"
                    decoding="async"
                  >
                  <span class="zoom-hint" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                    <span data-i18n="zoom_hint">{zoom_hint}</span>
                  </span>
                </button>
              </div>

              <div class="tool-info">
                <h3>Kurv</h3>
                <p class="tool-desc" data-i18n="kurv_desc">{kurv_desc}</p>
                <ul class="tool-list">
                  <li data-i18n="kf_1">{kf_1}</li>
                  <li data-i18n="kf_2">{kf_2}</li>
                  <li data-i18n="kf_3">{kf_3}</li>
                  <li data-i18n="kf_4">{kf_4}</li>
                  <li data-i18n="kf_5">{kf_5}</li>
                  <li data-i18n="kf_6">{kf_6}</li>
                  <li data-i18n="kf_7">{kf_7}</li>
                </ul>
              </div>
            </div>

            <div class="tool-card-foot">
              <p class="tool-note" data-i18n="kurv_note">{kurv_note}</p>
              <div class="action-row">
                <a class="btn btn-primary" href="https://github.com/EmFaisal-code/Kurv/releases" target="_blank" rel="noopener noreferrer" data-i18n="kurv_cta_dl">{kurv_cta_dl}</a>
                <a class="btn btn-outline" href="https://github.com/EmFaisal-code/Kurv" target="_blank" rel="noopener noreferrer" data-i18n="kurv_cta_gh">{kurv_cta_gh}</a>
              </div>
            </div>
          </article>
        </div>

        <!-- Studio Download v2.0 (Full-Width Horizontal Showcase) -->
        <article class="tool-wide" id="studio-download" data-reveal>
          <div class="tool-bezel tool-bezel--landscape">
            <button type="button" class="zoom-trigger" data-zoom-index="3" aria-label="Perbesar tangkapan layar Studio Download">
              <img
                src="assets/img/studio-download-analyzer.webp"
                alt="Tampilan pemilih format dan resolusi pada Studio Download v2.0"
                width="1360"
                height="1011"
                decoding="async"
              >
              <span class="zoom-hint" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                <span data-i18n="zoom_hint">{zoom_hint}</span>
              </span>
            </button>
          </div>

          <div class="tool-wide-content">
            <div class="tool-card-top tool-card-top--bare">
              <span class="tool-meta" data-i18n="sd_meta">{sd_meta}</span>
              <button type="button" class="ver-pill" data-release-repo="Studio-Download" data-gh-ver="Studio-Download" title="{rel_btn_hint}">v2.0</button>
            </div>
            <h3>Studio Download</h3>
            <p class="tool-desc" data-i18n="sd_desc">{sd_desc}</p>

            <div class="sd-grid">
              <div class="sd-item">
                <h4 data-i18n="sdf_1_t">{sdf_1_t}</h4>
                <p data-i18n="sdf_1_d">{sdf_1_d}</p>
              </div>
              <div class="sd-item">
                <h4 data-i18n="sdf_2_t">{sdf_2_t}</h4>
                <p data-i18n="sdf_2_d">{sdf_2_d}</p>
              </div>
              <div class="sd-item">
                <h4 data-i18n="sdf_3_t">{sdf_3_t}</h4>
                <p data-i18n="sdf_3_d">{sdf_3_d}</p>
              </div>
              <div class="sd-item">
                <h4 data-i18n="sdf_4_t">{sdf_4_t}</h4>
                <p data-i18n="sdf_4_d">{sdf_4_d}</p>
              </div>
              <div class="sd-item">
                <h4 data-i18n="sdf_5_t">{sdf_5_t}</h4>
                <p data-i18n="sdf_5_d">{sdf_5_d}</p>
              </div>
              <div class="sd-item">
                <h4 data-i18n="sdf_6_t">{sdf_6_t}</h4>
                <p data-i18n="sdf_6_d">{sdf_6_d}</p>
              </div>
            </div>

            <div class="action-row">
              <a class="btn btn-primary" href="https://github.com/EmFaisal-code/Studio-Download/releases" target="_blank" rel="noopener noreferrer" data-i18n="sd_cta_dl">{sd_cta_dl}</a>
              <a class="btn btn-outline" href="https://github.com/EmFaisal-code/Studio-Download" target="_blank" rel="noopener noreferrer" data-i18n="sd_cta_gh">{sd_cta_gh}</a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- SECTION 05: HARU SQUAD (Single Clean Cobalt Panel + Sculptural Light Beam) -->
    <section class="section section--tight" id="squad" aria-labelledby="squad-title">
      <div class="wrap">
        <div class="squad-panel">
          <div class="band-sheen" aria-hidden="true">
            <div class="band-beam band-beam--squad" id="squad-beam"></div>
          </div>
          <div class="squad-copy">
            <p class="section-kicker section-kicker--inv" data-i18n="squad_label">{squad_label}</p>
            <h2 id="squad-title" class="squad-title">Haru Squad</h2>
            <p class="squad-desc" data-i18n="squad_desc">{squad_desc}</p>
          </div>

          <div class="squad-action">
            <p class="squad-invite-label" data-i18n="squad_invite_label">{squad_invite_label}</p>
            <p class="squad-code">discord.gg/ezgQHaHWdf</p>
            <a class="btn btn-inv-primary" href="https://discord.gg/ezgQHaHWdf" target="_blank" rel="noopener noreferrer" data-i18n="squad_cta">{squad_cta}</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- SECTION 06: KONTAK + WORDMARK EmEF + FOOTER -->
  <footer class="closing" id="kontak" aria-labelledby="contact-title">
    <div class="wrap">
      <div class="contact-grid">
        <div class="contact-copy" data-reveal>
          <p class="section-kicker" data-i18n="contact_label">{contact_label}</p>
          <h2 id="contact-title" class="section-title">
            <span data-i18n="contact_h2_l1">{contact_h2_l1}</span><br>
            <span data-i18n="contact_h2_l2">{contact_h2_l2}</span>
          </h2>
          <p class="section-lead" data-i18n="contact_lead">{contact_lead}</p>
          <div class="action-row">
            <a class="btn btn-primary" href="mailto:emfaisal.work@gmail.com" data-i18n="contact_cta_email">{contact_cta_email}</a>
            <a class="btn btn-outline" href="https://www.tiktok.com/@em.n.ef" target="_blank" rel="noopener noreferrer" data-i18n="contact_cta_tiktok">{contact_cta_tiktok}</a>
          </div>
        </div>

        <div class="contact-list" data-reveal data-reveal-delay="1">
          <a class="contact-row" href="https://www.tiktok.com/@em.n.ef" target="_blank" rel="noopener noreferrer">
            <span class="contact-key">TikTok</span>
            <span class="contact-val">tiktok.com/@em.n.ef</span>
            <span class="contact-act"><span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>

          <a class="contact-row" href="https://discord.gg/ezgQHaHWdf" target="_blank" rel="noopener noreferrer">
            <span class="contact-key">Discord</span>
            <span class="contact-val">discord.gg/ezgQHaHWdf (Haru Squad)</span>
            <span class="contact-act"><span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>

          <div class="contact-row contact-row--email">
            <span class="contact-key">Email</span>
            <a class="contact-val contact-val--link" href="mailto:emfaisal.work@gmail.com">emfaisal.work@gmail.com</a>
            <button type="button" class="copy-btn" id="copy-email" data-email="emfaisal.work@gmail.com" data-i18n="copy_label">{copy_label}</button>
          </div>

          <a class="contact-row" href="https://github.com/EmFaisal-code" target="_blank" rel="noopener noreferrer">
            <span class="contact-key">GitHub</span>
            <span class="contact-val">github.com/EmFaisal-code</span>
            <span class="contact-act"><span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>

          <a class="contact-row" href="https://payhip.com/EmEF" target="_blank" rel="noopener noreferrer">
            <span class="contact-key">Payhip</span>
            <span class="contact-val">payhip.com/EmEF</span>
            <span class="contact-act"><span class="ext-arrow" aria-hidden="true">↗</span></span>
          </a>
        </div>
      </div>

      <p class="sr-only" id="copy-status" aria-live="polite"></p>

      <div class="close-wordmark">
        <span class="wordmark-giant" id="wordmark-giant" aria-hidden="true">EmEF</span>
        <div class="wordmark-meta">
          <p data-i18n="footer_tagline_1">{footer_tagline_1}</p>
          <p class="wordmark-tools">Motiq · Schwi v2 · Kurv · Studio Download</p>
        </div>
      </div>

      <div class="footer-bar">
        <p class="footer-copy">&copy; 2026 EmEF (Em Faisal)</p>
        <nav class="footer-nav" aria-label="Navigasi bawah">
          <a href="#karya" data-i18n="nav_karya">{nav_karya}</a>
          <a href="#tentang" data-i18n="nav_tentang">{nav_tentang}</a>
          <a href="#motiq" data-i18n="nav_motiq">{nav_motiq}</a>
          <a href="#tools" data-i18n="nav_tools">{nav_tools}</a>
          <a href="#squad" data-i18n="nav_squad">{nav_squad}</a>
          <a href="#top"><span data-i18n="footer_top">{footer_top}</span> <span aria-hidden="true">↑</span></a>
        </nav>
      </div>
    </div>
  </footer>

  <!-- Full-Resolution Screenshot Lightbox Modal -->
  <div class="modal-overlay" id="lightbox" hidden>
    <div class="modal-backdrop" data-close-lightbox></div>
    <div class="lightbox-dialog" role="dialog" aria-modal="true" aria-labelledby="lb-title">
      <div class="lightbox-head">
        <div class="lightbox-heading">
          <h2 id="lb-title" class="lightbox-title">Motiq</h2>
          <span id="lb-meta" class="lightbox-meta">v1.3.3 · Detect Frame &amp; ROI</span>
        </div>
        <div class="lightbox-head-actions">
          <a id="lb-gh-link" class="btn btn-inv-primary btn-sm" href="https://github.com/EmFaisal-code/Motiq/releases" target="_blank" rel="noopener noreferrer" data-i18n="lb_open_gh">{lb_open_gh}</a>
          <button type="button" class="modal-close" id="lb-close" aria-label="{lb_close}">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>
          </button>
        </div>
      </div>

      <div class="lightbox-body">
        <img id="lb-img" class="lightbox-img" src="{hero_img}" alt="{hero_alt}" width="{hero_w}" height="{hero_h}">
      </div>

      <div class="lightbox-foot">
        <button type="button" class="lb-nav-btn" id="lb-prev" aria-label="{lb_prev}">
          <span aria-hidden="true">←</span> <span data-i18n="lb_prev">{lb_prev}</span>
        </button>
        <span class="lb-count" id="lb-count">1 / 4</span>
        <button type="button" class="lb-nav-btn" id="lb-next" aria-label="{lb_next}">
          <span data-i18n="lb_next">{lb_next}</span> <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Live GitHub Releases & Changelog Modal (R-27: Loading / Ready / Error states) -->
  <div class="modal-overlay" id="release-modal" hidden>
    <div class="modal-backdrop" data-close-release></div>
    <div class="release-dialog" role="dialog" aria-modal="true" aria-labelledby="rel-title">
      <div class="release-head">
        <div>
          <p class="release-kicker" data-i18n="rel_title_prefix">{rel_title_prefix}</p>
          <h2 id="rel-title" class="release-title">Motiq v1.3.3</h2>
          <p id="rel-date" class="release-date"></p>
        </div>
        <button type="button" class="modal-close modal-close--surface" id="rel-close" aria-label="{rel_close}">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>
        </button>
      </div>
      <div class="release-body" id="rel-body"></div>
      <div class="release-foot">
        <a id="rel-dl-link" class="btn btn-primary" href="https://github.com/EmFaisal-code/Motiq/releases" target="_blank" rel="noopener noreferrer" data-i18n="rel_dl_installer">{rel_dl_installer}</a>
        <a id="rel-gh-link" class="btn btn-outline" href="https://github.com/EmFaisal-code/Motiq/releases" target="_blank" rel="noopener noreferrer" data-i18n="rel_open_gh">{rel_open_gh}</a>
      </div>
    </div>
  </div>

  <!-- Precision Video-Editor Keyframe Reticle Cursor (Desktop fine pointer only, zero idle CPU) -->
  <div class="cursor-ring" id="cursor-ring" aria-hidden="true"></div>

  <script src="assets/app.js" defer></script>
</body>
</html>
"##,
        doc_title = t("doc_title"),
        og_url_tag = og_url_tag,
        og_img_url = og_img_url,
        canonical_tag = canonical_tag,
        skyline_html = skyline_html,
        analytics_tag = analytics_tag,
        hero_img = motiq.img,
        hero_alt = motiq.alt_id,
        hero_w = motiq.width,
        hero_h = motiq.height,
        motiq_name = motiq.name,
        motiq_ver = motiq.version,
        motiq_sub = motiq.subtitle_id,
        motiq_plat = motiq.platform_id,
        motiq_specs = motiq.foot_specs_id,
        hero_tabs_html = hero_tabs_html,
        skip_link = t("skip_link"),
        nav_karya = t("nav_karya"),
        nav_tentang = t("nav_tentang"),
        nav_motiq = t("nav_motiq"),
        nav_tools = t("nav_tools"),
        nav_squad = t("nav_squad"),
        nav_kontak = t("nav_kontak"),
        nav_cta = t("nav_cta"),
        menu_open = t("menu_open"),
        menu_close = t("menu_close"),
        theme_to_dark = t("theme_to_dark"),
        motion_to_off = t("motion_to_off"),
        motion_label_on = t("motion_label_on"),
        zoom_hint = t("zoom_hint"),
        lb_close = t("lb_close"),
        lb_prev = t("lb_prev"),
        lb_next = t("lb_next"),
        lb_open_gh = t("lb_open_gh"),
        rel_title_prefix = t("rel_title_prefix"),
        rel_close = t("rel_close"),
        rel_dl_installer = t("rel_dl_installer"),
        rel_open_gh = t("rel_open_gh"),
        rel_btn_hint = t("rel_btn_hint"),
        hero_h1_l1 = t("hero_h1_l1"),
        hero_h1_l2 = t("hero_h1_l2"),
        hero_h1_l3 = t("hero_h1_l3"),
        hero_lead = t("hero_lead"),
        hero_cta_primary = t("hero_cta_primary"),
        hero_cta_tiktok = t("hero_cta_tiktok"),
        hero_foot_note = t("hero_foot_note"),
        karya_label = t("karya_label"),
        karya_h2_l1 = t("karya_h2_l1"),
        karya_h2_l2 = t("karya_h2_l2"),
        karya_lead = t("karya_lead"),
        ch_tiktok_desc = t("ch_tiktok_desc"),
        ch_tiktok_cta = t("ch_tiktok_cta"),
        ch_github_desc = t("ch_github_desc"),
        ch_github_cta = t("ch_github_cta"),
        ch_discord_desc = t("ch_discord_desc"),
        ch_discord_cta = t("ch_discord_cta"),
        about_label = t("about_label"),
        about_h2_l1 = t("about_h2_l1"),
        about_h2_l2 = t("about_h2_l2"),
        about_p1_a = t("about_p1_a"),
        about_p1_b = t("about_p1_b"),
        about_p2 = t("about_p2"),
        about_p3 = t("about_p3"),
        about_right_label = t("about_right_label"),
        prin_1_t = t("prin_1_t"),
        prin_1_d = t("prin_1_d"),
        prin_2_t = t("prin_2_t"),
        prin_2_d = t("prin_2_d"),
        prin_3_t = t("prin_3_t"),
        prin_3_d = t("prin_3_d"),
        motiq_label = t("motiq_label"),
        motiq_lead = t("motiq_lead"),
        motiq_cta_dl = t("motiq_cta_dl"),
        motiq_cta_gh = t("motiq_cta_gh"),
        motiq_flow_label = t("motiq_flow_label"),
        motiq_flow_steps = t("motiq_flow_steps"),
        motiq_flow_note = t("motiq_flow_note"),
        mf_1_t = t("mf_1_t"),
        mf_1_d = t("mf_1_d"),
        mf_2_t = t("mf_2_t"),
        mf_2_d = t("mf_2_d"),
        mf_3_t = t("mf_3_t"),
        mf_3_d = t("mf_3_d"),
        mf_4_t = t("mf_4_t"),
        mf_4_d = t("mf_4_d"),
        mf_5_t = t("mf_5_t"),
        mf_5_d = t("mf_5_d"),
        tools_label = t("tools_label"),
        tools_h2 = t("tools_h2"),
        tools_lead = t("tools_lead"),
        schwi_meta = t("schwi_meta"),
        schwi_desc = t("schwi_desc"),
        sf_1 = t("sf_1"),
        sf_2 = t("sf_2"),
        sf_3 = t("sf_3"),
        sf_4 = t("sf_4"),
        sf_5 = t("sf_5"),
        sf_6 = t("sf_6"),
        sf_7 = t("sf_7"),
        schwi_note = t("schwi_note"),
        schwi_cta_dl = t("schwi_cta_dl"),
        schwi_cta_gh = t("schwi_cta_gh"),
        kurv_meta = t("kurv_meta"),
        kurv_desc = t("kurv_desc"),
        kf_1 = t("kf_1"),
        kf_2 = t("kf_2"),
        kf_3 = t("kf_3"),
        kf_4 = t("kf_4"),
        kf_5 = t("kf_5"),
        kf_6 = t("kf_6"),
        kf_7 = t("kf_7"),
        kurv_note = t("kurv_note"),
        kurv_cta_dl = t("kurv_cta_dl"),
        kurv_cta_gh = t("kurv_cta_gh"),
        sd_meta = t("sd_meta"),
        sd_desc = t("sd_desc"),
        sdf_1_t = t("sdf_1_t"),
        sdf_1_d = t("sdf_1_d"),
        sdf_2_t = t("sdf_2_t"),
        sdf_2_d = t("sdf_2_d"),
        sdf_3_t = t("sdf_3_t"),
        sdf_3_d = t("sdf_3_d"),
        sdf_4_t = t("sdf_4_t"),
        sdf_4_d = t("sdf_4_d"),
        sdf_5_t = t("sdf_5_t"),
        sdf_5_d = t("sdf_5_d"),
        sdf_6_t = t("sdf_6_t"),
        sdf_6_d = t("sdf_6_d"),
        sd_cta_dl = t("sd_cta_dl"),
        sd_cta_gh = t("sd_cta_gh"),
        squad_label = t("squad_label"),
        squad_desc = t("squad_desc"),
        squad_invite_label = t("squad_invite_label"),
        squad_cta = t("squad_cta"),
        contact_label = t("contact_label"),
        contact_h2_l1 = t("contact_h2_l1"),
        contact_h2_l2 = t("contact_h2_l2"),
        contact_lead = t("contact_lead"),
        contact_cta_email = t("contact_cta_email"),
        contact_cta_tiktok = t("contact_cta_tiktok"),
        copy_label = t("copy_label"),
        footer_tagline_1 = t("footer_tagline_1"),
        footer_top = t("footer_top"),
    )
}
