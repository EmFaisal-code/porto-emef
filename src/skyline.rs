//! Compile-time procedural architectural City Skyline SVG generator.
//! Produces 4 isolated, zero-paint GPU parallax layers + starfield + dual expressway light trails.
//! Styled cohesively for both Midnight Cobalt Dark Mode and Golden-Sand Light Mode.

struct Lcg(u32);

impl Lcg {
    fn next(&mut self) -> u32 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        self.0
    }
    fn range(&mut self, lo: i32, hi: i32) -> i32 {
        let span = (hi - lo + 1).max(1) as u32;
        lo + (self.next() % span) as i32
    }
    fn chance(&mut self, pct: u32) -> bool {
        (self.next() % 100) < pct
    }
}

pub fn render_skyline_html() -> String {
    let stars = build_stars_svg();
    let far = build_far_layer_svg();
    let mid = build_mid_layer_svg();
    let near = build_near_layer_svg();
    let streaks_a = build_streaks_a_svg();
    let streaks_b = build_streaks_b_svg();

    format!(
        r##"  <!-- 5-Layer GPU-Composited Parallax City Skyline Wallpaper (0 runtime blur, 0 idle CPU) -->
  <div class="city-stage" aria-hidden="true">
    <div class="city-sky"></div>
    <div class="city-horizon"></div>
    <div class="city-celestial" id="city-celestial"></div>
    <div class="city-beam city-beam--a" id="city-beam-a"></div>
    <div class="city-beam city-beam--b" id="city-beam-b"></div>
    {stars}
    <div class="city-layer city-layer--far" id="city-far">{far}</div>
    <div class="city-layer city-layer--mid" id="city-mid">{mid}</div>
    <div class="city-layer city-layer--near" id="city-near">{near}</div>
    <div class="city-layer city-layer--streaks" id="city-streaks-a">{streaks_a}</div>
    <div class="city-layer city-layer--streaks" id="city-streaks-b">{streaks_b}</div>
    <div class="city-vignette"></div>
  </div>"##
    )
}

fn build_stars_svg() -> String {
    let mut rng = Lcg(0xE11E_F202);
    let mut out = String::from(
        r#"<svg class="city-stars" id="city-stars" viewBox="0 0 1600 520" preserveAspectRatio="xMidYMin slice">"#,
    );
    for _ in 0..58 {
        let x = rng.range(16, 1584);
        let y = rng.range(14, 340);
        let r = match rng.range(0, 9) {
            0 => "1.8",
            1 | 2 => "1.3",
            _ => "0.85",
        };
        let op = match rng.range(0, 3) {
            0 => "0.85",
            1 => "0.55",
            _ => "0.35",
        };
        out.push_str(&format!(
            r#"<circle cx="{x}" cy="{y}" r="{r}" fill="currentColor" opacity="{op}"/>"#
        ));
    }
    // Two crisp 4-point highlight stars
    out.push_str(r#"<path d="M312 72l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8z" fill="currentColor" opacity="0.72"/>"#);
    out.push_str(r#"<path d="M1086 98l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="currentColor" opacity="0.62"/>"#);
    out.push_str("</svg>");
    out
}

fn build_far_layer_svg() -> String {
    let mut rng = Lcg(0xFA80_1337);
    let mut out = String::from(
        r#"<svg class="city-svg" viewBox="0 0 2200 440" preserveAspectRatio="xMidYMax slice">"#,
    );

    // Distant base horizon ground
    out.push_str(r#"<rect x="0" y="388" width="2200" height="52" class="bldg-far"/>"#);

    // Iconic Broadcast Lattice Spire (Tokyo/Skytree inspired) at x = 1560
    out.push_str(
        r#"<g class="bldg-far">
          <polygon points="1548,440 1562,152 1574,152 1588,440"/>
          <rect x="1552" y="218" width="32" height="14" rx="2"/>
          <rect x="1556" y="156" width="24" height="10" rx="2"/>
          <rect x="1566" y="56" width="4" height="98"/>
          <polygon points="1567,26 1569,26 1570,58 1566,58"/>
        </g>"#,
    );

    // Iconic Twin Skybridge Megatowers around x = 620
    out.push_str(
        r#"<g class="bldg-far">
          <rect x="576" y="128" width="54" height="312"/>
          <rect x="586" y="96" width="34" height="34"/>
          <rect x="601" y="54" width="3" height="44"/>
          <rect x="652" y="142" width="54" height="298"/>
          <rect x="662" y="112" width="34" height="32"/>
          <rect x="677" y="72" width="3" height="42"/>
          <rect x="628" y="204" width="26" height="12"/>
          <rect x="628" y="274" width="26" height="9"/>
        </g>"#,
    );

    // Stepped Art-Deco Supertall around x = 1140
    out.push_str(
        r#"<g class="bldg-far">
          <rect x="1096" y="182" width="76" height="258"/>
          <rect x="1108" y="138" width="52" height="46"/>
          <rect x="1120" y="102" width="28" height="38"/>
          <polygon points="1134,54 1142,104 1126,104"/>
        </g>"#,
    );

    // Procedural far towers spanning full 2200px width
    let mut x = 8;
    while x < 2170 {
        // Leave clean breathing around our 3 hero landmarks
        if (x > 555 && x < 712) || (x > 1082 && x < 1182) || (x > 1525 && x < 1605) {
            x += 48;
            continue;
        }
        let w = rng.range(38, 86);
        let h = rng.range(125, 295);
        let y = 440 - h;
        let roof = rng.range(0, 4);

        match roof {
            0 => {
                // Slanted architectural glass crown
                out.push_str(&format!(
                    r#"<polygon points="{x},440 {x},{y2} {x2},{y} {x2},440" class="bldg-far"/>"#,
                    x = x,
                    y = y,
                    y2 = y + 22,
                    x2 = x + w
                ));
            }
            1 => {
                // Stepped setback crown + antenna
                let sw = (w * 6) / 10;
                let sx = x + (w - sw) / 2;
                let sy = y - 24;
                let ax = x + w / 2;
                out.push_str(&format!(
                    r#"<rect x="{x}" y="{y}" width="{w}" height="{h}" class="bldg-far"/><rect x="{sx}" y="{sy}" width="{sw}" height="26" class="bldg-far"/><rect x="{ax}" y="{ay}" width="2" height="28" class="bldg-far"/>"#,
                    ay = sy - 26
                ));
            }
            _ => {
                out.push_str(&format!(
                    r#"<rect x="{x}" y="{y}" width="{w}" height="{h}" class="bldg-far"/>"#
                ));
                if rng.chance(38) {
                    let mw = w / 3;
                    let mx = x + w / 4;
                    out.push_str(&format!(
                        r#"<rect x="{mx}" y="{my}" width="{mw}" height="12" class="bldg-far"/>"#,
                        my = y - 10
                    ));
                }
            }
        }
        x += w + rng.range(6, 26);
    }

    // Subtle glowing spire beacons on landmarks
    out.push_str(r#"<circle cx="1568" cy="28" r="2.6" class="city-beacon"/>"#);
    out.push_str(r#"<circle cx="602" cy="54" r="2.2" class="city-beacon"/>"#);
    out.push_str(r#"<circle cx="1134" cy="54" r="2.2" class="city-beacon"/>"#);

    out.push_str("</svg>");
    out
}

fn build_mid_layer_svg() -> String {
    let mut rng = Lcg(0x1D00_CAFE);
    let mut bodies = String::new();
    let mut wins_cool = String::new();
    let mut wins_warm = String::new();
    let mut beacons = String::new();

    // Ground slab
    bodies.push_str(r#"<rect x="0" y="346" width="2200" height="54"/>"#);

    // Sculpted mid-city district spanning full 2200px width
    let mut x = 14;
    while x < 2160 {
        let w = rng.range(54, 118);
        // Sculpt a graceful skyline valley near center-left (for text breathing) and dramatic peaks left/right
        let dist_center = ((x + w / 2) - 960).abs();
        let max_h = if dist_center < 280 { 225 } else { 318 };
        let min_h = if dist_center < 280 { 115 } else { 150 };
        let h = rng.range(min_h, max_h);
        let y = 400 - h;
        let style = rng.range(0, 4);

        match style {
            0 => {
                // Sharp chamfered modern skyscraper
                let cut = rng.range(18, 34);
                bodies.push_str(&format!(
                    r#"<polygon points="{x},400 {x},{y1} {x2},{y} {x2},400"/>"#,
                    y1 = y + cut,
                    x2 = x + w
                ));
            }
            1 => {
                // Multi-tier setback tower + twin masts
                let sw = (w * 64) / 100;
                let sx = x + (w - sw) / 2;
                let sy = y - 26;
                bodies.push_str(&format!(
                    r#"<rect x="{x}" y="{y}" width="{w}" height="{h}"/><rect x="{sx}" y="{sy}" width="{sw}" height="28"/>"#
                ));
                let m1 = sx + 8;
                let m2 = sx + sw - 10;
                bodies.push_str(&format!(
                    r#"<rect x="{m1}" y="{my1}" width="2" height="30"/><rect x="{m2}" y="{my2}" width="2" height="22"/>"#,
                    my1 = sy - 28,
                    my2 = sy - 20
                ));
                if h > 230 {
                    beacons.push_str(&format!(
                        r#"<circle cx="{cx}" cy="{cy}" r="2.1"/>"#,
                        cx = m1 + 1,
                        cy = sy - 28
                    ));
                }
            }
            _ => {
                bodies.push_str(&format!(r#"<rect x="{x}" y="{y}" width="{w}" height="{h}"/>"#));
                if rng.chance(45) {
                    // Rooftop penthouse + subtle antenna
                    let pw = (w * 42) / 100;
                    let px = x + rng.range(6, (w - pw - 6).max(6));
                    bodies.push_str(&format!(
                        r#"<rect x="{px}" y="{py}" width="{pw}" height="14"/>"#,
                        py = y - 12
                    ));
                    if rng.chance(50) {
                        let ax = px + pw / 2;
                        bodies.push_str(&format!(
                            r#"<rect x="{ax}" y="{ay}" width="2" height="28"/>"#,
                            ay = y - 38
                        ));
                    }
                }
            }
        }

        // Crisp architectural lit window grid inside this tower
        let win_mode = rng.range(0, 2); // 0 = horizontal glass bands, 1/2 = office grid
        let start_y = y + if style == 0 { 36 } else { 18 };
        let end_y = 352;
        if win_mode == 0 {
            // Sleek modern glass ribbon bands
            let mut wy = start_y;
            while wy < end_y {
                if rng.chance(42) {
                    let pad = 8;
                    let seg_w = w - pad * 2;
                    if seg_w > 12 {
                        let target = if rng.chance(68) { &mut wins_cool } else { &mut wins_warm };
                        target.push_str(&format!(
                            r#"<rect x="{wx}" y="{wy}" width="{seg_w}" height="2.6" rx="1"/>"#,
                            wx = x + pad
                        ));
                    }
                }
                wy += 12;
            }
        } else {
            // Architectural office window matrix
            let cols = ((w - 16) / 11).clamp(2, 8);
            let col_w = 5;
            let step_x = (w - 16) / cols;
            let mut wy = start_y;
            while wy < end_y {
                let row_active = rng.chance(58);
                if row_active {
                    for c in 0..cols {
                        if rng.chance(38) {
                            let wx = x + 9 + c * step_x;
                            let target = if rng.chance(58) { &mut wins_cool } else { &mut wins_warm };
                            target.push_str(&format!(
                                r#"<rect x="{wx}" y="{wy}" width="{col_w}" height="3.2" rx="0.6"/>"#
                            ));
                        }
                    }
                }
                wy += 11;
            }
        }

        x += w + rng.range(10, 32);
    }

    format!(
        r#"<svg class="city-svg" viewBox="0 0 2200 400" preserveAspectRatio="xMidYMax slice">
          <g class="bldg-mid">{bodies}</g>
          <g class="win-cool">{wins_cool}</g>
          <g class="win-warm">{wins_warm}</g>
          <g class="city-beacon">{beacons}</g>
        </svg>"#
    )
}

fn build_near_layer_svg() -> String {
    let mut rng = Lcg(0x9EAE_4040);
    let mut bodies = String::new();
    let mut bridge = String::new();

    // Foreground low urban roof silhouette on left & far right (leaving open vista for the cable bridge!)
    let mut x = 0;
    while x < 2200 {
        if x > 1180 && x < 1860 {
            x = 1860;
            continue;
        }
        let w = rng.range(64, 134);
        let h = rng.range(62, 138);
        let y = 260 - h;
        bodies.push_str(&format!(r#"<rect x="{x}" y="{y}" width="{w}" height="{h}"/>"#));
        // Occasional crisp foreground roof edge accent
        if rng.chance(40) {
            let rw = w / 2;
            let rx = x + w / 4;
            bodies.push_str(&format!(
                r#"<rect x="{rx}" y="{ry}" width="{rw}" height="10"/>"#,
                ry = y - 8
            ));
        }
        x += w + rng.range(8, 28);
    }

    // Iconic Cable-Stayed Metropolitan Bridge (x = 1180..1860)
    // Two tall sculpted diamond/A-frame pylons + fan of razor-clean stay cables
    for &px in &[1370, 1670] {
        bodies.push_str(&format!(
            r#"<polygon points="{x1},260 {x2},64 {x3},64 {x4},260"/>
               <rect x="{cx}" y="114" width="24" height="7"/>
               <rect x="{cx}" y="168" width="32" height="7"/>"#,
            x1 = px - 14,
            x2 = px - 4,
            x3 = px + 4,
            x4 = px + 14,
            cx = px - 12
        ));
        for i in 1..=6 {
            let spread = i * 30;
            let ty = 74 + i * 11;
            bridge.push_str(&format!(
                r#"<line x1="{px}" y1="{ty}" x2="{lx}" y2="206"/><line x1="{px}" y1="{ty}" x2="{rx}" y2="206"/>"#,
                lx = px - spread,
                rx = px + spread
            ));
        }
    }

    // Elevated Expressway / Monorail Viaduct Deck across the entire 2200px skyline
    bodies.push_str(r#"<rect x="0" y="204" width="2200" height="13"/>"#);
    bodies.push_str(r#"<rect x="0" y="246" width="2200" height="14"/>"#);
    let mut pier_x = 40;
    while pier_x < 2180 {
        bodies.push_str(&format!(r#"<rect x="{pier_x}" y="216" width="11" height="44"/>"#));
        pier_x += 92;
    }

    format!(
        r#"<svg class="city-svg" viewBox="0 0 2200 260" preserveAspectRatio="xMidYMax slice">
          <g class="bridge-cables">{bridge}</g>
          <g class="bldg-near">{bodies}</g>
        </svg>"#
    )
}

fn build_streaks_a_svg() -> String {
    // High-speed Electric Cobalt / Ice-Blue forward expressway & monorail light streaks
    let mut out = String::from(
        r#"<svg class="city-svg" viewBox="0 0 2200 260" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="streak-cool-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="currentColor" stop-opacity="0"/>
              <stop offset="72%" stop-color="currentColor" stop-opacity="0.72"/>
              <stop offset="100%" stop-color="currentColor" stop-opacity="1"/>
            </linearGradient>
          </defs>
          <g class="streak-cool">"#,
    );
    let bars = [
        (80, 206, 175, 2.6),
        (410, 208, 120, 2.0),
        (690, 206, 230, 3.0),
        (1040, 208, 145, 2.2),
        (1310, 206, 260, 3.0),
        (1690, 207, 165, 2.4),
        (1960, 206, 190, 2.8),
        // Elevated express rail streak slightly higher
        (240, 202, 280, 1.8),
        (1460, 202, 310, 2.0),
    ];
    for (x, y, w, h) in bars {
        out.push_str(&format!(
            r#"<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1.5" fill="url(#streak-cool-grad)"/>"#
        ));
    }
    out.push_str("</g></svg>");
    out
}

fn build_streaks_b_svg() -> String {
    // Opposing Warm Amber-Sand expressway tail-light trails
    let mut out = String::from(
        r#"<svg class="city-svg" viewBox="0 0 2200 260" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="streak-warm-grad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="currentColor" stop-opacity="0"/>
              <stop offset="72%" stop-color="currentColor" stop-opacity="0.7"/>
              <stop offset="100%" stop-color="currentColor" stop-opacity="1"/>
            </linearGradient>
          </defs>
          <g class="streak-warm">"#,
    );
    let bars = [
        (140, 212, 160, 2.4),
        (490, 211, 220, 2.8),
        (860, 213, 140, 2.0),
        (1170, 211, 240, 2.8),
        (1540, 212, 170, 2.2),
        (1840, 211, 235, 2.8),
    ];
    for (x, y, w, h) in bars {
        out.push_str(&format!(
            r#"<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1.5" fill="url(#streak-warm-grad)"/>"#
        ));
    }
    out.push_str("</g></svg>");
    out
}
