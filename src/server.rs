//! Tiny zero-dependency Rust HTTP/1.1 preview server for `dist/`.

use std::fs;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Component, Path, PathBuf};
use std::thread;

fn mime_type(path: &Path) -> &'static str {
    match path.extension().and_then(|e| e.to_str()).unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" => "application/javascript; charset=utf-8",
        "webp" => "image/webp",
        "png" => "image/png",
        "svg" => "image/svg+xml",
        "json" => "application/json; charset=utf-8",
        "webmanifest" => "application/manifest+json; charset=utf-8",
        "xml" => "application/xml; charset=utf-8",
        "txt" => "text/plain; charset=utf-8",
        "ico" => "image/x-icon",
        "m4a" | "mp4" => "audio/mp4",
        "mp3" => "audio/mpeg",
        "ogg" => "audio/ogg",
        "wav" => "audio/wav",
        _ => "application/octet-stream",
    }
}

fn sanitize_rel_path(raw: &str) -> PathBuf {
    let clean = raw.split('?').next().unwrap_or("/");
    let trimmed = clean.trim_start_matches('/');
    let rel = if trimmed.is_empty() { "index.html" } else { trimmed };
    let mut out = PathBuf::new();
    for comp in Path::new(rel).components() {
        if let Component::Normal(seg) = comp {
            out.push(seg);
        }
    }
    if out.as_os_str().is_empty() {
        out.push("index.html");
    }
    out
}

fn handle_client(mut stream: TcpStream, root: PathBuf) {
    let mut buf = [0u8; 4096];
    let n = match stream.read(&mut buf) {
        Ok(n) if n > 0 => n,
        _ => return,
    };
    let req = String::from_utf8_lossy(&buf[..n]);
    let first_line = req.lines().next().unwrap_or("");
    let mut parts = first_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let raw_path = parts.next().unwrap_or("/");

    if method != "GET" && method != "HEAD" {
        let _ = stream.write_all(b"HTTP/1.1 405 Method Not Allowed\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
        return;
    }

    let mut target = root.join(sanitize_rel_path(raw_path));
    if target.is_dir() {
        target = target.join("index.html");
    }

    let range_header = req
        .lines()
        .find(|l| l.to_ascii_lowercase().starts_with("range:"))
        .and_then(|l| l.split_once(':'))
        .map(|(_, v)| v.trim().to_string());

    match fs::read(&target) {
        Ok(bytes) => {
            let ct = mime_type(&target);
            let total = bytes.len();
            if let Some(rh) = range_header {
                if let Some(spec) = rh.strip_prefix("bytes=") {
                    if let Some((s_str, e_str)) = spec.split_once('-') {
                        let start = s_str.parse::<usize>().ok();
                        let end = if e_str.is_empty() {
                            Some(total.saturating_sub(1))
                        } else {
                            e_str.parse::<usize>().ok().map(|e| e.min(total.saturating_sub(1)))
                        };
                        if let (Some(st), Some(en)) = (start, end) {
                            if st <= en && st < total {
                                let slice = &bytes[st..=en];
                                let header = format!(
                                    "HTTP/1.1 206 Partial Content\r\nContent-Type: {ct}\r\nAccept-Ranges: bytes\r\nContent-Range: bytes {st}-{en}/{total}\r\nContent-Length: {}\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n",
                                    slice.len()
                                );
                                let _ = stream.write_all(header.as_bytes());
                                if method == "GET" {
                                    let _ = stream.write_all(slice);
                                }
                                return;
                            }
                        }
                    }
                }
            }
            let header = format!(
                "HTTP/1.1 200 OK\r\nContent-Type: {ct}\r\nAccept-Ranges: bytes\r\nContent-Length: {total}\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n"
            );
            let _ = stream.write_all(header.as_bytes());
            if method == "GET" {
                let _ = stream.write_all(&bytes);
            }
        }
        Err(_) => {
            let fallback_404 = fs::read(root.join("404.html"));
            let (ct, body) = match fallback_404 {
                Ok(bytes) => ("text/html; charset=utf-8", bytes),
                Err(_) => ("text/plain; charset=utf-8", b"404 Not Found".to_vec()),
            };
            let header = format!(
                "HTTP/1.1 404 Not Found\r\nContent-Type: {ct}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                body.len()
            );
            let _ = stream.write_all(header.as_bytes());
            if method == "GET" {
                let _ = stream.write_all(&body);
            }
        }
    }
}

pub fn serve_dir(root: &Path, port: u16) -> std::io::Result<()> {
    let addr = format!("127.0.0.1:{port}");
    let listener = TcpListener::bind(&addr)?;
    println!("EmEF Rust preview server running at http://{addr}/");
    println!("Press Ctrl+C to stop.");
    for stream in listener.incoming().flatten() {
        let root_clone = root.to_path_buf();
        thread::spawn(move || handle_client(stream, root_clone));
    }
    Ok(())
}
