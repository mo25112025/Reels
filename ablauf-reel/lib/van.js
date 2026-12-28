/* Der Firmentransporter: Umriss und Flanken aus dem Firmenfoto (assets/marke/van-seite-*.jpg), Raeder und Hecktueren beweglich.
   Fotopixel -> Meter: x = (px - 745) / 176, y = (502 - py) / 176 */
(function () {
  const T = window.THREE, K = window.Kit, S = 176;
  const X = (p) => (p - 745) / S, Y = (p) => (502 - p) / S;
  const top = [[164, 405], [166, 360], [171, 260], [176, 200], [186, 150], [196, 110], [202, 85], [206, 71], [215, 61], [232, 56], [260, 54], [500, 54], [700, 57], [928, 62], [940, 65], [965, 72], [990, 83], [1015, 97], [1040, 115], [1060, 136], [1090, 162], [1130, 200], [1160, 232], [1176, 250], [1200, 256], [1220, 262], [1262, 278], [1300, 298], [1318, 318], [1322, 340], [1325, 370], [1329, 395]];
  const bot = [[164, 421], [182, 428], [240, 440], [333, 447], [334, 440], [338, 410], [352, 385], [375, 368], [405, 360], [437, 367], [462, 388], [478, 420], [486, 446], [487, 450], [900, 456], [1099, 457], [1100, 450], [1105, 420], [1118, 395], [1140, 376], [1175, 363], [1205, 365], [1232, 377], [1250, 400], [1258, 430], [1259, 456], [1300, 450], [1325, 437], [1329, 428]];
  const at = (tb, p) => {
    for (let i = 1; i < tb.length; i++) if (p <= tb[i][0]) return K.lerp(tb[i - 1][1], tb[i][1], (p - tb[i - 1][0]) / (tb[i][0] - tb[i - 1][0]));
    return tb[tb.length - 1][1];
  };
  const sm = (v) => { v = K.clamp(v); return v * v * (3 - 2 * v); };
  const half = (p, y) => 0.99 * (1 - 0.09 * sm((y - 1.1) / 1.5)) * (1 - 0.2 * Math.pow(K.clamp((p - 1180) / 149), 2.2)) * (1 - 0.035 * Math.pow(K.clamp((200 - p) / 36), 2)) * (1 - 0.03 * K.clamp((0.75 - y) / 0.5));

  const shell = (() => {
    const ps = new Set([...top, ...bot].map((q) => q[0]));
    for (let p = 164; p < 1329; p += 14) ps.add(p);
    const xs = [...ps].filter((p) => p >= 164).sort((a, b) => a - b);
    const NS = 16, NA = 7, NR = 6, rows = [];
    for (const p of xs) {
      const yb = Y(at(bot, p)), yt = Y(at(top, p)), r = Math.min(0.15, (yt - yb) * 0.3) * (p > 1262 ? 0.6 : 1), row = [];
      for (let i = 0; i <= NS; i++) { const y = K.lerp(yb, yt - r, i / NS); row.push([X(p), y, half(p, y)]); }
      const w = half(p, yt - r);
      for (let i = 1; i <= NA; i++) { const a = (i / NA) * Math.PI / 2; row.push([X(p), yt - r + Math.sin(a) * r, w - (1 - Math.cos(a)) * r]); }
      for (let i = 1; i <= NR; i++) row.push([X(p), yt + 0.015 * Math.sin((i / NR) * Math.PI / 2) * (p < 930 && p > 230 ? 1 : 0), (w - r) * (1 - i / NR)]);
      for (let i = row.length - 2; i >= 0; i--) row.push([row[i][0], row[i][1], -row[i][2]]);
      rows.push(row);
    }
    const n = rows[0].length, mid = (n - 1) / 2, sideEnd = NS + 4;
    const pos = [], idx = [], kind = [];
    rows.forEach((r) => r.forEach((v) => pos.push(...v)));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
      const a = i * n + j, b = a + 1, c = a + n, d = c + 1, p = (xs[i] + xs[i + 1]) / 2, jj = j < mid ? j : n - 2 - j;
      const z = Math.abs(rows[i][j][2] + rows[i][j + 1][2]) / 2 / half(p, rows[i][j][1]);
      let k = jj < sideEnd ? (j < mid ? 0 : 1) : 2;
      if (k === 2 && p > 1066 && p < 1172 && z < 0.93) k = 3;
      if (p > 1300 && jj >= sideEnd) k = 4;
      if (p < 205 && jj >= sideEnd) k = 5;
      idx.push([a, c, b, k], [b, c, d, k]);
    }
    const g0 = new T.BufferGeometry();
    g0.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g0.setIndex(idx.flatMap((t) => t.slice(0, 3)));
    g0.computeVertexNormals();
    const N = g0.attributes.normal.array, P = [], Q = [], UV = [], g = new T.BufferGeometry();
    let off = 0;
    for (let k = 0; k < 6; k++) {
      let c = 0;
      for (const t of idx) if (t[3] === k) for (let q = 0; q < 3; q++) {
        const v = t[q] * 3, x = pos[v], y = pos[v + 1], z = pos[v + 2];
        P.push(x, y, z);
        Q.push(N[v], N[v + 1], N[v + 2]);
        if (k < 3) UV.push((x * S + 745 - 140) / 1220, 1 - (502 - y * S - 40) / 480);
        else if (k === 3) UV.push(0.5 - z / 1.9, K.clamp((y - Y(250)) / (Y(136) - Y(250))));
        else if (k === 5) UV.push(((z + 1.86) / 0.93) % 1, K.clamp((y - 0.55) / 1.98));
        else UV.push(0.5 - z / 1.72, K.clamp((y - Y(452)) / (Y(302) - Y(452))));
        c++;
      }
      g.addGroup(off, c, k);
      off += c;
    }
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(Q, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(UV, 2));
    return g;
  })();
  /* Nase: Stirnflaeche bei x = 1329 */
  const nose = (() => {
    const y0 = Y(428), y1 = Y(395), w = half(1329, 0.5), g = new T.PlaneGeometry(2 * w, y1 - y0);
    const p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const z = -p.getX(i), y = p.getY(i) + (y0 + y1) / 2; u.setXY(i, 0.5 - z / 1.72, (y - Y(452)) / (Y(302) - Y(452))); p.setXYZ(i, X(1329), y, z); }
    g.computeVertexNormals();
    return g;
  })();

  let M;
  K.initVan = async () => {
    const L = new T.TextureLoader(), ld = async (f) => { const t = await L.loadAsync(f); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const [r, l, fr, sc, fe] = await Promise.all(["van-seite-r", "van-seite-l", "van-front", "van-scheibe", "felge"].map((f) => ld(`assets/marke/${f}.jpg`)));
    const lack = (map) => new T.MeshPhysicalMaterial({ map, color: new T.Color(1.22, 1.2, 1.18), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 0.75 });
    M = {
      body: [lack(r), lack(l), new T.MeshPhysicalMaterial({ color: "#D9DBDC", roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.12 }), new T.MeshPhysicalMaterial({ map: sc, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 }), new T.MeshStandardMaterial({ map: fr, color: new T.Color(1.2, 1.2, 1.2), roughness: 0.5 })],
      rim: new T.MeshStandardMaterial({ map: fe, color: new T.Color(1.25, 1.25, 1.25), roughness: 0.45, metalness: 0.15 }),
      tyre: new T.MeshStandardMaterial({ color: "#1A1B1C", roughness: 0.92 }),
    };
  };
  const tyreG = (() => {
    const R = 0.352, w = 0.115, p = [[0.2, -w * 0.8], [0.235, -w], [0.3, -w], [0.335, -w * 0.9], [R, -w * 0.6], [R, w * 0.6], [0.335, w * 0.9], [0.3, w], [0.235, w], [0.2, w * 0.8]];
    const g = new T.LatheGeometry(p.map((q) => new T.Vector2(...q)), 56);
    g.rotateX(Math.PI / 2);
    return g;
  })();
  const door = () => {
    /* Hecktuer in der Folierung der Flanke */
    const c = K.canvas(500, 1000, (g, w, h) => {
      g.fillStyle = "#E9EAEA"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#0B2A30"; g.beginPath(); g.moveTo(0, h * 0.42); g.lineTo(w, h * 0.42); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      g.fillStyle = "#12803F"; g.fillRect(0, h * 0.72, w, h * 0.05);
      g.fillStyle = "#2A2C2D"; g.fillRect(0, h * 0.93, w, h * 0.07);
      g.fillStyle = "#1B2023"; g.beginPath(); g.roundRect(w * 0.14, h * 0.08, w * 0.72, h * 0.26, 26); g.fill();
    });
    return new T.MeshPhysicalMaterial({ map: c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  };
  K.van = (o = {}) => {
    const g = new T.Group(), dark = K.mat("#1C1E1F", 0.85);
    const add = (geo, m) => { const q = new T.Mesh(geo, m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    const heck = (M.heck ||= door());
    add(shell, [...M.body, o.open ? new T.MeshBasicMaterial({ visible: false }) : heck]);
    add(nose, M.body[4]);
    /* Radkaesten, Unterboden, Spiegel */
    const wx = [X(405), X(1182)];
    for (const x of wx) g.add(K.box(0.92, 0.72, 1.5, dark, x, 0.52, 0, 0));
    for (const s of [1, -1]) for (const x of wx) { const a = K.box(0.86, 0.02, 0.45, dark, x, 0.79, s * 0.7, 0); g.add(a); }
    g.add(K.box(6.1, 0.3, 1.6, dark, 0, 0.42, 0, 0));
    for (const s of [1, -1]) {
      g.add(K.box(0.13, 0.33, 0.13, K.mat("#26282A", 0.6), X(1118), Y(238), s * 1.13, 0.05));
      g.add(K.box(0.07, 0.07, 0.24, K.mat("#26282A", 0.6), X(1128), Y(262), s * 1.0, 0.02));
    }
    if (o.open) {
      /* Laderaum */
      const bx = new T.Mesh(new T.BoxGeometry(3.9, 1.78, 1.76), [0, 1, 2, 3, 4, 5].map((i) => K.surface(["#9C9D9B", "#9C9D9B", "#B9BAB7", "#7A6A53", "#A9A193", "#A9A193"][i], { amt: 0.06, rx: 2, ry: 2, seed: i })));
      bx.material.forEach((m) => (m.side = T.BackSide));
      bx.material[1].visible = false;
      bx.position.set(X(168) + 1.98, 1.53, 0);
      bx.receiveShadow = true;
      g.add(bx);
      g.add(K.box(0.05, 0.1, 1.86, K.mat("#D9DBDC", 0.5), X(200), 2.44, 0, 0.02), K.box(0.05, 0.12, 1.9, K.mat("#26282A", 0.7), X(166), 0.58, 0, 0.02));
      for (const s of [1, -1]) g.add(K.box(0.1, 1.86, 0.06, K.mat("#D9DBDC", 0.5), X(182), 1.52, s * 0.9, 0.02));
    }
    const dm = M.heck;
    g.doors = (o.open ? [1, -1] : []).map((s) => {
      const p = new T.Group();
      p.position.set(X(176), 0, s * 0.94);
      const d = K.box(0.05, 1.96, 0.92, dm, 0, 1.53, -s * 0.47, 0.02);
      p.add(d);
      p.side = s;
      g.add(p);
      return p;
    });
    g.setDoors = (k) => g.doors.forEach((d) => (d.rotation.y = d.side * k * 2.3));
    g.wheels = [];
    for (const x of wx) for (const s of [1, -1]) {
      const w = new T.Group(), t = new T.Mesh(tyreG, M.tyre), r = new T.Mesh(new T.CircleGeometry(0.236, 48), M.rim);
      r.position.z = s * 0.092;
      if (s < 0) r.rotation.y = Math.PI;
      t.castShadow = t.receiveShadow = r.receiveShadow = true;
      w.add(t, r);
      w.position.set(x, 0.352, s * 0.87);
      g.add(w);
      g.wheels.push(w);
    }
    g.add((g.blob = K.blob(7.6, 3.1)));
    g.roll = (d) => g.wheels.forEach((w) => (w.rotation.z = -d / 0.352));
    return g;
  };
})();
