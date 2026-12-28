/* Menschen: Microsoft Rocketbox (MIT), Arbeitskleidung in Firmengruen, Bewegungen aus moves.json. Blick nach +z, Einheit Meter. */
(function () {
  const T = window.THREE, K = window.Kit, src = {}, V = () => new T.Vector3();
  let moves;
  /* Logo auf Ruecken und Brust: [u, v, Breite, Drehung] im Bild (v von oben) */
  const print = { a: [[0.5, 0.3, 0.17, Math.PI], [0.556, 0.565, 0.062, 0]], b: [[0.5, 0.3, 0.17, Math.PI], [0.556, 0.54, 0.062, 0]], c: [[0.5, 0.31, 0.15, Math.PI], [0.585, 0.585, 0.055, 0]], d: [[0.5, 0.27, 0.17, Math.PI], [0.566, 0.43, 0.06, 0]] };
  const img = (f) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = f; });
  K.initPeople = async (ids) => {
    moves = await (await fetch("assets/leute/moves.json")).json();
    const L = new T.TextureLoader(), G = new T.GLTFLoader(), logo = await img("assets/marke/logo-weiss.png");
    await Promise.all(ids.map(async (id) => {
      const P = "assets/leute/" + id, hair = id !== "c" && id !== "d";
      const [glb, bi, bn, h, hn, op] = await Promise.all([G.loadAsync(P + ".glb"), img(P + "_body.jpg"), L.loadAsync(P + "_body_n.jpg"), L.loadAsync(P + "_head.jpg"), L.loadAsync(P + "_head_n.jpg"), hair ? L.loadAsync(P + "_hair.png") : null]);
      const b = K.canvas(2048, 2048, (g) => {
        g.drawImage(bi, 0, 0, 2048, 2048);
        for (const [u, v, w, r] of print[id] || []) { g.save(); g.translate(u * 2048, v * 2048); g.rotate(r); const pw = w * 2048, ph = (pw * logo.height) / logo.width; g.drawImage(logo, -pw / 2, -ph / 2, pw, ph); g.restore(); }
      });
      b.flipY = true;
      for (const t of [h, op]) if (t) t.colorSpace = T.SRGBColorSpace;
      for (const t of [b, bn, h, hn, op]) if (t) t.anisotropy = 4;
      const mats = {
        body: new T.MeshStandardMaterial({ map: b, normalMap: bn, roughness: 0.82 }),
        head: new T.MeshStandardMaterial({ map: h, normalMap: hn, roughness: 0.62 }),
        opacity: op && new T.MeshStandardMaterial({ map: op, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.7 }),
      };
      glb.scene.traverse((o) => { if (o.isMesh) { o.material = mats[o.material.name] || mats.body; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
      src[id] = glb.scene;
    }));
  };
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
  /* dreht Knochen so, dass Weltrichtung from -> to */
  const aim = (bone, from, to) => {
    q1.setFromUnitVectors(from.normalize(), to.normalize());
    bone.parent.getWorldQuaternion(q2);
    bone.getWorldQuaternion(q3);
    bone.quaternion.copy(q2.invert().multiply(q1.multiply(q3)));
    bone.updateMatrixWorld(true);
  };
  K.person = (o = {}) => {
    const g = new T.Group(), m = T.SkeletonUtils.clone(src[o.id || "a"]), B = {};
    m.scale.setScalar(0.01);
    g.add(m);
    m.traverse((b) => { if (b.isBone) B[b.name] = b; });
    g.B = B;
    g.add((g.blob = K.blob(0.9, 0.75)));
    const wp = (b) => b.getWorldPosition(V());
    /* Bewegung zur Zeit t; mix: zweite Bewegung mit Anteil k */
    g.play = (name, t, k = 1) => {
      const c = moves[name], f = (((t % c.d) + c.d) % c.d) * c.fps, i = Math.min(Math.floor(f), c.n - 1), j = i + 1 >= c.n ? 0 : i + 1, a = K.clamp(f - i);
      for (const key in c.t) {
        const [bn, pr] = key.split("."), b = B[bn], v = c.t[key];
        if (!b) continue;
        if (pr === "quaternion") {
          q1.set(v[i * 4], v[i * 4 + 1], v[i * 4 + 2], v[i * 4 + 3]).normalize();
          q2.set(v[j * 4], v[j * 4 + 1], v[j * 4 + 2], v[j * 4 + 3]).normalize();
          q1.slerp(q2, a);
          k === 1 ? b.quaternion.copy(q1) : b.quaternion.slerp(q1, k);
        } else {
          const p = [0, 1, 2].map((n) => K.lerp(v[i * 3 + n], v[j * 3 + n], a) / 100);
          k === 1 ? b.position.set(...p) : b.position.lerp(V().set(...p), k);
        }
      }
      g.updateMatrixWorld(true);
    };
    /* Hand (L/R) an Weltpunkt; fingers/palm = Weltrichtungen */
    g.reach = (s, target, w = 1, fingers, palm, pole) => {
      const u = B[`Bip01_${s}_UpperArm`], f = B[`Bip01_${s}_Forearm`], h = B[`Bip01_${s}_Hand`];
      const A = wp(u), E = wp(f), C = wp(h), t = C.clone().lerp(target, w), a = A.distanceTo(E), b = E.distanceTo(C);
      const d = t.clone().sub(A), L = Math.min(d.length(), (a + b) * 0.995);
      d.normalize();
      const p = (pole || V().set(s === "L" ? 0.55 : -0.55, -1, -0.25).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()))).clone();
      p.addScaledVector(d, -p.dot(d)).normalize();
      const x = (a * a - b * b + L * L) / (2 * L), y = Math.sqrt(Math.max(0, a * a - x * x));
      const E2 = A.clone().addScaledVector(d, x).addScaledVector(p, y);
      aim(u, E.clone().sub(A), E2.clone().sub(A));
      aim(f, wp(h).sub(wp(f)), A.clone().addScaledVector(d, L).sub(wp(f)));
      if (fingers) {
        aim(h, wp(B[`Bip01_${s}_Finger2`]).sub(wp(h)), fingers.clone());
        if (palm) {
          const F = fingers.clone().normalize(), i = wp(B[`Bip01_${s}_Finger1`]).sub(wp(B[`Bip01_${s}_Finger4`]));
          const n = i.clone().cross(F).multiplyScalar(s === "L" ? 1 : -1).normalize(), q = palm.clone().addScaledVector(F, -palm.dot(F)).normalize();
          const ang = Math.atan2(V().crossVectors(n, q).dot(F), n.dot(q));
          q1.setFromAxisAngle(F, ang);
          h.parent.getWorldQuaternion(q2);
          h.getWorldQuaternion(q3);
          h.quaternion.copy(q2.invert().multiply(q1.multiply(q3)));
          h.updateMatrixWorld(true);
        }
      }
    };
    /* Karton mit beiden Haenden halten; Karton liegt in g, Mitte (0,y,z), Breite w */
    g.carry = (p, w, h, y = 1.12, z = 0.42) => {
      p.position.set(0, y - h / 2, z);
      g.updateMatrixWorld(true);
      const dir = (x, yy, zz) => V().set(x, yy, zz).transformDirection(g.matrixWorld);
      for (const s of ["L", "R"]) { const k = s === "L" ? 1 : -1; g.reach(s, g.localToWorld(V().set(k * (w / 2 + 0.03), y - h * 0.3, z - 0.1)), 1, dir(-k * 0.12, 0.1, 1), dir(-k, 0.15, 0)); }
    };
    g.turn = (bone, x, y, z) => { const b = B[bone]; b.rotateX(x); b.rotateY(y); b.rotateZ(z); b.updateMatrixWorld(true); };
    return g;
  };
})();
