// Seviye verisinden sahneyi kurar. Üç grup: sabit, "past" (mavi alev), "present" (yalnız bugün).
(function () {
  const X = () => CM.Textures;

  class World {
    constructor(sim, scene, quality) {
      this.sim = sim; this.scene = scene; this.q = quality;
      this.mats = {}; this.items = {}; this.doors = {}; this.fades = []; this.anim = [];
      this.group = new THREE.Group(); scene.add(this.group);
      this.buildRooms(); this.buildWalls(); this.buildDoors(); this.buildProps(); this.buildItems(); this.buildStreet(); this.buildLayers(); this.buildLights();
      if (quality.shadows) this.group.traverse(o => { if (o.isMesh && !o.userData.noShadow && !o.material.transparent) { o.castShadow = o.receiveShadow = true; } });
    }

    // --- malzeme ve kutu yardımcıları ---
    mat(name, opt = {}) {
      const key = name + JSON.stringify(opt);
      if (this.mats[key]) return this.mats[key];
      const s = X().surface(name);
      return this.mats[key] = new THREE.MeshStandardMaterial(Object.assign({ map: s.map, bumpMap: s.bump, bumpScale: 1.4, roughness: 0.88, metalness: 0 }, opt));
    }
    plain(color, opt = {}) {
      const key = "p" + color + JSON.stringify(opt);
      return this.mats[key] = this.mats[key] || new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, opt));
    }
    // Doku yoğunluğu nesne boyundan bağımsız kalsın diye UV'ler metreye göre ölçeklenir.
    box(w, h, d, mat, x, y, z, parent = this.group, m = null) {
      const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      const one = Array.isArray(mat) ? null : mat;
      for (let f = 0; f < 6; f++) {
        const k = m || (one || mat[f]).userData.m || 1.4;
        for (let i = 0; i < 4; i++) uv.setXY(f * 4 + i, uv.getX(f * 4 + i) * dims[f][0] / k, uv.getY(f * 4 + i) * dims[f][1] / k);
      }
      const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); parent.add(o); return o;
    }
    mesh(geo, mat, x, y, z, parent = this.group) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); parent.add(o); return o; }
    surf(name, opt) { const m = this.mat(name, opt); m.userData.m = X().surface(name).m || 1.4; return m; }

    buildRooms() {
      const floors = { sokak: "kaldirim", antre: "doseme", mutfak: "tasZemin", arsiv: "doseme", taslik: "tasZemin", muvakkithane: "tasZemin", kuyu: "kaldirim" };
      for (const id in this.sim.level.rooms) {
        const r = this.sim.level.rooms[id], w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
        const wet = r.open ? { roughness: 0.35, metalness: 0.1 } : {};
        this.box(w, 0.1, d, this.surf(floors[id], wet), cx, -0.05, cz);
        if (!r.open) {
          this.box(w, 0.1, d, this.surf("tavan"), cx, r.h + 0.05, cz);
          for (let x = r.x0 + 1.2; x < r.x1; x += 2.4) this.box(0.16, 0.2, d, this.surf("koyuAhsap"), x, r.h - 0.1, cz);
        }
      }
      const kilim = new THREE.MeshStandardMaterial({ map: X().surface("kilim").map, roughness: 1 });
      const k = this.mesh(new THREE.PlaneGeometry(2.4, 4.4), kilim, 0.2, 0.012, 3); k.rotation.x = -Math.PI / 2; k.rotation.z = 0.05;
    }

    buildWalls() {
      const T = 0.24;
      for (const w of this.sim.level.walls) {
        if (!w.h) continue;
        const a = this.surf(w.a), b = this.surf(w.b), top = this.surf("koyuAhsap");
        const mats = w.axis === "x" ? [top, top, top, top, b, a] : [b, a, top, top, top, top];
        const piece = (s, e, y0, y1) => {
          if (e - s < 0.01 || y1 - y0 < 0.01) return;
          const c = (s + e) / 2, l = e - s, h = y1 - y0, y = (y0 + y1) / 2;
          const m = w.axis === "x" ? this.box(l, h, T, mats, c, y, w.at) : this.box(T, h, l, mats, w.at, y, c);
          // Duvar kâğıdı parçalar arasında kaymasın: UV'yi dünya konumuna hizala.
          const uv = m.geometry.attributes.uv, ps = m.geometry.attributes.position;
          for (let i = 0; i < uv.count; i++) {
            const f = Math.floor(i / 4), k = mats[f].userData.m || 1.4;
            const side = w.axis === "x" ? f >= 4 : f < 2;
            if (side) uv.setXY(i, ((w.axis === "x" ? ps.getX(i) : ps.getZ(i)) + c) / k, (ps.getY(i) + y) / k);
          }
        };
        let at = w.from;
        for (const o of w.open.slice().sort((p, q) => p.c - q.c)) {
          const s = o.c - o.w / 2, e = o.c + o.w / 2;
          piece(at, s, 0, w.h); piece(s, e, 0, o.sill); piece(s, e, o.h, w.h); at = e;
          this.frame(w, o);
        }
        piece(at, w.to, 0, w.h);
        // Süpürgelik
        if (["antre", "arsiv", "muvakkit"].some(n => n === w.a || n === w.b)) this.skirting(w, T);
      }
    }
    skirting(w, T) {
      const m = this.surf(w.a === "muvakkit" || w.b === "muvakkit" ? "cini" : "koyuAhsap");
      const h = w.a === "muvakkit" || w.b === "muvakkit" ? 1.2 : 0.85;
      for (const [side, name] of [[-1, w.a], [1, w.b]]) {
        if (!["antre", "arsiv", "muvakkit"].includes(name)) continue;
        let at = w.from + 0.12;
        const add = (s, e) => {
          if (e - s < 0.05) return;
          const c = (s + e) / 2, off = w.at + side * (T / 2 + 0.015);
          w.axis === "x" ? this.box(e - s, h, 0.03, m, c, h / 2, off) : this.box(0.03, h, e - s, m, off, h / 2, c);
        };
        for (const o of w.open.filter(o => !o.window).sort((p, q) => p.c - q.c)) { add(at, o.c - o.w / 2 - 0.08); at = o.c + o.w / 2 + 0.08; }
        add(at, w.to - 0.12);
      }
    }
    frame(w, o) {
      const m = this.surf("koyuAhsap"), g = new THREE.Group(), t = 0.09, D = 0.32, h = o.h - o.sill;
      this.box(t, h, D, m, -o.w / 2 - t / 2 + 0.03, h / 2, 0, g); this.box(t, h, D, m, o.w / 2 + t / 2 - 0.03, h / 2, 0, g);
      this.box(o.w + 0.16, t, D, m, 0, h + 0.02, 0, g);
      if (o.window) {
        this.box(o.w + 0.2, 0.06, D + 0.1, m, 0, 0, 0, g); this.box(0.05, h, 0.06, m, 0, h / 2, 0, g);
        for (const y of [h / 3, h * 2 / 3]) this.box(o.w, 0.05, 0.06, m, 0, y, 0, g);
        this.pane = this.pane || new THREE.MeshStandardMaterial({ color: 0x223040, emissive: 0x51698a, emissiveIntensity: 0.35, roughness: 0.15, transparent: true, opacity: 0.55 });
        const p = this.mesh(new THREE.PlaneGeometry(o.w, h), this.pane, 0, h / 2, 0, g); p.material.side = THREE.DoubleSide;
        // Zemine düşen sokak ışığı
        this.beam = this.beam || new THREE.MeshBasicMaterial({ map: X().windowLight(), color: 0x5a6f90, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
        const l = this.mesh(new THREE.PlaneGeometry(1.5, 2.8), this.beam, o.c - 0.35, 0.025, w.at - 1.9); l.rotation.set(-Math.PI / 2, 0, 0.16);
      }
      w.axis === "x" ? g.position.set(o.c, o.sill, w.at) : (g.position.set(w.at, o.sill, o.c), g.rotation.y = Math.PI / 2);
      this.group.add(g);
    }

    buildDoors() {
      for (const d of this.sim.level.doors) {
        const piv = new THREE.Group(), m = this.surf("ahsap"), dark = this.surf("koyuAhsap"), brass = this.plain(0x9c7a3a, { metalness: 0.8, roughness: 0.35 });
        const w = d.w - 0.06;
        this.box(w, 2.24, 0.07, m, w / 2, 1.12, 0, piv);
        for (const y of [0.55, 1.55]) for (const z of [-0.045, 0.045]) this.box(w * 0.68, 0.74, 0.03, dark, w / 2, y, z, piv);
        for (const z of [-0.09, 0.09]) this.mesh(new THREE.SphereGeometry(0.04, 12, 8), brass, w - 0.1, 1.05, z, piv);
        if (d.bolt) this.box(0.5, 0.06, 0.05, this.plain(0x2b2622, { metalness: 0.7 }), w - 0.2, 1.3, 0.07, piv);
        const hold = new THREE.Group(); hold.add(piv); piv.position.x = -w / 2;
        hold.position.set(d.x, 0, d.z); if (d.axis === "z") hold.rotation.y = Math.PI / 2;
        this.group.add(hold); this.doors[d.id] = piv;
        piv.rotation.y = this.sim.space.doors[d.id].open ? -1.75 : 0;
      }
    }

    buildProps() {
      for (const p of this.sim.level.props) {
        const g = new THREE.Group(); g.position.set(p.x, 0, p.z); this.group.add(g);
        this["prop_" + p.type](g, p);
      }
      // Mutfak rafı ve asılı bakırlar
      const cu = this.plain(0x8a4a2a, { metalness: 0.85, roughness: 0.4 });
      this.box(2.6, 0.05, 0.3, this.surf("koyuAhsap"), 10, 1.75, -1.72);
      for (let i = 0; i < 5; i++) { const c = this.mesh(new THREE.CylinderGeometry(0.12 + i % 2 * 0.04, 0.09, 0.16 + i % 3 * 0.05, 14), cu, 9 + i * 0.48, 1.87, -1.72); c.rotation.y = i; }
      // Antre avizesi
      const ch = new THREE.Group(); ch.position.set(0, 2.75, 3); this.group.add(ch);
      const br = this.plain(0x5c4a2a, { metalness: 0.8, roughness: 0.5 });
      this.mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), br, 0, 0.42, 0, ch); const ring = this.mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 28), br, 0, 0, 0, ch); ring.rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; this.mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.12, 10), br, Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42, ch); }
      this.anim.push(t => { ch.rotation.z = Math.sin(t * 0.9) * 0.03; ch.rotation.x = Math.sin(t * 0.7 + 1) * 0.025; });
      // Antredeki kararmış ayna
      this.box(0.05, 1.5, 1.0, this.surf("koyuAhsap"), 4.86, 1.8, -0.9);
      this.mesh(new THREE.PlaneGeometry(0.84, 1.34), this.plain(0x1a2023, { metalness: 0.9, roughness: 0.18 }), 4.83, 1.8, -0.9).rotation.y = -Math.PI / 2;
    }

    prop_stairs(g, p) {
      const m = this.surf("doseme"), dk = this.surf("koyuAhsap");
      for (let i = 0; i < 9; i++) if (i !== 6) this.box(p.w, 0.06, 0.42, m, 0, 0.3 + i * 0.3, p.d / 2 - 0.25 - i * 0.4, g);
      this.box(0.08, 0.16, 4.6, dk, p.w / 2, 1.5, 0, g).rotation.x = 0.63;
      for (let i = 0; i < 9; i += 2) this.box(0.05, 0.9, 0.05, dk, p.w / 2, 0.75 + i * 0.3, p.d / 2 - 0.25 - i * 0.4, g);
      this.box(p.w, 1.4, 0.1, dk, 0, 0.7, -p.d / 2 + 0.6, g);
    }
    prop_console(g, p) { const m = this.surf("koyuAhsap"); this.box(p.w, 0.06, p.d, m, 0, 0.84, 0, g); this.box(p.w - 0.1, 0.18, p.d - 0.1, m, 0, 0.72, 0, g); this.legs(g, p.w - 0.1, p.d - 0.1, 0.64, m); }
    prop_stool(g, p) { const m = this.surf("ahsap"); this.mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 20), m, 0, 0.6, 0, g); this.legs(g, 0.42, 0.42, 0.58, m); }
    legs(g, w, d, h, m) { for (const x of [-1, 1]) for (const z of [-1, 1]) this.box(0.06, h, 0.06, m, x * w / 2, h / 2, z * d / 2, g); }
    prop_table(g, p) {
      const m = this.surf("ahsap"); this.box(p.w, 0.07, p.d, m, 0, 0.8, 0, g); this.legs(g, p.w - 0.16, p.d - 0.16, 0.77, m);
      const cu = this.plain(0x7a7468, { metalness: 0.6 }); this.mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.05, 18), cu, 0.55, 0.86, 0.1, g); this.mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 12), cu, 0.4, 0.88, -0.25, g);
      const ch = new THREE.Group(); ch.position.set(-0.1, 0, 1.0); ch.rotation.y = 2.8; g.add(ch); this.box(0.42, 0.05, 0.42, m, 0, 0.45, 0, ch); this.legs(ch, 0.36, 0.36, 0.45, m); this.box(0.42, 0.5, 0.04, m, 0, 0.75, -0.2, ch);
    }
    prop_desk(g, p) {
      const m = this.surf("koyuAhsap"); this.box(p.w, 0.06, p.d, m, 0, 0.78, 0, g); this.box(p.w - 0.1, 0.7, 0.45, m, 0, 0.38, -p.d / 2 + 0.28, g); this.box(p.w - 0.1, 0.7, 0.45, m, 0, 0.38, p.d / 2 - 0.28, g);
      // Makaralı kayıt cihazı
      const met = this.plain(0x4d4f50, { metalness: 0.6, roughness: 0.45 }); this.box(0.34, 0.16, 0.5, met, -0.25, 0.89, 0, g);
      for (const z of [-0.13, 0.13]) { const r = this.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20), this.plain(0x241a14), -0.25, 0.985, z, g); this.anim.push(t => { r.rotation.y = t * 0.4; }); }
    }
    prop_wardrobe(g, p) {
      const m = this.surf("koyuAhsap"), i = this.surf("ahsap"), f = p.face; this.box(p.w, 2.1, p.d, m, 0, 1.05, 0, g); this.box(p.w + 0.1, 0.08, p.d + 0.1, i, 0, 2.13, 0, g);
      for (const z of [-1, 1]) { this.box(0.03, 1.8, p.d / 2 - 0.06, i, f * (p.w / 2 + 0.01), 1.05, z * p.d / 4, g); this.mesh(new THREE.SphereGeometry(0.03, 8, 6), this.plain(0x9c7a3a, { metalness: 0.8 }), f * (p.w / 2 + 0.05), 1.05, z * 0.07, g); }
      for (let k = 0; k < 5; k++) this.box(0.035, 0.02, p.d - 0.35, this.plain(0x070504), f * (p.w / 2 + 0.013), 1.5 + k * 0.07, 0, g);
    }
    prop_hearth(g, p) {
      const s = this.surf("tas"); this.box(p.w, 0.5, p.d, s, 0, 0.25, 0, g); this.box(p.w, 1.5, 0.4, s, 0, 1.2, -p.d / 2 + 0.2, g); this.box(p.w, 1.5, 0.4, s, 0, 1.2, p.d / 2 - 0.2, g); this.box(p.w, 1.1, p.d, s, 0, 2.45, 0, g);
      this.box(0.1, 1.4, p.d - 0.7, this.plain(0x050404), p.w / 2 - 0.1, 1.2, 0, g);
      for (let i = 0; i < 4; i++) { const l = this.mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 8), this.plain(0x0e0b09), -0.05, 0.56 + i % 2 * 0.1, -0.2 + i * 0.13, g); l.rotation.set(Math.PI / 2, 0, i * 0.5); }
    }
    prop_jar(g, p) { const pts = [[0, 0], [0.2, 0], [0.34, 0.35], [0.3, 0.65], [0.16, 0.8], [0.2, 0.9]].map(v => new THREE.Vector2(v[0] * p.w / 0.7, v[1])); this.mesh(new THREE.LatheGeometry(pts, 20), this.plain(0x6b3f28, { side: THREE.DoubleSide, roughness: 0.95 }), 0, 0, 0, g); }
    prop_shelf(g, p) {
      const m = this.surf("koyuAhsap"); for (const y of [0.1, 0.65, 1.2, 1.8, 2.3]) this.box(p.w, 0.04, p.d, m, 0, y, 0, g); for (const x of [-p.w / 2, 0, p.w / 2]) this.box(0.05, 2.35, p.d, m, x, 1.17, 0, g);
      const R = CM.U.rng(7), cols = [0x3a2018, 0x23301f, 0x1e2838, 0x4a3a22, 0x15110e];
      for (const y of [0.12, 0.67, 1.82]) for (let x = -p.w / 2 + 0.08; x < p.w / 2 - 0.1;) { const w = 0.03 + R() * 0.05, h = 0.24 + R() * 0.16; if (R() < 0.85 && Math.abs(x) > 0.06) { const b = this.box(w, h, 0.26, this.plain(cols[R() * 5 | 0]), x, y + h / 2, -0.04, g); b.rotation.z = R() < 0.1 ? 0.15 : 0; } x += w + 0.006; }
      // Ses kayıt kutuları
      for (let i = 0; i < 6; i++) this.box(0.2, 0.2, 0.26, this.plain(0x6a5a40), -1.45 + i * 0.23, 1.32, 0, g);
    }
    prop_chest(g, p) { this.box(p.w, 0.5, p.d, this.surf("ahsap"), 0, 0.3, 0, g); this.box(p.w + 0.04, 0.12, p.d + 0.04, this.surf("koyuAhsap"), 0, 0.62, 0, g); for (const z of [-0.4, 0.4]) this.box(p.w + 0.06, 0.68, 0.05, this.plain(0x2d2822, { metalness: 0.7 }), 0, 0.34, z, g); }
    prop_astrolabe(g) {
      const br = this.plain(0x9a7838, { metalness: 0.85, roughness: 0.35 }); this.mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.85, 8), this.surf("koyuAhsap"), 0, 0.42, 0, g);
      const s = new THREE.Group(); s.position.y = 1.3; g.add(s); for (let i = 0; i < 4; i++) { const r = this.mesh(new THREE.TorusGeometry(0.38 - i * 0.05, 0.012, 8, 36), br, 0, 0, 0, s); r.rotation.set(i * 0.7, i * 0.9, 0); } this.mesh(new THREE.SphereGeometry(0.07, 14, 10), br, 0, 0, 0, s);
      this.anim.push(t => { s.rotation.y = t * 0.12; });
      // Kandil
      const c = this.mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffb35a }), 0.36, 0.98, 0.1, g); c.scale.y = 1.8; c.userData.noShadow = true; this.mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 12), br, 0.36, 0.89, 0.1, g);
    }
    prop_fireclock(g, p) {
      const m = this.surf("koyuAhsap"), br = this.plain(0xa98240, { metalness: 0.85, roughness: 0.35 });
      this.box(p.w, 3.0, p.d, m, 0, 1.5, 0, g); this.box(p.w + 0.12, 0.14, p.d + 0.2, m, 0, 3.05, 0, g);
      const f = new THREE.Group(); f.position.set(p.w / 2 + 0.02, 1.75, 0); f.rotation.y = Math.PI / 2; g.add(f);
      this.mesh(new THREE.CircleGeometry(0.72, 56), new THREE.MeshStandardMaterial({ map: X().dial(), roughness: 0.6 }), 0, 0, 0.005, f); this.mesh(new THREE.TorusGeometry(0.74, 0.045, 12, 56), br, 0, 0, 0.01, f);
      const hand = (len, w) => { const h = new THREE.Group(); f.add(h); const b = this.mesh(new THREE.BoxGeometry(w, len, 0.012), this.plain(0x0d0906, { metalness: 0.4 }), 0, len / 2 - 0.07, 0, h); b.userData.noShadow = true; return h; };
      this.hourHand = hand(0.42, 0.05); this.hourHand.position.z = 0.03; this.minHand = hand(0.64, 0.028); this.minHand.position.z = 0.05;
      this.mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), br, 0, 0, 0.05, f).rotation.x = Math.PI / 2;
      // Kol ve çan
      this.lever = new THREE.Group(); this.lever.position.set(p.w / 2, 1.0, 1.08); g.add(this.lever); this.mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 10), br, 0, 0.25, 0, this.lever); this.mesh(new THREE.SphereGeometry(0.05, 14, 10), this.plain(0x7a1c14), 0, 0.52, 0, this.lever);
      this.mesh(new THREE.SphereGeometry(0.32, 24, 12, 0, 7, 0, Math.PI / 2), br, 0, 3.15, 0, g);
      this.leverT = 0;
    }
    prop_well(g) {
      const s = this.surf("tas"), w = this.surf("koyuAhsap"), ir = this.plain(0x2b2724, { metalness: 0.7, roughness: 0.5 });
      const wrap = (geo, u, v) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return geo; };
      const ring = new THREE.Mesh(wrap(new THREE.CylinderGeometry(1.12, 1.18, 0.75, 28, 1, true), 3, 0.4), s); ring.position.y = 0.375; g.add(ring);
      const inner = new THREE.Mesh(wrap(new THREE.CylinderGeometry(0.86, 0.86, 0.75, 28, 1, true), 2, 0.4), this.surf("tas", { side: THREE.BackSide })); inner.position.y = 0.375; g.add(inner);
      const top = this.mesh(new THREE.RingGeometry(0.86, 1.12, 28), s, 0, 0.75, 0, g); top.rotation.x = -Math.PI / 2;
      const hole = this.mesh(new THREE.CircleGeometry(0.86, 28), new THREE.MeshBasicMaterial({ color: 0x010203 }), 0, 0.03, 0, g); hole.rotation.x = -Math.PI / 2; hole.userData.noShadow = true;
      for (const x of [-1, 1]) this.box(0.12, 1.9, 0.12, w, x * 1.02, 0.95, 0.1, g);
      this.drum = new THREE.Group(); this.drum.position.set(0, 1.55, 0.1); g.add(this.drum); const dr = this.mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 14), w, 0, 0, 0, this.drum); dr.rotation.z = Math.PI / 2;
      this.box(0.04, 0.36, 0.04, ir, 1.14, 0.16, 0, this.drum); this.box(0.22, 0.04, 0.04, ir, 1.24, 0.33, 0, this.drum);
      this.chain = this.mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), ir, 0, 1.0, 0.1, g);
      this.bucket = this.mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.36, 16, 1, true), this.surf("ahsap", { side: THREE.DoubleSide }), 0, 0.9, 0.1, g);
    }
    prop_column(g, p) { const s = this.surf("tas"); this.mesh(new THREE.CylinderGeometry(0.27, 0.3, 3.4, 20), s, 0, 1.7, 0, g); this.box(p.w, 0.3, p.d, s, 0, 0.15, 0, g); this.box(p.w, 0.34, p.d, s, 0, 3.4, 0, g); }

    // --- toplanabilir nesneler ---
    buildItems() {
      const br = this.plain(0xa98240, { metalness: 0.85, roughness: 0.35 });
      const flat = (g, w, h, tex) => { const m = this.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide }), 0, 0, 0, g); m.userData.noShadow = true; return m; };
      const make = {
        envelope: g => { flat(g, 0.3, 0.2, X().page("mektup")).rotation.z = 0.08; g.position.z -= 0.05; this.mesh(new THREE.CircleGeometry(0.025, 14), this.plain(0x7a1814), 0, 0, 0.012, g); },
        lamp: g => g.add(CM.makeLamp(this, false)),
        radio: g => { this.box(0.24, 0.14, 0.06, this.plain(0x8a2f22, { roughness: 0.4 }), 0, -0.03, 0, g); this.mesh(new THREE.CircleGeometry(0.045, 18), this.plain(0x111111), -0.05, -0.03, 0.032, g); this.mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.4, 6), br, 0.1, 0.2, 0, g).rotation.z = -0.3; g.rotation.y = -2.3; },
        clipping: g => { flat(g, 0.3, 0.4, X().page("gazete")).rotation.set(-Math.PI / 2, 0, 0.3); },
        notebook: g => { this.box(0.24, 0.04, 0.32, this.plain(0x3a1f1a), 0, -0.02, 0, g).rotation.y = 0.2; const f = flat(g, 0.21, 0.29, X().page("mektup")); f.rotation.set(-Math.PI / 2, 0, 0.2); f.position.y = 0.006; },
        key: g => { const r = this.mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 18), br, 0, -0.03, 0, g); r.rotation.x = Math.PI / 2; this.box(0.018, 0.015, 0.16, br, 0, -0.03, 0.11, g); this.box(0.05, 0.015, 0.02, br, 0.03, -0.03, 0.17, g); g.rotation.y = 0.7; },
        photo: g => { flat(g, 0.24, 0.18, X().photo()).rotation.set(-0.15, Math.PI, 0); },
        charm: g => { this.mesh(new THREE.DodecahedronGeometry(0.06), this.plain(0x8d9298, { metalness: 0.9, roughness: 0.3 }), 0, 0, 0, g); },
        paperN: g => { flat(g, 0.32, 0.42, X().page("mektup")).position.z = -0.03; },
        plaqueN: g => { this.box(0.6, 0.76, 0.03, br, 0, 0, -0.03, g); flat(g, 0.52, 0.68, X().page("levha")).position.z = -0.01; },
        can: g => { this.box(0.24, 0.32, 0.16, this.plain(0x31506b, { metalness: 0.5, roughness: 0.5 }), 0, -0.18, 0, g); this.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), br, 0.06, 0.01, 0, g); }
      };
      if (this.itemMakers) Object.assign(make, this.itemMakers(br));
      for (const it of this.sim.level.interactables) {
        if (!it.mesh) continue;
        const g = new THREE.Group(); g.position.set(it.x, it.y, it.z); this.group.add(g); make[it.mesh](g);
        this.items[it.id] = { g, it };
      }
      // Alınabilir nesnelerin üstünde hafif bir ışıltı: karanlıkta yön verir.
      const gm = new THREE.SpriteMaterial({ map: X().glow(), color: 0xffd9a0, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending });
      for (const id in this.items) { const s = new THREE.Sprite(gm); s.scale.setScalar(0.55); this.items[id].g.add(s); this.items[id].glow = s; }
      this.glowMat = gm;
    }

    buildStreet() {
      // Karşı sıra ve yan cepheler: yalnız silüet
      const w = this.surf("cephe", { color: 0x777c88 }), dk = this.surf("koyuAhsap");
      const lit = new THREE.MeshBasicMaterial({ color: 0xb08040 }), off = this.plain(0x0a0d12, { roughness: 0.2 });
      const R = CM.U.rng(11);
      for (let i = 0; i < 5; i++) {
        const x = -10 + i * 5, h = 6 + R() * 3; this.box(4.9, h, 3, w, x, h / 2, 18.6);
        this.box(2.6, 2.3, 0.9, w, x, 4.4, 16.9); this.box(5.1, 0.2, 3.8, dk, x, h, 18.4);
        for (const o of [-0.7, 0.7]) this.mesh(new THREE.PlaneGeometry(0.7, 1.3), i === 3 && o > 0 ? lit : off, x + o, 4.4, 16.44).rotation.y = Math.PI;
      }
      for (const x of [-13.6, 13.6]) this.box(3, 7, 10, w, x, 3.5, 13);
      // Konağın üst katı ve cumbası
      const cw = this.surf("cephe"); this.box(24, 3.6, 0.3, cw, 0, 5.5, 7.95); this.box(4.6, 2.6, 1.3, cw, 0, 5.0, 8.7); this.box(24.6, 0.25, 1.8, dk, 0, 7.4, 8.3);
      for (const x of [-1.9, 1.9]) { const b = this.box(0.14, 1.5, 0.14, dk, x, 3.2, 8.5); b.rotation.x = 0.8; }
      for (const x of [-1.4, 0, 1.4]) this.mesh(new THREE.PlaneGeometry(0.85, 1.6), off, x, 5.1, 9.36);
      this.box(2.0, 0.16, 0.7, this.surf("tasZemin"), 0, 0.02, 8.5);
      // Sokak lambası
      const ir = this.plain(0x14171a, { metalness: 0.6 }); this.mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.2, 10), ir, -4.4, 2.1, 12.2); this.box(1.0, 0.05, 0.05, ir, -3.95, 4.15, 12.2);
      const bulb = this.mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffc070 }), -3.5, 4.0, 12.2); bulb.userData.noShadow = true;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: X().glow(), color: 0xff9a40, opacity: 0.3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(1.5); s.position.copy(bulb.position); this.group.add(s);
    }

    // --- katmanlar ---
    fade(obj, mode, x, z, base = 1, range = 9) { obj.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.userData.noShadow = true; } }); this.fades.push({ obj, mode, x, z, base, range }); }
    buildLayers() {
      // Yıkıntı: yalnız bugünde
      for (const l of this.sim.level.layers) {
        const g = new THREE.Group(); g.position.set(l.x, 0, l.z); this.group.add(g); const R = CM.U.rng(5), char = this.surf("koyuAhsap", { color: 0x55504c });
        for (let i = 0; i < 13; i++) { const b = this.box(0.15, 1.3 + R() * 1.6, 0.17, char, (R() - 0.5) * 0.7, 0.4 + R() * 1.5, (R() - 0.5) * 1.4, g); b.rotation.set((R() - 0.5) * 2.2, R() * 3, (R() - 0.5) * 1.6); }
        for (let i = 0; i < 16; i++) { const s = 0.15 + R() * 0.3; this.box(s, s * 0.7, s, this.surf("tas"), (R() - 0.5) * 1.3, s * 0.3, (R() - 0.5) * 1.6, g).rotation.y = R() * 3; }
        this.fade(g, "present", l.x, l.z, 1, 14);
      }
      for (const g of this.sim.level.ghosts) {
        const [x, y, z] = g.at;
        let o;
        if (g.type === "text") {
          const lines = g.text.split("\n").length;
          o = new THREE.Mesh(new THREE.PlaneGeometry(g.w, g.w * 0.25 * lines), new THREE.MeshBasicMaterial({ map: X().writing(g.text), depthWrite: false, blending: THREE.AdditiveBlending }));
        } else {
          const k = g.small ? 0.75 : 1, ph = x * 3 + z;
          o = new THREE.Mesh(new THREE.PlaneGeometry(0.95 * k, 1.9 * k), new THREE.MeshBasicMaterial({ map: X().figure(Math.abs(ph * 100) | 0), depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
          // Hep oyuncuya dönüktür
          this.anim.push(t => { o.position.y = 0.95 * k + Math.sin(t * 0.8 + ph) * 0.03; o.rotation.y = Math.atan2(this.sim.pos.x - x, this.sim.pos.z - z); o.scale.x = 1 + Math.sin(t * 1.7 + ph) * 0.04; });
        }
        o.position.set(x, y, z); o.rotation.y = g.rot; this.group.add(o);
        this.fade(o, "past", x, z, g.type === "text" ? 1 : 0.42, 7);
      }
    }

    buildLights() {
      const add = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.8); l.position.set(x, y, z); this.scene.add(l); return l; };
      this.hemi = new THREE.HemisphereLight(0x8fa6c8, 0x2a2420, 0.34); this.scene.add(this.hemi);
      this.street = add(0xffa65c, 42, 20, -3.5, 3.9, 12.2);
      this.moon = add(0x7f9ccc, 7, 11, 0, 2.9, 5.6);
      this.kandil = add(0xffa552, 5, 9, 3.76, 1.15, -12.3);
      this.wellMoon = add(0x86a6d8, 16, 15, 1.5, 6.5, -18);
    }

    update(sim, dt, t) {
      for (const fn of this.anim) fn(t);
      const k = 1 - Math.exp(-dt * 7);
      for (const id in this.doors) { const p = this.doors[id]; p.rotation.y += ((sim.space.doors[id].open ? -1.75 : 0) - p.rotation.y) * k; }
      for (const id in this.items) { const v = this.items[id], hid = v.it.taken && v.it.taken(sim); v.g.visible = !hid; v.glow.visible = !v.it.taken || !hid; }
      this.glowMat.opacity = 0.1 + Math.sin(t * 2) * 0.04;
      for (const f of this.fades) {
        const near = 1 - CM.U.smooth(f.range * 0.55, f.range, Math.hypot(sim.pos.x - f.x, sim.pos.z - f.z));
        const a = f.mode === "past" ? sim.blend * near * f.base : 1 - sim.blend * near * 0.94;
        f.obj.visible = a > 0.01;
        if (f.obj.visible) f.obj.traverse(o => { if (o.isMesh) { o.material.opacity = a; o.material.depthWrite = f.mode === "present" && a > 0.6; } });
      }
      if (sim.level.deep) return this.updateDeep(sim, dt, t);
      const m = sim.state.clock.min;
      this.minAng = this.minAng === undefined ? m : this.minAng + ((((m - this.minAng) % 720) + 1080) % 720 - 360) * Math.min(1, dt * 16);
      this.minHand.rotation.z = -this.minAng / 60 * Math.PI * 2; this.hourHand.rotation.z = -this.minAng / 720 * Math.PI * 2;
      this.leverT = Math.max(0, this.leverT - dt * 0.9); this.lever.rotation.z = -Math.sin(this.leverT * Math.PI) * 1.1;
      const w = sim.state.winch / CM.CONFIG.winch.need; this.drum.rotation.x = w * 22; this.bucket.position.y = 0.95 - w * 1.1; this.bucket.visible = w < 0.85;
      this.chain.scale.y = 0.6 + w * 0.9; this.chain.position.y = 1.5 - this.chain.scale.y / 2;
      this.kandil.intensity = 5 * (0.85 + Math.sin(t * 11) * 0.06 + Math.sin(t * 7.3) * 0.08);
      this.street.intensity = 42 * (Math.sin(t * 31) > 0.985 || Math.sin(t * 0.37) > 0.995 ? 0.35 : 1);
    }

    dispose() { this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); }
  }

  // Gaz lambası hem sahnede hem elde kullanılır.
  CM.makeLamp = (w, lit) => {
    // Eldeki lamba ışığın dibinde durur; patlamasın diye koyu ve mat malzeme kullanır.
    const g = new THREE.Group(), br = lit ? new THREE.MeshLambertMaterial({ color: 0x0c0703 }) : w.plain(0xa07a35, { metalness: 0.85, roughness: 0.35 });
    const M = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.userData.noShadow = true; g.add(m); return m; };
    M(new THREE.CylinderGeometry(0.075, 0.09, 0.09, 20), br, -0.12); M(new THREE.CylinderGeometry(0.045, 0.07, 0.03, 20), br, -0.06); M(new THREE.CylinderGeometry(0.06, 0.05, 0.02, 20), br, 0.125);
    const glass = M(new THREE.CylinderGeometry(0.05, 0.062, 0.17, 20, 1, true), new THREE.MeshBasicMaterial({ color: lit ? 0x4a3018 : 0x2a3034, transparent: true, opacity: lit ? 0.16 : 0.3, side: THREE.DoubleSide, depthWrite: false }), 0.035);
    glass.renderOrder = 3;
    const h = M(new THREE.TorusGeometry(0.095, 0.005, 6, 24, Math.PI), br, 0.1); h.scale.y = 1.2;
    const flame = M(new THREE.SphereGeometry(0.018, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffc26a }), 0.0); flame.scale.y = 2.6; flame.visible = lit;
    g.userData.flame = flame; return g;
  };

  CM.World = World;
})();
