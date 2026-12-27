/* Die Stationen. Jede Station: { a, b, bg, sun, build(group) -> update(t lokal, cam, light) } */
(function () {
  const T = window.THREE, K = window.Kit;
  const { seg, lerp, clamp, rnd, path, box, mat, plane, ground, blob } = K;
  const V = (T1, T2, T3) => new T.Vector3(T1, T2, T3);
  const lm = {}; // gemeinsames Logo-Material

  /* ===== 1 & 10: Haustuer ===== */
  const facade = (g) => {
    const wall = K.surface("#D9C7A8", { amt: 0.07, n: 14000, size: 2, rx: 3, ry: 3 });
    g.add(plane(14, 9, wall, 0, 4.5, 0));
    g.add(box(14, 0.5, 0.08, mat("#8B8780", 0.95), 0, 0.25, 0.02, 0));
    const pav = K.surface("#A7A49D", { amt: 0.08, rx: 6, ry: 3 });
    g.add(ground(14, 9, pav, 0, 0, 4.5));
    for (let i = -9; i < 10; i++) g.add(box(0.015, 0.002, 9, mat("#87847D", 1), i * 0.75, 0.001, 4.5, 0));
    for (let i = 0; i < 9; i++) g.add(box(14, 0.002, 0.015, mat("#87847D", 1), 0, 0.001, 0.75 + i * 0.75, 0));
    const fr = mat("#F5F2EA", 0.6), dr = mat("#1F4E46", 0.42), dk = mat("#183E38", 0.5);
    g.add(box(1.5, 2.5, 0.16, fr, 0, 1.4, 0.02, 0.02));
    g.add(box(1.22, 2.2, 0.16, dr, 0, 1.28, 0.05, 0.01));
    for (const [y, h] of [[0.72, 0.8], [1.78, 0.95]]) for (const s of [-1, 1]) {
      g.add(box(0.46, h, 0.02, dk, s * 0.28, y, 0.132, 0.01));
      g.add(box(0.38, h - 0.08, 0.03, dr, s * 0.28, y, 0.137, 0.012));
    }
    const brass = mat("#C49A45", 0.32, { metalness: 0.75 });
    g.add(box(0.045, 0.28, 0.03, brass, 0.52, 1.22, 0.15, 0.015));
    const kn = K.cyl(0.022, 0.022, 0.16, brass, 0.47, 1.26, 0.2, 20);
    kn.rotation.z = Math.PI / 2;
    g.add(kn);
    g.add(box(0.36, 0.06, 0.02, brass, 0, 1.24, 0.15, 0.01));
    g.add(box(1.9, 0.18, 1.0, K.surface("#B7B3AA", { amt: 0.07, rx: 1, ry: 1 }), 0, 0.09, 0.5, 0.015));
    g.add(box(1.0, 0.025, 0.55, mat("#5B4632", 1), 0, 0.193, 0.5, 0.01));
    /* Klingel */
    g.add(box(0.2, 0.34, 0.035, mat("#E3E3DF", 0.35, { metalness: 0.5 }), 1.06, 1.42, 0.02, 0.012));
    const btn = K.cyl(0.052, 0.052, 0.03, new T.MeshStandardMaterial({ color: K.brand.accent, roughness: 0.4 }), 1.06, 1.36, 0.045, 40);
    btn.rotation.x = Math.PI / 2;
    g.add(btn);
    g.add(box(0.14, 0.055, 0.01, mat("#FFFFFF", 0.5), 1.06, 1.5, 0.041, 0.004));
    /* Lampe, Pflanze */
    g.add(box(0.16, 0.24, 0.14, mat("#24272A", 0.6), -1.06, 2.0, 0.08, 0.02));
    g.add(box(0.11, 0.15, 0.1, mat("#FFF1CF", 0.4), -1.06, 1.97, 0.105, 0.01));
    g.add(K.cyl(0.22, 0.16, 0.38, mat("#A65A3A", 0.9), -1.3, 0.19, 0.42));
    for (let i = 0; i < 7; i++) {
      const s = K.mesh(new T.IcosahedronGeometry(0.17 + rnd(i) * 0.05, 3), mat(["#4E7B45", "#5E8C4A"][i % 2], 0.95), -1.3 + (rnd(i + 3) - 0.5) * 0.22, 0.5 + i * 0.11, 0.42 + (rnd(i + 5) - 0.5) * 0.2);
      s.scale.setScalar(1 - i * 0.07);
      g.add(s);
    }
    g.add(blob(0.8, 0.8));
    g.children[g.children.length - 1].position.set(-1.3, 0.012, 0.42);
    return btn;
  };

  const S = (window.Stations = []);

  S.push({
    a: 0, b: 3, bg: "#D9C7A8", sun: [4.5, 6, 6], size: 5,
    build(g) {
      facade(g);
      return (t, cam) =>
        path(cam, t, [
          [0, [-0.5, 1.8, 8.2], [0.02, 2.2, 0], 38],
          [2.3, [-0.1, 1.75, 7.6], [0.1, 2.15, 0], 38, "sine"],
          [3.0, [1.06, 1.36, 0.1], [1.06, 1.36, 0], 34, "in"],
        ]);
    },
  });

  /* ===== 2: Lager ===== */
  S.push({
    a: 3, b: 7.5, bg: "#C9CFC9", sun: [-4, 8, 6], size: 8,
    build(g) {
      g.add(ground(40, 24, K.surface("#A9ABA6", { amt: 0.05, rx: 8, ry: 5 }), 0));
      g.add(plane(40, 14, mat("#C9CFC9", 0.95), 0, 7, -5));
      g.add(box(40, 0.02, 0.12, mat("#E8C233", 0.8), 0, 0.005, 1.6, 0), box(40, 0.02, 0.12, mat("#E8C233", 0.8), 0, 0.005, -1.7, 0));
      /* Regale */
      const blue = mat("#2D5673", 0.6), beam = mat("#D8792B", 0.6);
      for (let r = 0; r < 7; r++) {
        const x = -9 + r * 3;
        g.add(box(0.1, 4.0, 0.1, blue, x - 1.5, 2.0, -3.4, 0.01), box(0.1, 4.0, 0.1, blue, x - 1.5, 2.0, -4.4, 0.01));
        for (let l = 0; l < 3; l++) {
          const y = 0.35 + l * 1.3;
          g.add(box(3, 0.12, 0.06, beam, x, y, -3.4, 0.01), box(3, 0.05, 1.0, mat("#8E8A80", 0.9), x, y + 0.05, -3.9, 0));
          let px = x - 1.35;
          for (let k = 0; px < x + 1.0; k++) {
            const i = r * 31 + l * 7 + k, w = 0.4 + rnd(i) * 0.35, h = 0.35 + rnd(i + 2) * 0.55;
            const p = K.parcel(w, h, 0.6, i);
            p.position.set(px + w / 2, y + 0.08, -3.75);
            p.rotation.y = (rnd(i + 4) - 0.5) * 0.12;
            if (rnd(i + 8) > 0.12) g.add(p);
            px += w + 0.06;
          }
        }
      }
      /* Foerderband */
      const steel = mat("#7C8286", 0.45, { metalness: 0.4 });
      g.add(box(24, 0.07, 0.95, mat("#2A2C2E", 0.85), 0, 0.82, 0, 0));
      g.add(box(24, 0.17, 0.07, steel, 0, 0.82, 0.52, 0.02), box(24, 0.17, 0.07, steel, 0, 0.82, -0.52, 0.02));
      for (let i = -8; i < 9; i++) for (const z of [0.46, -0.46]) g.add(box(0.08, 0.75, 0.08, steel, i * 1.5, 0.38, z, 0.01));
      g.add(blob(26, 2.4));
      const ribs = new T.Group();
      for (let i = 0; i < 80; i++) ribs.add(box(0.02, 0.006, 0.93, mat("#3A3D40", 0.8), -12 + i * 0.3, 0.857, 0, 0));
      g.add(ribs);
      const ps = [];
      for (let i = 0; i < 12; i++) {
        const w = 0.48 + rnd(i * 3) * 0.2, h = 0.34 + rnd(i * 3 + 1) * 0.26;
        const p = K.parcel(i === 5 ? 0.62 : w, i === 5 ? 0.46 : h, 0.52, i, { ok: true });
        p.position.set(0, 0.86, 0);
        g.add(p);
        ps.push(p);
      }
      const p1 = K.person({ skin: "#C98F68" });
      p1.position.set(0.15, 0, -1.02);
      g.add(p1);
      const p2 = K.person({ skin: "#8A5A3C", hair: "#120C09" });
      p2.position.set(2.5, 0, -1.05);
      p2.rotation.y = -0.35;
      g.add(p2);
      /* Handscanner */
      const sc = new T.Group();
      sc.add(box(0.07, 0.07, 0.17, mat("#1E2124", 0.6), 0, 0, 0.04, 0.02), box(0.045, 0.14, 0.05, mat("#1E2124", 0.6), 0, -0.08, 0, 0.015));
      sc.position.set(0, -0.3, 0.02);
      sc.rotation.x = 1.0;
      p1.arms[1].el.add(sc);
      const cone = new T.Mesh(new T.PlaneGeometry(0.42, 0.012), new T.MeshBasicMaterial({ color: "#E3171B", toneMapped: false }));
      g.add(cone);
      const v = 0.95, gap = 1.12, scanX = 0;
      return (t, cam) => {
        ps.forEach((p, i) => {
          const x = (i - 5) * gap * -1 + v * (t - 0.75);
          p.position.x = x;
          const k = clamp((x - 0.08) / 0.1);
          p.ok.scale.setScalar(Math.max(0.001, K.ease.back(k)));
        });
        ribs.position.x = (v * t) % 0.3;
        const near = ps.reduce((m, p) => Math.min(m, Math.abs(p.position.x - scanX - 0.0)), 9);
        const s = clamp(1 - near / 0.35);
        p1.pose([0.55, 0.05, 0.75], [0.75 + 0.15 * s, -0.05, 0.75]);
        p1.head.rotation.x = 0.28;
        p2.pose([0.75 + 0.1 * Math.sin(t * 3), 0.05, 0.8], [0.75 + 0.1 * Math.sin(t * 3 + 1.5), 0.05, 0.8]);
        p2.head.rotation.x = 0.3;
        const hit = ps.find((p) => Math.abs(p.position.x - scanX) < 0.2);
        cone.visible = !!hit && t > 0.3;
        cone.position.set(scanX + 0.02, 1.06, 0.268);
        path(cam, t, [
          [0, [-0.62, 1.12, 0.62], [-0.6, 1.08, 0], 40],
          [0.35, [-0.3, 1.14, 0.95], [-0.28, 1.1, 0], 40, "sine"],
          [2.1, [1.1, 2.1, 8.0], [0.75, 2.2, -0.4], 40, "io"],
          [4.5, [2.2, 2.3, 8.6], [1.3, 2.25, -0.4], 40, "sine"],
        ]);
      };
    },
  });

  /* ===== 3: Hof von oben ===== */
  S.push({
    a: 7.5, b: 10.2, bg: "#D8D6CF", sun: [5, 12, -3], size: 10,
    build(g) {
      g.add(ground(40, 40, K.surface("#6C7074", { amt: 0.09, n: 9000, rx: 6, ry: 6 }), 0));
      const hall = K.surface("#D8D6CF", { amt: 0.03, rx: 4, ry: 2 });
      g.add(box(40, 0.3, 14, hall, 0, 0.15, -10.9, 0));
      g.add(box(40, 0.32, 0.22, mat("#E8C233", 0.8), 0, 0.15, -3.95, 0));
      const lanes = [-3.15, 0, 3.15];
      lanes.forEach((x, i) => {
        const d = K.canvas(512, 700, (c, w, h) => {
          c.clearRect(0, 0, w, h);
          c.fillStyle = "#15181B";
          c.font = '800 760px "Barlow Condensed"';
          c.textAlign = "center";
          c.textBaseline = "alphabetic";
          c.fillText(String(i + 1), w / 2, h - 70);
        });
        const m = ground(1.25, 1.7, new T.MeshStandardMaterial({ map: d, transparent: true, roughness: 0.9 }), 0.306, x - 0.75, -5.75);
        g.add(m);
      });
      for (const x of [-4.72, -1.575, 1.575, 4.72]) g.add(box(0.12, 0.012, 13, mat("#F1F1EC", 0.9), x, 0.006, 2.6, 0));
      const vs = lanes.map((x, i) => {
        const v = i === 2 ? K.car({ logoMat: lm.m }) : K.van({ logoMat: lm.m });
        v.rotation.y = -Math.PI / 2;
        g.add(v);
        if (i < 2) {
          /* Logo auf dem Dach, damit es von oben lesbar ist */
          const r = plane(2.7, 1.18, lm.m, -1.0, 2.632, 0);
          r.rotation.x = -Math.PI / 2;
          v.add(r);
        } else {
          const r = plane(1.7, 0.75, lm.m, -0.72, 1.486, 0);
          r.rotation.x = -Math.PI / 2;
          v.add(r);
        }
        return v;
      });
      const men = [[0, -4.4], [1, -4.5], [1, -4.5, 1], [2, -4.5]].map(([l, z, b], i) => {
        const p = K.person({ skin: ["#D9A47F", "#8A5A3C", "#C98F68", "#E0B08C"][i] });
        p.position.set(lanes[l] + (b ? 1.35 : 0.8), 0.3, z - (b ? 0.95 : 0.1));
        g.add(p);
        p.pose([0.9, 0, 0.5], [0.9, 0, 0.5]);
        return p;
      });
      const ps = [];
      for (let i = 0; i < 9; i++) {
        const p = K.parcel(0.6 + rnd(i) * 0.12, 0.45, 0.5 + rnd(i + 4) * 0.06, i, { label: false });
        p.l = i % 3;
        p.d = 0.2 + i * 0.09;
        p.z = -4.75 - Math.floor(i / 3) * 0.66;
        g.add(p);
        ps.push(p);
      }
      return (t, cam) => {
        ps.forEach((p) => {
          const k = seg(t, p.d, p.d + 0.62, "io");
          p.position.set(lanes[p.l] + 0.12 * (1 - k), 0.35, lerp(p.z, p.l === 2 ? -2.0 : -2.0, k));
          p.position.y = 0.35 + 0.4 * seg(t, p.d + 0.45, p.d + 0.7);
          p.rotation.y = lerp((rnd(p.d * 50) - 0.5) * 0.3, 0, k);
          p.visible = k < 0.995;
        });
        vs.forEach((v, i) => {
          const q = clamp((t - 1.55 - i * 0.14) / 1.15), dz = 9 * q * q;
          v.position.set(lanes[i], 0, (i === 2 ? -0.9 : -0.35) + dz);
          v.roll(dz);
          if (v.setDoors) v.setDoors(1 - seg(t, 1.15 + i * 0.1, 1.5 + i * 0.1));
        });
        path(cam, t, [
          [0, [0, 30, -1.9], [0, 0, -1.92], 34],
          [1.5, [0, 27, -1.9], [0, 0, -1.92], 34, "out"],
          [2.7, [0, 26.4, -1.9], [0, 0, -1.92], 34, "sine"],
        ]);
      };
    },
  });

  /* ===== 4: feste Tour, ein Fahrer ===== */
  const street = (g, o = {}) => {
    g.add(ground(120, 7, K.surface(o.road || "#63676A", { amt: 0.09, rx: 30, ry: 2 }), 0, 0, 2.6));
    g.add(box(120, 0.14, 4.4, K.surface("#B4B0A7", { amt: 0.06, rx: 40, ry: 2 }), 0, 0.02, -3.1, 0.02));
    g.add(box(120, 0.16, 0.16, mat("#D5D2CA", 0.9), 0, 0.03, -0.92, 0.03));
    for (let i = -24; i < 25; i++) g.add(box(1.4, 0.01, 0.12, mat("#EDEDE8", 0.9), i * 2.6, 0.006, 3.3, 0));
    g.add(ground(120, 10, mat("#A9B58C", 1), 0.0, 0, 11));
  };
  S.push({
    a: 10.2, b: 15, bg: "#F0D9A8", sun: [-2.5, 6, 9], size: 9, warm: "#FFE3B0",
    build(g) {
      /* A: Beladen am Morgen */
      const A = new T.Group(), B = new T.Group();
      g.add(A, B);
      A.add(ground(60, 40, K.surface("#8B8982", { amt: 0.08, rx: 10, ry: 8 }), 0));
      A.add(box(30, 5.6, 0.3, K.surface("#DDD3BE", { amt: 0.04, rx: 6, ry: 1 }), 0, 2.8, -5, 0));
      for (let i = 0; i < 3; i++) {
        const x = -6.6 + i * 5.4;
        A.add(box(3.3, 3.5, 0.1, mat("#77736A", 0.8), x, 1.75, -4.82, 0));
        for (let k = 0; k < 8; k++) A.add(box(3.1, 0.38, 0.06, mat("#9C978B", 0.7), x, 0.3 + k * 0.42, -4.75, 0.01));
      }
      const v = K.van({ logoMat: lm.m });
      v.setDoors(1);
      v.rotation.y = 0.72;
      v.position.set(1.05, 0, -0.9);
      A.add(v);
      for (let i = 0; i < 9; i++) {
        const p = K.parcel(0.52 + rnd(i) * 0.16, 0.42 + rnd(i + 3) * 0.2, 0.5, i, { label: true });
        p.position.set(-2.2 + (i % 2) * 0.62, 0.66 + Math.floor(i / 3) * 0.56, -0.58 + (i % 3) * 0.58);
        p.rotation.y = -Math.PI / 2;
        v.add(p);
      }
      const d1 = K.person({ skin: "#D9A47F" });
      A.add(d1);
      const load = K.parcel(0.55, 0.42, 0.42, 1);
      d1.hold(load);
      const st = [2, 0].map((y, i) => {
        const p = K.parcel(0.6, 0.45, 0.5, i + 1);
        p.position.set(0.75, i ? 0.45 : 0, 2.7);
        p.rotation.y = 0.3 + i * 0.1;
        A.add(p);
        return p;
      });
      const sb = blob(1.3, 1.1);
      sb.position.set(0.75, 0.012, 2.7);
      A.add(sb);
      /* B: Strasse */
      street(B);
      const cols = [["#C9785A", "#6B4A3E"], ["#E9E1CF", "#7A4A3A"], ["#8FA7A6", "#4A4E52"], ["#D9B36A", "#6B4A3E"], ["#EDE6DA", "#5A5F63"]];
      const doors = ["#2F5D50", "#7A2E2A", "#24425C", "#2F5D50", "#5B4632"];
      let hx = -26;
      const hs = [];
      for (let i = 0; i < 9; i++) {
        const w = 5.6 + rnd(i + 2) * 1.6, h = 5.1 + rnd(i + 5) * 0.4;
        const h1 = K.house(w, h, cols[i % 5][0], cols[i % 5][1], i, { doorCol: doors[i % 5], door: i % 2 });
        h1.position.set(hx + w / 2, 0.08, -5.2);
        B.add(h1);
        hs.push({ x: hx + w / 2 + h1.doorX, w });
        hx += w + 0.25;
      }
      for (let i = 0; i < 11; i++) {
        const tr = K.tree(3.0 + rnd(i) * 0.7, i);
        tr.position.set(-27 + i * 5.7 + rnd(i + 1), 0.1, -1.6);
        if (i !== 5) B.add(tr);
      }
      const dv = K.van({ logoMat: lm.m });
      B.add(dv);
      const d2 = K.person({ skin: "#D9A47F" });
      B.add(d2);
      d2.hold(K.parcel(0.55, 0.42, 0.42, 1));
      const goal = hs[4].x;
      return (t, cam) => {
        const first = t < 1.75;
        A.visible = first;
        B.visible = !first;
        if (first) {
          const k = clamp(t / 1.7);
          d1.position.set(lerp(-3.15, -1.72, k), 0, lerp(2.75, 1.52, k));
          d1.rotation.y = 2.28;
          const y = d1.position.y;
          d1.walk(t * 9, 0.42);
          path(cam, t, [
            [0, [-6.0, 2.3, 12.2], [-0.35, 2.75, 0], 40],
            [1.75, [-5.4, 2.2, 11.0], [-0.35, 2.6, 0], 40, "sine"],
          ]);
          return;
        }
        const u = t - 1.75, stop = goal - 3.9;
        const q = clamp(u / 1.55), x = stop - 13 * Math.pow(1 - q, 2.2);
        dv.position.set(x, 0, 0.55);
        dv.roll(x);
        dv.rotation.z = -0.012 * seg(u, 1.0, 1.45) * (1 - seg(u, 1.45, 1.75));
        const w = clamp((u - 1.55) / 1.6);
        d2.visible = u > 1.45;
        d2.position.set(lerp(stop + 3.6, goal, seg(u, 1.5, 2.3, "lin")), 0.1, lerp(-0.6, -4.15, w));
        d2.rotation.y = Math.PI + lerp(0.6, 0, seg(u, 1.6, 2.4));
        d2.walk(u * 9.5, 0.45);
        d2.position.y += 0.1;
        path(cam, u, [
          [0, [stop - 9.5, 2.3, 16.0], [stop - 9.2, 3.6, -1], 40],
          [1.55, [stop + 0.35, 2.3, 16.6], [stop + 0.15, 3.6, -1], 40, "out"],
          [3.05, [goal - 0.2, 2.1, 9.6], [goal - 0.75, 3.1, -4], 40, "io"],
        ]);
      };
    },
  });

  /* ===== 5: zwei Mann, Montage ===== */
  S.push({
    a: 15, b: 19.5, bg: "#7FA39B", sun: [5, 7, 7], size: 6,
    build(g) {
      g.add(plane(20, 12, K.surface("#7FA39B", { amt: 0.03, rx: 3, ry: 3 }), 0, 6, -1.4));
      g.add(box(20, 0.16, 0.05, mat("#F2EFE8", 0.6), 0, 0.08, -1.37, 0.01));
      const wd = [mat("#B88C5C", 0.65), mat("#B0834F", 0.65), mat("#C09566", 0.65)];
      for (let r = -10; r < 14; r++) for (let k = -3; k < 4; k++) {
        const L = 2.6, off = (Math.abs(r) % 3) * 0.86;
        g.add(box(L - 0.008, 0.03, 0.262, wd[(r * 5 + k * 3 + 90) % 3], k * L + off, -0.015, r * 0.27 + 0.6, 0));
      }
      /* Teppich, Fenster, Pflanze */
      g.add(box(4.2, 0.02, 2.4, K.surface("#D8D0BF", { amt: 0.1, n: 9000, rx: 2, ry: 2 }), 0, 0.01, 0.6, 0));
      g.add(K.cyl(0.2, 0.16, 0.36, mat("#EDE8DC", 0.8), 2.05, 0.18, -0.95));
      for (let i = 0; i < 9; i++) {
        const l = K.mesh(new T.SphereGeometry(0.2, 16, 12), mat("#3F6B45", 0.8), 2.05 + Math.sin(i * 2.4) * 0.22, 0.75 + i * 0.09, -0.95 + Math.cos(i * 2.4) * 0.12);
        l.scale.set(0.35, 1.5, 0.1);
        l.rotation.set(0.3, i * 2.4, Math.sin(i * 2.4) * -0.5);
        g.add(l);
      }
      /* Schrank 1.7 x 2.15 x 0.6 */
      const oak = mat("#E9DFCB", 0.6), oak2 = mat("#DCCFB6", 0.65), W = 1.7, H = 2.1, D = 0.58;
      const parts = [];
      const part = (m, from, rot, d) => {
        const home = m.position.clone();
        const p = new T.Group();
        p.add(m);
        m.position.set(0, 0, 0);
        g.add(p);
        parts.push({ p, home, from: V(...from), rot, d });
        return p;
      };
      const z = -0.75;
      part(box(W, 0.09, D, oak, 0, 0.05, z, 0.01), [0, 0.7, 3.2], [0.5, 0, 0], 0.0);
      part(box(0.05, H, D, oak, -W / 2 + 0.025, H / 2, z, 0.008), [-1.1, 5.2, -0.7], [0, 0, 0.25], 0.35);
      part(box(0.05, H, D, oak, W / 2 - 0.025, H / 2, z, 0.008), [1.1, 5.2, -0.7], [0, 0, -0.25], 0.55);
      part(box(W - 0.06, H - 0.1, 0.02, oak2, 0, H / 2, z - D / 2 + 0.02, 0), [0, 4.6, -0.6], [0.4, 0, 0], 0.85);
      part(box(W - 0.1, 0.04, D - 0.06, oak, 0, 0.75, z, 0.006), [-0.3, 2.2, 2.6], [0.7, 0.2, 0], 1.15);
      part(box(W - 0.1, 0.04, D - 0.06, oak, 0, 1.65, z, 0.006), [0.3, 2.8, 2.6], [0.7, -0.2, 0], 1.35);
      part(box(W, 0.05, D, oak, 0, H + 0.02, z, 0.01), [0, 4.4, 0.4], [0.5, 0, 0], 1.65);
      const door = (s) => {
        const h = new T.Group();
        h.position.set((s * W) / 2, 0.1, z + D / 2 + 0.015);
        const m = box(W / 2 - 0.006, H - 0.08, 0.03, oak, (-s * W) / 4, (H - 0.08) / 2, 0, 0.008);
        h.add(m);
        h.add(box(0.025, 0.42, 0.035, mat("#24272A", 0.5), -s * (W / 2 - 0.08), 1.05, 0.03, 0.01));
        g.add(h);
        return h;
      };
      const dl = door(-1), dr = door(1);
      const a = K.person({ skin: "#8A5A3C", hair: "#120C09" }), b = K.person({ skin: "#E0B08C", hair: "#6B4A2E" });
      g.add(a, b);
      const drill = new T.Group();
      drill.add(box(0.07, 0.09, 0.2, mat("#24272A", 0.6), 0, 0, 0.06, 0.02), box(0.05, 0.16, 0.06, mat("#E8C233", 0.6), 0, -0.1, 0, 0.015), K.cyl(0.008, 0.008, 0.12, mat("#B9BDC1", 0.3), 0, 0, 0.2, 10));
      drill.children[2].rotation.x = Math.PI / 2;
      drill.position.set(0, -0.3, 0.03);
      drill.rotation.x = 1.35;
      a.arms[0].el.add(drill);
      const fb = blob(2.4, 1.3);
      fb.position.set(0, 0.026, z + 0.1);
      g.add(fb);
      /* leere Kartons */
      const c1 = K.parcel(1.5, 0.16, 0.7, 0), c2 = K.parcel(0.9, 0.14, 0.6, 2);
      c1.position.set(-0.95, 0.02, 1.75);
      c1.rotation.y = 0.25;
      c2.position.set(-0.9, 0.18, 1.72);
      c2.rotation.y = -0.1;
      g.add(c1, c2);
      return (t, cam) => {
        parts.forEach((p) => {
          const k = seg(t, p.d, p.d + 0.55, "out");
          p.p.position.lerpVectors(p.from, p.home, k);
          p.p.rotation.set(p.rot[0] * (1 - k), p.rot[1] * (1 - k), p.rot[2] * (1 - k));
          p.p.visible = t >= p.d;
        });
        [[dl, -1], [dr, 1]].forEach(([h, s], i) => {
          const q = seg(t, 2.1 + i * 0.12, 2.6 + i * 0.12, "out");
          h.visible = t > 2.1 + i * 0.12;
          h.scale.y = 1;
          h.position.x = (s * W) / 2 + s * 1.6 * (1 - q);
          h.rotation.y = s * lerp(1.9, 1.35, q) * (1 - seg(t, 2.95, 3.5, "io"));
        });
        const w = Math.sin(t * 22) * 0.02 * (t < 2.9 ? 1 : 0);
        a.position.set(-1.22, 0.02, -0.25);
        a.rotation.y = lerp(1.75, 0.35, seg(t, 3.3, 3.8));
        b.position.set(1.24, 0.02, -0.2);
        b.rotation.y = lerp(-1.75, -0.35, seg(t, 3.3, 3.8));
        const r = seg(t, 3.2, 3.7);
        const hi = 1.0 + 0.5 * Math.sin(t * 2.3);
        a.pose([lerp(hi, 0.1, r) + w, 0.02, lerp(0.5, 0.2, r)], [lerp(0.9, 0.15, r), 0.03, lerp(0.7, 0.2, r)]);
        b.pose([lerp(1.3, 0.1, r), 0.02, lerp(0.4, 0.2, r)], [lerp(1.3 + 0.3 * Math.sin(t * 2.7), 2.6, seg(t, 3.5, 3.85, "out")) , 0.12, lerp(0.4, 0.5, r)]);
        a.head.rotation.y = lerp(0, 0.2, r);
        path(cam, t, [
          [0, [-1.6, 1.8, 10.0], [0, 2.3, -0.6], 38],
          [3.0, [0.9, 1.8, 9.4], [0, 2.2, -0.6], 38, "sine"],
          [4.5, [0.6, 1.75, 8.9], [0, 2.1, -0.6], 38, "sine"],
        ]);
      };
    },
  });

  /* ===== 7: Express / Langstrecke ===== */
  S.push({
    a: 22.9, b: 27.5, bg: "#F2A65A", sun: [-9, 4.2, 3], size: 11, warm: "#FFC98A", dusk: true,
    build(g, L) {
      const field = K.surface("#8D9A5B", { amt: 0.06, rx: 30, ry: 12 });
      g.add(ground(420, 160, field, -0.03, 60, -50));
      g.add(ground(420, 8.4, K.surface("#565A5E", { amt: 0.08, rx: 90, ry: 2 }), 0, 60, 0.4));
      g.add(ground(420, 30, field, -0.02, 60, 19));
      for (let i = -30; i < 60; i++) g.add(box(2.6, 0.01, 0.14, mat("#F1F1EC", 0.9), i * 5.2, 0.006, 0.4, 0));
      for (const z of [-3.5, 4.3]) g.add(box(420, 0.01, 0.14, mat("#F1F1EC", 0.9), 60, 0.006, z, 0));
      for (let i = -12; i < 70; i++) g.add(box(0.07, 0.75, 0.05, mat("#EFEFEA", 0.8), i * 3.4, 0.37, -4.3, 0.01), box(0.075, 0.12, 0.055, mat("#1B1C1E", 0.8), i * 3.4, 0.6, -4.3, 0));
      for (let i = 0; i < 26; i++) {
        const r = 16 + rnd(i) * 20;
        const h = K.mesh(new T.SphereGeometry(r, 48, 24), mat(["#7E9152", "#6F8449", "#8B9C5C", "#5F7743"][i % 4], 1), -80 + i * 13 + rnd(i + 1) * 8, -r * 0.8, -48 - rnd(i + 2) * 34);
        h.scale.y = 0.95;
        h.castShadow = false;
        g.add(h);
      }
      for (let i = 0; i < 70; i++) {
        const x = -45 + i * 3.4 + rnd(i) * 2;
        if (x > 88 && x < 112) continue;
        const tr = K.tree(2.6 + rnd(i + 1) * 2.4, i);
        tr.position.set(x, 0, -8 - rnd(i + 2) * 16);
        g.add(tr);
      }
      const v = K.van({ logoMat: lm.m }), c = K.car({ logoMat: lm.m });
      g.add(v, c);
      /* Pension */
      const P = K.house(8.4, 5.7, "#EFE3CB", "#7B3F2F", 2, { lit: true, door: 1, doorCol: "#5B3A28" });
      P.position.set(100, 0, -8);
      g.add(P);
      const s = box(3.4, 0.82, 0.12, K.sign("PENSION", 1200, 290, "#24425C", "#FFFFFF", 230), 100.2, 2.93, -7.86, 0);
      g.add(s);
      g.add(box(9, 0.02, 4.4, K.surface("#8F8C84", { amt: 0.08, rx: 3, ry: 2 }), 100, 0.0, -5.7, 0));
      const lampP = new T.PointLight("#FFC36B", 0, 14, 1.6);
      lampP.position.set(98.5, 2.6, -5.6);
      g.add(lampP);
      const d = K.person({ skin: "#C98F68" });
      g.add(d);
      const bag = box(0.2, 0.32, 0.42, mat("#24425C", 0.8), 0, -0.42, 0, 0.05);
      d.arms[0].el.add(bag);
      const cA = new T.Color("#F4B56C"), cB = new T.Color("#D9705A"), cC = new T.Color("#33496B"), tmp = new T.Color();
      return (t, cam, light, scene, hemi) => {
        const night = t >= 2.75;
        const k = night ? 1 : seg(t, 0, 2.75, "lin") * 0.55;
        tmp.copy(cA).lerp(cB, clamp(k / 0.55));
        if (night) tmp.copy(cC);
        scene.background = tmp;
        scene.fog = new T.Fog(tmp, night ? 40 : 45, night ? 120 : 150);
        light.intensity = night ? 0.55 : lerp(3.4, 2.2, k / 0.55);
        light.color.set(night ? "#9DB4E0" : k > 0.3 ? "#FFB070" : "#FFC98A");
        hemi.intensity = night ? 0.75 : lerp(1.0, 0.75, k / 0.55);
        const h = night ? 0.6 : 0.15 + k * 3;
        v.head.emissiveIntensity = c.head.emissiveIntensity = h;
        v.tail.emissiveIntensity = c.tail.emissiveIntensity = night ? 0.4 : 0.6;
        P.lit.emissiveIntensity = night ? 0.95 : 0;
        lampP.intensity = night ? 16 : 0;
        if (!night) {
          const x = -20 + t * 17;
          v.position.set(x, 0, 2.2);
          v.rotation.y = 0;
          v.roll(x);
          v.position.y = Math.sin(t * 13) * 0.006;
          const cx = 40 + (t - 1.45) * 19;
          c.position.set(cx, 0, -1.6);
          c.roll(cx);
          c.visible = true;
          d.visible = false;
          v.visible = t < 1.45;
          if (t < 1.45)
            path(cam, t, [
              [0, [x + 10.4, 1.7, 13.4], [x - 0.1, 3.5, 0], 40],
              [1.45, [x + 8.6, 2.1, 14.4], [x - 0.4, 3.6, 0], 40, "sine"],
            ]);
          else
            path(cam, t, [
              [1.45, [cx + 5.6, 1.2, 9.6], [cx - 0.1, 2.75, -1.6], 40],
              [2.75, [cx + 3.4, 1.4, 10.2], [cx - 0.2, 2.8, -1.6], 40, "sine"],
            ]);
        } else {
          const u = t - 2.75;
          v.visible = true;
          v.position.set(97.2, 0, -5.0);
          v.rotation.y = 0;
          c.visible = false;
          d.visible = true;
          d.position.set(lerp(101.2, 100.4, clamp(u / 1.8)), 0.02, lerp(-3.4, -5.6, clamp(u / 1.8)));
          d.rotation.y = Math.PI + 0.3;
          d.walk(u * 8.5, 0.4);
          d.pose([0, 0.12, 0.1], [0.3 * Math.sin(u * 8.5), 0.1, 0.3]);
          path(cam, u, [
            [0, [102.6, 1.9, 8.6], [99.9, 4.0, -7], 40],
            [1.85, [102.0, 1.85, 7.4], [99.9, 3.85, -7], 40, "sine"],
          ]);
        }
      };
    },
  });

  /* ===== 8: Tagesbericht ===== */
  const desk = (g, col) => g.add(ground(12, 12, K.surface(col, { amt: 0.05, n: 9000, rx: 3, ry: 3 }), 0));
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
    a: 27.5, b: 31, bg: "#2F5D50", sun: [-3.5, 7, -2.5], size: 3,
    build(g) {
      desk(g, "#3C6B5D");
      const rows = ["Fahrer", "Tour & Stopps", "Kilometer", "Arbeitsstunden", "Tanken & Ausgaben", "Schäden"];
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
      const T0 = 0.3, DT = 0.42;
      const draw = (t) => {
        c.fillStyle = "#FDFDFB";
        c.fillRect(0, 0, W, H);
        K.logoFit(c, 70, 140, 430, 140);
        c.fillStyle = "#15181B";
        c.textAlign = "right";
        c.font = '800 104px "Barlow Condensed"';
        c.fillText("Tagesbericht", W - 70, 250);
        c.fillRect(70, 312, W - 140, 7);
        c.textAlign = "left";
        rows.forEach((r, i) => {
          const y = 440 + i * 134, k = seg(t, T0 + i * DT, T0 + i * DT + 0.24, "lin"), q = seg(t, T0 + i * DT + 0.26, T0 + i * DT + 0.38, "lin");
          c.fillStyle = "#15181B";
          c.font = '700 74px "Barlow Condensed"';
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
          [0, [0.05, 8.6, 1.2], [0.05, 0, 0.12], 36],
          [2.9, [0.05, 7.9, 1.1], [0.05, 0, 0.12], 36, "sine"],
          [3.5, [0.05, 7.85, 1.1], [0.05, 0, 0.12], 36, "sine"],
        ]);
      };
    },
  });

  /* ===== 9: Fahrzeug-Check ===== */
  S.push({
    a: 31, b: 33.3, bg: "#C2CBD1", sun: [5, 9, 7], size: 8,
    build(g) {
      g.add(ground(40, 24, K.surface("#8E9498", { amt: 0.07, rx: 8, ry: 5 }), 0));
      g.add(plane(40, 14, K.surface("#C2CBD1", { amt: 0.025, rx: 5, ry: 3 }), 0, 7, -3.6));
      g.add(box(40, 1.3, 0.04, mat("#5D7383", 0.85), 0, 0.65, -3.58, 0));
      /* Werkzeugwand */
      g.add(box(2.6, 1.3, 0.05, mat("#E8E6DF", 0.8), -3.2, 2.15, -3.54, 0.01));
      for (let i = 0; i < 8; i++) {
        const h = 0.4 + rnd(i) * 0.5;
        g.add(box(0.07, h, 0.05, mat(i % 3 ? "#7C8286" : "#C23A2B", 0.4), -4.25 + i * 0.3, 2.6 - h / 2, -3.48, 0.02));
      }
      g.add(box(1.5, 1.0, 0.6, mat("#C23A2B", 0.5), 4.4, 0.55, -3.0, 0.03));
      for (let i = 0; i < 4; i++) g.add(box(1.3, 0.02, 0.02, mat("#EFEFEA", 0.5), 4.4, 0.25 + i * 0.22, -2.69, 0));
      const lift = new T.Group();
      const v = K.van({ logoMat: lm.m });
      v.blob.visible = false;
      lift.add(v);
      const yel = mat("#E8B62B", 0.5);
      lift.add(box(0.3, 0.12, 2.5, yel, -1.2, 0.2, 0, 0.02), box(0.3, 0.12, 2.5, yel, 1.2, 0.2, 0, 0.02));
      g.add(lift);
      g.add(box(0.42, 4.1, 0.34, yel, 0, 2.05, -1.5, 0.03));
      g.add(box(2.7, 0.14, 0.2, yel, 0, 0.02, -1.45, 0.02));
      const arm = box(2.7, 0.14, 0.2, yel, 0, 0.2, -1.28, 0.02);
      lift.add(arm);
      g.add(blob(7, 3.6));
      const m = K.person({ skin: "#D9A47F", hair: "#8A8A88" });
      g.add(m);
      const lamp = new T.Group();
      lamp.add(box(0.05, 0.24, 0.05, mat("#1E2124", 0.6), 0, 0, 0, 0.02), box(0.045, 0.12, 0.052, new T.MeshStandardMaterial({ color: "#fff", emissive: "#FFF6DD", emissiveIntensity: 1.2 }), 0, -0.13, 0.004, 0.015));
      lamp.position.set(0, -0.36, 0.02);
      m.arms[0].el.add(lamp);
      const spot = new T.PointLight("#FFF0CC", 3.2, 3.2, 1.6);
      g.add(spot);
      const cl = box(0.26, 0.02, 0.36, mat("#8A5E3B", 0.7), 0, -0.3, 0.06, 0.01);
      const clp = box(0.22, 0.01, 0.3, mat("#FDFDFB", 0.9), 0, -0.285, 0.06, 0);
      m.arms[1].el.add(cl, clp);
      return (t, cam) => {
        const k = seg(t, 0, 0.95, "out");
        lift.position.y = lerp(0.6, 1.72, k);
        const x = lerp(1.6, 0.25, seg(t, 0.35, 1.9, "sine"));
        m.position.set(x, 0, 0.15);
        m.rotation.y = -0.45;
        m.walk(t * 7, 0.3 * (1 - seg(t, 1.6, 1.9)));
        m.pose([2.35 + 0.12 * Math.sin(t * 3), 0.1, 0.25], [0.75, -0.05, 1.0]);
        m.head.rotation.x = -0.42;
        spot.position.set(x + 0.1, 1.95, 0.75);
        path(cam, t, [
          [0, [4.2, 1.3, 15.4], [-0.1, 3.9, -0.6], 40],
          [2.3, [3.0, 1.2, 14.4], [-0.1, 3.75, -0.6], 40, "sine"],
        ]);
      };
    },
  });

  /* ===== 10: Ordner ===== */
  S.push({
    a: 33.3, b: 35.6, bg: "#D9B45C", sun: [-3.5, 7, -2.5], size: 3.4,
    build(g) {
      desk(g, "#D9B45C");
      const F = new T.Group();
      g.add(F);
      const cov = mat("#24425C", 0.6), gray = mat("#D9DAD6", 0.8);
      F.add(box(2.3, 0.05, 2.9, cov, 0, 0.03, 0, 0.012));
      F.add(box(0.05, 0.42, 2.9, cov, -1.15, 0.22, 0, 0.012));
      const lid = new T.Group();
      lid.position.set(-1.15, 0.42, 0);
      F.add(lid);
      lid.add(box(2.3, 0.05, 2.9, cov, 1.15, 0, 0, 0.012));
      const lbl = K.canvas(1100, 700, (c, w, h) => {
        c.fillStyle = "#FBFBF9";
        c.fillRect(0, 0, w, h);
        K.logoFit(c, 80, 60, w - 160, 250);
        c.fillStyle = "#15181B";
        c.fillRect(80, 350, w - 160, 7);
        c.font = '800 142px "Barlow Condensed"';
        c.textAlign = "center";
        c.fillText("Steuerberater", w / 2, 535);
      });
      lid.add(ground(1.6, 1.02, new T.MeshStandardMaterial({ map: lbl, roughness: 0.8 }), 0.028, 1.18, -0.35));
      const ring = mat("#B9BDC1", 0.3, { metalness: 0.75 });
      for (const z of [-0.4, 0.4]) {
        const r = K.mesh(new T.TorusGeometry(0.15, 0.016, 12, 40), ring, -0.88, 0.17, z);
        F.add(r);
      }
      const names = ["Rechnungen", "Belege", "Stunden"];
      const sh = names.map((n, i) => {
        const m = K.canvas(900, 1200, (c, w, h) => {
          c.fillStyle = ["#FFFFFF", "#F7F3E6", "#EEF3F6"][i];
          c.fillRect(0, 0, w, h);
          c.fillStyle = "#15181B";
          c.font = '800 158px "Barlow Condensed"';
          c.fillText(n, 80, 225);
          c.fillRect(80, 280, w - 160, 8);
          c.fillStyle = "#B9BBB8";
          for (let k = 0; k < 9; k++) {
            const y = 380 + k * 82;
            c.fillRect(80, y, 300 + rnd(k + i * 9) * 190, 22);
            c.fillRect(w - 250, y, 170, 22);
          }
        });
        const p = new T.Group();
        p.add(box(1.86, 0.02, 2.48, mat("#FFFFFF", 0.9), 0, 0, 0, 0), ground(1.86, 2.48, new T.MeshStandardMaterial({ map: m, roughness: 0.9 }), 0.0115));
        g.add(p);
        return p;
      });
      return (t, cam) => {
        const slide = seg(t, 2.05, 2.4, "in") * 7;
        F.position.set(slide, 0, 0.55);
        sh.forEach((p, i) => {
          const k = seg(t, 0.0 + i * 0.3, 0.42 + i * 0.3, "out");
          p.position.set(lerp([-3.6, 3.8, -3.2][i], 0.12, k) + slide, lerp(0.9, 0.09 + i * 0.03, k), lerp([-1.2, 0.5, 3.4][i], 0.55, k));
          p.rotation.y = lerp([0.8, -0.7, 0.6][i], [0.02, -0.025, 0.01][i], k);
        });
        lid.rotation.z = lerp(2.9, 0, seg(t, 1.15, 1.58, "io"));
        path(cam, t, [
          [0, [0, 9.0, 1.7], [0, 0, 0.12], 36],
          [2.3, [0, 8.5, 1.6], [0, 0, 0.12], 36, "sine"],
        ]);
      };
    },
  });

  /* ===== 11: Es klingelt, dann Transporter mit Logo ===== */
  S.push({
    a: 35.6, b: 37.6, bg: "#D9C7A8", sun: [4.5, 6, 6], size: 5,
    build(g) {
      const btn = facade(g);
      const p = K.person({ skin: "#D9A47F" });
      g.add(p);
      const pk = K.parcel(0.44, 0.34, 0.36, 1);
      p.hold(pk);
      pk.position.x = -0.12;
      return (t, cam) => {
        const w = clamp(t / 0.55);
        p.position.set(lerp(2.5, 1.4, K.ease.sine(w)), 0, lerp(1.7, 0.72, K.ease.sine(w)));
        p.rotation.y = Math.PI + lerp(0.7, -0.05, w);
        p.walk(t * 9, 0.4 * (1 - seg(t, 0.4, 0.6)));
        const r = seg(t, 0.45, 0.8), press = seg(t, 0.78, 0.86) - seg(t, 1.0, 1.1);
        p.pose([lerp(0.75, 1.42, r), -0.12 * r, lerp(0.85, 0.12, r)], [0.8, -0.05, 0.95]);
        btn.position.z = 0.045 - press * 0.012;
        path(cam, t, [
          [0, [-1.5, 1.8, 9.2], [0.35, 2.3, 0], 38],
          [2.0, [-0.9, 1.75, 8.0], [0.42, 2.1, 0], 38, "sine"],
        ]);
      };
    },
  });
  S.push({
    a: 37.6, b: 41.5, bg: "#F4F4F1", sun: [-4, 7, 8], size: 7,
    build(g) {
      g.add(ground(60, 30, K.surface("#9A9C99", { amt: 0.06, rx: 12, ry: 6 }), 0));
      g.add(plane(60, 20, mat("#E9C46A", 0.95), 0, 10, -4));
      const v = K.van({ logoMat: lm.m });
      g.add(v);
      return (t, cam) => {
        const q = clamp(t / 0.95), x = 1.0 - 13 * Math.pow(1 - q, 2.6);
        v.position.set(x, 0, 0);
        v.roll(x);
        v.rotation.z = -0.014 * seg(t, 0.55, 0.9) * (1 - seg(t, 0.9, 1.3, "sine"));
        path(cam, t, [
          [0, [0.6, 1.7, 18.5], [0.6, 2.7, 0], 36],
          [0.9, [0.6, 1.7, 18.5], [0.6, 2.7, 0], 36, "sine"],
          [1.8, [0.0, 1.5, 11.6], [0.0, 1.14, 0], 36, "io"],
          [3.9, [0.0, 1.5, 11.6], [0.0, 1.14, 0], 36],
        ]);
      };
    },
  });

  /* ===== Renderer ===== */
  window.World = {
    async init(canvas, opt) {
      const W = 1080, H = 1920;
      K.brand.accent = opt.accent;
      await Promise.all([document.fonts.load('800 100px "Barlow Condensed"'), document.fonts.load('700 100px "Barlow Condensed"')]);
      K.brand.logo = await new Promise((ok) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = () => ok(null);
        im.src = opt.logo;
      });
      K.initBrand();
      lm.m = K.logoMat();
      const r = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
      r.setPixelRatio(1);
      r.setSize(W, H, false);
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFShadowMap;
      r.toneMapping = T.NeutralToneMapping;
      r.toneMappingExposure = 0.94;
      const env = new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(), 0.04).texture;
      const cam = new T.PerspectiveCamera(40, W / H, 0.02, 400);
      const st = Stations.map((s) => {
        const scene = new T.Scene(), g = new T.Group();
        scene.background = new T.Color(s.bg);
        scene.environment = env;
        scene.environmentIntensity = 0.32;
        const hemi = new T.HemisphereLight("#FFFFFF", "#B9A992", 1.0);
        const sun = new T.DirectionalLight(s.warm || "#FFFAF2", 2.9);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        sun.shadow.radius = 5;
        sun.shadow.blurSamples = 16;
        sun.shadow.bias = -0.0004;
        sun.shadow.normalBias = 0.025;
        const c = sun.shadow.camera;
        c.left = c.bottom = -s.size;
        c.right = c.top = s.size;
        c.far = 60;
        scene.add(hemi, sun, sun.target, g);
        return { ...s, scene, hemi, light: sun, up: s.build(g, sun) };
      });
      const comp = new T.EffectComposer(r, new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }));
      const ao = new T.N8AOPass(st[0].scene, cam, W, H);
      ao.configuration.gammaCorrection = false;
      ao.configuration.aoRadius = 0.55;
      ao.configuration.distanceFalloff = 0.6;
      ao.configuration.intensity = 2.6;
      ao.configuration.halfRes = true;
      ao.configuration.accumulate = false;
      ao.setQualityMode("Medium");
      ao.configuration.transparencyAware = false;
      ao.beautyRenderTarget.samples = 4; // glatte Kanten
      comp.addPass(ao);
      comp.addPass(new T.OutputPass());
      this.dbg = { ao, r, comp, st, cam };
      const fwd = new T.Vector3();
      let last = -1;
      this.render = (t) => {
        const s = st.find((q) => t >= q.a && t < q.b) || (t >= 41 ? st[st.length - 1] : null);
        if (!s || Math.abs(t - last) < 1e-6) return; // gleiches Bild nicht doppelt berechnen
        last = t;
        s.up(t - s.a, cam, s.light, s.scene, s.hemi);
        /* Schattenkamera folgt dem Bildmittelpunkt */
        cam.updateMatrixWorld();
        cam.getWorldDirection(fwd);
        const d = s.size * 0.9 < cam.position.y ? cam.position.y : s.size * 0.75;
        const tx = cam.position.x + fwd.x * d, tz = cam.position.z + fwd.z * d;
        const step = (s.size * 2) / 2048, q = (v) => Math.round(v / step) * step;
        s.light.target.position.set(q(tx), 0, q(tz));
        s.light.position.set(q(tx) + s.sun[0] * 2, s.sun[1] * 2, q(tz) + s.sun[2] * 2);
        ao.scene = s.scene;
        comp.render(0);
      };
    },
  };
})();
