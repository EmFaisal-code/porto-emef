//! Bilingual (ID / EN) content catalog for EmEF (@em.n.ef).
//! Single source of truth: drives both Rust HTML generation and client-side ID/EN switching.

/// Public base URL once deployed (e.g. Some("https://emef.pages.dev") or Some("https://emfaisal-code.github.io/porto-emef")).
/// Automatically populates canonical URL, absolute og:image, sitemap.xml, and robots.txt.
pub const SITE_URL: Option<&str> = Some("https://emnef-id.web.app");

/// Optional lightweight privacy-first visitor analytics (zero backend required).
/// Fill ONE of these when deploying (or activate automatically on Cloudflare Pages):
pub const CLOUDFLARE_BEACON_TOKEN: Option<&str> = None;
pub const GOATCOUNTER_SITE: Option<&str> = None;

pub struct ToolPreview {
    pub id: &'static str,
    pub repo: &'static str,
    pub releases_url: &'static str,
    pub index: &'static str,
    pub name: &'static str,
    pub short_name: &'static str,
    pub card_sub_id: &'static str,
    pub card_sub_en: &'static str,
    pub version: &'static str,
    pub subtitle_id: &'static str,
    pub subtitle_en: &'static str,
    pub platform_id: &'static str,
    pub platform_en: &'static str,
    pub foot_specs_id: &'static str,
    pub foot_specs_en: &'static str,
    pub img: &'static str,
    pub width: u32,
    pub height: u32,
    pub alt_id: &'static str,
    pub alt_en: &'static str,
    pub is_portrait: bool,
    pub href: &'static str,
}

pub const HERO_TOOLS: &[ToolPreview] = &[
    ToolPreview {
        id: "motiq",
        repo: "Motiq",
        releases_url: "https://github.com/EmFaisal-code/Motiq/releases",
        index: "01",
        name: "Motiq",
        short_name: "Motiq",
        card_sub_id: "Video AI Rust",
        card_sub_en: "Rust Video AI",
        version: "v1.3.3",
        subtitle_id: "Detect Frame & ROI",
        subtitle_en: "Detect Frame & ROI",
        platform_id: "RUST + AI LOKAL · WINDOWS x64",
        platform_en: "RUST + LOCAL AI · WINDOWS x64",
        foot_specs_id: "AI Interpolate · AI Upscale · Scene Split 2D/3D · Clip Cutter",
        foot_specs_en: "AI Interpolate · AI Upscale · Scene Split 2D/3D · Clip Cutter",
        img: "assets/img/motiq-detect-frame.webp",
        width: 2069,
        height: 1333,
        alt_id: "Antarmuka Motiq v1.3.3 saat mendeteksi deadframe dan kotak fokus karakter (ROI)",
        alt_en: "Motiq v1.3.3 interface running deadframe detection and subject focus ROI",
        is_portrait: false,
        href: "#motiq",
    },
    ToolPreview {
        id: "schwi",
        repo: "Schwi-v2",
        releases_url: "https://github.com/EmFaisal-code/Schwi-v2/releases",
        index: "02",
        name: "Schwi v2",
        short_name: "Schwi v2",
        card_sub_id: "AE All-in-One",
        card_sub_en: "AE All-in-One",
        version: "v3.2.1",
        subtitle_id: "Tools & Workflow Grid",
        subtitle_en: "Tools & Workflow Grid",
        platform_id: "RUST + AI LOKAL · AFTER EFFECTS",
        platform_en: "RUST + LOCAL AI · AFTER EFFECTS",
        foot_specs_id: "Beat Sync · Hapus BG Lokal · Audio 48kHz · Depth Map 3D · Color Match",
        foot_specs_en: "Beat Sync · Local BG Remove · 48kHz Audio · 3D Depth Map · Color Match",
        img: "assets/img/schwi-v2-tools.webp",
        width: 580,
        height: 712,
        alt_id: "Panel ekstensi Schwi v2 v3.2.1 di dalam Adobe After Effects",
        alt_en: "Schwi v2 v3.2.1 extension panel inside Adobe After Effects",
        is_portrait: true,
        href: "#schwi",
    },
    ToolPreview {
        id: "kurv",
        repo: "Kurv",
        releases_url: "https://github.com/EmFaisal-code/Kurv/releases",
        index: "03",
        name: "Kurv",
        short_name: "Kurv",
        card_sub_id: "Curve & Motion",
        card_sub_en: "Curve & Motion",
        version: "v1.0.1",
        subtitle_id: "Parametric Curves",
        subtitle_en: "Parametric Curves",
        platform_id: "RUST · AFTER EFFECTS",
        platform_en: "RUST · AFTER EFFECTS",
        foot_specs_id: "Bezier & Multi-Key · Elastic & Bounce · Motion Lab 149+ · 100 Undo",
        foot_specs_en: "Bezier & Multi-Key · Elastic & Bounce · Motion Lab 149+ · 100 Undo",
        img: "assets/img/kurv-parametric-curves.webp",
        width: 573,
        height: 814,
        alt_id: "Editor kurva parametrik Elastic pada ekstensi Kurv v1.0.1",
        alt_en: "Elastic parametric curve editor in Kurv v1.0.1 extension",
        is_portrait: true,
        href: "#kurv",
    },
    ToolPreview {
        id: "studio-download",
        repo: "Studio-Download",
        releases_url: "https://github.com/EmFaisal-code/Studio-Download/releases",
        index: "04",
        name: "Studio Download",
        short_name: "Studio DL",
        card_sub_id: "Media & Trimmer",
        card_sub_en: "Media & Trimmer",
        version: "v2.0",
        subtitle_id: "Format Analyzer 4K/8K",
        subtitle_en: "4K/8K Format Analyzer",
        platform_id: "RUST · WINDOWS + CHROME",
        platform_en: "RUST · WINDOWS + CHROME",
        foot_specs_id: "Multi-Platform · Potong Video · ProRes 422 · Ekstensi Chrome",
        foot_specs_en: "Multi-Platform · Video Trimmer · ProRes 422 · Chrome Extension",
        img: "assets/img/studio-download-analyzer.webp",
        width: 1360,
        height: 1011,
        alt_id: "Tampilan pemilihan resolusi dan format pada Studio Download v2.0",
        alt_en: "Format and resolution analyzer matrix in Studio Download v2.0",
        is_portrait: false,
        href: "#studio-download",
    },
];

pub const COPY_PAIRS: &[(&str, &str, &str)] = &[
    // Meta & Nav
    ("doc_title", "EmEF (@em.n.ef) · Kreator Video & Pembuat Tools", "EmEF (@em.n.ef) · Video Creator & Toolmaker"),
    ("skip_link", "Lewati ke konten utama", "Skip to main content"),
    ("nav_karya", "Karya", "Work"),
    ("nav_tentang", "Tentang", "About"),
    ("nav_motiq", "Motiq", "Motiq"),
    ("nav_tools", "Tools", "Tools"),
    ("nav_squad", "Squad", "Squad"),
    ("nav_kontak", "Kontak", "Contact"),
    ("nav_cta", "Lihat Tools", "Browse Tools"),
    ("menu_open", "Buka menu navigasi", "Open navigation menu"),
    ("menu_close", "Tutup menu navigasi", "Close navigation menu"),
    ("theme_to_dark", "Aktifkan mode gelap", "Switch to dark mode"),
    ("theme_to_light", "Aktifkan mode terang", "Switch to light mode"),
    ("motion_to_off", "Matikan animasi (mode ringan)", "Disable animations (light mode)"),
    ("motion_to_on", "Hidupkan animasi", "Enable animations"),
    ("motion_label_on", "Animasi: Aktif", "Motion: On"),
    ("motion_label_off", "Animasi: Mati", "Motion: Off"),
    ("zoom_hint", "Perbesar", "Zoom"),
    ("lb_close", "Tutup pratinjau layar penuh", "Close full-screen preview"),
    ("lb_prev", "Gambar sebelumnya", "Previous screenshot"),
    ("lb_next", "Gambar berikutnya", "Next screenshot"),
    ("lb_open_gh", "Unduh di GitHub", "Download on GitHub"),
    ("rel_title_prefix", "Catatan Rilis", "Release Notes"),
    ("rel_close", "Tutup catatan rilis", "Close release notes"),
    ("rel_loading", "Mengambil catatan rilis terbaru dari GitHub...", "Fetching latest release notes from GitHub..."),
    ("rel_fallback", "Belum bisa tersambung ke GitHub API saat ini. Kamu tetap bisa lihat catatan rilis lengkap dan installer langsung di GitHub Releases.", "Could not reach the GitHub API right now. You can still view the full changelog and installers directly on GitHub Releases."),
    ("rel_empty", "Rilis ini tidak menyertakan ringkasan teks tambahan. Cek halaman GitHub Releases untuk daftar file lengkap.", "This release does not include extra summary text. Check GitHub Releases for the full file list."),
    ("rel_dl_installer", "Unduh Installer Terbaru", "Download Latest Installer"),
    ("rel_open_gh", "Buka GitHub Releases", "Open GitHub Releases"),
    ("rel_published", "Dirilis", "Published"),
    ("rel_btn_hint", "Lihat catatan rilis", "View release notes"),

    // Hero
    ("hero_h1_l1", "Ngedit video,", "Editing video,"),
    ("hero_h1_l2", "bikin toolsnya", "building the tools"),
    ("hero_h1_l3", "sendiri.", "myself."),
    (
        "hero_lead",
        "Aku EmEF (Em Faisal), kreator konten video editing di TikTok @em.n.ef. Selain bikin editan, aku juga bikin aplikasi video AI dan ekstensi After Effects yang ringan buat dipakai harian.",
        "I'm EmEF (Em Faisal), a video editing content creator on TikTok @em.n.ef. Alongside making edits, I also build lightweight local-AI video apps and After Effects extensions for daily timeline work."
    ),
    ("hero_cta_primary", "Lihat Tools", "Browse Tools"),
    ("hero_cta_tiktok", "TikTok @em.n.ef", "TikTok @em.n.ef"),
    ("hero_foot_note", "4 tools aktif · Windows & After Effects", "4 active tools · Windows & After Effects"),

    // Section 01: Karya
    ("karya_label", "Karya & kanal", "Work & channels"),
    ("karya_h2_l1", "Karya, tools,", "Edits, tools,"),
    ("karya_h2_l2", "dan tempat berbagi.", "and places to share."),
    (
        "karya_lead",
        "Kalau ingin melihat hasil editku, mencoba tools yang kubuat, atau sekadar ngobrol soal editing, semuanya bisa ditemukan lewat kanal di bawah ini.",
        "Whether you want to watch my edits, try the tools I build, or just chat about editing, everything lives across the channels below."
    ),
    (
        "ch_tiktok_desc",
        "Tempat aku upload hasil edit video, potongan anime dan 3D, serta sesekali membagikan proses atau demo tools yang sedang kukerjakan.",
        "Where I post video edits, anime and 3D cuts, and occasionally share work-in-progress demos of the tools I'm building."
    ),
    ("ch_tiktok_cta", "Lihat TikTok", "View TikTok"),
    (
        "ch_github_desc",
        "Semua proyek dan tools yang kubagikan bisa ditemukan di sini. Termasuk file rilis, installer Windows, dan catatan update untuk Motiq, Schwi v2, Kurv, dan Studio Download.",
        "Every project and tool I release lives here, including Windows installers, release files, and changelogs for Motiq, Schwi v2, Kurv, and Studio Download."
    ),
    ("ch_github_cta", "Lihat GitHub", "View GitHub"),
    (
        "ch_discord_desc",
        "Aku juga punya server Discord buat yang suka editing. Bisa ngobrol, berbagi preset, saling bantu, atau bertanya seputar tools yang kubuat.",
        "I also run a Discord server for anyone into editing. Drop by to chat, swap presets, help each other out, or ask about any of my tools."
    ),
    ("ch_discord_cta", "Gabung Discord", "Join Discord"),

    // Section 02: Tentang
    ("about_label", "Tentang EmEF", "About EmEF"),
    ("about_h2_l1", "Awalnya cuma ingin", "It started with wanting"),
    ("about_h2_l2", "kerja ngedit lebih enak.", "a smoother way to edit."),
    (
        "about_p1_a",
        "Aku EmEF (Em Faisal). Sehari-hari aku bikin konten editing video di TikTok ",
        "I'm EmEF (Em Faisal). Day to day, I create video editing content on TikTok "
    ),
    (
        "about_p1_b",
        ". Di luar itu, aku juga mengembangkan aplikasi desktop dan ekstensi After Effects untuk membantu pekerjaan saat ngedit.",
        ". Outside of posting edits, I also develop desktop apps and After Effects extensions to help with daily timeline work."
    ),
    (
        "about_p2",
        "Ide tools yang ada di sini kebanyakan datang dari masalah yang pernah aku alami sendiri. Mulai dari klip yang patah gara-gara deadframe, harus mengatur kurva After Effects satu per satu, sampai mencari situs download video yang nggak dipenuhi iklan.",
        "Most of the tools here came from frustrations I ran into myself: choppy clips ruined by deadframes, tweaking After Effects curves one by one, and hunting for ad-free video downloaders."
    ),
    (
        "about_p3",
        "Awalnya semua itu kubuat untuk kebutuhan sendiri. Tapi setelah beberapa tools selesai dan cukup nyaman dipakai, rasanya sayang kalau cuma kusimpan sendiri. Jadi, aku memutuskan untuk membagikannya di sini. Semoga bisa membantu editor lain juga.",
        "At first I built everything purely for my own workflow. Once a few tools felt solid and comfortable to use, it felt like a waste to keep them private, so I decided to share them here in case they help other editors too."
    ),
    ("about_right_label", "Hal yang penting saat aku bikin tools", "What I keep in mind when building tools"),
    ("prin_1_t", "Dibuat karena memang dibutuhkan", "Built out of real need"),
    (
        "prin_1_d",
        "Aku nggak ingin sekadar menambahkan banyak fitur. Sebisa mungkin, setiap tools punya kegunaan yang jelas dan menyelesaikan masalah yang benar-benar pernah kutemui saat ngedit.",
        "I don't want to pile on features just for the sake of it. Each tool aims to solve an actual problem I've run into while editing."
    ),
    ("prin_2_t", "File tetap di komputer", "Your files stay on your PC"),
    (
        "prin_2_d",
        "Untuk proses seperti interpolasi frame, upscale video, dan hapus background, pemrosesan dilakukan langsung di PC. Jadi, kamu nggak perlu mengunggah file ke server atau cloud.",
        "Tasks like frame interpolation, video upscaling, and background removal run directly on your PC, so you never have to upload footage to a cloud server."
    ),
    ("prin_3_t", "Nggak perlu repot memasang", "No setup hassle"),
    (
        "prin_3_d",
        "Tools tersedia dalam bentuk installer Windows maupun versi portable, jadi bisa langsung dipakai tanpa repot mengatur manual. Update dan catatan perubahannya tersedia di GitHub.",
        "Each tool comes with a Windows installer or portable version, so you can get started without setting things up manually. Release updates and changelogs are available on GitHub."
    ),

    // Section 03: Motiq
    ("motiq_label", "Tools utama · Windows x64", "Flagship tool · Windows x64"),
    (
        "motiq_lead",
        "Aplikasi video all-in-one berbasis Rust dengan AI lokal. Dipakai untuk menginterpolasi klip anime atau 3D ke frame rate tinggi sampai 1000+ FPS untuk slow-motion halus (waktu proses dan target maksimal menyesuaikan GPU), pisah scene otomatis, buang deadframe, dan potong klip 4K langsung tanpa perlu tunggu konversi.",
        "All-in-one Windows video app built with Rust and local AI. Interpolate 24/30 fps anime or 3D footage to high frame rates like 60, 240, or even 1000+ FPS for smooth slow-motion (render time and achievable target depend on your GPU), split scenes automatically, remove deadframes, and trim 4K clips directly without waiting for proxies."
    ),
    ("motiq_cta_dl", "Unduh Motiq", "Download Motiq"),
    ("motiq_cta_gh", "GitHub", "GitHub"),
    ("motiq_flow_label", "Alur kerja di dalam Motiq", "Workflow inside Motiq"),
    (
        "motiq_flow_steps",
        "Potong klip 4K · Pisah scene otomatis · Buang deadframe · AI Interpolate (output hingga 1000+ FPS) · AI Upscale",
        "Cut 4K clips · Auto scene split · Remove deadframes · AI Interpolate (output up to 1000+ FPS) · AI Upscale"
    ),
    (
        "motiq_flow_note",
        "100% diproses lokal di PC tanpa upload cloud. Waktu proses dan target frame rate output menyesuaikan kemampuan GPU.",
        "100% processed locally on your PC with no cloud upload. Render speed and target output frame rate depend on your GPU."
    ),
    ("mf_1_t", "AI Interpolate (output hingga 1000+ FPS)", "AI Interpolate (output up to 1000+ FPS)"),
    (
        "mf_1_d",
        "Interpolasi klip 24 atau 30 fps ke frame rate output 60, 240, hingga 1000+ fps untuk slow-motion halus secara lokal (waktu proses dan target maksimal menyesuaikan GPU). Bisa antre banyak klip sekaligus dan lanjut lagi kalau sempat terhenti.",
        "Interpolate 24 or 30 fps clips to 60, 240, or 1000+ fps output for smooth slow-motion locally (render time and achievable target depend on your GPU). Queue multiple videos at once and resume automatically if interrupted."
    ),
    ("mf_2_t", "AI Upscale", "AI Upscale"),
    (
        "mf_2_d",
        "Naikkan resolusi dan bikin detail klip anime atau 3D lebih tajam langsung di PC sendiri tanpa batas kuota.",
        "Boost resolution and sharpen anime or 3D footage right on your own PC without cloud limits."
    ),
    ("mf_3_t", "Scene Split Otomatis", "Automatic Scene Split"),
    (
        "mf_3_d",
        "Pisahkan perpindahan adegan otomatis untuk footage 2D/Anime maupun 3D, lengkap dengan cek frame awal dan akhir.",
        "Detect cuts automatically with dedicated 2D/Anime and 3D modes, complete with first and last frame boundary checks."
    ),
    ("mf_4_t", "Detect Frame & Kotak Fokus (ROI)", "Detect Frame & Subject Focus (ROI)"),
    (
        "mf_4_d",
        "Temukan dan buang deadframe yang bikin klip tersendat. Pasang kotak fokus ke karakter biar gerakan kecil di latar belakang tidak ikut terhapus.",
        "Spot and drop stuttery deadframes automatically. Draw a subject focus box so background movement or lip-flap won't skew detection."
    ),
    ("mf_5_t", "Clip Cutter Cepat", "Fast Clip Cutter"),
    (
        "mf_5_d",
        "Buka video besar sampai 4K langsung tanpa menunggu konversi lama, lalu potong puluhan klip cepat pakai shortcut tangan kiri (Q, E, Spasi).",
        "Open heavy 4K footage instantly without waiting for proxies, then slice dozens of clips using left-hand shortcuts (Q, E, Space)."
    ),

    // Section 04: Tools Lain
    ("tools_label", "Tools & ekstensi lain", "More tools & extensions"),
    ("tools_h2", "Tools lain yang kubuat untuk editing.", "More tools for editing."),
    (
        "tools_lead",
        "Selain Motiq, aku juga membuat dua ekstensi untuk Adobe After Effects dan satu aplikasi Windows untuk mengunduh video. Semuanya berawal dari masalah yang kutemui sendiri dan masih kupakai setiap hari.",
        "Alongside Motiq, I also build two After Effects extensions and a Windows app for downloading video. These tools started as solutions to problems I ran into myself and I still use them every day."
    ),
    ("schwi_meta", "Ekstensi Adobe After Effects", "Adobe After Effects Extension"),
    (
        "schwi_desc",
        "Berbagai tools untuk After Effects dalam satu panel, mulai dari pengaturan audio dan animasi sampai fitur AI lokal yang bisa dijalankan langsung di PC.",
        "A collection of After Effects tools in one panel, from audio and animation utilities to local AI features that run directly on your PC."
    ),
    ("sf_1", "Beat Sync & Marker otomatis", "Automatic Beat Sync & Markers"),
    ("sf_2", "Hapus background lokal (video/anime)", "Local background removal (video/anime)"),
    ("sf_3", "Audio Upscale 48kHz & Vocal Remover", "48kHz Audio Upscale & Vocal Remover"),
    ("sf_4", "Depth Map 3D, Upscale & AI Slow-Mo", "3D Depth Map, Video Upscale & AI Slow-Mo"),
    ("sf_5", "Point Lock, Tracker & Auto Scene Cut", "Point Lock, Motion Tracker & Auto Scene Cut"),
    ("sf_6", "Color Match, Fast Layer & Mask Studio", "Color Match, Fast Layer & Mask Studio"),
    ("sf_7", "Preset Manager (.ffx) & Analytics", "Preset Manager (.ffx) & Activity Analytics"),
    (
        "schwi_note",
        "Untuk Windows, sudah tersedia installer. Cukup jalankan Schwi-Setup.exe untuk memasangnya. Update terbaru juga bisa dicek langsung dari aplikasi.",
        "A Windows installer is ready to go. Just run Schwi-Setup.exe to install it, and you can check for the latest updates directly inside the app."
    ),
    ("schwi_cta_dl", "Unduh Schwi v2", "Download Schwi v2"),
    ("schwi_cta_gh", "GitHub", "GitHub"),

    ("kurv_meta", "Ekstensi Adobe After Effects · Rust", "Adobe After Effects Extension · Rust"),
    (
        "kurv_desc",
        "Tools untuk mengatur kurva gerakan dan easing keyframe di After Effects. Ada juga Motion Lab yang berisi berbagai preset animasi untuk teks dan objek.",
        "Tools for shaping motion curves and keyframe easing in After Effects. It also includes Motion Lab with animation presets for text and objects."
    ),
    ("kf_1", "Bezier, Multi-Key, Value & Speed Graph", "Bezier, Multi-Key, Value & Speed Graph"),
    ("kf_2", "Kurva Elastic, Bounce, Wave & Ripple", "Parametric Elastic, Bounce, Wave & Ripple"),
    ("kf_3", "Preset Library & Quick Drawer cepat", "Preset Library & hover Quick Drawer"),
    ("kf_4", "Motion Lab (149+ preset teks & objek)", "Motion Lab (149+ text & object presets)"),
    ("kf_5", "Pilih output Expression atau Bake", "Choose Expression or Bake to keyframes"),
    ("kf_6", "Clip Motion relatif (nyambung Schwi v2)", "Relative Clip Motion (linked with Schwi v2)"),
    ("kf_7", "Pratinjau gerak langsung & 100 Undo", "Live motion preview & 100-step Undo"),
    (
        "kurv_note",
        "Kurv sudah tersedia dalam installer Windows. Tinggal jalankan installernya, tanpa perlu menyalin folder secara manual. Update juga tersedia langsung dari aplikasi.",
        "Kurv ships with a Windows installer. Just run it without copying folders manually, and updates are also available directly from the app."
    ),
    ("kurv_cta_dl", "Unduh Kurv", "Download Kurv"),
    ("kurv_cta_gh", "GitHub Releases", "GitHub Releases"),
    ("kurv_tab_shot", "Screenshot", "Screenshot"),
    ("kurv_tab_live", "Kurva Langsung", "Live Curve"),
    ("kurv_p_ease", "Easy Ease", "Easy Ease"),
    ("kurv_p_whip", "Heavy Whip", "Heavy Whip"),
    ("kurv_p_over", "Overshoot", "Overshoot"),
    ("kurv_p_elastic", "Elastic", "Elastic"),
    ("kurv_replay", "Putar Ulang", "Replay"),
    ("kurv_copy_css", "Salin CSS", "Copy CSS"),
    ("kurv_copied_css", "CSS Tersalin", "CSS Copied"),
    ("audio_open", "Buka pemutar musik", "Open music player"),
    ("scrub_kicker", "Alur Proses Motiq", "Motiq Pipeline"),
    ("scrub_s0", "01 Raw Clip", "01 Raw Clip"),
    ("scrub_s1", "02 ROI Scan", "02 ROI Scan"),
    ("scrub_s2", "03 Deadframe & Warp", "03 Deadframe & Warp"),
    ("scrub_s3", "04 Master Export", "04 Master Export"),
    ("scrub_play", "Putar Demo", "Play Demo"),
    (
        "scrub_note_init",
        "Source mentah 24fps dengan deadframe tertandai (#40) sebelum diproses.",
        "Raw 24fps anime source with flagged deadframe (#40) before cleanup."
    ),

    ("sd_meta", "Aplikasi Windows + Ekstensi Chrome · Rust", "Windows App + Chrome Extension · Rust"),
    (
        "sd_desc",
        "Aplikasi Windows untuk mengunduh video dan audio dari berbagai platform. Ada juga fitur untuk memotong video langsung di timeline dan ekstensi Chrome untuk mengambil link dari browser.",
        "A Windows app for downloading video and audio from multiple platforms. It also includes a timeline video trimmer and a Chrome extension to grab links straight from your browser."
    ),
    ("sdf_1_t", "Unduh dari Berbagai Platform", "Download from Multiple Platforms"),
    ("sdf_1_d", "Unduh video dari YouTube, TikTok tanpa watermark, Instagram, dan link streaming web.", "Download videos from YouTube, watermark-free TikTok, Instagram, and web stream links."),
    ("sdf_2_t", "Potong Video Langsung", "Trim Video Directly"),
    ("sdf_2_d", "Potong video lewat timeline, atur zoom, pilih bagian yang ingin disimpan, atau ambil beberapa klip sekaligus.", "Trim video on the timeline, adjust zoom, pick the section you want to keep, or grab multiple clips at once."),
    ("sdf_3_t", "Format untuk Editing", "Editing-Ready Formats"),
    ("sdf_3_d", "Mendukung MKV, MP4, H.264, AV1, ProRes 422, serta ekstrak audio MP3 dan M4A.", "Supports MKV, MP4, H.264, AV1, ProRes 422, plus MP3 and M4A audio extraction."),
    ("sdf_4_t", "Unduh Banyak Video Sekaligus", "Download Multiple Videos at Once"),
    ("sdf_4_d", "Jeda dan lanjutkan unduhan kapan saja, dengan perlindungan agar file tidak rusak.", "Pause and resume downloads anytime, with built-in safeguards so files don't get corrupted."),
    ("sdf_5_t", "Ekstensi Chrome", "Chrome Extension"),
    ("sdf_5_d", "Tangkap link video dari tab browser dan sinkronisasi cookies dalam 1 klik.", "Grab video links from browser tabs and sync cookies in 1 click."),
    ("sdf_6_t", "Riwayat Unduhan", "Download History"),
    ("sdf_6_d", "Cari unduhan lama, putar kembali, buka folder, atau unduh ulang dengan cepat.", "Search past downloads, play them back, open the folder, or re-download quickly."),
    ("sd_cta_dl", "Unduh Studio Download", "Download Studio Download"),
    ("sd_cta_gh", "GitHub Releases", "GitHub Releases"),

    // Section 05: Haru Squad
    ("squad_label", "Komunitas Discord", "Discord Community"),
    (
        "squad_desc",
        "Tempat buat ngobrol soal editing, berbagi preset, saling bantu kalau ada masalah, atau sekadar ngobrol santai dengan kreator lain.",
        "A place to chat about editing, share presets, help each other troubleshoot, or just hang out with other creators."
    ),
    ("squad_invite_label", "Tautan undangan server", "Server invite link"),
    ("squad_cta", "Gabung Discord Haru Squad", "Join Haru Squad Discord"),

    // Section 06: Kontak & Footer
    ("contact_label", "Kontak", "Contact"),
    ("contact_h2_l1", "Ada yang ingin", "Got a"),
    ("contact_h2_l2", "ditanyakan?", "question?"),
    (
        "contact_lead",
        "Kalau ingin mengajak kolaborasi, menemukan bug, atau butuh bantuan soal tools yang kubuat, kamu bisa menghubungiku lewat salah satu kontak di bawah ini.",
        "If you'd like to collaborate, report a bug, or need help with any of the tools I built, you can reach me through any of the links below."
    ),
    ("contact_cta_email", "Kirim Email", "Send Email"),
    ("contact_cta_tiktok", "TikTok @em.n.ef", "TikTok @em.n.ef"),
    ("copy_label", "Salin", "Copy"),
    ("copied_label", "Tersalin", "Copied"),
    ("copied_announce", "Alamat email emfaisal.work@gmail.com disalin ke clipboard.", "Email address emfaisal.work@gmail.com copied to clipboard."),
    ("footer_tagline_1", "Konten edit video & tools buatan sendiri.", "Video edits & tools built from scratch."),
    ("footer_top", "Atas", "Top"),
];

pub fn text_en(key: &str) -> &'static str {
    for (k, _, en) in COPY_PAIRS {
        if *k == key {
            return en;
        }
    }
    panic!("Missing copy key: {key}");
}

pub fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 8);
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out
}

pub fn build_i18n_json() -> String {
    let mut id_entries = String::new();
    let mut en_entries = String::new();
    for (i, (k, id_val, en_val)) in COPY_PAIRS.iter().enumerate() {
        if i > 0 {
            id_entries.push(',');
            en_entries.push(',');
        }
        id_entries.push('"');
        id_entries.push_str(k);
        id_entries.push_str("\":\"");
        id_entries.push_str(&json_escape(id_val));
        id_entries.push('"');

        en_entries.push('"');
        en_entries.push_str(k);
        en_entries.push_str("\":\"");
        en_entries.push_str(&json_escape(en_val));
        en_entries.push('"');
    }

    let mut tools_json = String::from("[");
    for (i, t) in HERO_TOOLS.iter().enumerate() {
        if i > 0 {
            tools_json.push(',');
        }
        tools_json.push_str(&format!(
            "{{\"id\":\"{}\",\"repo\":\"{}\",\"releases_url\":\"{}\",\"name\":\"{}\",\"short_name\":\"{}\",\"card_sub_id\":\"{}\",\"card_sub_en\":\"{}\",\"version\":\"{}\",\"subtitle_id\":\"{}\",\"subtitle_en\":\"{}\",\"platform_id\":\"{}\",\"platform_en\":\"{}\",\"foot_specs_id\":\"{}\",\"foot_specs_en\":\"{}\",\"img\":\"{}\",\"w\":{},\"h\":{},\"alt_id\":\"{}\",\"alt_en\":\"{}\",\"portrait\":{},\"href\":\"{}\"}}",
            t.id,
            t.repo,
            t.releases_url,
            json_escape(t.name),
            json_escape(t.short_name),
            json_escape(t.card_sub_id),
            json_escape(t.card_sub_en),
            json_escape(t.version),
            json_escape(t.subtitle_id),
            json_escape(t.subtitle_en),
            json_escape(t.platform_id),
            json_escape(t.platform_en),
            json_escape(t.foot_specs_id),
            json_escape(t.foot_specs_en),
            t.img,
            t.width,
            t.height,
            json_escape(t.alt_id),
            json_escape(t.alt_en),
            if t.is_portrait { "true" } else { "false" },
            t.href,
        ));
    }
    tools_json.push(']');

    format!("{{\"id\":{{{id_entries}}},\"en\":{{{en_entries}}},\"tools\":{tools_json}}}")
}
