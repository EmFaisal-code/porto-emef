mod content;
mod render;
mod script;
mod server;
#[allow(dead_code)]
mod skyline;
mod styles;

use std::env;
use std::fs;
use std::io;
use std::path::Path;

fn copy_dir_files(src: &Path, dst: &Path) -> io::Result<u64> {
    fs::create_dir_all(dst)?;
    let mut total = 0u64;
    if !src.exists() {
        return Ok(0);
    }
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let path = entry.path();
        if path.is_file() {
            let dest = dst.join(entry.file_name());
            let src_meta = fs::metadata(&path)?;
            let needs_copy = match fs::metadata(&dest) {
                Ok(dst_meta) => {
                    dst_meta.len() != src_meta.len()
                        || dst_meta.modified().ok() != src_meta.modified().ok()
                }
                Err(_) => true,
            };
            if needs_copy {
                fs::copy(&path, &dest)?;
            }
            total += src_meta.len();
        }
    }
    Ok(total)
}

fn fnv1a_hash(mut hash: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        hash ^= b as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    hash
}

fn hash_bytes_hex(bytes: &[u8]) -> String {
    let h = fnv1a_hash(0xcbf29ce484222325, bytes);
    format!("{:08x}", (h ^ (h >> 32)) as u32)
}

fn hash_dir_hex(dir: &Path) -> io::Result<String> {
    let mut h: u64 = 0xcbf29ce484222325;
    if dir.exists() {
        let mut names: Vec<std::path::PathBuf> = fs::read_dir(dir)?
            .filter_map(|e| e.ok().map(|x| x.path()))
            .filter(|p| p.is_file())
            .collect();
        names.sort();
        for p in names {
            if let Ok(data) = fs::read(&p) {
                h = fnv1a_hash(h, &data);
            }
        }
    }
    Ok(format!("{:08x}", (h ^ (h >> 32)) as u32))
}

fn build_site(dist: &Path) -> io::Result<()> {
    let assets_dir = dist.join("assets");
    let img_dst = assets_dir.join("img");
    fs::create_dir_all(&img_dst)?;

    let css = styles::STYLE_CSS;
    let js = script::render_app_js();
    let css_ver = hash_bytes_hex(css.as_bytes());
    let js_ver = hash_bytes_hex(js.as_bytes());
    let fx_ver = hash_dir_hex(Path::new("static/js"))?;

    let html = render::render_index_html(&css_ver, &js_ver, &fx_ver);
    let html_404 = render::render_404_html();
    let manifest = render::render_manifest_json();
    let robots = render::render_robots_txt();
    let sitemap = render::render_sitemap_xml();

    fs::write(dist.join("index.html"), html.as_bytes())?;
    fs::write(dist.join("404.html"), html_404.as_bytes())?;
    fs::write(dist.join("manifest.webmanifest"), manifest.as_bytes())?;
    fs::write(dist.join("robots.txt"), robots.as_bytes())?;
    fs::write(dist.join("sitemap.xml"), sitemap.as_bytes())?;
    fs::write(assets_dir.join("style.css"), css.as_bytes())?;
    fs::write(assets_dir.join("app.js"), js.as_bytes())?;
    fs::write(img_dst.join("icon.svg"), render::ICON_SVG.as_bytes())?;

    let img_bytes = copy_dir_files(Path::new("static/img"), &img_dst)?;
    let js_dst = assets_dir.join("js");
    let fx_js_bytes = copy_dir_files(Path::new("static/js"), &js_dst)?;
    // Stamp content-hash ?v={fx_ver} onto every relative ES module import inside dist/assets/js/fx.js
    // so browsers NEVER serve a stale cached sub-module (bird.js, audiodeck.js, etc.) after a deploy.
    let fx_entry = js_dst.join("fx.js");
    if let Ok(raw_fx) = fs::read_to_string(&fx_entry) {
        let stamped = raw_fx.replace(".js';", &format!(".js?v={fx_ver}';"));
        fs::write(&fx_entry, stamped.as_bytes())?;
    }
    let song_bytes = copy_dir_files(Path::new("static/song"), &assets_dir.join("song"))?;

    let code_kb = (html.len() + css.len() + js.len() + fx_js_bytes as usize) as f64 / 1024.0;
    let img_kb = img_bytes as f64 / 1024.0;
    let song_mb = song_bytes as f64 / (1024.0 * 1024.0);
    println!("Built EmEF portfolio into `{}`:", dist.display());
    println!("  index.html : {:.1} KB (+ 404.html, manifest.webmanifest, robots.txt, sitemap.xml)", html.len() as f64 / 1024.0);
    println!("  style.css  : {:.1} KB", css.len() as f64 / 1024.0);
    println!("  app.js     : {:.1} KB (+ fx modules: {:.1} KB)", js.len() as f64 / 1024.0, fx_js_bytes as f64 / 1024.0);
    println!("  Total code : {:.1} KB | Images: {:.1} KB | Songs: {:.1} MB", code_kb, img_kb, song_mb);
    Ok(())
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cmd = args.get(1).map(|s| s.as_str()).unwrap_or("build");
    let dist = Path::new("dist");

    match cmd {
        "build" => {
            if let Err(err) = build_site(dist) {
                eprintln!("Build failed: {err}");
                std::process::exit(1);
            }
        }
        "serve" => {
            if let Err(err) = build_site(dist) {
                eprintln!("Build failed: {err}");
                std::process::exit(1);
            }
            let port = args
                .get(2)
                .and_then(|s| s.parse::<u16>().ok())
                .unwrap_or(8080);
            if let Err(err) = server::serve_dir(dist, port) {
                eprintln!("Server error: {err}");
                std::process::exit(1);
            }
        }
        "lab" => {
            let lab = Path::new("lab");
            let port = args
                .get(2)
                .and_then(|s| s.parse::<u16>().ok())
                .unwrap_or(8081);
            if let Err(err) = server::serve_dir(lab, port) {
                eprintln!("Lab server error: {err}");
                std::process::exit(1);
            }
        }
        other => {
            eprintln!("Unknown command `{other}`. Usage:\n  cargo run -- build\n  cargo run -- serve [PORT]\n  cargo run -- lab [PORT]");
            std::process::exit(2);
        }
    }
}
