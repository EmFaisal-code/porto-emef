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
