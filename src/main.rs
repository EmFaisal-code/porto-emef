mod content;
mod render;
mod script;
mod server;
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
            total += fs::copy(&path, &dest)?;
        }
    }
    Ok(total)
}

fn build_site(dist: &Path) -> io::Result<()> {
    let assets_dir = dist.join("assets");
    let img_dst = assets_dir.join("img");
    fs::create_dir_all(&img_dst)?;

    let html = render::render_index_html();
    let html_404 = render::render_404_html();
    let manifest = render::render_manifest_json();
    let robots = render::render_robots_txt();
    let sitemap = render::render_sitemap_xml();
    let css = styles::STYLE_CSS;
    let js = script::render_app_js();

    fs::write(dist.join("index.html"), html.as_bytes())?;
    fs::write(dist.join("404.html"), html_404.as_bytes())?;
    fs::write(dist.join("manifest.webmanifest"), manifest.as_bytes())?;
    fs::write(dist.join("robots.txt"), robots.as_bytes())?;
    fs::write(dist.join("sitemap.xml"), sitemap.as_bytes())?;
    fs::write(assets_dir.join("style.css"), css.as_bytes())?;
    fs::write(assets_dir.join("app.js"), js.as_bytes())?;
    fs::write(img_dst.join("icon.svg"), render::ICON_SVG.as_bytes())?;

    let img_bytes = copy_dir_files(Path::new("static/img"), &img_dst)?;

    let code_kb = (html.len() + css.len() + js.len()) as f64 / 1024.0;
    let img_kb = img_bytes as f64 / 1024.0;
    println!("Built EmEF portfolio into `{}`:", dist.display());
    println!("  index.html : {:.1} KB (+ 404.html, manifest.webmanifest, robots.txt, sitemap.xml)", html.len() as f64 / 1024.0);
    println!("  style.css  : {:.1} KB", css.len() as f64 / 1024.0);
    println!("  app.js     : {:.1} KB", js.len() as f64 / 1024.0);
    println!("  Total code : {:.1} KB | Images: {:.1} KB", code_kb, img_kb);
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
        other => {
            eprintln!("Unknown command `{other}`. Usage:\n  cargo run --release -- build\n  cargo run --release -- serve [PORT]");
            std::process::exit(2);
        }
    }
}
