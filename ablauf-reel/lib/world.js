/* Die Stationen. { id, bg, env, sun, size, build(group) -> update(t lokal, cam, light, scene) }. Zeiten kommen aus lib/plan.js (Sprachaufnahme). */
(function () {
  const T = window.THREE, K = window.Kit, PLAN = window.PLAN;
  const { seg, lerp, clamp, rnd, path, box, mat, plane, ground, blob } = K;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  /* Beginn von Untertitel i (Wort w) einer Station, lokal */
  const say = (id, i, w = 0) => PLAN.phrases.filter((p) => p.k === id)[i].w[w][1] - PLAN.scenes[id][0];
  const S = (window.Stations = []);
  const GREEN = "#159048", DEEP = "#0C211E";
  /* leichte Handkamera */
  const hand = (cam, t, a = 1) => { cam.rotateX((Math.sin(t * 1.3) + 0.5 * Math.sin(t * 2.9 + 1)) * 0.0016 * a); cam.rotateY((Math.sin(t * 1.05 + 2) + 0.5 * Math.sin(t * 2.3)) * 0.0018 * a); };

  /* ===== Haustuer ===== */
  const facade = (g) => {
    const putz = (w, h, x, y) => g.add(plane(w, h, K.surface("#CFC4AE", { amt: 0.1, n: 40000, size: 1.1, rx: w * 0.55, ry: h * 0.55 }), x, y, 0));
    putz(7.38, 9, -4.31, 4.5); putz(7.38, 9, 4.31, 4.5); putz(1.24, 6.6, 0, 5.7);
    for (const s of [-1, 1]) g.add(box(7.3, 0.55, 0.08, K.surface("#77746E", { amt: 0.1, rx: 4, ry: 1 }), s * 4.36, 0.27, 0.02, 0));
    const pav = K.surface("#96938C", { amt: 0.12, n: 12000, rx: 8, ry: 4 });
    g.add(ground(16, 9, pav, 0, 0, 4.5));
    const fuge = mat("#6D6A64", 1);
    for (let i = -20; i < 21; i++) g.add(box(0.012, 0.002, 9, fuge, i * 0.4, 0.001, 4.5, 0));
    for (let i = 0; i < 22; i++) g.add(box(16, 0.002, 0.012, fuge, 0, 0.001, 0.4 + i * 0.4, 0));
    const fr = mat("#ECE9E1", 0.55), dr = mat("#23433D", 0.38), dk = mat("#1B3631", 0.45), brass = mat("#B08D45", 0.3, { metalness: 0.85 });
    /* Flur hinter der Tuer */
    const hall = new T.Mesh(new T.BoxGeometry(1.24, 2.22, 2.4), new T.MeshStandardMaterial({ color: "#D9C8A6", side: T.BackSide, emissive: "#C99A55", emissiveIntensity: 0.35, roughness: 0.9 }));
    hall.position.set(0, 1.29, -1.24);
    g.add(hall);
    g.add(box(0.14, 2.42, 0.2, fr, -0.68, 1.39, 0.02, 0.015), box(0.14, 2.42, 0.2, fr, 0.68, 1.39, 0.02, 0.015), box(1.5, 0.14, 0.2, fr, 0, 2.53, 0.02, 0.015));
    const D = new T.Group();
    D.position.set(-0.61, 0.18, 0.06);
    const p = new T.Group();
    p.position.x = 0.61;
    D.add(p);
    p.add(box(1.22, 2.26, 0.07, dr, 0, 1.13, 0, 0.008));
    for (const [y, h] of [[0.6, 0.8], [1.66, 0.95]]) for (const s of [-1, 1]) p.add(box(0.46, h, 0.02, dk, s * 0.28, y, 0.035, 0.01), box(0.38, h - 0.08, 0.03, dr, s * 0.28, y, 0.04, 0.012));
    p.add(box(0.045, 0.28, 0.03, brass, 0.52, 1.04, 0.05, 0.015), box(0.36, 0.06, 0.02, brass, 0, 1.06, 0.05, 0.01));
    const kn = K.cyl(0.02, 0.02, 0.15, brass, 0.47, 1.08, 0.1, 20);
    kn.rotation.z = Math.PI / 2;
    p.add(kn);
    g.add(D);
    g.add(box(1.9, 0.18, 1.0, K.surface("#A5A199", { amt: 0.1, rx: 1, ry: 1 }), 0, 0.09, 0.5, 0.012), box(1.0, 0.025, 0.55, mat("#4A3A2B", 1), 0, 0.193, 0.55, 0.01));
    g.add(box(0.2, 0.34, 0.035, mat("#C9CAC8", 0.3, { metalness: 0.7 }), 1.06, 1.42, 0.02, 0.012));
    const btn = K.cyl(0.036, 0.036, 0.03, mat("#F3F3F0", 0.35), 1.06, 1.36, 0.045, 40);
    btn.rotation.x = Math.PI / 2;
    g.add(btn, box(0.14, 0.055, 0.01, mat("#FFFFFF", 0.5), 1.06, 1.5, 0.041, 0.004));
    g.add(box(0.16, 0.24, 0.14, mat("#222426", 0.5), -1.06, 2.05, 0.08, 0.02), box(0.11, 0.15, 0.1, new T.MeshStandardMaterial({ color: "#FFF1CF", emissive: "#FFD58A", emissiveIntensity: 0.6 }), -1.06, 2.02, 0.105, 0.01));
    g.add(K.cyl(0.22, 0.17, 0.42, mat("#4B4D4C", 0.8), -1.32, 0.21, 0.45));
    for (let i = 0; i < 150; i++) {
      const a = rnd(i) * 6.28, y = rnd(i + 9), r = (0.26 - 0.13 * y) * (0.5 + 0.5 * rnd(i + 3));
      const s = K.mesh(new T.IcosahedronGeometry(0.055, 0), mat(["#2F5130", "#3C6239", "#274528"][i % 3], 0.9), -1.32 + Math.cos(a) * r, 0.42 + y * 0.95, 0.45 + Math.sin(a) * r);
      s.rotation.set(a, y * 5, a * 2);
      g.add(s);
    }
    const bl = blob(0.8, 0.8);
    bl.position.set(-1.32, 0.012, 0.45);
    g.add(bl);
    return { btn, D };
  };
  /* Paket unter dem linken Arm, rechte Hand zur Klingel */
  const ring = (p, pk, press, r) => {
    pk.position.set(0.2, 0.94, 0.3);
    p.updateMatrixWorld(true);
    const L = (x, y, z) => p.localToWorld(V(x, y, z)), dir = (x, y, z) => V(x, y, z).transformDirection(p.matrixWorld);
    p.reach("L", L(0.36, 0.99, 0.4), 1, dir(-0.75, -0.05, 0.6), dir(-0.2, 1, 0));
    p.reach("R", V(1.075, 1.345, 0.245 - press * 0.02), r, V(-0.05, 0.1, -1), V(-1, -0.2, 0));
  };
  S.push({
    id: "tuer", bg: "#CFC4AE", env: "platz", envI: 0.55, sun: [4.5, 7, 6], size: 5,
    build(g) {
      const { btn } = facade(g), p = K.person({ id: "a" }), pk = K.parcel(0.42, 0.3, 0.32, 1);
      g.add(p);
      p.add(pk);
      const back = say("tuer", 1) - 0.1;
      return (t, cam) => {
        const b = seg(t, back, back + 2.9, "sine"), r = seg(t, 0.0, 0.3) * (1 - seg(t, 1.0, 1.5)), press = seg(t, 0.32, 0.42) - seg(t, 0.62, 0.75);
        p.position.set(lerp(0.58, 3.0, b), 0.18 * (1 - seg(b, 0.06, 0.16)), lerp(0.74, 3.5, b));
        p.rotation.y = Math.PI + lerp(-0.25, 0.62, seg(t, back, back + 0.5));
        t < back ? p.play("m_idle_neutral_01", 1 + t * 0.6) : p.play("m_walk_neutral", -(t - back) * 1.25);
        if (t >= back) p.play("m_idle_neutral_01", 1 + back * 0.6, 1 - seg(t, back, back + 0.25));
        ring(p, pk, press, r);
        btn.position.z = 0.045 - press * 0.01;
        path(cam, t, [
          [0, [2.6, 1.95, 5.6], [0.45, 1.95, 0.2], 40],
          [back, [2.2, 1.9, 5.1], [0.45, 1.95, 0.2], 40, "sine"],
          [5.9, [2.3, 1.8, 10.4], [1.35, 2.3, 0.2], 40, "sine"],
        ]);
        hand(cam, t);
      };
    },
  });

  /* ===== Lager ===== */
  const hall = (g) => {
    g.add(ground(60, 30, K.surface("#8F918F", { amt: 0.07, n: 9000, rx: 10, ry: 6, rough: 0.42 }), 0));
    g.add(plane(60, 14, K.surface("#A9ADAC", { amt: 0.04, rx: 10, ry: 3 }), 0, 7, -7));
    for (let i = -12; i < 13; i++) g.add(box(0.05, 14, 0.05, mat("#8C908F", 0.8), i * 2, 7, -6.98, 0));
  };
  S.push({
    id: "lager", bg: "#A9ADAC", env: "lager", envI: 0.85, sun: [-4, 9, 7], sunI: 2.1, size: 8,
    build(g) {
      hall(g);
      const yel = mat("#D2AE2E", 0.75);
      g.add(box(60, 0.004, 0.1, yel, 0, 0.003, 1.7, 0), box(60, 0.004, 0.1, yel, 0, 0.003, -1.9, 0));
      const blue = mat("#264A63", 0.5, { metalness: 0.2 }), beam = mat("#C0662A", 0.5, { metalness: 0.2 });
      for (let r = 0; r < 8; r++) {
        const x = -10.5 + r * 3;
        for (const z of [-3.6, -4.6]) g.add(box(0.09, 4.9, 0.09, blue, x - 1.5, 2.45, z, 0.008));
        for (let l = 0; l < 4; l++) {
          const y = 0.2 + l * 1.28;
          g.add(box(3, 0.11, 0.05, beam, x, y, -3.6, 0.008), box(3, 0.04, 1.0, mat("#7B776E", 0.9), x, y + 0.04, -4.1, 0));
          let px = x - 1.36;
          for (let k = 0; px < x + 1.0; k++) {
            const i = r * 31 + l * 7 + k, w = 0.38 + rnd(i) * 0.4, h = 0.3 + rnd(i + 2) * 0.55;
            const p = K.parcel(w, h, 0.6, i);
            p.position.set(px + w / 2, y + 0.06, -3.95 + rnd(i + 6) * 0.12);
            p.rotation.y = (rnd(i + 4) - 0.5) * 0.1;
            if (rnd(i + 8) > 0.1) g.add(p);
            px += w + 0.05;
          }
        }
      }
      /* Lampen */
      for (let i = -4; i < 5; i++) g.add(box(1.6, 0.08, 0.3, new T.MeshStandardMaterial({ color: "#fff", emissive: "#fff", emissiveIntensity: 1.4 }), i * 3.4, 5.6, -2.4, 0.02));
      const steel = mat("#8B9094", 0.35, { metalness: 0.65 });
      g.add(box(26, 0.05, 0.85, mat("#232527", 0.7), 0, 0.85, 0, 0), box(26, 0.17, 0.05, steel, 0, 0.83, 0.48, 0.015), box(26, 0.17, 0.05, steel, 0, 0.83, -0.48, 0.015));
      for (let i = -8; i < 9; i++) for (const z of [0.43, -0.43]) g.add(box(0.07, 0.75, 0.07, steel, i * 1.6 + 0.4, 0.38, z, 0.01));
      g.add(blob(28, 2.3));
      const ps = [];
      for (let i = 0; i < 14; i++) {
        const p = K.parcel(i === 5 ? 0.62 : 0.46 + rnd(i * 3) * 0.22, i === 5 ? 0.46 : 0.32 + rnd(i * 3 + 1) * 0.26, 0.5, i, { ok: true });
        p.position.y = 0.878;
        g.add(p);
        ps.push(p);
      }
      const p1 = K.person({ id: "c" }), p2 = K.person({ id: "d" });
      p1.position.set(0.1, 0, -0.98);
      p2.position.set(2.35, 0, -0.98);
      p2.rotation.y = -0.2;
      g.add(p1, p2);
      const sc = new T.Group();
      sc.add(box(0.07, 0.07, 0.19, mat("#1E2124", 0.5), 0, 0.05, 0.05, 0.02), box(0.045, 0.14, 0.05, mat("#1E2124", 0.5), 0, -0.03, 0, 0.015), box(0.05, 0.02, 0.1, mat(GREEN, 0.5), 0, 0.09, 0.03, 0.008));
      g.add(sc);
      const beamR = new T.Mesh(new T.PlaneGeometry(0.4, 0.01), new T.MeshBasicMaterial({ color: "#E3171B", toneMapped: false }));
      g.add(beamR);
      const v = 0.82, gap = 1.12;
      return (t, cam) => {
        ps.forEach((p, i) => {
          const x = (5 - i) * gap + v * (t - 0.75);
          p.position.x = x;
          p.ok.scale.setScalar(Math.max(0.001, K.ease.back(clamp((x - 0.1) / 0.1))));
        });
        p1.play("m_idle_neutral_03", t * 0.8);
        p2.play("m_idle_neutral_01", 2 + t * 0.8);
        p1.turn("Bip01_Head", 0, 0, 0.32);
        p2.turn("Bip01_Head", 0, 0, 0.3);
        const hit = ps.find((p) => Math.abs(p.position.x) < 0.22), near = Math.min(...ps.map((p) => Math.abs(p.position.x)));
        const h = V(-0.06, 1.36 - 0.05 * clamp(1 - near / 0.4), -0.4);
        p1.reach("R", h, 1, V(0.15, -0.25, 1), V(1, 0, 0));
        sc.position.copy(h).add(V(0.03, 0.0, 0.1));
        sc.rotation.x = 0.55;
        p1.reach("L", V(0.34, 1.0, -0.5), 1, V(-0.3, -0.35, 1), V(0, -1, 0));
        /* zweiter Mann richtet das Paket */
        const q = ps.reduce((m, p) => (Math.abs(p.position.x - 2.25) < Math.abs(m.position.x - 2.25) ? p : m)), qx = q.position.x, on = clamp(1.6 - Math.abs(qx - 2.25) / 0.33);
        p2.reach("L", V(lerp(2.6, qx + 0.3, on), lerp(1.0, 1.08, on), lerp(-0.5, -0.24, on)), 1, V(-0.1, -0.2, 1), V(-1, -0.3, 0));
        p2.reach("R", V(lerp(2.08, qx - 0.3, on), lerp(1.0, 1.08, on), lerp(-0.5, -0.24, on)), 1, V(0.1, -0.2, 1), V(1, -0.3, 0));
        beamR.visible = !!hit && t > 0.3;
        beamR.position.set(0.02, 1.05, 0.258);
        path(cam, t, [
          [0, [-0.75, 1.14, 0.72], [-0.7, 1.1, 0], 40],
          [0.35, [-0.45, 1.16, 1.0], [-0.42, 1.12, 0], 40, "sine"],
          [2.3, [1.0, 1.75, 6.6], [0.95, 2.05, -0.4], 40, "io"],
          [6.4, [1.9, 1.8, 6.0], [1.2, 2.0, -0.4], 40, "sine"],
        ]);
        hand(cam, t);
      };
    },
  });

  /* ===== Hof: drei Wege ===== */
  const asphalt = (rx, ry, c = "#54575A") => K.surface(c, { amt: 0.16, n: 16000, size: 1.8, rx, ry });
  S.push({
    id: "hof", bg: "#9DA3A6", env: "platz", envI: 0.6, sun: [3, 8, 6], size: 12,
    build(g) {
      g.add(ground(90, 90, asphalt(26, 26), 0));
      const zs = [-4.3, 0, 4.3], w = mat("#D9D9D4", 0.85);
      for (const z of [-6.45, -2.15, 2.15, 6.45]) g.add(box(9, 0.006, 0.12, w, -0.6, 0.004, z, 0));
      zs.forEach((z, i) => {
        const d = K.canvas(512, 640, (c, W, H) => { c.fillStyle = "#EDEDE8"; c.font = '700 640px "Poppins"'; c.textAlign = "center"; c.fillText(String(i + 1), W / 2, H - 100); });
        const m = ground(1.9, 2.4, new T.MeshStandardMaterial({ map: d, transparent: true, roughness: 0.85 }), 0.008, 5.1, z + 0.55);
        g.add(m);
      });
      const vs = zs.map((z) => { const v = K.van(); v.position.z = z; g.add(v); return v; });
      return (t, cam) => {
        vs.forEach((v, i) => { const q = Math.max(0, t - 0.95 - i * 0.28), d = 4.6 * q * q; v.position.x = -0.7 + d; v.roll(d); });
        path(cam, t, [[0, [5.2, 13.6, 24.6], [0.75, 3.1, 0], 40], [2.7, [4.8, 12.8, 23.8], [0.9, 3.1, 0], 40, "sine"]]);
      };
    },
  });

  /* ===== Weg 1 ===== */
  const street = (g) => {
    g.add(ground(140, 7, asphalt(40, 2), 0, 0, 2.6));
    g.add(box(140, 0.14, 4.4, K.surface("#96938B", { amt: 0.12, n: 12000, rx: 60, ry: 2 }), 0, 0.02, -3.1, 0.02), box(140, 0.16, 0.16, K.surface("#B1AEA7", { amt: 0.1, rx: 60, ry: 1 }), 0, 0.03, -0.92, 0.02));
    for (let i = -26; i < 27; i++) g.add(box(1.4, 0.01, 0.12, mat("#D8D8D2", 0.9), i * 2.6, 0.006, 3.3, 0));
    g.add(ground(140, 10, K.surface("#6F7F52", { amt: 0.16, n: 16000, rx: 40, ry: 4 }), 0, 0, 11));
  };
  S.push({
    id: "tour1", sky: 1, bg: "#C3CBD1", env: "platz", envI: 0.6, sun: [-2.5, 6, 9], size: 9, warm: "#FFE9C9",
    build(g) {
      const A = new T.Group(), B = new T.Group();
      g.add(A, B);
      A.add(ground(70, 50, asphalt(20, 16, "#66686A"), 0));
      A.add(box(40, 6.4, 0.3, K.surface("#B9BCBC", { amt: 0.04, rx: 12, ry: 2 }), 0, 3.2, -5.2, 0), box(40, 0.5, 0.34, mat(DEEP, 0.6), 0, 6.5, -5.2, 0));
      for (let i = 0; i < 40; i++) A.add(box(0.03, 6.2, 0.02, mat("#A2A6A6", 0.7), -20 + i, 3.1, -5.03, 0));
      for (let i = 0; i < 4; i++) {
        const x = -7.6 + i * 5;
        A.add(box(3.5, 3.8, 0.1, mat("#5E6365", 0.7), x, 1.9, -5.0, 0));
        for (let k = 0; k < 9; k++) A.add(box(3.3, 0.38, 0.05, mat("#D5D8D8", 0.55), x, 0.24 + k * 0.415, -4.94, 0.01));
        A.add(box(0.14, 0.9, 0.14, mat("#D2AE2E", 0.6), x - 1.95, 0.45, -4.5, 0.03), box(0.14, 0.9, 0.14, mat("#D2AE2E", 0.6), x + 1.95, 0.45, -4.5, 0.03));
      }
      const v = K.van({ open: true });
      v.setDoors(1);
      v.rotation.y = 0.78;
      v.position.set(1.35, 0, -1.1);
      A.add(v);
      for (let i = 0; i < 12; i++) {
        const p = K.parcel(0.5 + rnd(i) * 0.12, 0.4 + rnd(i + 3) * 0.18, 0.5, i);
        p.position.set(-2.25 + Math.floor(i / 9) * 0.62, 0.655 + Math.floor((i % 9) / 3) * 0.56, -0.56 + (i % 3) * 0.56);
        p.rotation.y = -Math.PI / 2;
        if (i !== 7 && i !== 8) v.add(p);
      }
      v.updateMatrixWorld(true);
      const d1 = K.person({ id: "a" }), load = K.parcel(0.5, 0.36, 0.4, 1);
      A.add(d1, load);
      const st = [0, 1, 2].map((i) => { const p = K.parcel(0.55 + 0.08 * i, 0.42, 0.5, i + 1); p.position.set([0.5, 0.52, 1.15][i], i === 1 ? 0.42 : 0, [2.9, 2.92, 2.6][i]); p.rotation.y = 0.3 + i * 0.12; A.add(p); return p; });
      const sb = blob(1.9, 1.3);
      sb.position.set(0.8, 0.012, 2.8);
      A.add(sb);
      street(B);
      const cols = [["#A8705A", "#5A4038"], ["#D8D2C4", "#6A463A"], ["#8D9A9A", "#45494C"], ["#C2A06A", "#5A4038"], ["#DDD7CB", "#53585B"]], doors = ["#23433D", "#6A2B27", "#22384D", "#23433D", "#4A3A2B"];
      let hx = -28;
      const hs = [];
      for (let i = 0; i < 9; i++) {
        const w = 5.6 + rnd(i + 2) * 1.6, h = 5.1 + rnd(i + 5) * 0.4, h1 = K.house(w, h, cols[i % 5][0], cols[i % 5][1], i, { doorCol: doors[i % 5], door: i % 2 });
        h1.position.set(hx + w / 2, 0.08, -5.2);
        B.add(h1);
        hs.push(hx + w / 2 + h1.doorX);
        hx += w + 0.05;
      }
      const dv = K.van(), d2 = K.person({ id: "a" }), lp = K.parcel(0.5, 0.36, 0.4, 1);
      B.add(dv, d2);
      d2.add(lp);
      const goal = hs[4], cut = say("tour1", 3) - 0.12, put = 2.7;
      const P0 = V(-4.3, 0, 3.6), P1 = v.localToWorld(V(-3.95, 0, 0.28)), slot = v.localToWorld(V(-2.72, 0.66, 0.28)), dir = P1.clone().sub(P0);
      return (t, cam) => {
        const first = t < cut;
        A.visible = first;
        B.visible = !first;
        if (first) {
          const k = clamp(t / put), s = seg(t, put, put + 0.75, "sine"), out = seg(t, put + 0.8, put + 1.2);
          d1.position.lerpVectors(P0, P1, k);
          d1.rotation.y = lerp(Math.atan2(dir.x, dir.z), 0.78 + Math.PI / 2, seg(t, put - 0.8, put));
          k < 1 ? d1.play("m_walk_neutral", (t * dir.length()) / put / 1.32) : d1.play("m_idle_neutral_01", 1 + t - put);
          if (k < 1 && t > put - 0.2) d1.play("m_idle_neutral_01", 1, seg(t, put - 0.2, put));
          d1.updateMatrixWorld(true);
          /* Paket: in den Haenden, dann auf den Ladeboden */
          const c = d1.localToWorld(V(0, 0.94, 0.42)), wr = d1.rotation.y;
          load.position.copy(c.lerp(slot, s));
          load.rotation.y = lerp(wr, 0.78 - Math.PI / 2 + Math.PI * 1, s);
          if (s > 0) d1.turn("Bip01_Spine1", 0, 0, 0.3 * s * (1 - out));
          load.updateMatrixWorld(true);
          const f = V(Math.sin(wr), 0, Math.cos(wr)), si = V(f.z, 0, -f.x);
          for (const [h, q] of [["L", 1], ["R", -1]]) d1.reach(h, load.position.clone().addScaledVector(si, q * 0.28).addScaledVector(f, -0.1).add(V(0, 0.12, 0)), 1 - out, f.clone().addScaledVector(si, -q * 0.12).add(V(0, 0.1, 0)), si.clone().multiplyScalar(-q));
          path(cam, t, [[0, [-7.2, 1.9, 8.6], [-1.15, 2.05, 0.3], 40], [cut, [-6.3, 1.85, 7.6], [-1.25, 1.95, 0.2], 40, "sine"]]);
          hand(cam, t);
          return;
        }
        const u = t - cut, stop = goal - 4.4, q = clamp(u / 0.9), x = stop - 4.5 * Math.pow(1 - q, 2);
        dv.position.set(x, 0, 0.6);
        dv.roll(x);
        const w = clamp((u - 0.45) / 1.75); // steigt hinter dem Wagen aus und geht zur Haustuer
        d2.visible = w > 0;
        d2.position.set(lerp(stop + 1.9, goal, w), 0.1, lerp(-0.9, -3.3, w));
        d2.rotation.y = Math.PI - 0.8 + 0.8 * seg(w, 0.75, 1);
        d2.play("m_walk_neutral", u * 1.45);
        d2.carry(lp, 0.5, 0.36);
        path(cam, u, [[0, [goal - 7.4, 1.9, 13.6], [goal - 4.6, 2.9, -1], 40], [1.0, [goal - 3.4, 1.85, 13.0], [goal - 2.9, 2.85, -1.5], 40, "out"], [2.4, [goal - 0.9, 1.8, 10.6], [goal - 1.3, 2.7, -3], 40, "sine"]]);
        hand(cam, t);
      };
    },
  });

  /* ===== Weg 2 ===== */
  S.push({
    id: "tour2", sky: 1, bg: "#B9C1C6", env: "platz", envI: 0.6, sun: [3, 7, 8], size: 7,
    build(g) {
      const A = new T.Group(), R = new T.Group();
      g.add(A, R);
      street(A);
      let hx = -20;
      for (let i = 0; i < 6; i++) { const w = 6.2 + rnd(i + 2), h = K.house(w, 5.3, ["#D8D2C4", "#A8705A", "#C9C3B4", "#8D9A9A"][i % 4], ["#5A4038", "#45494C"][i % 2], i + 20, { door: (i + 1) % 2, doorCol: "#22384D" }); h.position.set(hx + w / 2, 0.08, -5.2); A.add(h); hx += w + 0.05; }
      const v = K.van();
      v.position.set(-0.6, 0, 0.35);
      A.add(v);
      const a = K.person({ id: "b" }), b = K.person({ id: "c" }), W = 1.75, H = 0.86, D = 0.42;
      const big = K.parcel(W, H, D, 0, { label: false }), etikett = plane(0.78, 0.4, new T.MeshStandardMaterial({ roughness: 0.6, map: K.canvas(1170, 600, (c, w, h) => { c.fillStyle = "#FBFBF9"; c.fillRect(0, 0, w, h); K.logoFit(c, 60, 50, 1050, 260); c.fillStyle = DEEP; c.fillRect(60, 345, w - 120, 7); c.font = '700 130px "Poppins"'; c.textAlign = "left"; c.fillText("Schrank", 60, 510); }) }), 0.28, H * 0.45, D / 2 + 0.006);
      big.add(etikett);
      A.add(big, a, b);
      /* Wohnung */
      R.add(ground(24, 14, mat("#4A3625", 0.9), -0.02));
      R.add(plane(20, 12, K.surface("#C9CCC6", { amt: 0.03, rx: 6, ry: 4 }), 0, 6, -1.4), box(20, 0.14, 0.04, mat("#EDEBE4", 0.5), 0, 0.07, -1.38, 0.008));
      const wood = ["#8C6B49", "#80603F", "#977552"].map((c, i) => K.wood(c, { rx: 4, ry: 0.35, rot: 1, seed: i * 9, rough: 0.45 }));
      for (let r = -10; r < 16; r++) for (let k = -3; k < 4; k++) R.add(box(2.594, 0.03, 0.196, wood[(r * 5 + k * 3 + 90) % 3], k * 2.6 + (Math.abs(r) % 3) * 0.86, -0.015, r * 0.2 + 0.6, 0));
      const pic = box(0.95, 1.25, 0.03, mat("#1E2124", 0.5), 2.35, 2.2, -1.37, 0.005);
      R.add(pic, plane(0.8, 1.1, mat("#8FA69A", 0.8), 2.35, 2.2, -1.35));
      R.add(K.cyl(0.2, 0.15, 0.38, mat("#D9D5CB", 0.7), 2.3, 0.19, -0.9));
      for (let i = 0; i < 34; i++) { const l = K.mesh(new T.SphereGeometry(0.14, 10, 8), mat(["#2F5130", "#3C6239"][i % 2], 0.7), 2.3 + Math.sin(i * 2.4) * (0.1 + 0.2 * rnd(i)), 0.5 + i * 0.026, -0.9 + Math.cos(i * 2.4) * 0.2); l.scale.set(0.35, 1.5, 0.08); l.rotation.set(0.4, i * 2.4, Math.sin(i * 2.4) * -0.7); R.add(l); }
      const oak = K.wood("#CDB48A", { rx: 1, ry: 1, seed: 4, rough: 0.55 }), Wc = 1.6, Hc = 2.05, Dc = 0.58, z = -0.72, parts = [];
      const part = (m, from, rot, d) => { const home = m.position.clone(), p = new T.Group(); p.add(m); m.position.set(0, 0, 0); R.add(p); parts.push({ p, home, from: V(...from), rot, d }); };
      part(box(Wc, 0.08, Dc, oak, 0, 0.05, z, 0.006), [0, 0.05, 0.6], [0, 0, 0], -9);
      part(box(0.04, Hc, Dc, oak, -Wc / 2 + 0.02, Hc / 2, z, 0.005), [-1.0, Hc / 2 + 0.05, -0.3], [0, 0.35, 0.12], -9);
      part(box(0.04, Hc, Dc, oak, Wc / 2 - 0.02, Hc / 2, z, 0.005), [1.35, Hc / 2 + 0.1, -0.2], [0, -0.5, -0.2], 0.0);
      part(box(Wc - 0.05, Hc - 0.1, 0.015, oak, 0, Hc / 2, z - Dc / 2 + 0.02, 0), [0, 3.6, z - Dc / 2 + 0.02], [0, 0, 0], 0.35);
      part(box(Wc - 0.09, 0.03, Dc - 0.05, oak, 0, 0.72, z, 0.004), [0, 0.95, 1.0], [0.25, 0, 0], 0.6);
      part(box(Wc - 0.09, 0.03, Dc - 0.05, oak, 0, 1.55, z, 0.004), [0, 1.75, 1.0], [0.25, 0, 0], 0.85);
      part(box(Wc, 0.04, Dc, oak, 0, Hc + 0.02, z, 0.006), [0, 3.4, z], [0, 0, 0.1], 1.1);
      const doorL = (s) => { const h = new T.Group(); h.position.set((s * Wc) / 2, 0.09, z + Dc / 2 + 0.012); h.add(box(Wc / 2 - 0.005, Hc - 0.08, 0.022, oak, (-s * Wc) / 4, (Hc - 0.08) / 2, 0, 0.004), box(0.018, 0.4, 0.03, mat("#1E2124", 0.4), -s * (Wc / 2 - 0.07), 1.05, 0.022, 0.006)); R.add(h); return h; };
      const dl = doorL(-1), dr = doorL(1);
      const p1 = K.person({ id: "b" }), p2 = K.person({ id: "c" });
      R.add(p1, p2);
      const drill = new T.Group();
      drill.add(box(0.07, 0.09, 0.19, mat("#1E2124", 0.5), 0, 0.02, 0.05, 0.02), box(0.045, 0.15, 0.055, mat(GREEN, 0.5), 0, -0.07, -0.01, 0.015), box(0.07, 0.05, 0.1, mat("#1E2124", 0.6), 0, -0.16, 0, 0.012));
      const bit = K.cyl(0.006, 0.006, 0.1, mat("#B9BDC1", 0.3, { metalness: 0.8 }), 0, 0.02, 0.19, 10);
      bit.rotation.x = Math.PI / 2;
      drill.add(bit);
      R.add(drill);
      const c1 = K.parcel(1.5, 0.14, 0.7, 0);
      c1.position.set(-1.3, 0, 1.35);
      c1.rotation.y = 0.35;
      R.add(c1);
      const fb = blob(2.4, 1.3);
      fb.position.set(0, 0.012, z + 0.1);
      R.add(fb);
      const cut = say("tour2", 2) - 0.12;
      return (t, cam, L, sc) => {
        const first = t < cut;
        A.visible = first;
        R.visible = !first;
        sc.environment = first ? World.env.platz : World.env.wohnung;
        if (first) {
          /* zu zweit tragen: vorn rueckwaerts, hinten vorwaerts */
          const x = -1.1 + t * 0.52, y = 0.62 + 0.012 * Math.sin(t * 7), zz = 2.35, ph = t * 0.62;
          big.position.set(x, y, zz);
          big.rotation.z = 0.02 * Math.sin(t * 3.5);
          a.position.set(x - W / 2 - 0.36, 0, zz);
          a.rotation.y = Math.PI / 2;
          a.play("m_walk_neutral", ph);
          b.position.set(x + W / 2 + 0.36, 0, zz);
          b.rotation.y = -Math.PI / 2;
          b.play("m_walk_neutral", 0.5 - ph);
          for (const [p, s] of [[a, -1], [b, 1]]) {
            p.turn("Bip01_Spine1", 0, 0, 0.12);
            for (const [h, q] of [["L", 1], ["R", -1]]) { const zq = zz + q * s * 0.14; p.reach(h, V(x + s * (W / 2 + 0.04), y + 0.12, zq), 1, V(-s, -0.25, 0), V(-s * 0.2, 1, 0)); }
          }
          path(cam, t, [[0, [-0.9, 1.6, 12.0], [-0.75, 2.35, 0], 40], [cut, [0.7, 1.55, 11.2], [0.55, 2.3, 0], 40, "sine"]]);
          hand(cam, t);
          return;
        }
        const u = t - cut;
        parts.forEach((p) => { const k = seg(u, p.d, p.d + 0.42, "out"); p.p.position.lerpVectors(p.from, p.home, k); p.p.rotation.set(p.rot[0] * (1 - k), p.rot[1] * (1 - k), p.rot[2] * (1 - k)); p.p.visible = u >= p.d; });
        [[dl, -1], [dr, 1]].forEach(([h, s], i) => { const a0 = 1.5 + i * 0.15, q = seg(u, a0, a0 + 0.4, "out"); h.visible = u > a0; h.position.x = (s * Wc) / 2 + s * 0.8 * (1 - q); h.rotation.y = s * 1.75 * (1 - seg(u, a0 + 0.45, a0 + 1.0, "io")); });
        const done = seg(u, 2.35, 2.75), br = Math.sin(u * 40) * 0.003 * (1 - done);
        p1.position.set(-1.22, 0, -0.1);
        p1.rotation.y = lerp(2.2, 0.55, done);
        p2.position.set(1.22, 0, -0.1);
        p2.rotation.y = lerp(-2.2, -0.55, done);
        p1.play("m_idle_neutral_01", 1 + u);
        p2.play("m_idle_neutral_03", 1 + u);
        const hr = V(-0.98, 1.32 + 0.12 * Math.sin(u * 1.8), -0.42);
        if (done < 1) p1.reach("R", hr, 1 - done, V(0.8, 0, -0.6), V(0.5, 0, 0.8));
        p1.reach("L", V(-0.84, 1.62, -0.4), 1 - done, V(0.7, 0.4, -0.6), V(1, 0, 0));
        drill.visible = true;
        const hp = p1.B.Bip01_R_Hand.getWorldPosition(V());
        drill.position.copy(hp).add(done < 0.5 ? V(0.05 + br, 0.0, -0.06) : V(0.02, -0.09, 0.03));
        drill.rotation.set(done * 1.3, lerp(2.2, 0.6, done), 0);
        p2.reach("L", V(0.86, 1.05, -0.38), 1 - done, V(-0.7, 0.2, -0.7), V(-1, 0, 0));
        p2.reach("R", V(0.84, 1.7, -0.42), 1 - done, V(-0.7, 0.4, -0.6), V(-1, 0, 0));
        const up = seg(u, 2.55, 2.95, "out");
        if (up) p2.reach("L", p2.localToWorld(V(0.3, 1.42, 0.34)), up, V(0, 1, 0.1), V(0, 0, 1));
        path(cam, u, [[0, [-1.1, 1.6, 8.0], [0, 1.95, -0.6], 40], [3.7, [0.7, 1.55, 7.3], [0, 1.9, -0.6], 40, "sine"]]);
        hand(cam, t);
      };
    },
  });

  /* ===== Anfrage: Schreibtisch unter dem Handy ===== */
  S.push({
    id: "express", bg: "#6E5238", env: "wohnung", envI: 0.55, sun: [-3.5, 7, -2.5], size: 5,
    build(g) {
      desk(g);
      const cup = K.cyl(0.62, 0.55, 0.9, mat("#F1F1EC", 0.3), -2.05, 0.45, -2.55, 48), cof = K.cyl(0.55, 0.55, 0.02, mat("#2B1A0F", 0.25), -2.05, 0.86, -2.55, 48);
      const rim = K.mesh(new T.TorusGeometry(0.59, 0.035, 12, 48), mat("#F1F1EC", 0.3), -2.05, 0.9, -2.55);
      rim.rotation.x = Math.PI / 2;
      const h = K.mesh(new T.TorusGeometry(0.26, 0.07, 12, 32), mat("#F1F1EC", 0.3), -2.62, 0.45, -2.9);
      h.rotation.y = 0.55;
      g.add(cup, cof, rim, h);
      const pa = K.canvas(900, 1200, (c, w, hh) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, hh); K.logoFit(c, 70, 70, 420, 120); c.fillStyle = "#B5B9B5"; for (let k = 0; k < 12; k++) c.fillRect(70, 300 + k * 66, 380 + rnd(k) * 340, 18); });
      const sh = ground(2.2, 2.95, new T.MeshStandardMaterial({ map: pa, roughness: 0.9 }), 0.012, 2.35, 1.9);
      sh.rotation.z = -0.22;
      g.add(sh);
      const pen = K.cyl(0.05, 0.05, 1.7, mat(GREEN, 0.35), -2.35, 0.06, 2.3, 20);
      pen.rotation.set(Math.PI / 2, 0, 0.35);
      g.add(pen);
      return (t, cam) => path(cam, t, [[0, [0, 11.2, 0.9], [0, 0, 0], 36], [7.7, [0, 10.6, 0.9], [0, 0, 0], 36, "sine"]]);
    },
  });

  /* ===== Buero: Planung ===== */
  S.push({
    id: "plan", bg: "#C9CCC9", env: "wohnung", envI: 0.7, sun: [-4, 6, 7], sunI: 2.0, size: 5,
    build(g) {
      g.add(plane(16, 8, K.surface("#CFD1CC", { amt: 0.03, rx: 5, ry: 3 }), 0, 4, 0), ground(16, 10, K.surface("#5E6466", { amt: 0.12, n: 14000, rx: 6, ry: 4 }), 0, 0, 5), box(16, 0.1, 0.03, mat("#F0EFEA", 0.5), 0, 0.05, 0.015, 0.005));
      const W = 1300, H = 1500, tx = K.canvas(W, H, () => {}), c = tx.userData.c.getContext("2d"), BW = 1.75, BH = 2.02, BY = 1.62, BX = -0.32;
      g.add(box(BW + 0.08, BH + 0.08, 0.04, mat("#8B9094", 0.3, { metalness: 0.6 }), BX, BY, 0.02, 0.01), plane(BW, BH, new T.MeshStandardMaterial({ map: tx, roughness: 0.35 }), BX, BY, 0.043));
      const logo = K.brand.logo, pts = [[190, 860], [330, 720], [470, 700], [600, 560], [760, 600], [900, 430], [1090, 330]], stopI = 3;
      const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = len.reduce((a, b) => a + b);
      const tF = say("plan", 1, 3), tV = say("plan", 1, 5), tR = say("plan", 2), tB = say("plan", 3, 2);
      const rows = [["Fahrer", tF], ["Fahrzeug", tV], ["Route", tR + 0.5], ["Beiladung", tB + 0.5]];
      const draw = (t) => {
        c.fillStyle = "#FAFAF7"; c.fillRect(0, 0, W, H);
        if (logo) c.drawImage(logo, 60, 50, 420, (420 * logo.height) / logo.width);
        c.fillStyle = DEEP; c.font = '700 72px "Poppins"'; c.textAlign = "right"; c.fillText("Tourenplan", W - 60, 122);
        c.save(); c.beginPath(); c.rect(60, 190, W - 120, 740); c.clip();
        c.fillStyle = "#E7EAE4"; c.fillRect(60, 190, W - 120, 740);
        c.fillStyle = "#CFDDC8"; for (const [x, y, r] of [[250, 330, 130], [980, 800, 170], [560, 860, 90]]) { c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0.3, 0, 7); c.fill(); }
        c.strokeStyle = "#BCD0DA"; c.lineWidth = 34; c.beginPath(); c.moveTo(60, 520); c.bezierCurveTo(400, 420, 700, 900, 1300, 640); c.stroke();
        c.strokeStyle = "#FFFFFF"; c.lineWidth = 12;
        for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(60 + i * 150, 190); c.quadraticCurveTo(120 + i * 150 + rnd(i) * 80, 560, 20 + i * 150 + rnd(i + 4) * 160, 930); c.stroke(); c.beginPath(); c.moveTo(60, 230 + i * 95); c.quadraticCurveTo(640, 190 + i * 95 + rnd(i + 7) * 120, 1240, 220 + i * 95); c.stroke(); }
        const line = (k, col, w) => { let r = tot * k; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(...pts[0]); for (let i = 0; i < len.length && r > 0; i++) { const q = Math.min(1, r / len[i]); c.lineTo(lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)); r -= len[i]; } c.stroke(); };
        const k = seg(t, tR - 0.1, tR + 0.9, "io");
        if (k > 0) { line(k, "#FFFFFF", 30); line(k, GREEN, 18); }
        const pin = (p, s, col, txt, dx, dy) => { if (s <= 0) return; c.save(); c.translate(...p); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.restore(); if (s > 0.6) { c.font = '600 44px "Poppins"'; const w = c.measureText(txt).width; c.fillStyle = col; c.fillRect(p[0] + dx - 16, p[1] + dy - 46, w + 32, 62); c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(txt, p[0] + dx, p[1] + dy); } };
        pin(pts[0], 1, DEEP, "Start", 52, 16);
        pin(pts[6], 1, DEEP, "Ziel", -60, -62);
        pin(pts[stopI], K.ease.back(clamp((t - tB) / 0.3)) * (t > tB ? 1 : 0), GREEN, "Beiladung", -60, 100);
        c.restore();
        rows.forEach(([r, s], i) => {
          const x = 60 + (i % 2) * 610, y = 1010 + Math.floor(i / 2) * 220, q = seg(t, s, s + 0.25, "lin");
          c.fillStyle = "#EDEFEA"; c.fillRect(x, y, 570, 180);
          c.fillStyle = DEEP; c.font = '600 66px "Poppins"'; c.textAlign = "left"; c.fillText(r, x + 150, y + 113);
          c.fillStyle = q > 0 ? GREEN : "#C9CCC6"; c.beginPath(); c.arc(x + 78, y + 90, 44, 0, 7); c.fill();
          if (q > 0) { c.strokeStyle = "#fff"; c.lineWidth = 13; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x + 57, y + 91); const a = clamp(q / 0.4), b = clamp((q - 0.4) / 0.6); c.lineTo(x + 57 + 15 * a, y + 91 + 16 * a); if (b > 0) c.lineTo(x + 72 + 28 * b, y + 107 - 33 * b); c.stroke(); }
        });
        tx.needsUpdate = true;
      };
      const toW = (p) => V(BX + (p[0] / W - 0.5) * BW, BY + (0.5 - p[1] / H) * BH, 0.09);
      /* Schreibtisch vorn */
      const dk = K.wood("#B0916A", { rx: 3, ry: 0.5, rot: 1, rough: 0.45 });
      g.add(box(2.6, 0.045, 0.8, dk, 0.2, 0.75, 2.0, 0.008));
      for (const x of [-1.0, 1.4]) g.add(box(0.05, 0.74, 0.7, mat("#1E2124", 0.5), x, 0.37, 2.0, 0.01));
      g.add(box(0.36, 0.012, 0.25, mat("#2A2D30", 0.4), -0.55, 0.782, 2.05, 0.005));
      g.add(K.cyl(0.042, 0.038, 0.1, mat(GREEN, 0.35), 0.05, 0.825, 2.1), box(0.22, 0.02, 0.3, mat("#F4F3EE", 0.8), 0.45, 0.785, 2.05, 0.002), box(0.21, 0.012, 0.3, mat("#E3E8E4", 0.8), 0.47, 0.8, 2.06, 0.002));
      const f = K.person({ id: "f" });
      g.add(f);
      return (t, cam) => {
        draw(t);
        f.position.set(0.86, 0, 0.5);
        f.rotation.y = -2.0 + 0.55 * seg(t, 0.4, 0.9) * (1 - 0) - 0.3;
        f.play("f_sit_table_idle_neutral_01", 0, 1);
        f.play("m_idle_neutral_01", 1 + t * 0.8);
        /* Hand folgt Route und Karten */
        let p = toW([1240, 700]);
        const k = seg(t, tR - 0.1, tR + 0.9, "io");
        let r = tot * k, q = pts[0];
        for (let i = 0; i < len.length && r > 0; i++) { const w = Math.min(1, r / len[i]); q = mix(pts[i], pts[i + 1], w); r -= len[i]; }
        p.lerp(toW([700, 1100]), seg(t, tF - 0.45, tF)).lerp(toW([1180, 1100]), seg(t, tV - 0.25, tV)).lerp(toW(q), seg(t, tR - 0.4, tR - 0.1)).lerp(toW(pts[stopI]), seg(t, tB - 0.35, tB));
        p.add(V(0.1, -0.05, 0.12));
        f.reach("R", p, seg(t, 0.4, tF, "io"), V(-0.6, 0.25, -0.75), V(-0.4, -0.6, 0.3));
        path(cam, t, [[0, [-0.5, 1.6, 7.4], [0.0, 2.15, 0], 38], [6.4, [0.1, 1.6, 6.9], [0.0, 2.08, 0], 38, "sine"]]);
        hand(cam, t);
      };
    },
  });

  /* ===== 8: Tagesbericht ===== */
  const desk = (g) => { for (let i = -9; i < 10; i++) g.add(ground(0.996, 16, K.wood(["#8A6A48", "#94734F", "#806040"][(i + 9) % 3], { rx: 1, ry: 5, seed: i + 20, rough: 0.55 }), 0, i, 0)); };
  const scribble = (c, x, y, w, k, seed) => {
    c.save();
    c.beginPath();
    c.rect(x - 10, y - 60, (w + 20) * k, 100);
    c.clip();
    c.strokeStyle = "#1F3F8F";
    c.lineWidth = 6.5;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(x, y);
    let px = x;
    for (let i = 0; px < x + w; i++) {
      const tall = rnd(i + seed) > 0.72, h = tall ? 40 : 17 + rnd(i + seed + 1) * 9, s = 15 + rnd(i + seed + 2) * 10;
      const gap = rnd(i + seed + 5) > 0.88;
      if (gap) { px += 22; c.moveTo(px, y); }
      c.bezierCurveTo(px + s * 0.3, y - h * 1.3, px + s * 0.8, y - h, px + s * 0.62, y - 4);
      c.quadraticCurveTo(px + s * 0.7, y + 4, px + s, y - 5);
      px += s;
    }
    c.stroke();
    c.restore();
  };
  S.push({
    id: "doku", bg: "#6E5238", env: "wohnung", envI: 0.55, sun: [-3.5, 7, -2.5], size: 3,
    build(g) {
      desk(g);
      const rows = ["Fahrer & Tour", "Stopps", "Kilometer", "Stunden", "Tanken", "Schäden"];
      const W = 1200, H = 1560;
      const tx = K.canvas(W, H, () => {});
      const c = tx.userData.c.getContext("2d");
      const cb = new T.Group();
      cb.add(box(2.36, 0.05, 3.1, mat("#8A5E3B", 0.7), 0, 0.025, 0.06, 0.02));
      const pm = new T.MeshStandardMaterial({ map: tx, roughness: 0.9 });
      const sheet = box(2.14, 0.012, 2.78, mat("#FDFDFB", 0.9), 0, 0.056, 0.12, 0);
      cb.add(sheet, ground(2.14, 2.78, pm, 0.064, 0, 0.12));
      cb.add(box(0.9, 0.09, 0.26, mat("#A9AEB2", 0.3, { metalness: 0.75 }), 0, 0.1, -1.36, 0.035));
      cb.add(box(0.5, 0.1, 0.12, mat("#8E9397", 0.3, { metalness: 0.75 }), 0, 0.13, -1.5, 0.04));
      cb.position.set(0, 0, 0.5);
      cb.rotation.y = 0.045;
      g.add(cb);
      /* Stift */
      const pen = new T.Group();
      const pr = K.cyl(0.032, 0.032, 0.92, mat("#1F3F8F", 0.35), 0, 0.6, 0, 24);
      pen.add(pr, K.cyl(0.032, 0.006, 0.13, mat("#C9CCCF", 0.3, { metalness: 0.6 }), 0, 0.075, 0, 24), K.cyl(0.034, 0.034, 0.1, mat("#C9CCCF", 0.3, { metalness: 0.6 }), 0, 1.08, 0, 24));
      cb.add(pen);
      /* Schluessel und Tankbelege am Rand */
      const rc = plane(0.62, 1.05, K.sign("BELEG", 420, 700, "#F6F5F0", "#55585B", 92, 700), 0, 0, 0);
      rc.rotation.set(-Math.PI / 2, 0, 0.35);
      rc.position.set(-1.62, 0.02, 1.55);
      rc.castShadow = true;
      g.add(rc);
      const T0 = say("doku", 1) - 0.1, DT = 0.62;
      const draw = (t) => {
        c.fillStyle = "#FDFDFB";
        c.fillRect(0, 0, W, H);
        K.logoFit(c, 70, 130, 430, 140);
        c.fillStyle = "#15181B";
        c.textAlign = "right";
        c.font = '700 84px "Poppins"';
        c.fillText("Tagesbericht", W - 70, 250);
        c.fillRect(70, 312, W - 140, 7);
        c.textAlign = "left";
        rows.forEach((r, i) => {
          const y = 440 + i * 134, k = seg(t, T0 + i * DT, T0 + i * DT + 0.24, "lin"), q = seg(t, T0 + i * DT + 0.26, T0 + i * DT + 0.38, "lin");
          c.fillStyle = "#15181B";
          c.font = '600 58px "Poppins"';
          c.fillText(r, 70, y);
          c.fillStyle = "#C9CAC6";
          c.fillRect(70, y + 38, W - 140, 3);
          scribble(c, 650, y, 280, k, i * 40 + 7);
          c.strokeStyle = "#15181B";
          c.lineWidth = 6;
          c.strokeRect(W - 158, y - 66, 84, 84);
          if (q > 0) {
            c.strokeStyle = "#1F3F8F";
            c.lineWidth = 15;
            c.lineCap = c.lineJoin = "round";
            c.beginPath();
            c.moveTo(W - 145, y - 26);
            const a = clamp(q / 0.4), b = clamp((q - 0.4) / 0.6);
            c.lineTo(W - 145 + 28 * a, y - 26 + 30 * a);
            if (b > 0) c.lineTo(W - 117 + 58 * b, y + 4 - 84 * b);
            c.stroke();
          }
        });
        tx.needsUpdate = true;
      };
      const toS = (px, py) => [((px - W / 2) / W) * 2.14, ((py - H / 2) / H) * 2.78 + 0.12];
      return (t, cam) => {
        draw(t);
        const i = clamp(Math.floor((t - T0) / DT), 0, 5), u = t - T0 - i * DT, y = 440 + i * 134;
        const k = seg(u, 0, 0.24, "lin"), q = seg(u, 0.26, 0.38, "lin");
        let P;
        if (u < 0.25) P = toS(650 + 280 * k, y - 10 - 14 * Math.sin(u * 90));
        else P = q < 0.4 ? toS(W - 145 + 70 * q, y - 26 + 75 * q) : toS(W - 117 + 97 * (q - 0.4), y + 4 - 140 * (q - 0.4));
        const off = seg(t, T0 + 6 * DT, T0 + 6 * DT + 0.35, "io"), on = 1 - seg(t, 0, 0.28, "out");
        pen.position.set(P[0] + off * 0.9 + on, 0.065 + (u > 0.24 && u < 0.27 ? 0.05 : 0) + off * 0.2 + on * 0.3, P[1] + off * 1.2 + on);
        pen.rotation.set(0.55, 0, -0.75);
        path(cam, t, [
          [0, [0.05, 8.6, 1.2], [0.05, 0, -0.1], 36],
          [6.7, [0.05, 7.6, 1.1], [0.05, 0, -0.1], 36, "sine"],
        ]);
      };
    },
  });


  /* ===== Fahrzeug-Check ===== */
  S.push({
    id: "check", bg: "#A9ADAC", env: "lager", envI: 0.8, sun: [4, 9, 8], sunI: 2.0, size: 8,
    build(g) {
      hall(g);
      g.add(box(60, 1.3, 0.04, mat("#3E5452", 0.7), 0, 0.65, -6.94, 0));
            for (let i = 0; i < 9; i++) { const h = 0.4 + rnd(i) * 0.6;  }
      g.add(box(1.4, 1.0, 0.6, mat("#A3352A", 0.4), 3.4, 0.55, -5.6, 0.02));
      for (let i = 0; i < 4; i++) g.add(box(1.25, 0.02, 0.02, mat("#D5D8D4", 0.4), 3.4, 0.25 + i * 0.22, -5.29, 0));
      const lift = new T.Group(), v = K.van(), yel = mat("#C79A22", 0.45, { metalness: 0.2 });
      v.blob.visible = false;
      lift.add(v);
      lift.add(box(0.26, 0.1, 2.3, yel, -1.0, 0.24, -0.1, 0.02), box(0.26, 0.1, 2.3, yel, 1.1, 0.24, -0.1, 0.02), box(2.4, 0.14, 0.2, yel, 0.05, 0.22, -1.25, 0.02));
      g.add(lift, box(0.42, 4.3, 0.34, yel, 0, 2.15, -1.5, 0.03), box(2.9, 0.1, 0.6, yel, 0, 0.05, -1.5, 0.02), blob(7, 3.6));
      const m = K.person({ id: "d" });
      g.add(m);
      const lamp = new T.Group();
      lamp.add(box(0.035, 0.22, 0.035, mat("#1E2124", 0.5), 0, 0, 0, 0.015), box(0.03, 0.13, 0.037, new T.MeshStandardMaterial({ color: "#fff", emissive: "#FFF6DD", emissiveIntensity: 1.6 }), 0, 0.05, 0.003, 0.012));
      const cl = new T.Group();
      cl.add(box(0.24, 0.32, 0.012, mat("#6B4E37", 0.7), 0, 0, 0, 0.005), box(0.21, 0.28, 0.006, mat("#FDFDFB", 0.9), 0, -0.01, 0.009, 0), box(0.09, 0.03, 0.02, mat("#A9AEB2", 0.3, { metalness: 0.7 }), 0, 0.15, 0.01, 0.005));
      const spot = new T.PointLight("#FFF0CC", 2.6, 3.0, 1.6);
      g.add(lamp, cl, spot);
      return (t, cam) => {
        lift.position.y = lerp(1.1, 1.72, seg(t, 0, 1.1, "out"));
        const w = seg(t, 0.2, 2.3, "sine"), st = seg(t, 2.0, 2.3), x = lerp(1.9, 0.35, w);
        m.position.set(x, 0, 0.45);
        m.rotation.y = lerp(-Math.PI / 2 + 0.25, -0.5, st);
        m.play("m_walk_neutral", 1.25 * w);
        m.play("m_idle_neutral_01", 1 + t, st);
        m.turn("Bip01_Head", 0, 0, -0.35);
        const h = m.localToWorld(V(-0.24, 1.82 + 0.03 * Math.sin(t * 3), 0.34));
        m.reach("R", h, 1, V(0, 1, 0.15), m.localToWorld(V(1, 0, 0)).sub(m.position));
        lamp.position.copy(m.B.Bip01_R_Hand.getWorldPosition(V())).add(V(0, 0.17, 0.02));
        spot.position.copy(lamp.position).add(V(0, 0.1, 0.2));
        const c = m.localToWorld(V(0.16, 1.16, 0.34)), f = V(0, 0, 1).transformDirection(m.matrixWorld);
        m.reach("L", m.localToWorld(V(0.27, 1.06, 0.27)), 1, m.localToWorld(V(-0.5, 0.1, 0.6)).sub(m.position), V(0, 1, 0));
        cl.position.copy(c);
        cl.lookAt(c.clone().sub(f).add(V(0, 0.9, 0)));
        path(cam, t, [[0, [2.6, 1.4, 14.6], [-0.5, 3.3, -0.6], 40], [4, [1.5, 1.35, 13.4], [-0.45, 3.15, -0.6], 40, "sine"]]);
        hand(cam, t);
      };
    },
  });

  /* ===== Ordner fuer den Steuerberater ===== */
  S.push({
    id: "steuer", bg: "#8C6B49", env: "wohnung", envI: 0.6, sun: [-3.5, 7, -2.5], size: 3.4,
    build(g) {
      desk(g);
      const F = new T.Group();
      g.add(F);
      const cov = mat("#0F3B34", 0.5);
      F.add(box(2.3, 0.05, 2.9, cov, 0, 0.03, 0, 0.012), box(0.05, 0.42, 2.9, cov, -1.15, 0.22, 0, 0.012));
      const lid = new T.Group();
      lid.position.set(-1.15, 0.42, 0);
      F.add(lid);
      lid.add(box(2.3, 0.05, 2.9, cov, 1.15, 0, 0, 0.012));
      const lbl = K.canvas(1100, 700, (c, w, h) => { c.fillStyle = "#FBFBF9"; c.fillRect(0, 0, w, h); K.logoFit(c, 80, 60, w - 160, 250); c.fillStyle = DEEP; c.fillRect(80, 360, w - 160, 7); c.font = '700 112px "Poppins"'; c.textAlign = "center"; c.fillText("Steuerberater", w / 2, 540); });
      lid.add(ground(1.6, 1.02, new T.MeshStandardMaterial({ map: lbl, roughness: 0.8 }), 0.028, 1.18, -0.35));
      for (const z of [-0.4, 0.4]) F.add(K.mesh(new T.TorusGeometry(0.15, 0.016, 12, 40), mat("#B9BDC1", 0.3, { metalness: 0.75 }), -0.88, 0.17, z));
      const at = [say("steuer", 0, 2), say("steuer", 0, 3), say("steuer", 1, 1)];
      const sh = ["Rechnungen", "Belege", "Stunden"].map((n, i) => {
        const m = K.canvas(900, 1200, (c, w, h) => {
          c.fillStyle = ["#FFFFFF", "#F7F3E6", "#F1F5F1"][i]; c.fillRect(0, 0, w, h);
          K.logoFit(c, 70, 60, 330, 90);
          c.fillStyle = DEEP; c.font = '700 116px "Poppins"'; c.fillText(n, 70, 300); c.fillRect(70, 345, w - 140, 7);
          c.fillStyle = "#B5B9B5";
          for (let k = 0; k < 8; k++) { const y = 430 + k * 82; c.fillRect(70, y, 300 + rnd(k + i * 9) * 190, 20); c.fillRect(w - 240, y, 170, 20); }
        });
        const p = new T.Group();
        p.add(box(1.86, 0.012, 2.48, mat("#FFFFFF", 0.9), 0, 0, 0, 0), ground(1.86, 2.48, new T.MeshStandardMaterial({ map: m, roughness: 0.9 }), 0.0075));
        g.add(p);
        return p;
      });
      const close = say("steuer", 1, 2) + 0.35, go = 4.75;
      return (t, cam) => {
        const slide = seg(t, go, go + 0.5, "in") * 7;
        F.position.set(slide, 0, 0.55);
        sh.forEach((p, i) => { const k = seg(t, at[i] - 0.25, at[i] + 0.2, "out"); p.position.set(lerp([-3.6, 3.8, -3.2][i], 0.12, k) + slide, lerp(0.9, 0.09 + i * 0.03, k), lerp([-1.2, 0.5, 3.4][i], 0.55, k)); p.rotation.y = lerp([0.8, -0.7, 0.6][i], [0.02, -0.025, 0.01][i], k); });
        lid.rotation.z = lerp(2.9, 0, seg(t, close, close + 0.5, "io"));
        path(cam, t, [[0, [0, 9.0, 1.7], [0, 0, -0.1], 36], [5.4, [0, 8.3, 1.6], [0, 0, -0.1], 36, "sine"]]);
      };
    },
  });

  /* ===== Es klingelt, die Tuer geht auf ===== */
  S.push({
    id: "ende", bg: "#CFC4AE", env: "platz", envI: 0.55, sun: [4.5, 7, 6], size: 5,
    build(g) {
      const { btn, D } = facade(g), p = K.person({ id: "a" }), pk = K.parcel(0.42, 0.3, 0.32, 1), k = K.person({ id: "f" });
      g.add(p, k);
      p.add(pk);
      const w1 = say("ende", 1, 2);
      return (t, cam) => {
        const press = seg(t, w1 - 0.1, w1) - seg(t, w1 + 0.15, w1 + 0.25), r = seg(t, w1 - 0.6, w1 - 0.1) * (1 - seg(t, w1 + 0.25, w1 + 0.6));
        p.position.set(0.58, 0.18, 0.74);
        p.rotation.y = Math.PI + lerp(-0.25, 0.3, seg(t, w1 + 0.2, w1 + 0.6));
        p.play("m_idle_neutral_01", 1 + t * 0.6);
        ring(p, pk, press, r);
        btn.position.z = 0.045 - press * 0.01;
        const o = seg(t, w1 + 0.3, w1 + 0.95, "io");
        D.rotation.y = o * 1.35;
        k.visible = o > 0.02;
        k.position.set(-0.2, 0.18, -0.62 + 0.18 * o);
        k.rotation.y = 0.42;
        k.play("m_idle_neutral_01", 2 + t);
        path(cam, t, [[0, [-0.9, 1.9, 5.8], [0.24, 2.0, 0.2], 40], [3.6, [-1.3, 1.85, 5.0], [0.2, 1.95, 0.2], 40, "sine"]]);
        hand(cam, t);
      };
    },
  });

  /* ===== Renderer ===== */
  const Korn = {
    uniforms: { tDiffuse: { value: null }, s: { value: 0 } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse;uniform float s;varying vec2 v;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.3,.59,.11));
        c=mix(vec3(l),c,.94);c=mix(c,c*c*(3.-2.*c),.22);
        vec2 d=v-.5;c*=1.-.17*smoothstep(.12,.62,dot(d,d)*1.25);
        c+=(h(floor(v*vec2(1080.,1920.)/1.5)+s*7.)-.5)*.028*(1.-.5*l);gl_FragColor=vec4(c,1.);}`,
  };
  window.World = {
    env: {},
    async init(canvas) {
      const W = 1080, H = 1920;
      K.brand.accent = GREEN;
      await Promise.all(["700 100px", "600 100px"].map((f) => document.fonts.load(f + ' "Poppins"')));
      K.brand.logo = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "assets/marke/logo-hell.png"; });
      K.initBrand();
      await Promise.all([K.initVan(), K.initPeople(["a", "b", "c", "d", "f"])]);
      const r = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
      r.setPixelRatio(1);
      r.setSize(W, H, false);
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFShadowMap;
      r.toneMapping = T.NeutralToneMapping;
      r.toneMappingExposure = 0.98;
      const pm = new T.PMREMGenerator(r), HL = new T.RGBELoader();
      await Promise.all([["platz", "potsdamer_platz_1k"], ["lager", "empty_warehouse_01_1k"], ["wohnung", "lebombo_1k"]].map(async ([k, f]) => { const t = await HL.loadAsync(`assets/licht/${f}.hdr`); t.mapping = T.EquirectangularReflectionMapping; this.env[k] = pm.fromEquirectangular(t).texture; }));
      const cam = new T.PerspectiveCamera(40, W / H, 0.05, 400);
      const st = Stations.map((s) => {
        const scene = new T.Scene(), g = new T.Group();
        let [a, b] = PLAN.scenes[s.id];
        if (s.id === "express") b += 1.32; // Tisch bleibt, bis der gruene Wischer ihn verdeckt

        scene.background = s.sky ? K.canvas(8, 1024, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#7FA0BF"); q.addColorStop(0.45, "#C6D3DC"); q.addColorStop(1, "#E4E2DA"); c.fillStyle = q; c.fillRect(0, 0, w, h); }) : new T.Color(s.bg);
        scene.environment = this.env[s.env];
        scene.environmentIntensity = s.envI;
        const hemi = new T.HemisphereLight("#FFFFFF", "#A39A8C", 0.62), sun = new T.DirectionalLight(s.warm || "#FFF6E8", s.sunI || 2.6);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        sun.shadow.radius = 5;
        sun.shadow.bias = -0.0004;
        sun.shadow.normalBias = 0.025;
        const c = sun.shadow.camera;
        c.left = c.bottom = -s.size;
        c.right = c.top = s.size;
        c.far = 60;
        scene.add(hemi, sun, sun.target, g);
        return { ...s, a, b, scene, light: sun, up: s.build(g) };
      });
      const comp = new T.EffectComposer(r, new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }));
      const ao = new T.N8AOPass(st[0].scene, cam, W, H);
      Object.assign(ao.configuration, { gammaCorrection: false, aoRadius: 0.5, distanceFalloff: 0.6, intensity: 2.8, halfRes: true, accumulate: false });
      ao.setQualityMode("Medium");
      ao.configuration.transparencyAware = false;
      ao.beautyRenderTarget.samples = 4;
      const korn = new T.ShaderPass(Korn);
      comp.addPass(ao);
      comp.addPass(new T.OutputPass());
      comp.addPass(korn);
      const fwd = new T.Vector3();
      let last = -1;
      this.render = (t) => {
        const s = st.find((q) => t >= q.a - 1e-4 && t < q.b - 1e-4);
        if (!s || Math.abs(t - last) < 1e-6) return; // verdeckte Szenen und gleiche Bilder nicht berechnen
        last = t;
        s.up(t - s.a, cam, s.light, s.scene);
        cam.updateMatrixWorld();
        cam.getWorldDirection(fwd);
        const d = s.size * 0.9 < cam.position.y ? cam.position.y : s.size * 0.75;
        const tx = cam.position.x + fwd.x * d, tz = cam.position.z + fwd.z * d, step = (s.size * 2) / 2048, q = (v) => Math.round(v / step) * step;
        s.light.target.position.set(q(tx), 0, q(tz));
        s.light.position.set(q(tx) + s.sun[0] * 2, s.sun[1] * 2, q(tz) + s.sun[2] * 2);
        ao.scene = s.scene;
        korn.uniforms.s.value = Math.round(t * 30) % 97;
        comp.render(0);
      };
    },
  };
})();
