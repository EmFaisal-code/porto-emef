(() => {
  const DATA = {"id":{"doc_title":"EmEF (@em.n.ef) · Kreator Video & Pembuat Tools","skip_link":"Lewati ke konten utama","nav_karya":"Karya","nav_tentang":"Tentang","nav_motiq":"Motiq","nav_tools":"Tools","nav_squad":"Squad","nav_kontak":"Kontak","nav_cta":"Lihat Tools","menu_open":"Buka menu navigasi","menu_close":"Tutup menu navigasi","theme_to_dark":"Aktifkan mode gelap","theme_to_light":"Aktifkan mode terang","motion_to_off":"Matikan animasi (mode ringan)","motion_to_on":"Hidupkan animasi","motion_label_on":"Animasi: Aktif","motion_label_off":"Animasi: Mati","zoom_hint":"Perbesar","lb_close":"Tutup pratinjau layar penuh","lb_prev":"Gambar sebelumnya","lb_next":"Gambar berikutnya","lb_open_gh":"Unduh di GitHub","rel_title_prefix":"Catatan Rilis","rel_close":"Tutup catatan rilis","rel_loading":"Mengambil catatan rilis terbaru dari GitHub...","rel_fallback":"Belum bisa tersambung ke GitHub API saat ini. Kamu tetap bisa lihat catatan rilis lengkap dan installer langsung di GitHub Releases.","rel_empty":"Rilis ini tidak menyertakan ringkasan teks tambahan. Cek halaman GitHub Releases untuk daftar file lengkap.","rel_dl_installer":"Unduh Installer Terbaru","rel_open_gh":"Buka GitHub Releases","rel_published":"Dirilis","rel_btn_hint":"Lihat catatan rilis","hero_h1_l1":"Ngedit video,","hero_h1_l2":"bikin toolsnya","hero_h1_l3":"sendiri.","hero_lead":"Aku EmEF (Em Faisal), kreator konten video editing di TikTok @em.n.ef. Selain bikin editan, aku juga bikin aplikasi video AI dan ekstensi After Effects yang ringan buat dipakai harian.","hero_cta_primary":"Lihat Tools","hero_cta_tiktok":"TikTok @em.n.ef","hero_foot_note":"4 tools aktif · Windows & After Effects","karya_label":"Karya & kanal","karya_h2_l1":"Karya, tools,","karya_h2_l2":"dan tempat berbagi.","karya_lead":"Kalau ingin melihat hasil editku, mencoba tools yang kubuat, atau sekadar ngobrol soal editing, semuanya bisa ditemukan lewat kanal di bawah ini.","ch_tiktok_desc":"Tempat aku upload hasil edit video, potongan anime dan 3D, serta sesekali membagikan proses atau demo tools yang sedang kukerjakan.","ch_tiktok_cta":"Lihat TikTok","ch_github_desc":"Semua proyek dan tools yang kubagikan bisa ditemukan di sini. Termasuk file rilis, installer Windows, dan catatan update untuk Motiq, Schwi v2, Kurv, dan Studio Download.","ch_github_cta":"Lihat GitHub","ch_discord_desc":"Aku juga punya server Discord buat yang suka editing. Bisa ngobrol, berbagi preset, saling bantu, atau bertanya seputar tools yang kubuat.","ch_discord_cta":"Gabung Discord","about_label":"Tentang EmEF","about_h2_l1":"Awalnya cuma ingin","about_h2_l2":"kerja ngedit lebih enak.","about_p1_a":"Aku EmEF (Em Faisal). Sehari-hari aku bikin konten editing video di TikTok ","about_p1_b":". Di luar itu, aku juga mengembangkan aplikasi desktop dan ekstensi After Effects untuk membantu pekerjaan saat ngedit.","about_p2":"Ide tools yang ada di sini kebanyakan datang dari masalah yang pernah aku alami sendiri. Mulai dari klip yang patah gara-gara deadframe, harus mengatur kurva After Effects satu per satu, sampai mencari situs download video yang nggak dipenuhi iklan.","about_p3":"Awalnya semua itu kubuat untuk kebutuhan sendiri. Tapi setelah beberapa tools selesai dan cukup nyaman dipakai, rasanya sayang kalau cuma kusimpan sendiri. Jadi, aku memutuskan untuk membagikannya di sini. Semoga bisa membantu editor lain juga.","about_right_label":"Hal yang penting saat aku bikin tools","prin_1_t":"Dibuat karena memang dibutuhkan","prin_1_d":"Aku nggak ingin sekadar menambahkan banyak fitur. Sebisa mungkin, setiap tools punya kegunaan yang jelas dan menyelesaikan masalah yang benar-benar pernah kutemui saat ngedit.","prin_2_t":"File tetap di komputer","prin_2_d":"Untuk proses seperti interpolasi frame, upscale video, dan hapus background, pemrosesan dilakukan langsung di PC. Jadi, kamu nggak perlu mengunggah file ke server atau cloud.","prin_3_t":"Nggak perlu repot memasang","prin_3_d":"Tools tersedia dalam bentuk installer Windows maupun versi portable, jadi bisa langsung dipakai tanpa repot mengatur manual. Update dan catatan perubahannya tersedia di GitHub.","motiq_label":"Tools utama · Windows x64","motiq_lead":"Aplikasi video all-in-one berbasis Rust dengan AI lokal. Dipakai untuk menginterpolasi klip anime atau 3D ke frame rate tinggi sampai 1000+ FPS untuk slow-motion halus (waktu proses dan target maksimal menyesuaikan GPU), pisah scene otomatis, buang deadframe, dan potong klip 4K langsung tanpa perlu tunggu konversi.","motiq_cta_dl":"Unduh Motiq","motiq_cta_gh":"GitHub","motiq_flow_label":"Alur kerja di dalam Motiq","motiq_flow_steps":"Potong klip 4K · Pisah scene otomatis · Buang deadframe · AI Interpolate (output hingga 1000+ FPS) · AI Upscale","motiq_flow_note":"100% diproses lokal di PC tanpa upload cloud. Waktu proses dan target frame rate output menyesuaikan kemampuan GPU.","mf_1_t":"AI Interpolate (output hingga 1000+ FPS)","mf_1_d":"Interpolasi klip 24 atau 30 fps ke frame rate output 60, 240, hingga 1000+ fps untuk slow-motion halus secara lokal (waktu proses dan target maksimal menyesuaikan GPU). Bisa antre banyak klip sekaligus dan lanjut lagi kalau sempat terhenti.","mf_2_t":"AI Upscale","mf_2_d":"Naikkan resolusi dan bikin detail klip anime atau 3D lebih tajam langsung di PC sendiri tanpa batas kuota.","mf_3_t":"Scene Split Otomatis","mf_3_d":"Pisahkan perpindahan adegan otomatis untuk footage 2D/Anime maupun 3D, lengkap dengan cek frame awal dan akhir.","mf_4_t":"Detect Frame & Kotak Fokus (ROI)","mf_4_d":"Temukan dan buang deadframe yang bikin klip tersendat. Pasang kotak fokus ke karakter biar gerakan kecil di latar belakang tidak ikut terhapus.","mf_5_t":"Clip Cutter Cepat","mf_5_d":"Buka video besar sampai 4K langsung tanpa menunggu konversi lama, lalu potong puluhan klip cepat pakai shortcut tangan kiri (Q, E, Spasi).","tools_label":"Tools & ekstensi lain","tools_h2":"Tools lain yang kubuat untuk editing.","tools_lead":"Selain Motiq, aku juga membuat dua ekstensi untuk Adobe After Effects dan satu aplikasi Windows untuk mengunduh video. Semuanya berawal dari masalah yang kutemui sendiri dan masih kupakai setiap hari.","schwi_meta":"Ekstensi Adobe After Effects","schwi_desc":"Berbagai tools untuk After Effects dalam satu panel, mulai dari pengaturan audio dan animasi sampai fitur AI lokal yang bisa dijalankan langsung di PC.","sf_1":"Beat Sync & Marker otomatis","sf_2":"Hapus background lokal (video/anime)","sf_3":"Audio Upscale 48kHz & Vocal Remover","sf_4":"Depth Map 3D, Upscale & AI Slow-Mo","sf_5":"Point Lock, Tracker & Auto Scene Cut","sf_6":"Color Match, Fast Layer & Mask Studio","sf_7":"Preset Manager (.ffx) & Analytics","schwi_note":"Untuk Windows, sudah tersedia installer. Cukup jalankan Schwi-Setup.exe untuk memasangnya. Update terbaru juga bisa dicek langsung dari aplikasi.","schwi_cta_dl":"Unduh Schwi v2","schwi_cta_gh":"GitHub","kurv_meta":"Ekstensi Adobe After Effects · Rust","kurv_desc":"Tools untuk mengatur kurva gerakan dan easing keyframe di After Effects. Ada juga Motion Lab yang berisi berbagai preset animasi untuk teks dan objek.","kf_1":"Bezier, Multi-Key, Value & Speed Graph","kf_2":"Kurva Elastic, Bounce, Wave & Ripple","kf_3":"Preset Library & Quick Drawer cepat","kf_4":"Motion Lab (149+ preset teks & objek)","kf_5":"Pilih output Expression atau Bake","kf_6":"Clip Motion relatif (nyambung Schwi v2)","kf_7":"Pratinjau gerak langsung & 100 Undo","kurv_note":"Kurv sudah tersedia dalam installer Windows. Tinggal jalankan installernya, tanpa perlu menyalin folder secara manual. Update juga tersedia langsung dari aplikasi.","kurv_cta_dl":"Unduh Kurv","kurv_cta_gh":"GitHub Releases","kurv_tab_shot":"Screenshot","kurv_tab_live":"Kurva Langsung","kurv_p_ease":"Easy Ease","kurv_p_whip":"Heavy Whip","kurv_p_over":"Overshoot","kurv_p_elastic":"Elastic","kurv_replay":"Putar Ulang","kurv_copy_css":"Salin CSS","kurv_copied_css":"CSS Tersalin","audio_open":"Buka pemutar musik","scrub_kicker":"Alur Proses Motiq","scrub_s0":"01 Raw Clip","scrub_s1":"02 ROI Scan","scrub_s2":"03 Deadframe & Warp","scrub_s3":"04 Master Export","scrub_play":"Putar Demo","scrub_note_init":"Source mentah 24fps dengan deadframe tertandai (#40) sebelum diproses.","sd_meta":"Aplikasi Windows + Ekstensi Chrome · Rust","sd_desc":"Aplikasi Windows untuk mengunduh video dan audio dari berbagai platform. Ada juga fitur untuk memotong video langsung di timeline dan ekstensi Chrome untuk mengambil link dari browser.","sdf_1_t":"Unduh dari Berbagai Platform","sdf_1_d":"Unduh video dari YouTube, TikTok tanpa watermark, Instagram, dan link streaming web.","sdf_2_t":"Potong Video Langsung","sdf_2_d":"Potong video lewat timeline, atur zoom, pilih bagian yang ingin disimpan, atau ambil beberapa klip sekaligus.","sdf_3_t":"Format untuk Editing","sdf_3_d":"Mendukung MKV, MP4, H.264, AV1, ProRes 422, serta ekstrak audio MP3 dan M4A.","sdf_4_t":"Unduh Banyak Video Sekaligus","sdf_4_d":"Jeda dan lanjutkan unduhan kapan saja, dengan perlindungan agar file tidak rusak.","sdf_5_t":"Ekstensi Chrome","sdf_5_d":"Tangkap link video dari tab browser dan sinkronisasi cookies dalam 1 klik.","sdf_6_t":"Riwayat Unduhan","sdf_6_d":"Cari unduhan lama, putar kembali, buka folder, atau unduh ulang dengan cepat.","sd_cta_dl":"Unduh Studio Download","sd_cta_gh":"GitHub Releases","squad_label":"Komunitas Discord","squad_desc":"Tempat buat ngobrol soal editing, berbagi preset, saling bantu kalau ada masalah, atau sekadar ngobrol santai dengan kreator lain.","squad_invite_label":"Tautan undangan server","squad_cta":"Gabung Discord Haru Squad","contact_label":"Kontak","contact_h2_l1":"Ada yang ingin","contact_h2_l2":"ditanyakan?","contact_lead":"Kalau ingin mengajak kolaborasi, menemukan bug, atau butuh bantuan soal tools yang kubuat, kamu bisa menghubungiku lewat salah satu kontak di bawah ini.","contact_cta_email":"Kirim Email","contact_cta_tiktok":"TikTok @em.n.ef","copy_label":"Salin","copied_label":"Tersalin","copied_announce":"Alamat email emfaisal.work@gmail.com disalin ke clipboard.","footer_tagline_1":"Konten edit video & tools buatan sendiri.","footer_top":"Atas"},"en":{"doc_title":"EmEF (@em.n.ef) · Video Creator & Toolmaker","skip_link":"Skip to main content","nav_karya":"Work","nav_tentang":"About","nav_motiq":"Motiq","nav_tools":"Tools","nav_squad":"Squad","nav_kontak":"Contact","nav_cta":"Browse Tools","menu_open":"Open navigation menu","menu_close":"Close navigation menu","theme_to_dark":"Switch to dark mode","theme_to_light":"Switch to light mode","motion_to_off":"Disable animations (light mode)","motion_to_on":"Enable animations","motion_label_on":"Motion: On","motion_label_off":"Motion: Off","zoom_hint":"Zoom","lb_close":"Close full-screen preview","lb_prev":"Previous screenshot","lb_next":"Next screenshot","lb_open_gh":"Download on GitHub","rel_title_prefix":"Release Notes","rel_close":"Close release notes","rel_loading":"Fetching latest release notes from GitHub...","rel_fallback":"Could not reach the GitHub API right now. You can still view the full changelog and installers directly on GitHub Releases.","rel_empty":"This release does not include extra summary text. Check GitHub Releases for the full file list.","rel_dl_installer":"Download Latest Installer","rel_open_gh":"Open GitHub Releases","rel_published":"Published","rel_btn_hint":"View release notes","hero_h1_l1":"Editing video,","hero_h1_l2":"building the tools","hero_h1_l3":"myself.","hero_lead":"I'm EmEF (Em Faisal), a video editing content creator on TikTok @em.n.ef. Alongside making edits, I also build lightweight local-AI video apps and After Effects extensions for daily timeline work.","hero_cta_primary":"Browse Tools","hero_cta_tiktok":"TikTok @em.n.ef","hero_foot_note":"4 active tools · Windows & After Effects","karya_label":"Work & channels","karya_h2_l1":"Edits, tools,","karya_h2_l2":"and places to share.","karya_lead":"Whether you want to watch my edits, try the tools I build, or just chat about editing, everything lives across the channels below.","ch_tiktok_desc":"Where I post video edits, anime and 3D cuts, and occasionally share work-in-progress demos of the tools I'm building.","ch_tiktok_cta":"View TikTok","ch_github_desc":"Every project and tool I release lives here, including Windows installers, release files, and changelogs for Motiq, Schwi v2, Kurv, and Studio Download.","ch_github_cta":"View GitHub","ch_discord_desc":"I also run a Discord server for anyone into editing. Drop by to chat, swap presets, help each other out, or ask about any of my tools.","ch_discord_cta":"Join Discord","about_label":"About EmEF","about_h2_l1":"It started with wanting","about_h2_l2":"a smoother way to edit.","about_p1_a":"I'm EmEF (Em Faisal). Day to day, I create video editing content on TikTok ","about_p1_b":". Outside of posting edits, I also develop desktop apps and After Effects extensions to help with daily timeline work.","about_p2":"Most of the tools here came from frustrations I ran into myself: choppy clips ruined by deadframes, tweaking After Effects curves one by one, and hunting for ad-free video downloaders.","about_p3":"At first I built everything purely for my own workflow. Once a few tools felt solid and comfortable to use, it felt like a waste to keep them private, so I decided to share them here in case they help other editors too.","about_right_label":"What I keep in mind when building tools","prin_1_t":"Built out of real need","prin_1_d":"I don't want to pile on features just for the sake of it. Each tool aims to solve an actual problem I've run into while editing.","prin_2_t":"Your files stay on your PC","prin_2_d":"Tasks like frame interpolation, video upscaling, and background removal run directly on your PC, so you never have to upload footage to a cloud server.","prin_3_t":"No setup hassle","prin_3_d":"Each tool comes with a Windows installer or portable version, so you can get started without setting things up manually. Release updates and changelogs are available on GitHub.","motiq_label":"Flagship tool · Windows x64","motiq_lead":"All-in-one Windows video app built with Rust and local AI. Interpolate 24/30 fps anime or 3D footage to high frame rates like 60, 240, or even 1000+ FPS for smooth slow-motion (render time and achievable target depend on your GPU), split scenes automatically, remove deadframes, and trim 4K clips directly without waiting for proxies.","motiq_cta_dl":"Download Motiq","motiq_cta_gh":"GitHub","motiq_flow_label":"Workflow inside Motiq","motiq_flow_steps":"Cut 4K clips · Auto scene split · Remove deadframes · AI Interpolate (output up to 1000+ FPS) · AI Upscale","motiq_flow_note":"100% processed locally on your PC with no cloud upload. Render speed and target output frame rate depend on your GPU.","mf_1_t":"AI Interpolate (output up to 1000+ FPS)","mf_1_d":"Interpolate 24 or 30 fps clips to 60, 240, or 1000+ fps output for smooth slow-motion locally (render time and achievable target depend on your GPU). Queue multiple videos at once and resume automatically if interrupted.","mf_2_t":"AI Upscale","mf_2_d":"Boost resolution and sharpen anime or 3D footage right on your own PC without cloud limits.","mf_3_t":"Automatic Scene Split","mf_3_d":"Detect cuts automatically with dedicated 2D/Anime and 3D modes, complete with first and last frame boundary checks.","mf_4_t":"Detect Frame & Subject Focus (ROI)","mf_4_d":"Spot and drop stuttery deadframes automatically. Draw a subject focus box so background movement or lip-flap won't skew detection.","mf_5_t":"Fast Clip Cutter","mf_5_d":"Open heavy 4K footage instantly without waiting for proxies, then slice dozens of clips using left-hand shortcuts (Q, E, Space).","tools_label":"More tools & extensions","tools_h2":"More tools for editing.","tools_lead":"Alongside Motiq, I also build two After Effects extensions and a Windows app for downloading video. These tools started as solutions to problems I ran into myself and I still use them every day.","schwi_meta":"Adobe After Effects Extension","schwi_desc":"A collection of After Effects tools in one panel, from audio and animation utilities to local AI features that run directly on your PC.","sf_1":"Automatic Beat Sync & Markers","sf_2":"Local background removal (video/anime)","sf_3":"48kHz Audio Upscale & Vocal Remover","sf_4":"3D Depth Map, Video Upscale & AI Slow-Mo","sf_5":"Point Lock, Motion Tracker & Auto Scene Cut","sf_6":"Color Match, Fast Layer & Mask Studio","sf_7":"Preset Manager (.ffx) & Activity Analytics","schwi_note":"A Windows installer is ready to go. Just run Schwi-Setup.exe to install it, and you can check for the latest updates directly inside the app.","schwi_cta_dl":"Download Schwi v2","schwi_cta_gh":"GitHub","kurv_meta":"Adobe After Effects Extension · Rust","kurv_desc":"Tools for shaping motion curves and keyframe easing in After Effects. It also includes Motion Lab with animation presets for text and objects.","kf_1":"Bezier, Multi-Key, Value & Speed Graph","kf_2":"Parametric Elastic, Bounce, Wave & Ripple","kf_3":"Preset Library & hover Quick Drawer","kf_4":"Motion Lab (149+ text & object presets)","kf_5":"Choose Expression or Bake to keyframes","kf_6":"Relative Clip Motion (linked with Schwi v2)","kf_7":"Live motion preview & 100-step Undo","kurv_note":"Kurv ships with a Windows installer. Just run it without copying folders manually, and updates are also available directly from the app.","kurv_cta_dl":"Download Kurv","kurv_cta_gh":"GitHub Releases","kurv_tab_shot":"Screenshot","kurv_tab_live":"Live Curve","kurv_p_ease":"Easy Ease","kurv_p_whip":"Heavy Whip","kurv_p_over":"Overshoot","kurv_p_elastic":"Elastic","kurv_replay":"Replay","kurv_copy_css":"Copy CSS","kurv_copied_css":"CSS Copied","audio_open":"Open music player","scrub_kicker":"Motiq Pipeline","scrub_s0":"01 Raw Clip","scrub_s1":"02 ROI Scan","scrub_s2":"03 Deadframe & Warp","scrub_s3":"04 Master Export","scrub_play":"Play Demo","scrub_note_init":"Raw 24fps anime source with flagged deadframe (#40) before cleanup.","sd_meta":"Windows App + Chrome Extension · Rust","sd_desc":"A Windows app for downloading video and audio from multiple platforms. It also includes a timeline video trimmer and a Chrome extension to grab links straight from your browser.","sdf_1_t":"Download from Multiple Platforms","sdf_1_d":"Download videos from YouTube, watermark-free TikTok, Instagram, and web stream links.","sdf_2_t":"Trim Video Directly","sdf_2_d":"Trim video on the timeline, adjust zoom, pick the section you want to keep, or grab multiple clips at once.","sdf_3_t":"Editing-Ready Formats","sdf_3_d":"Supports MKV, MP4, H.264, AV1, ProRes 422, plus MP3 and M4A audio extraction.","sdf_4_t":"Download Multiple Videos at Once","sdf_4_d":"Pause and resume downloads anytime, with built-in safeguards so files don't get corrupted.","sdf_5_t":"Chrome Extension","sdf_5_d":"Grab video links from browser tabs and sync cookies in 1 click.","sdf_6_t":"Download History","sdf_6_d":"Search past downloads, play them back, open the folder, or re-download quickly.","sd_cta_dl":"Download Studio Download","sd_cta_gh":"GitHub Releases","squad_label":"Discord Community","squad_desc":"A place to chat about editing, share presets, help each other troubleshoot, or just hang out with other creators.","squad_invite_label":"Server invite link","squad_cta":"Join Haru Squad Discord","contact_label":"Contact","contact_h2_l1":"Got a","contact_h2_l2":"question?","contact_lead":"If you'd like to collaborate, report a bug, or need help with any of the tools I built, you can reach me through any of the links below.","contact_cta_email":"Send Email","contact_cta_tiktok":"TikTok @em.n.ef","copy_label":"Copy","copied_label":"Copied","copied_announce":"Email address emfaisal.work@gmail.com copied to clipboard.","footer_tagline_1":"Video edits & tools built from scratch.","footer_top":"Top"},"tools":[{"id":"motiq","repo":"Motiq","releases_url":"https://github.com/EmFaisal-code/Motiq/releases","name":"Motiq","short_name":"Motiq","card_sub_id":"Video AI Rust","card_sub_en":"Rust Video AI","version":"v1.3.3","subtitle_id":"Detect Frame & ROI","subtitle_en":"Detect Frame & ROI","platform_id":"RUST + AI LOKAL · WINDOWS x64","platform_en":"RUST + LOCAL AI · WINDOWS x64","foot_specs_id":"AI Interpolate · AI Upscale · Scene Split 2D/3D · Clip Cutter","foot_specs_en":"AI Interpolate · AI Upscale · Scene Split 2D/3D · Clip Cutter","img":"assets/img/motiq-detect-frame.webp","w":2069,"h":1333,"alt_id":"Antarmuka Motiq v1.3.3 saat mendeteksi deadframe dan kotak fokus karakter (ROI)","alt_en":"Motiq v1.3.3 interface running deadframe detection and subject focus ROI","portrait":false,"href":"#motiq"},{"id":"schwi","repo":"Schwi-v2","releases_url":"https://github.com/EmFaisal-code/Schwi-v2/releases","name":"Schwi v2","short_name":"Schwi v2","card_sub_id":"AE All-in-One","card_sub_en":"AE All-in-One","version":"v3.2.1","subtitle_id":"Tools & Workflow Grid","subtitle_en":"Tools & Workflow Grid","platform_id":"RUST + AI LOKAL · AFTER EFFECTS","platform_en":"RUST + LOCAL AI · AFTER EFFECTS","foot_specs_id":"Beat Sync · Hapus BG Lokal · Audio 48kHz · Depth Map 3D · Color Match","foot_specs_en":"Beat Sync · Local BG Remove · 48kHz Audio · 3D Depth Map · Color Match","img":"assets/img/schwi-v2-tools.webp","w":580,"h":712,"alt_id":"Panel ekstensi Schwi v2 v3.2.1 di dalam Adobe After Effects","alt_en":"Schwi v2 v3.2.1 extension panel inside Adobe After Effects","portrait":true,"href":"#schwi"},{"id":"kurv","repo":"Kurv","releases_url":"https://github.com/EmFaisal-code/Kurv/releases","name":"Kurv","short_name":"Kurv","card_sub_id":"Curve & Motion","card_sub_en":"Curve & Motion","version":"v1.0.1","subtitle_id":"Parametric Curves","subtitle_en":"Parametric Curves","platform_id":"RUST · AFTER EFFECTS","platform_en":"RUST · AFTER EFFECTS","foot_specs_id":"Bezier & Multi-Key · Elastic & Bounce · Motion Lab 149+ · 100 Undo","foot_specs_en":"Bezier & Multi-Key · Elastic & Bounce · Motion Lab 149+ · 100 Undo","img":"assets/img/kurv-parametric-curves.webp","w":573,"h":814,"alt_id":"Editor kurva parametrik Elastic pada ekstensi Kurv v1.0.1","alt_en":"Elastic parametric curve editor in Kurv v1.0.1 extension","portrait":true,"href":"#kurv"},{"id":"studio-download","repo":"Studio-Download","releases_url":"https://github.com/EmFaisal-code/Studio-Download/releases","name":"Studio Download","short_name":"Studio DL","card_sub_id":"Media & Trimmer","card_sub_en":"Media & Trimmer","version":"v2.0","subtitle_id":"Format Analyzer 4K/8K","subtitle_en":"4K/8K Format Analyzer","platform_id":"RUST · WINDOWS + CHROME","platform_en":"RUST · WINDOWS + CHROME","foot_specs_id":"Multi-Platform · Potong Video · ProRes 422 · Ekstensi Chrome","foot_specs_en":"Multi-Platform · Video Trimmer · ProRes 422 · Chrome Extension","img":"assets/img/studio-download-analyzer.webp","w":1360,"h":1011,"alt_id":"Tampilan pemilihan resolusi dan format pada Studio Download v2.0","alt_en":"Format and resolution analyzer matrix in Studio Download v2.0","portrait":false,"href":"#studio-download"}]};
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

  function applyTool(idx, animate) {
    const prevIdx = currentToolIdx;
    const prevTool = DATA.tools[prevIdx];
    const tool = DATA.tools[idx];
    if (!tool || !stageImg) return;
    currentToolIdx = idx;

    dockTabs.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.setAttribute('tabindex', active ? '0' : '-1');
      const subNode = btn.querySelector('.dock-sub');
      const item = DATA.tools[i];
      if (subNode && item) {
        subNode.textContent = currentLang === 'en' ? item.card_sub_en : item.card_sub_id;
      }
    });

    if (stagePanel) {
      stagePanel.setAttribute('aria-labelledby', 'tab-' + tool.id);
    }

    const sub = currentLang === 'en' ? tool.subtitle_en : tool.subtitle_id;
    const plat = currentLang === 'en' ? tool.platform_en : tool.platform_id;
    const specs = currentLang === 'en' ? tool.foot_specs_en : tool.foot_specs_id;
    const alt = currentLang === 'en' ? tool.alt_en : tool.alt_id;

    if (stageName) {
      stageName.textContent = tool.name;
      stageName.setAttribute('href', tool.href);
    }
    if (stageMeta) stageMeta.textContent = sub;
    if (stagePlatform) stagePlatform.textContent = plat;
    if (stageSpecs) stageSpecs.textContent = specs;
    if (stageVer) {
      stageVer.textContent = tool.version;
      stageVer.setAttribute('data-release-repo', tool.repo);
      stageVer.setAttribute('data-gh-ver', tool.repo);
    }
    const stageZoom = document.getElementById('stage-zoom-btn');
    if (stageZoom) {
      stageZoom.setAttribute('aria-label', (currentLang === 'en' ? 'Zoom screenshot: ' : 'Perbesar tangkapan layar ') + tool.name);
    }

    const swap = () => {
      stageImg.src = tool.img;
      stageImg.width = tool.w;
      stageImg.height = tool.h;
      stageImg.alt = alt;
      stageImg.classList.toggle('is-portrait', !!tool.portrait);
      stageImg.classList.remove('is-swapping');
    };

    const reduced = isMotionOff();
    const lumaHandled = animate && !reduced && prevIdx !== idx && typeof window.__emefLumaSwap === 'function' && window.__emefLumaSwap(prevTool, tool, swap);
    if (!lumaHandled) {
      if (animate && !reduced) {
        stageImg.classList.add('is-swapping');
        window.setTimeout(swap, 120);
      } else {
        swap();
      }
    }
    window.dispatchEvent(new CustomEvent('emef:tool', { detail: { prevIdx, idx, tool, animate } }));
  }

  function applyLang(lang) {
    const dict = DATA[lang];
    if (!dict) return;
    currentLang = lang;
    docEl.lang = lang;
    if (dict.doc_title) document.title = dict.doc_title;

    i18nNodes.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });

    langButtons.forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const menuToggle = document.getElementById('menu-toggle');
    const drawerClose = document.getElementById('drawer-close');
    if (menuToggle && dict.menu_open) menuToggle.setAttribute('aria-label', dict.menu_open);
    if (drawerClose && dict.menu_close) drawerClose.setAttribute('aria-label', dict.menu_close);
    const lbCloseBtn = document.getElementById('lb-close');
    const relCloseBtn = document.getElementById('rel-close');
    if (lbCloseBtn && dict.lb_close) lbCloseBtn.setAttribute('aria-label', dict.lb_close);
    if (relCloseBtn && dict.rel_close) relCloseBtn.setAttribute('aria-label', dict.rel_close);
    const audioBtn = document.getElementById('audio-deck-toggle');
    if (audioBtn && dict.audio_open) {
      audioBtn.setAttribute('aria-label', dict.audio_open);
      audioBtn.setAttribute('title', dict.audio_open);
    }
    document.querySelectorAll('[data-release-repo]').forEach((el) => {
      if (dict.rel_btn_hint) el.setAttribute('title', dict.rel_btn_hint);
    });
    document.querySelectorAll('[data-zoom-index]').forEach((btn) => {
      const zIdx = parseInt(btn.getAttribute('data-zoom-index') || '0', 10);
      const tItem = DATA.tools[zIdx];
      if (!tItem) return;
      btn.setAttribute('aria-label', (lang === 'en' ? 'Zoom screenshot: ' : 'Perbesar tangkapan layar ') + tItem.name);
      const imgEl = btn.querySelector('img');
      if (imgEl) imgEl.alt = lang === 'en' ? tItem.alt_en : tItem.alt_id;
    });
    syncThemeButtons();
    syncMotionButtons();

    applyTool(currentToolIdx, false);
    window.dispatchEvent(new CustomEvent('emef:lang', { detail: { lang, dict } }));
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
  }

  function isDark() {
    return docEl.dataset.theme === 'dark';
  }

  function isMotionOff() {
    return docEl.dataset.motion === 'off';
  }

  function syncThemeButtons() {
    const dark = isDark();
    const dict = DATA[currentLang] || DATA.en;
    const label = dark ? dict.theme_to_light : dict.theme_to_dark;
    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      if (label) {
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }
    });
  }

  function syncMotionButtons() {
    const off = isMotionOff();
    const dict = DATA[currentLang] || DATA.en;
    const label = off ? dict.motion_to_on : dict.motion_to_off;
    const text = off ? dict.motion_label_off : dict.motion_label_on;
    motionButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', off ? 'true' : 'false');
      if (label) {
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }
    });
    motionLabels.forEach((el) => {
      if (text) el.textContent = text;
    });
  }

  let stopEngines = () => {};
  let startEngines = () => {};

  function applyMotion(mode, persist) {
    if (mode === 'off') {
      docEl.dataset.motion = 'off';
      docEl.classList.add('enter-done');
      stopEngines();
    } else {
      delete docEl.dataset.motion;
      startEngines();
    }
    syncMotionButtons();
    window.dispatchEvent(new CustomEvent('emef:motion', { detail: { off: isMotionOff() } }));
    if (persist) {
      try {
        localStorage.setItem(MOTION_KEY, mode);
      } catch (_) {}
    }
  }

  motionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyMotion(isMotionOff() ? 'on' : 'off', true);
    });
  });
  syncMotionButtons();

  function applyTheme(theme, persist) {
    if (theme === 'dark') {
      docEl.dataset.theme = 'dark';
      if (themeMeta) themeMeta.content = '#090E1C';
    } else {
      delete docEl.dataset.theme;
      if (themeMeta) themeMeta.content = '#ECE4D5';
    }
    syncThemeButtons();
    window.dispatchEvent(new CustomEvent('emef:theme', { detail: { dark: isDark() } }));
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (_) {}
    }
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = isDark() ? 'light' : 'dark';
      if (!isMotionOff() && typeof document.startViewTransition === 'function') {
        try {
          const vt = document.startViewTransition(() => applyTheme(nextTheme, true));
          vt.finished.catch(() => {});
          return;
        } catch (_) {}
      }
      applyTheme(nextTheme, true);
    });
  });
  syncThemeButtons();

  // Language switcher
  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      if (lang && lang !== currentLang) applyLang(lang);
    });
  });

  // Hero Glass Dock Tabs (click + WAI-ARIA arrow keys)
  dockTabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => applyTool(idx, true));
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % dockTabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + dockTabs.length) % dockTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = dockTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        dockTabs[next].focus();
        applyTool(next, true);
      }
    });
  });

  // Copy Email button with accessible status announcement
  const copyBtn = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');
  let copyTimer = null;
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'emfaisal.work@gmail.com';
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          ok = true;
        }
      } catch (_) {}
      if (!ok) {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
      }
      const dict = DATA[currentLang];
      copyBtn.classList.add('is-copied');
      copyBtn.textContent = dict.copied_label;
      if (copyStatus) copyStatus.textContent = dict.copied_announce;
      window.dispatchEvent(new CustomEvent('emef:toast', { detail: { label: dict.copied_label, sub: email } }));
      clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyBtn.textContent = DATA[currentLang].copy_label;
      }, 1800);
    });
  }

  // Accessible Mobile Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = Array.from(document.querySelectorAll('.drawer-link'));

  function setDrawer(open, restoreFocus = true) {
    if (!drawer || !menuToggle) return;
    drawer.hidden = !open;
    document.body.classList.toggle('drawer-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && drawerClose) {
      drawerClose.focus();
    } else if (!open && restoreFocus) {
      menuToggle.focus();
    }
  }

  if (menuToggle && drawer) {
    menuToggle.addEventListener('click', () => setDrawer(drawer.hidden, true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false, true));
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawer(false, true));
    drawerLinks.forEach((link) => link.addEventListener('click', () => setDrawer(false, false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) setDrawer(false, true);
    });
  }

  // Active nav indicator via IntersectionObserver (clears on Hero)
  const navLinks = Array.from(document.querySelectorAll('.primary-nav [data-nav]'));
  const observedIds = ['hero', 'karya', 'tentang', 'motiq', 'tools', 'squad', 'kontak'];
  const sections = observedIds.map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        navLinks.forEach((a) => {
          if (id !== 'hero' && a.getAttribute('data-nav') === id) {
            a.setAttribute('aria-current', 'location');
          } else {
            a.removeAttribute('aria-current');
          }
        });
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0.1, 0.4] }
    );
    sections.forEach((sec) => io.observe(sec));
  }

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
  if ('IntersectionObserver' in window) {
    const revealIo = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            obs.unobserve(en.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    revealNodes.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (isMotionOff() || r.top < window.innerHeight * 0.96) el.classList.add('is-visible');
      else revealIo.observe(el);
    });

    const visIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.target === motiqEl) motiqVis = en.isIntersecting;
        else if (en.target === squadEl) squadVis = en.isIntersecting;
        else if (en.target === closeEl) closeVis = en.isIntersecting;
      });
    }, { rootMargin: '140px 0px' });
    if (motiqEl) visIo.observe(motiqEl);
    if (squadEl) visIo.observe(squadEl);
    if (closeEl) visIo.observe(closeEl);
  } else {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  }

  let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  let smoothP = 0;
  let targetP = 0;
  let smoothV = 0;
  let lastY = window.scrollY || 0;
  let rafId = 0;
  let scrollAttached = false;

  function updateMetrics() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function onScroll() {
    if (isMotionOff()) return;
    const y = window.scrollY || 0;
    targetP = Math.min(1, Math.max(0, y / maxScroll));
    const delta = y - lastY;
    lastY = y;
    const impulse = Math.max(-1, Math.min(1, delta / 52));
    smoothV = smoothV * 0.62 + impulse * 0.38;
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function onResize() {
    updateMetrics();
    onScroll();
  }

  function tick() {
    if (isMotionOff()) {
      rafId = 0;
      return;
    }
    smoothP += (targetP - smoothP) * 0.16;
    smoothV *= 0.88;

    if (navProgress) {
      navProgress.style.transform = 'scaleX(' + smoothP.toFixed(4) + ')';
    }
    if (cityCelestial) {
      cityCelestial.style.transform =
        'translate3d(' + (-smoothP * 44).toFixed(1) + 'px,' + (smoothP * 38).toFixed(1) + 'px,0)';
    }
    if (cityStars) {
      cityStars.style.transform = 'translate3d(' + (-smoothP * 26).toFixed(1) + 'px,0,0)';
    }
    if (cityBeamA) {
      const aDeg = (-20 + smoothP * 24 + smoothV * 4).toFixed(2);
      cityBeamA.style.transform = 'rotate(' + aDeg + 'deg)';
    }
    if (cityBeamB) {
      const bDeg = (16 - smoothP * 22 - smoothV * 4).toFixed(2);
      cityBeamB.style.transform = 'rotate(' + bDeg + 'deg)';
    }
    if (cityFar) {
      cityFar.style.transform =
        'translate3d(' + (-smoothP * 42).toFixed(1) + 'px,' + (smoothP * 14).toFixed(1) + 'px,0)';
    }
    if (cityMid) {
      cityMid.style.transform =
        'translate3d(' + (-smoothP * 112 - smoothV * 10).toFixed(1) + 'px,' + (smoothP * 6).toFixed(1) + 'px,0)';
    }
    if (cityNear) {
      cityNear.style.transform =
        'translate3d(' + (-smoothP * 195 - smoothV * 18).toFixed(1) + 'px,0,0)';
    }
    if (streaksA) {
      const sxA = (smoothP * 260 + smoothV * 65 - 120).toFixed(1);
      streaksA.style.transform = 'translate3d(' + sxA + 'px,0,0)';
    }
    if (streaksB) {
      const sxB = (-smoothP * 280 - smoothV * 70 + 130).toFixed(1);
      streaksB.style.transform = 'translate3d(' + sxB + 'px,0,0)';
    }
    if (motiqVis && motiqBeam && motiqEl) {
      const r = motiqEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const mp = Math.max(-1, Math.min(1, (vh * 0.5 - (r.top + r.height * 0.5)) / (vh + r.height)));
      motiqBeam.style.transform = 'translate3d(' + (mp * 420 + 240).toFixed(1) + 'px,0,0) skewX(-18deg)';
    }
    if (squadVis && squadBeam && squadEl) {
      const r = squadEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const sp = Math.max(-1, Math.min(1, (vh * 0.5 - (r.top + r.height * 0.5)) / (vh + r.height)));
      squadBeam.style.transform = 'translate3d(' + (sp * 280).toFixed(1) + 'px,0,0) skewX(-18deg)';
    }
    if (closeVis && giantWordmark && closeEl) {
      const r = closeEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const cp = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.72)));
      giantWordmark.style.transform = 'translate3d(' + ((1 - cp) * -22).toFixed(1) + 'px,0,0)';
    }

    if (Math.abs(targetP - smoothP) > 0.0004 || Math.abs(smoothV) > 0.002) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      smoothP = targetP;
      smoothV = 0;
      if (navProgress) navProgress.style.transform = 'scaleX(' + smoothP.toFixed(4) + ')';
      rafId = 0;
    }
  }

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

  function renderCursor() {
    if (isMotionOff() || !cursorRing) {
      curRaf = 0;
      return;
    }
    cx += (tx - cx) * 0.24;
    cy += (ty - cy) * 0.24;
    const scale = curPressed ? 0.78 : curHovering ? 1.38 : 1;
    const rot = curHovering ? 45 : 0;
    cursorRing.style.transform =
      'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + rot + 'deg) scale(' + scale + ')';

    if (Math.abs(tx - cx) > 0.25 || Math.abs(ty - cy) > 0.25) {
      curRaf = window.requestAnimationFrame(renderCursor);
    } else {
      cx = tx;
      cy = ty;
      cursorRing.style.transform =
        'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + rot + 'deg) scale(' + scale + ')';
      curRaf = 0;
    }
  }

  function kickCursor() {
    if (!curRaf && !isMotionOff()) curRaf = window.requestAnimationFrame(renderCursor);
  }

  function onPointerMove(e) {
    if (isMotionOff() || (e.pointerType && e.pointerType !== 'mouse')) return;
    tx = e.clientX;
    ty = e.clientY;
    if (!curVisible) {
      cx = tx;
      cy = ty;
      curVisible = true;
      cursorRing.classList.add('is-visible');
    }
    const hit = e.target && e.target.closest ? !!e.target.closest(interactiveSel) : false;
    if (hit !== curHovering) {
      curHovering = hit;
      cursorRing.classList.toggle('is-hover', curHovering);
    }
    kickCursor();
  }

  function onPointerDown(e) {
    if (isMotionOff() || (e.pointerType && e.pointerType !== 'mouse')) return;
    curPressed = true;
    kickCursor();
  }

  function onPointerUp() {
    if (!curPressed) return;
    curPressed = false;
    kickCursor();
  }

  function onMouseLeave() {
    curVisible = false;
    curHovering = false;
    curPressed = false;
    if (cursorRing) cursorRing.classList.remove('is-visible', 'is-hover');
  }

  stopEngines = () => {
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    if (curRaf) { window.cancelAnimationFrame(curRaf); curRaf = 0; }
    if (scrollAttached) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      scrollAttached = false;
    }
    if (cursorAttached) {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      cursorAttached = false;
    }
    onMouseLeave();
    revealNodes.forEach((el) => el.classList.add('is-visible'));
    [cityCelestial, cityStars, cityBeamA, cityBeamB, cityFar, cityMid, cityNear, streaksA, streaksB, motiqBeam, squadBeam, giantWordmark, navProgress]
      .forEach((el) => { if (el) el.style.transform = ''; });
  };

  startEngines = () => {
    if (!scrollAttached) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      scrollAttached = true;
    }
    if (finePointer && cursorRing && !cursorAttached) {
      document.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.addEventListener('pointerup', onPointerUp, { passive: true });
      document.addEventListener('mouseleave', onMouseLeave);
      cursorAttached = true;
    }
    lastY = window.scrollY || 0;
    updateMetrics();
    onScroll();
  };

  if (isMotionOff()) {
    stopEngines();
  } else {
    startEngines();
  }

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

  function renderLightbox(idx) {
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
  }

  function openLightbox(idx, triggerEl) {
    if (!lightbox) return;
    lbReturnFocus = triggerEl || document.activeElement;
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.classList.add('drawer-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('drawer-open');
    if (lbReturnFocus && lbReturnFocus.focus) lbReturnFocus.focus();
  }

  const stageZoomBtn = document.getElementById('stage-zoom-btn');
  if (stageZoomBtn) {
    stageZoomBtn.addEventListener('click', () => openLightbox(currentToolIdx, stageZoomBtn));
  }
  document.querySelectorAll('[data-zoom-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-zoom-index') || '0', 10);
      openLightbox(isNaN(idx) ? 0 : idx, btn);
    });
  });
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

  function loadCachedReleases() {
    try {
      const raw = localStorage.getItem(GH_CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.ts || Date.now() - parsed.ts > GH_TTL_MS || !parsed.items) return false;
      Object.assign(releaseCache, parsed.items);
      return true;
    } catch (_) {
      return false;
    }
  }

  function saveCachedReleases() {
    try {
      localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: releaseCache }));
    } catch (_) {}
  }

  function cleanReleaseBody(raw) {
    if (!raw || typeof raw !== 'string') return '';
    return raw
      .replace(/\r/g, '')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim()
      .slice(0, 1200);
  }

  function applyLiveVersion(repo, tag) {
    if (!repo || !tag) return;
    DATA.tools.forEach((t) => {
      if (t.repo === repo) t.version = tag;
    });
    document.querySelectorAll('[data-gh-ver="' + repo + '"]').forEach((el) => {
      el.textContent = tag;
    });
  }

  async function fetchRepoRelease(repo) {
    if (releaseCache[repo]) return releaseCache[repo];
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 4500) : null;
    try {
      const res = await fetch('https://api.github.com/repos/EmFaisal-code/' + repo + '/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' },
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) return null;
      const json = await res.json();
      const assets = Array.isArray(json.assets) ? json.assets : [];
      const installer = assets.find((a) => /\.(exe|msi|zip)$/i.test(a.name || '')) || assets[0] || null;
      const info = {
        tag: json.tag_name || '',
        name: json.name || json.tag_name || '',
        date: json.published_at || '',
        body: cleanReleaseBody(json.body || ''),
        html_url: json.html_url || ('https://github.com/EmFaisal-code/' + repo + '/releases'),
        dl_url: installer && installer.browser_download_url ? installer.browser_download_url : (json.html_url || ''),
      };
      if (info.tag) {
        releaseCache[repo] = info;
        applyLiveVersion(repo, info.tag);
        saveCachedReleases();
      }
      return info;
    } catch (_) {
      if (timer) clearTimeout(timer);
      return null;
    }
  }

  function syncAllReleasesInBackground() {
    const hasFresh = loadCachedReleases();
    if (hasFresh) {
      Object.keys(releaseCache).forEach((repo) => applyLiveVersion(repo, releaseCache[repo].tag));
      return;
    }
    if (typeof fetch !== 'function') return;
    Promise.allSettled(DATA.tools.map((t) => fetchRepoRelease(t.repo)));
  }

  const relModal = document.getElementById('release-modal');
  const relTitle = document.getElementById('rel-title');
  const relDate = document.getElementById('rel-date');
  const relBody = document.getElementById('rel-body');
  const relDlLink = document.getElementById('rel-dl-link');
  const relGhLink = document.getElementById('rel-gh-link');
  const relClose = document.getElementById('rel-close');
  let relReturnFocus = null;

  function formatIsoDate(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(currentLang === 'en' ? 'en-US' : 'id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (_) {
      return iso.slice(0, 10);
    }
  }

  async function openReleaseModal(repo, triggerEl) {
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
    if (info && info.tag) {
      if (relTitle) relTitle.textContent = tool.name + ' ' + info.tag;
      if (relDate) relDate.textContent = info.date ? (dNow.rel_published + ': ' + formatIsoDate(info.date)) : '';
      if (relBody) relBody.textContent = info.body || dNow.rel_empty;
      if (relDlLink) relDlLink.href = info.dl_url || info.html_url;
      if (relGhLink) relGhLink.href = info.html_url;
    } else {
      if (relBody) relBody.textContent = dNow.rel_fallback;
    }
  }

  function closeReleaseModal() {
    if (!relModal || relModal.hidden) return;
    relModal.hidden = true;
    document.body.classList.remove('drawer-open');
    if (relReturnFocus && relReturnFocus.focus) relReturnFocus.focus();
  }

  document.querySelectorAll('[data-release-repo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const repo = btn.getAttribute('data-release-repo');
      if (repo) openReleaseModal(repo, btn);
    });
  });
  if (relClose) relClose.addEventListener('click', closeReleaseModal);
  document.querySelectorAll('[data-close-release]').forEach((el) => el.addEventListener('click', closeReleaseModal));

  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') renderLightbox((lbIndex + 1) % DATA.tools.length);
      else if (e.key === 'ArrowLeft') renderLightbox((lbIndex - 1 + DATA.tools.length) % DATA.tools.length);
    } else if (relModal && !relModal.hidden && e.key === 'Escape') {
      closeReleaseModal();
    }
  });

  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(syncAllReleasesInBackground, { timeout: 1800 });
  } else {
    window.setTimeout(syncAllReleasesInBackground, 1000);
  }

  // Restore saved language preference (first visit stays English by default)
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if ((saved === 'id' || saved === 'en') && saved !== currentLang) {
      applyLang(saved);
    }
  } catch (_) {}
})();
