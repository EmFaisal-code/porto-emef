# Portofolio EmEF (@em.n.ef)

Situs portofolio statis untuk kreator konten video editing dan pembuat tools **EmEF (Em Faisal)** yang dibangun menggunakan **Rust** tanpa dependensi crate eksternal. Generator Rust mengompilasi seluruh halaman HTML, CSS, JavaScript ringan (ID/EN, Hero Glass Dock switcher, Copy Email, Mobile Drawer), dan aset gambar WebP ke folder `dist/`.

## Struktur Folder

- `src/content.rs`: Seluruh konten dwi-bahasa (Indonesia & Inggris) dan metadata 4 tools (`Motiq v1.3.3`, `Schwi v2 v3.2.1`, `Kurv v1.0.1`, `Studio Download v2.0`).
- `src/render.rs`: Renderer HTML5 semantik (JSON-LD, favicon SVG, aksesibilitas WAI-ARIA).
- `src/styles.rs`: Desain sistem Modern Cobalt on Sand (`#ECE4D5` + `#062B8A` + `#0B132B`) dengan 2 aksen frosted glass.
- `src/script.rs`: Interaktivitas ringan (pengalih bahasa, switcher 4 tools di Hero, salin email, menu mobile).
- `src/server.rs`: Server HTTP/1.1 lokal berbasis Rust murni untuk pratinjau.
- `static/img/`: 4 tangkapan layar utama dalam format WebP teroptimasi.
- `dist/`: Hasil build siap deploy (`index.html`, `assets/style.css`, `assets/app.js`, `assets/img/*.webp`).
- `design/`: File desain FigCraft (`emef-portfolio.figcraft`) dan hasil ekspor PNG/PDF.

## Cara Menjalankan di Lokal

Pastikan Rust (`cargo`) sudah terpasang.

### 1. Build situs statis ke `dist/`

```powershell
cargo run --release -- build
```

### 2. Build sekaligus jalankan server pratinjau lokal

```powershell
cargo run --release -- serve 8080
```

Lalu buka `http://127.0.0.1:8080/` di browser.

## Cara Deploy & Aktifkan Pelacak Pengunjung (Tanpa Backend)

Karena hasil build berada sepenuhnya di folder `dist/` (lengkap dengan `index.html`, `404.html`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, dan `assets/img/og-card.png`), situs ini siap deploy otomatis:

- **GitHub Pages (otomatis lewat GitHub Actions):** workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) sudah tersedia. Cukup push ke branch `main`, lalu buka **Settings > Pages > Source: GitHub Actions**. Setiap kali push, Rust otomatis membangun ulang dan memublikasikan `dist/`.
- **Cloudflare Pages (paling cepat + Web Analytics gratis 1 klik):** hubungkan repositori GitHub dengan Build command `cargo run --release -- build` dan Build output directory `dist`. Aktifkan **Web Analytics** di dashboard Cloudflare Pages (otomatis jalan tanpa tambah kode). Jika memakai hosting lain, isi `CLOUDFLARE_BEACON_TOKEN` di `src/content.rs` lalu build ulang.
- **GoatCounter (alternatif personal gratis):** buat akun di `goatcounter.com`, isi `GOATCOUNTER_SITE = Some("namasitus")` di `src/content.rs`, lalu build ulang.
- **Firebase Hosting:** file `firebase.json` sudah tersedia. Jalankan `firebase init hosting` (direktori publik `dist`) lalu `firebase deploy`.

### Domain & Kartu Pratinjau (Open Graph / SEO)

Saat domain publik sudah aktif, isi `SITE_URL = Some("https://domain-kamu")` di `src/content.rs` lalu build ulang. Generator Rust akan otomatis mengisi `<link rel="canonical">`, `og:url`, URL absolut `og:image`, `sitemap.xml`, dan baris `Sitemap:` pada `robots.txt`.

## Rencana Pengembangan Berikutnya

- Menambahkan etalase 2 atau 3 karya video editing pilihan EmEF langsung di halaman.
- Menambahkan fitur pemutar musik latar opsional yang ringan (dengan kontrol play/pause dan mute yang ramah pengguna).
- Catatan kandidat efek dari eksperimen lokal (`lab/`, jalankan via `cargo run -- lab 8081`):
  - **Aktif di Website Utama (Terverifikasi):**
    - `3D Origami Bird Companion` (`static/js/bird.js`, dengan jeda otomatis saat kursor di area kerja atau modal).
    - `Kinetic Variable Font Lens` (0 WebGL, spring physics pada judul Hero).
    - `Magnetic Pull · Split-Text Roll · Timecode Decode` (0 WebGL, taktil dan ringan).
    - `Scroll Word Reveal` (sorot teks mengikuti scroll di bagian Tentang).
    - `S_DissolveLuma` (`static/js/luma.js`, Luminance-keyed dissolve ala Boris FX Sapphire di After Effects).
    - `Live Mini-Kurv` (`static/js/minikurv.js`, handle Overshoot 100% di dalam kanvas + Speed Graph halus bergradien + tracer dot).
    - `Pure CSS @property Light Beam + mix-blend-mode: difference` + `SVG Optical Lens` pada judul Motiq (0 JS berat).
    - `Scroll-Scrubbed Motiq Pipeline Showcase` (`static/js/scrollscrub.js`, 0 WebGL, 4 frame anime asli: Raw Clip -> ROI Scan -> Deadframe & Bidirectional Warp Interpolate -> Master Export).
    - `Zero-JS CSS Scroll-Driven 3D Stack` (murni CSS `animation-timeline: view()` pada 3 kartu prinsip).
    - `3D Liquid Glass Image` (`static/js/liquidglass.js`, tanpa kilau refleksi putih, 0% beban GPU saat diam).
    - `Dynamic Island Gooey Toast` (4-tahap koreografi liquid detach, meniscus hidup + sheen, SVG checkmark draw, dan liquid retract).
    - `Momentum 3D Curved Gallery` & `Resizable Split-Pane` (`static/js/workspace.js`).
    - `Hardware Music Player (25 Lagu) & Audio-Reactive Timeline Dock` (`static/js/audiodeck.js`, streaming lazy `.m4a` + Web Audio FFT 64-bar & Oscilloscope yang hanya muncul saat musik diputar).
    - `Holographic 3D Specular Foil Card` pada kartu Haru Squad (0 WebGL).
    - `Live Kinetic ASCII Wordmark EmEF` (`static/js/ascii.js`, bitmap geometris 50x13 dengan inversi warna di radius kursor).
  - **Disimpan untuk Tahap Berikutnya (Menunggu Aset):**
    - `Before / After Interactive Split Comparison`: disimpan khusus untuk nanti saat menjual preset Color Correction atau settingan Topaz di Payhip.
    - Slot 2-3 video editan TikTok pilihan dan track musik latar pilihan EmEF.
  - **Dihapus dari Desain Utama atas Permintaan EmEF:**
    - `Real-Time 3D Raymarching Glass & Dispersion`, `HD GPU Navier-Stokes Fluid` di Motiq (terlalu berat), `Alur kerja` Spatial Workflow Map, `Ctrl + K` Command Palette, serta City Skyline (dinonaktifkan sementara).
  - **Ragu / Tidak Cocok untuk Portofolio Utama:** `3D Cloth Wave`, `Event Horizon / Nebula CTA`, `Clip-Path Wipe + RGB Split`, `Gravity DOM Sandbox`, dan `Verlet Hanging Lanyard`.
