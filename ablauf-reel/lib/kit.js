/* Bausteine der Modellwelt: Materialien, Fahrzeuge, Figuren, Kartons, Haeuser. Einheit: Meter. */
(function () {
  const T = window.THREE;
  const K = (window.Kit = {});

  /* ---------- Zeit & Zufall ---------- */
  K.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, k) => a + (b - a) * k;
  K.ease = {
    lin: (x) => x,
    io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
    out: (x) => 1 - Math.pow(1 - x, 4),
    in: (x) => x * x * x,
    back: (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2),
  };
  K.seg = (t, a, b, e = "io") => K.ease[e](K.clamp((t - a) / (b - a)));
  K.rnd = (i) => {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  /* Kamerafahrt: keys = [[t,[px,py,pz],[lx,ly,lz],fov,ease?]] */
  K.path = (cam, t, keys) => {
    let i = 0;
    while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const a = keys[i],
      b = keys[i + 1] || a;
    const k = a === b ? 0 : K.seg(t, a[0], b[0], b[4] || "io");
    const m = (p, q) => p.map((v, n) => K.lerp(v, q[n], k));
    cam.position.set(...m(a[1], b[1]));
    cam.fov = K.lerp(a[3], b[3], k);
    cam.updateProjectionMatrix();
    cam.lookAt(...m(a[2], b[2]));
  };

  /* ---------- Texturen ---------- */
  K.canvas = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    tx.userData = { c };
    return tx;
  };
  const speckle = (base, amt, n, size, seed) =>
    K.canvas(512, 512, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const a = K.rnd(i + seed) * amt;
        g.fillStyle = K.rnd(i * 3 + seed) > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
        const s = size * (0.4 + K.rnd(i * 7 + seed));
        g.fillRect(K.rnd(i * 11 + seed) * w, K.rnd(i * 13 + seed) * h, s, s);
      }
    });
  K.tex = {
    rep(tx, x, y) {
      const c = tx.clone();
      c.wrapS = c.wrapT = T.RepeatWrapping;
      c.repeat.set(x, y);
      return c;
    },
  };
  K.surface = (hex, o = {}) => {
    const tx = speckle(hex, o.amt ?? 0.06, o.n ?? 5000, o.size ?? 2.5, o.seed ?? 1);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(o.rx ?? 4, o.ry ?? 4);
    return new T.MeshStandardMaterial({ map: tx, roughness: o.rough ?? 0.92 });
  };
  /* Holz mit Maserung laengs der y-Achse */
  K.wood = (hex, o = {}) => {
    const tx = K.canvas(512, 1024, (g, w, h) => {
      g.fillStyle = hex;
      g.fillRect(0, 0, w, h);
      const sd = o.seed ?? 1;
      for (let i = 0; i < 520; i++) {
        const x = K.rnd(i + sd) * w, a = 0.03 + K.rnd(i * 3 + sd) * 0.1, f = 1 + K.rnd(i * 5 + sd) * 2, m = 4 + K.rnd(i * 7 + sd) * 10;
        g.strokeStyle = K.rnd(i * 11 + sd) > 0.38 ? `rgba(40,20,5,${a})` : `rgba(255,225,180,${a})`;
        g.lineWidth = 0.6 + K.rnd(i * 13 + sd) * 2.4;
        g.beginPath();
        for (let y = 0; y <= h; y += 64) { const q = x + Math.sin((y / h) * Math.PI * 2 * Math.round(f) + (x / w) * 6) * m; y ? g.lineTo(q, y) : g.moveTo(q, y); }
        g.stroke();
      }
    });
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(o.rx ?? 1, o.ry ?? 1);
    if (o.rot) { tx.rotation = Math.PI / 2; }
    return new T.MeshStandardMaterial({ map: tx, roughness: o.rough ?? 0.5 });
  };
  const cache = {};
  K.mat = (hex, rough = 0.75, o = {}) => {
    const k = hex + rough + JSON.stringify(o);
    return (cache[k] ||= new T.MeshStandardMaterial({ color: hex, roughness: rough, ...o }));
  };

  /* ---------- Grundformen ---------- */
  K.mesh = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  K.box = (w, h, d, mat, x, y, z, r = 0.02) =>
    K.mesh(
      r ? new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d),
      mat, x, y, z,
    );
  K.cyl = (r1, r2, h, mat, x, y, z, seg = 40) => K.mesh(new T.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
  K.plane = (w, h, mat, x, y, z) => {
    const m = K.mesh(new T.PlaneGeometry(w, h), mat, x, y, z);
    m.castShadow = false;
    return m;
  };
  K.ground = (w, d, mat, y = 0, x = 0, z = 0) => {
    const m = K.plane(w, d, mat, x, y, z);
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  const blobTx = K.canvas(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    r.addColorStop(0, "rgba(0,0,0,.62)");
    r.addColorStop(0.55, "rgba(0,0,0,.34)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  });
  const blobMat = new T.MeshBasicMaterial({ map: blobTx, transparent: true, depthWrite: false, toneMapped: false });
  K.blob = (w, d, y = 0.012) => {
    const m = K.ground(w, d, blobMat, y);
    m.receiveShadow = false;
    m.renderOrder = 1;
    return m;
  };

  /* ---------- Firma: Logo & Farbe ---------- */
  K.brand = { accent: "#E2531B", logo: null };
  K.logoFit = (g, x, y, w, h) => {
    const im = K.brand.logo;
    if (!im) return;
    const s = Math.min(w / im.width, h / im.height);
    g.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s);
  };
  K.logoMat = () =>
    new T.MeshStandardMaterial({
      map: K.canvas(1600, 700, (g, w, h) => K.logoFit(g, 0, 0, w, h)),
      transparent: true,
      roughness: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  K.sign = (txt, w, h, bg, fg, px, weight = 800) =>
    new T.MeshStandardMaterial({
      roughness: 0.7,
      map: K.canvas(w, h, (g) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.fillStyle = fg;
        g.font = `${weight} ${px}px "Poppins"`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(txt, w / 2, h / 2 + px * 0.04);
      }),
    });

  /* ---------- Karton ---------- */
  let kraft, labelM, okM;
  K.initBrand = () => {
    kraft = [0, 1, 2].map((i) => K.surface(["#C49A6C", "#B98D5E", "#CDA679"][i], { amt: 0.07, n: 26000, size: 0.9, seed: i * 50, rx: 1.6, ry: 1.6, rough: 0.88 }));
    labelM = new T.MeshStandardMaterial({
      roughness: 0.55,
      map: K.canvas(900, 640, (g, w, h) => {
        g.fillStyle = "#FBFBF9";
        g.fillRect(0, 0, w, h);
        K.logoFit(g, 50, 40, w - 100, 270);
        g.fillStyle = "#15181B";
        g.fillRect(50, 340, w - 100, 8);
        let x = 60;
        for (let i = 0; x < w - 70; i++) {
          const b = 5 + Math.floor(K.rnd(i + 9) * 4) * 6;
          if (i % 2 === 0) g.fillRect(x, 385, b, 200);
          x += b;
        }
      }),
    });
    okM = new T.MeshStandardMaterial({
      roughness: 0.55,
      transparent: true,
      map: K.canvas(256, 256, (g) => {
        g.fillStyle = "#1F8A4C";
        g.beginPath();
        g.arc(128, 128, 122, 0, 7);
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 30;
        g.lineCap = g.lineJoin = "round";
        g.beginPath();
        g.moveTo(72, 132);
        g.lineTo(112, 174);
        g.lineTo(188, 88);
        g.stroke();
      }),
    });
  };
  K.parcel = (w, h, d, i = 0, o = {}) => {
    const g = new T.Group();
    g.add(K.box(w, h, d, kraft[i % 3], 0, h / 2, 0, 0.012));
    const tape = K.mat("#A87B4B", 0.35);
    g.add(K.box(0.055, 0.004, d + 0.006, tape, 0, h, 0, 0));
    const t2 = K.box(0.055, h * 0.28, 0.004, tape, 0, h * 0.87, d / 2, 0);
    g.add(t2);
    if (o.label !== false) {
      const lw = Math.min(w * 0.62, h * 0.95);
      const l = K.plane(lw, lw * 0.71, labelM, w * 0.08, h * 0.42, d / 2 + 0.005);
      g.add(l);
    }
    if (o.ok) {
      const s = Math.min(w, h) * 0.34;
      g.ok = K.plane(s, s, okM, -w * 0.33, h * 0.72, d / 2 + 0.007);
      g.add(g.ok);
    }
    return g;
  };

  /* ---------- Fahrzeuge ---------- */
  const extrude = (shape, width, b) => {
    const geo = new T.ExtrudeGeometry(shape, {
      depth: width - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 24,
    });
    geo.translate(0, 0, -(width - 2 * b) / 2);
    return geo;
  };
  const poly = (pts) => {
    const s = new T.Shape();
    pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    return s;
  };
  const wheel = (r, w) => {
    const g = new T.Group();
    const spin = new T.Group();
    const tyre = K.cyl(r, r, w, K.mat("#1B1C1E", 0.9), 0, 0, 0, 48);
    tyre.rotation.x = Math.PI / 2;
    const rim = K.cyl(r * 0.62, r * 0.62, w + 0.02, K.mat("#B9BDC1", 0.4, { metalness: 0.4 }), 0, 0, 0, 40);
    rim.rotation.x = Math.PI / 2;
    spin.add(tyre, rim);
    for (let i = 0; i < 5; i++) {
      const h = K.box(r * 0.17, r * 0.3, w + 0.03, K.mat("#3A3D41", 0.7), 0, 0, 0, 0);
      const a = (i / 5) * Math.PI * 2;
      h.position.set(Math.sin(a) * r * 0.4, Math.cos(a) * r * 0.4, 0);
      h.rotation.z = -a;
      spin.add(h);
    }
    const cap = K.cyl(r * 0.14, r * 0.14, w + 0.04, K.mat("#85898D", 0.5), 0, 0, 0, 20);
    cap.rotation.x = Math.PI / 2;
    spin.add(cap);
    g.add(spin);
    g.spin = spin;
    return g;
  };
  const lampMat = (hex, on) => new T.MeshStandardMaterial({ color: hex, roughness: 0.3, emissive: hex, emissiveIntensity: on });

  K.van = (o = {}) => {
    const g = new T.Group();
    const W = 2.0, white = K.mat("#FFFFFF", 0.4), dark = K.mat("#24272A", 0.8), glass = K.mat("#1E2A32", 0.16, { metalness: 0.2 });
    const acc = K.mat(K.brand.accent, 0.5);
    const R = 0.37, wx = [-1.72, 2.02];
    /* Fahrerhaus */
    const cab = new T.Shape();
    cab.moveTo(0.9, 0.37);
    cab.lineTo(2.02 - 0.47, 0.37);
    cab.absarc(2.02, R, 0.47, Math.PI, 0, true);
    cab.lineTo(2.92, 0.36);
    cab.quadraticCurveTo(3.02, 0.6, 2.99, 0.9);
    cab.quadraticCurveTo(2.95, 1.16, 2.72, 1.24);
    cab.lineTo(2.3, 1.38);
    cab.lineTo(1.62, 2.32);
    cab.quadraticCurveTo(1.42, 2.58, 1.05, 2.62);
    cab.lineTo(0.9, 2.62);
    g.add(K.mesh(extrude(cab, W, 0.07), white));
    /* Laderaum, hohl */
    const side = new T.Shape();
    side.moveTo(-2.95, 0.38);
    side.lineTo(-1.72 - 0.47, 0.38);
    side.absarc(-1.72, R, 0.47, Math.PI, 0, true);
    side.lineTo(0.98, 0.38);
    side.lineTo(0.98, 2.56);
    side.lineTo(-2.95, 2.56);
    const sg = new T.ExtrudeGeometry(side, { depth: 0.05, bevelEnabled: false, curveSegments: 24 });
    const s1 = K.mesh(sg, white, 0, 0, W / 2 - 0.05), s2 = K.mesh(sg, white, 0, 0, -W / 2);
    g.add(s1, s2);
    g.add(K.box(3.95, 0.1, W, white, -0.975, 2.57, 0, 0.045));
    const inner = K.mat("#8C8F90", 0.9);
    g.add(K.box(3.86, 0.08, W - 0.16, K.mat("#6E5B45", 0.9), -1.0, 0.62, 0, 0));
    g.add(K.box(0.05, 1.95, W - 0.1, inner, 0.92, 1.6, 0, 0));
    g.add(K.box(3.86, 1.9, 0.02, inner, -1.0, 1.6, W / 2 - 0.07, 0), K.box(3.86, 1.9, 0.02, inner, -1.0, 1.6, -W / 2 + 0.07, 0));
    g.add(K.box(3.86, 0.02, W - 0.1, inner, -1.0, 2.5, 0, 0));
    /* Fenster */
    const slope = Math.atan2(2.32 - 1.38, 1.62 - 2.3);
    const ws = K.box(1.04, 0.02, W - 0.3, glass, 1.99, 1.862, 0, 0.01);
    ws.rotation.z = slope + Math.PI;
    ws.position.x += 0.006;
    g.add(ws);
    const win = poly([[1.12, 1.42], [2.12, 1.42], [1.6, 2.16], [1.12, 2.24]]);
    const wg = new T.ExtrudeGeometry(win, { depth: 0.012, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.004, bevelSegments: 2 });
    g.add(K.mesh(wg, glass, 0, 0, W / 2 - 0.004), K.mesh(wg, glass, 0, 0, -W / 2 - 0.01));
    /* Anbauteile */
    g.add(K.box(0.2, 0.3, W * 0.985, dark, 2.94, 0.46, 0, 0.08));
    g.add(K.box(0.03, 0.17, 0.95, dark, 2.985, 0.86, 0, 0.012));
    g.add(K.box(0.12, 0.2, W * 0.97, dark, -2.98, 0.44, 0, 0.05));
    for (const s of [1, -1]) {
      g.add(K.box(1.96, 0.13, 0.03, dark, -0.08 + 0.02, 0.45, s * W / 2, 0.01));
      g.add(K.box(0.62, 0.13, 0.03, dark, -2.62, 0.45, s * W / 2, 0.01));
      g.add(K.box(0.14, 0.34, 0.1, dark, 2.12, 1.55, s * (W / 2 + 0.17), 0.04));
      g.add(K.box(0.05, 0.05, 0.16, dark, 2.12, 1.44, s * (W / 2 + 0.07), 0.01));
      g.add(K.box(0.16, 0.035, 0.03, dark, 1.27, 1.2, s * (W / 2 + 0.01), 0.01));
      const line = K.mat("#C6C8C6", 0.6);
      g.add(K.box(0.012, 1.72, 0.004, line, 1.03, 1.42, s * W / 2, 0));
      g.add(K.box(0.012, 0.42, 0.004, line, 2.2, 1.2, s * W / 2 * 0.999, 0));
      /* Streifen in Firmenfarbe */
      g.add(K.box(3.9, 0.17, 0.006, acc, -0.99, 0.95, s * W / 2, 0));
      g.add(K.box(1.02, 0.17, 0.006, acc, 1.5, 0.95, s * W / 2, 0));
      const lg = K.plane(2.92, 1.28, o.logoMat, -1.0, 1.77, s * (W / 2 + 0.006));
      if (s < 0) lg.rotation.y = Math.PI;
      lg.castShadow = false;
      g.add(lg);
    }
    g.head = lampMat("#FFF3D6", 0.15);
    g.tail = lampMat("#B3151A", 0.25);
    for (const s of [1, -1]) {
      const l = K.box(0.14, 0.2, 0.34, g.head, 2.905, 1.0, s * 0.76, 0.05);
      g.add(l);
      g.add(K.box(0.05, 0.42, 0.11, g.tail, -2.965, 1.1, s * 0.93, 0.02));
    }
    g.add(K.plane(0.52, 0.11, K.mat("#F7F7F4", 0.5), 3.045, 0.46, 0));
    g.children[g.children.length - 1].rotation.y = Math.PI / 2;
    /* Hecktueren */
    g.doors = [1, -1].map((s) => {
      const p = new T.Group();
      p.position.set(-2.95, 0, s * 0.98);
      p.add(K.box(0.05, 2.02, 0.97, white, 0, 1.54, -s * 0.485, 0.02));
      p.add(K.box(0.02, 0.5, 0.62, glass, -0.025, 2.0, -s * 0.5, 0.01));
      p.add(K.box(0.03, 0.17, 0.95, acc, -0.02, 0.95, -s * 0.485, 0));
      p.side = s;
      g.add(p);
      return p;
    });
    g.setDoors = (k) => g.doors.forEach((d) => (d.rotation.y = d.side * k * 2.0));
    for (const s of [1, -1]) for (const x of wx) g.add(K.box(0.98, 0.56, 0.42, K.mat("#121315", 1), x, 0.64, s * 0.737, 0));
    g.wheels = [];
    for (const x of wx) for (const s of [1, -1]) {
      const w = wheel(R, 0.24);
      w.position.set(x, R, s * (W / 2 - 0.14));
      g.add(w);
      g.wheels.push(w);
    }
    g.add(K.box(4.9, 0.3, 1.5, K.mat("#16181A", 1), 0, 0.42, 0, 0));
    g.add((g.blob = K.blob(7.0, 3.0)));
    g.roll = (dist) => g.wheels.forEach((w) => (w.spin.rotation.z = -dist / R));
    return g;
  };

  K.car = (o = {}) => {
    const g = new T.Group();
    const W = 1.82, body = K.mat("#FFFFFF", 0.4), dark = K.mat("#24272A", 0.8), glass = K.mat("#1E2A32", 0.16, { metalness: 0.2 });
    const R = 0.33, wx = [-1.35, 1.38];
    const b = new T.Shape();
    b.moveTo(-2.2, 0.32);
    b.lineTo(-1.35 - 0.41, 0.3);
    b.absarc(-1.35, R, 0.41, Math.PI, 0, true);
    b.lineTo(1.38 - 0.41, 0.3);
    b.absarc(1.38, R, 0.41, Math.PI, 0, true);
    b.lineTo(2.14, 0.32);
    b.quadraticCurveTo(2.3, 0.45, 2.25, 0.68);
    b.quadraticCurveTo(2.16, 0.82, 1.2, 0.95);
    b.lineTo(-2.12, 0.98);
    b.quadraticCurveTo(-2.28, 0.8, -2.2, 0.32);
    g.add(K.mesh(extrude(b, W, 0.07), body));
    const c = new T.Shape();
    c.moveTo(-2.1, 0.94);
    c.lineTo(1.25, 0.92);
    c.quadraticCurveTo(0.7, 1.3, 0.3, 1.42);
    c.quadraticCurveTo(-0.6, 1.5, -1.75, 1.42);
    c.lineTo(-2.1, 0.94);
    g.add(K.mesh(extrude(c, W - 0.22, 0.09), glass));
    const roof = K.box(2.1, 0.05, W - 0.34, body, -0.72, 1.455, 0, 0.024);
    g.add(roof);
    for (const s of [1, -1]) {
      for (const [x, r] of [[-0.35, 0], [-1.32, 0], [0.74, -0.95]]) {
        const p = K.box(0.07, r ? 0.66 : 0.5, 0.03, body, x, 1.18, s * (W / 2 - 0.115), 0.01);
        p.rotation.z = r ? 0.95 : 0;
        g.add(p);
      }
      g.add(K.box(0.18, 0.12, 0.16, body, 0.78, 1.02, s * (W / 2 + 0.05), 0.05));
      g.add(K.box(3.0, 0.09, 0.006, K.mat(K.brand.accent, 0.5), -0.3, 0.55, s * W / 2, 0));
      const lg = K.plane(0.98, 0.42, o.logoMat, -0.02, 0.78, s * (W / 2 + 0.005));
      if (s < 0) lg.rotation.y = Math.PI;
      lg.castShadow = false;
      lg.scale.setScalar(0.72);
      g.add(lg);
    }
    g.head = lampMat("#FFF3D6", 0.15);
    g.tail = lampMat("#B3151A", 0.25);
    for (const s of [1, -1]) {
      g.add(K.box(0.2, 0.12, 0.36, g.head, 2.12, 0.7, s * 0.68, 0.04));
      g.add(K.box(0.08, 0.16, 0.34, g.tail, -2.2, 0.78, s * 0.7, 0.03));
    }
    g.add(K.box(0.1, 0.16, 1.2, dark, 2.22, 0.45, 0, 0.03));
    g.wheels = [];
    for (const x of wx) for (const s of [1, -1]) {
      const w = wheel(R, 0.2);
      w.position.set(x, R, s * (W / 2 - 0.12));
      g.add(w);
      g.wheels.push(w);
    }
    g.add(K.box(3.9, 0.25, 1.3, K.mat("#16181A", 1), 0, 0.38, 0, 0));
    g.add(K.blob(5.6, 2.7));
    g.roll = (d) => g.wheels.forEach((w) => (w.spin.rotation.z = -d / R));
    return g;
  };

  /* ---------- Figur (schaut nach +z) ---------- */
  K.person = (o = {}) => {
    const g = new T.Group();
    const skin = K.mat(o.skin || "#D9A47F", 0.7), top = K.mat(K.brand.accent, 0.85), pants = K.mat("#2B3036", 0.9), shoe = K.mat("#17191B", 0.8);
    const hair = K.mat(o.hair || "#2A1D16", 0.95);
    const body = new T.Group();
    g.add(body);
    const cap = (r, l, m) => K.mesh(new T.CapsuleGeometry(r, l, 8, 20), m);
    /* Beine */
    const leg = (s) => {
      const p = new T.Group();
      p.position.set(s * 0.115, 0.86, 0);
      const a = cap(0.098, 0.62, pants);
      a.position.y = -0.38;
      p.add(a);
      p.add(K.box(0.15, 0.1, 0.29, shoe, 0, -0.81, 0.045, 0.045));
      g.add(p);
      return p;
    };
    g.legs = [leg(1), leg(-1)];
    /* Rumpf */
    const torso = K.mesh(new T.LatheGeometry([[0, 0.8], [0.17, 0.8], [0.19, 0.86], [0.195, 1.0], [0.22, 1.24], [0.225, 1.36], [0.18, 1.44], [0.08, 1.49], [0, 1.5]].map((p) => new T.Vector2(...p)), 36), top);
    torso.scale.z = 0.72;
    body.add(torso);
    const belt = K.mesh(new T.CylinderGeometry(0.198, 0.196, 0.05, 36), shoe, 0, 0.88, 0);
    belt.scale.z = 0.73;
    body.add(belt);
    for (const y of [1.08, 1.17]) {
      const refl = K.mesh(new T.CylinderGeometry(0.214, 0.21, 0.035, 36), K.mat("#E9EAE4", 0.4), 0, y, 0);
      refl.scale.z = 0.735;
      body.add(refl);
    }
    /* Kopf */
    const head = new T.Group();
    head.position.set(0, 1.62, 0);
    const hd = K.mesh(new T.SphereGeometry(0.135, 32, 24), skin);
    hd.scale.set(0.93, 1.12, 0.98);
    head.add(K.cyl(0.055, 0.06, 0.14, skin, 0, -0.14, 0), hd);
    const hr = K.mesh(new T.SphereGeometry(0.142, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.6), hair, 0, 0.012, -0.018);
    hr.scale.set(0.95, 1.08, 0.98);
    hr.rotation.x = -0.62;
    head.add(hr);
    const cp = K.mesh(new T.SphereGeometry(0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), top, 0, 0.035, -0.004);
    cp.scale.set(0.96, 1.0, 1.0);
    head.add(cp);
    const brim = K.mesh(new T.CylinderGeometry(0.105, 0.105, 0.014, 32), top, 0, 0.052, 0.125);
    brim.scale.z = 0.95;
    brim.rotation.x = 0.16;
    head.add(brim);
    for (const s of [1, -1]) {
      const e = K.mesh(new T.SphereGeometry(0.0125, 12, 10), K.mat("#1A1410", 0.3), s * 0.047, 0.0, 0.123);
      head.add(e);
      const ear = K.mesh(new T.SphereGeometry(0.028, 12, 10), skin, s * 0.127, -0.01, 0);
      head.add(ear);
    }
    const nose = K.mesh(new T.SphereGeometry(0.018, 12, 10), skin, 0, -0.03, 0.135);
    head.add(nose);
    body.add(head);
    g.head = head;
    g.body = body;
    /* Arme */
    const arm = (s) => {
      const sh = new T.Group();
      sh.position.set(s * 0.235, 1.37, 0);
      const up = cap(0.062, 0.2, top);
      up.position.y = -0.13;
      sh.add(up);
      const el = new T.Group();
      el.position.y = -0.28;
      const lo = cap(0.05, 0.19, skin);
      lo.position.y = -0.12;
      const hand = K.mesh(new T.SphereGeometry(0.06, 16, 12), K.mat("#33383D", 0.85), 0, -0.27, 0);
      el.add(lo, hand);
      sh.add(el);
      body.add(sh);
      sh.el = el;
      sh.s = s;
      return sh;
    };
    g.arms = [arm(1), arm(-1)];
    /* l/r = [Schulter vor, Schulter seitlich, Ellbogen] */
    g.pose = (l, r) => {
      [l, r].forEach((p, i) => {
        const a = g.arms[i];
        a.rotation.set(-p[0], 0, a.s * p[1]);
        a.el.rotation.x = -p[2];
      });
    };
    g.walk = (ph, amt = 0.5) => {
      g.legs[0].rotation.x = Math.sin(ph) * amt;
      g.legs[1].rotation.x = -Math.sin(ph) * amt;
      g.position.y = Math.abs(Math.cos(ph)) * 0.03 * (amt > 0 ? 1 : 0);
    };
    g.pose([0.05, 0.1, 0.15], [0.05, 0.1, 0.15]);
    g.add(K.blob(1.0, 0.8));
    g.hold = (p) => {
      p.position.set(0, 0.98, 0.42);
      body.add(p);
      g.pose([0.75, -0.02, 0.85], [0.75, -0.02, 0.85]);
    };
    return g;
  };

  /* ---------- Haus & Baum ---------- */
  K.house = (w, h, wall, roof, i = 0, o = {}) => {
    const g = new T.Group();
    const d = 5, wm = K.surface(wall, { amt: 0.05, rx: 2, ry: 2, seed: i + 3 });
    g.add(K.box(w, h, d, wm, 0, h / 2, -d / 2, 0));
    const rs = poly([[-d / 2 - 0.35, 0], [d / 2 + 0.35, 0], [0, 1.7]]);
    const rg = new T.ExtrudeGeometry(rs, { depth: w + 0.16, bevelEnabled: false });
    const rf = K.mesh(rg, K.mat(roof, 0.9), -w / 2 - 0.08, h, -d / 2);
    rf.rotation.y = Math.PI / 2;
    g.add(rf);
    g.add(K.box(w + 0.02, 0.45, 0.06, K.mat("#8D8B86", 0.95), 0, 0.22, 0, 0));
    const frame = K.mat("#F7F6F2", 0.6);
    const lit = o.lit ? new T.MeshStandardMaterial({ color: "#FFD27A", emissive: "#FFB648", emissiveIntensity: 0.9 }) : K.mat("#33434C", 0.2, { metalness: 0.2 });
    g.lit = lit;
    const n = Math.max(2, Math.round(w / 2));
    for (let f = 0; f < Math.round(h / 2.6); f++)
      for (let c = 0; c < n; c++) {
        const x = -w / 2 + (w / n) * (c + 0.5), y = 1.7 + f * 2.5;
        if (f === 0 && c === (o.door ?? 0)) {
          g.add(K.box(1.16, 2.25, 0.1, frame, x, 1.12, 0.02, 0.02), K.box(0.98, 2.1, 0.12, K.mat(o.doorCol || "#2F5D50", 0.55), x, 1.05, 0.03, 0.01));
          g.add(K.box(1.5, 0.16, 0.8, K.mat("#A9A69F", 0.95), x, 0.08, 0.4, 0.01));
          g.doorX = x;
          continue;
        }
        g.add(K.box(1.12, 1.42, 0.08, frame, x, y, 0.02, 0.01), K.box(0.98, 1.28, 0.1, lit, x, y, 0.02, 0));
        g.add(K.box(0.05, 1.28, 0.12, frame, x, y, 0.025, 0), K.box(1.3, 0.07, 0.24, frame, x, y - 0.75, 0.08, 0.01));
      }
    return g;
  };
  K.tree = (h, i = 0, night) => {
    const g = new T.Group();
    g.add(K.cyl(0.09, 0.14, h * 0.5, K.mat("#6B4E37", 0.95), 0, h * 0.25, 0, 12));
    const cols = ["#5E8C4A", "#6E9A52", "#4F7F46"];
    for (let k = 0; k < 4; k++) {
      const r = h * (0.2 + K.rnd(i * 5 + k) * 0.09);
      const m = K.mesh(new T.IcosahedronGeometry(r, 3), K.mat(cols[(i + k) % 3], 0.95), (K.rnd(i + k * 3) - 0.5) * h * 0.3, h * (0.55 + k * 0.1), (K.rnd(i * 2 + k) - 0.5) * h * 0.3);
      g.add(m);
    }
    g.add(K.blob(h * 0.8, h * 0.8));
    return g;
  };
})();
