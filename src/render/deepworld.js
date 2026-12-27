// 2. ve 3. Perde sahneleri. 1. Perde'nin World sınıfını genişletir, onu değiştirmez.
(function () {
  const U = CM.U, X = CM.Textures;

  // --- ek dokular ---
  const waterTex = () => {
    const t = X.fromDraw(256, 256, (g, w, h) => {
      const R = U.rng(21); g.fillStyle = "#777"; g.fillRect(0, 0, w, h); g.filter = "blur(5px)";
      for (let i = 0; i < 150; i++) { const v = R() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${0.1 + R() * 0.25})`; const x = R() * w, y = R() * h, a = 14 + R() * 34, b = 3 + R() * 6; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + ox, y + oy, a, b, R() * 0.5, 0, 7); g.fill(); } }
    });
    t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  // Yıpranmış, yosunlu mermer
  const marbleTex = () => {
    const t = X.fromDraw(512, 512, (g, w, h) => {
      const R = U.rng(8); g.fillStyle = "#8f958c"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r), c = R() < 0.45 ? "40,58,44" : R() < 0.6 ? "30,30,28" : "190,190,175"; gr.addColorStop(0, `rgba(${c},${R() * 0.4})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(35,38,36,${0.15 + R() * 0.4})`; g.lineWidth = 0.6 + R() * 1.6; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 12; k++) { x += (R() - 0.35) * 44; y += (R() - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${R() < 0.6 ? "0,0,0" : "230,230,215"},${R() * 0.22})`; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 3); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  const ARAP = { elif: "ا", be: "ب", cim: "ج", dal: "د", he: "ه", vav: "و", ze: "ز", ha: "ح", ti: "ط", ye: "ي" };
  const drawTile = (g, w, h, harf, sel) => {
    g.fillStyle = harf ? "#d5d9cc" : "#57534a"; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = sel ? "#e08a2e" : "#1c4f86"; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 4; g.strokeStyle = "#1f7a80"; g.strokeRect(34, 34, w - 68, h - 68);
    g.fillStyle = "#96341f"; for (const [x, y] of [[50, 50], [w - 50, 50], [50, h - 50], [w - 50, h - 50]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
    g.textAlign = "center"; g.textBaseline = "middle";
    if (harf) { g.fillStyle = "#143c6b"; g.font = "bold 170px 'Traditional Arabic','Times New Roman',serif"; g.fillText(ARAP[harf], w / 2, h * 0.42); g.font = "bold 44px Georgia,serif"; g.fillStyle = "#5a2416"; g.fillText(CM.HARF_AD[harf], w / 2, h * 0.8); }
    else { g.strokeStyle = "#2c2924"; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 80); g.lineTo(130, 170); g.lineTo(100, 240); g.lineTo(190, 330); g.stroke(); }
  };
  // Mühürlü Kadın: yüzünü saçı ve kırmızı mühür örter; etekleri suya karışır.
  const womanTex = () => X.fromDraw(512, 1024, (g, w) => {
    const R = U.rng(45), c = w / 2;
    const dress = (s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(c - 34 * s, 205); g.quadraticCurveTo(c - 105 * s, 235, c - 96 * s, 420); g.lineTo(c - 84 * s, 560); g.quadraticCurveTo(c - 130 * s, 800, c - 150 * s, 1010); g.lineTo(c + 150 * s, 1010); g.quadraticCurveTo(c + 130 * s, 800, c + 84 * s, 560); g.lineTo(c + 96 * s, 420); g.quadraticCurveTo(c + 105 * s, 235, c + 34 * s, 205); g.fill(); };
    g.filter = "blur(18px)"; dress(1.12, "rgba(120,160,220,.35)"); g.filter = "blur(2px)"; dress(1, "#aebbd0"); g.filter = "none";
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(20,30,55,${0.05 + R() * 0.2})`; g.lineWidth = 1 + R() * 5; const x = c + (R() - 0.5) * 150; g.beginPath(); g.moveTo(x, 260); g.quadraticCurveTo(x + (R() - 0.5) * 30, 600, c + (x - c) * 1.9, 1010); g.stroke(); }
    g.fillStyle = "#8995a8"; g.beginPath(); g.ellipse(c, 130, 50, 72, 0, 0, 7); g.fill(); g.fillRect(c - 17, 180, 34, 50);
    for (let i = 0; i < 260; i++) { const a = R(), x = c + (a - 0.5) * 128; if (Math.abs(x - c) < 24 && R() < 0.72) continue; g.strokeStyle = `rgba(4,6,12,${0.55 + R() * 0.45})`; g.lineWidth = 1.5 + R() * 3; g.beginPath(); g.moveTo(c + (a - 0.5) * 70, 66 + Math.abs(a - 0.5) * 40); g.bezierCurveTo(x, 100, x + (R() - 0.5) * 26, 280, x + (R() - 0.5) * 50, 380 + R() * 210); g.stroke(); }
    g.fillStyle = "#05070d"; g.beginPath(); g.ellipse(c, 84, 52, 34, 0, Math.PI, 0); g.fill();
    g.fillStyle = "#7d1712"; g.beginPath(); g.arc(c, 138, 27, 0, 7); g.fill(); g.strokeStyle = "#2b0504"; g.lineWidth = 4; g.beginPath(); g.arc(c, 138, 18, 0, 7); g.moveTo(c - 18, 138); g.lineTo(c + 18, 138); g.moveTo(c, 120); g.lineTo(c, 156); g.stroke();
    g.globalCompositeOperation = "destination-out"; const gr = g.createLinearGradient(0, 720, 0, 1010); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = gr; g.fillRect(0, 720, w, 304);
  });

  class DeepWorld extends CM.World {
    buildRooms() {
      this.deepMats();
      const floor = { sahanlik: "tasZemin", cinili_nis: "tasZemin", kule: "tasZemin", disli: "tasZemin", cifte_muhur: "tasZemin" };
      for (const id in this.sim.level.rooms) {
        const r = this.sim.level.rooms[id], w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
        if (r.water) this.water(w, d, cx, 0.02, cz); else this.box(w, 0.1, d, this.surf(floor[id]), cx, -0.05, cz);
        this.box(w, 0.1, d, this.surf("tas"), cx, r.h + 0.05, cz);
        // Tuğla kemerler
        if (r.h > 4.2) for (let z = r.z0 + 2.2; z < r.z1 - 1; z += 4.4) this.box(w, 0.45, 0.5, this.surf("tas"), cx, r.h - 0.22, z);
      }
    }
    deepMats() {
      const bump = waterTex(); bump.repeat.set(5, 5);
      this.waterMat = new THREE.MeshStandardMaterial({ color: 0x0a1c22, roughness: 0.12, metalness: 0.55, bumpMap: bump, bumpScale: 2.2, transparent: true, opacity: 0.72 });
      this.anim.push(t => bump.offset.set(t * 0.012, Math.sin(t * 0.1) * 0.05 + t * 0.006));
      const mt = marbleTex(); this.stone = new THREE.MeshStandardMaterial({ map: mt, bumpMap: mt, bumpScale: 2, roughness: 0.9, color: 0xa4aaa2 }); this.stone.userData.m = 1.6; this.bronze = this.plain(0x8a6a34, { metalness: 0.85, roughness: 0.38 }); this.iron = this.plain(0x2b2825, { metalness: 0.75, roughness: 0.5 });
    }
    water(w, d, x, y, z) { const m = this.mesh(new THREE.PlaneGeometry(w, d), this.waterMat, x, y, z); m.rotation.x = -Math.PI / 2; m.userData.noShadow = true; m.renderOrder = 1; return m; }
    // Suya düşen sahte yansıma: nesnenin y ekseninde çevrilmiş kopyası
    reflect(g) { const c = g.clone(true); c.scale.y *= -1; c.position.y = -c.position.y; c.traverse(o => { o.userData = { noShadow: true }; }); this.group.add(c); return c; }

    buildDoors() {
      const lv = this.sim.level, all = lv.doors; lv.doors = all.filter(d => !d.auto); super.buildDoors(); lv.doors = all;
      for (const d of all.filter(d => d.auto)) {
        const g = new THREE.Group(); g.position.set(d.x, 0, d.z); this.group.add(g);
        for (let i = 0; i < 9; i++) this.box(0.05, 2.3, 0.05, this.iron, -d.w / 2 + 0.1 + i * (d.w - 0.2) / 8, 1.15, 0, g); for (const y of [0.35, 1.1, 1.85]) this.box(d.w, 0.06, 0.07, this.iron, 0, y, 0, g);
        this.grate = g;
      }
    }

    buildProps() {
      for (const p of this.sim.level.props) { const g = new THREE.Group(); g.position.set(p.x, 0, p.z); this.group.add(g); this["prop_" + p.type](g, p); }
      if (this.sim.level.kandil) this.buildKandil();
      this.buildWatcher(); this.buildWoman();
    }
    buildStreet() { this.level2extras(); }

    // --- ortak eşyalar ---
    prop_crate(g, p) { const m = this.surf("ahsap"); this.box(p.w, 0.62, p.d, m, 0, 0.31, 0, g); this.box(p.w + 0.06, 0.06, p.d + 0.06, this.surf("koyuAhsap"), 0, 0.65, 0, g); for (const x of [-1, 1]) this.box(0.07, 0.6, p.d + 0.03, this.surf("koyuAhsap"), x * (p.w / 2 - 0.1), 0.31, 0, g); }
    prop_pedestal(g, p) { this.box(p.w, 0.2, p.d, this.stone, 0, 0.1, 0, g); this.mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.7, 8), this.stone, 0, 0.5, 0, g); this.box(p.w * 0.85, 0.1, p.d * 0.85, this.stone, 0, 0.9, 0, g); }
    prop_tallcolumn(g, p) {
      const h = 5.5, wrap = new THREE.CylinderGeometry(p.w * 0.36, p.w * 0.4, h, 18), uv = wrap.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.8, uv.getY(i) * 1.6);
      this.mesh(wrap, this.stone, 0, h / 2, 0, g); this.box(p.w * 1.05, 0.4, p.w * 1.05, this.stone, 0, 0.12, 0, g); const cap = this.mesh(new THREE.CylinderGeometry(p.w * 0.72, p.w * 0.38, 0.55, 4), this.stone, 0, h + 0.1, 0, g); cap.rotation.y = Math.PI / 4;
      if (this.sim.level.rooms[this.sim.space.roomAt(p.x, p.z)].water) this.reflect(g);
    }
    prop_turncolumn(g, p) {
      this.mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.35, 20), this.bronze, 0, 0.17, 0, g); const s = new THREE.Group(); g.add(s); this.mesh(new THREE.CylinderGeometry(0.26, 0.3, 2.7, 8), this.stone, 0, 1.7, 0, s);
      // Gölgeyi veren çıkıntı ve tutamaklar
      this.box(0.16, 0.5, 0.75, this.stone, 0, 2.9, 0.15, s); for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const b = this.box(0.05, 0.05, 0.5, this.bronze, Math.sin(a) * 0.4, 1.15, Math.cos(a) * 0.4, s); b.rotation.y = a; }
      (this.turners = this.turners || [])[p.i] = s; this.reflect(g);
    }

    // --- Bekçi ve heykeller aynı kalıptan çıkar ---
    statue() {
      const R = U.rng(77), g = new THREE.Group(), s = this.wetStone = this.wetStone || new THREE.MeshStandardMaterial({ map: this.stone.map, bumpMap: this.stone.map, bumpScale: 3, color: 0x5c635c, roughness: 0.55, metalness: 0.08 });
      const rough = (geo, k) => { const a = geo.attributes.position, seen = {}; for (let i = 0; i < a.count; i++) { const key = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(3)).join(), d = seen[key] = seen[key] || [0, 0, 0].map(() => (R() - 0.5) * k); a.setXYZ(i, a.getX(i) + d[0], a.getY(i) + d[1], a.getZ(i) + d[2]); } geo.computeVertexNormals(); return geo; };
      const robe = [[0.46, 0], [0.4, 0.35], [0.33, 0.8], [0.27, 1.2], [0.29, 1.42], [0.31, 1.58], [0.24, 1.7], [0.11, 1.78], [0.1, 1.95]].map(v => new THREE.Vector2(...v)), L = new THREE.LatheGeometry(robe, 90);
      { const a = L.attributes.position; for (let i = 0; i < a.count; i++) { const an = Math.atan2(a.getZ(i), a.getX(i)), f = 1 + (Math.sin(an * 11) * 0.055 + Math.sin(an * 23 + 1) * 0.025) * U.clamp(1.5 - a.getY(i), 0, 1); a.setX(i, a.getX(i) * f * 1.08); a.setZ(i, a.getZ(i) * f * 0.8); } L.computeVertexNormals(); }
      this.mesh(L, s, 0, 0, 0, g);
      const head = new THREE.Group(); head.position.y = 2.04; head.rotation.x = 0.16; g.add(head); this.mesh(rough(new THREE.SphereGeometry(0.17, 18, 14), 0.015), s, 0, 0, 0, head).scale.set(0.95, 1.3, 1);
      this.mesh(new THREE.SphereGeometry(0.215, 24, 16, 0, 6.3, 0, 1.9), s, 0, 0.02, -0.06, head).scale.set(0.98, 1.4, 1.05);
      // Omuzlara inen örtü
      const veil = this.mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.5, 40, 3, true, Math.PI * 0.32, Math.PI * 1.36), s, 0, -0.27, -0.03, head); veil.material.side = THREE.DoubleSide;
      // Yüzü örten mühür
      const seal = new THREE.MeshStandardMaterial({ color: 0x15100a, metalness: 0.3, roughness: 0.7, emissive: 0xb83206, emissiveIntensity: 0 }), plate = this.plain(0x1d1812, { metalness: 0.5, roughness: 0.6 }); const d = this.mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.04, 28), plate, 0, -0.02, 0.17, head); d.rotation.x = Math.PI / 2;
      for (const a of [0, 1, 2]) this.box(0.013, 0.2, 0.02, seal, 0, -0.02, 0.2, head).rotation.z = a * Math.PI / 3; const ring = this.mesh(new THREE.TorusGeometry(0.085, 0.007, 8, 24), seal, 0, -0.02, 0.195, head); ring.scale.setScalar(1); g.scale.set(1.12, 1.24, 1.12);
      for (const x of [-1, 1]) { const a = this.mesh(rough(new THREE.CapsuleGeometry(0.085, 0.55, 4, 10), 0.02), s, x * 0.3, 1.3, 0.12, g); a.rotation.set(-0.5, 0, x * 0.25); const f = this.mesh(new THREE.CapsuleGeometry(0.06, 0.34, 4, 8), s, x * 0.14, 1.12, 0.32, g); f.rotation.set(0.2, 0, x * 1.25); }
      g.userData = { head, seal }; return g;
    }
    prop_statue(g, p) { const s = this.statue(); s.rotation.y = p.yaw; g.add(s); this.reflect(g); }
    buildWatcher() { const w = this.statue(); this.group.add(w); this.watcherG = w; this.watcherR = w.clone(true); this.watcherR.scale.y = -1.24; this.watcherR.traverse(o => { o.userData = { noShadow: true }; }); this.group.add(this.watcherR); }
    buildWoman() {
      this.womanMat = new THREE.MeshBasicMaterial({ map: womanTex(), transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide });
      const m = this.mesh(new THREE.PlaneGeometry(1.15, 2.3), this.womanMat, 0, 1.12, 0); m.userData.noShadow = true; m.renderOrder = 4; this.womanG = m;
      const r = this.mesh(new THREE.PlaneGeometry(1.15, 2.3), this.womanMat, 0, -1.12, 0); r.scale.y = -1; r.userData.noShadow = true; this.womanR = r;
    }

    // --- 2. Perde ---
    prop_cinipano(g, p) {
      this.box(p.w, 3.1, p.d, this.stone, 0.05, 1.55, 0, g); this.box(p.w + 0.06, 0.2, p.d + 0.2, this.bronze, 0.03, 3.1, 0, g); const cini = this.surf("cini"); this.box(0.04, 0.55, p.d, cini, -p.w / 2 + 0.04, 0.42, 0, g); this.box(0.04, 0.5, p.d, cini, -p.w / 2 + 0.04, 2.6, 0, g);
      this.tiles = [-1, 0, 1].map(i => { const cv = X.canvas(320, 400, (x, w, h) => drawTile(x, w, h, null, false)), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const m = this.mesh(new THREE.PlaneGeometry(0.84, 1.05), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.35 }), -p.w / 2 + 0.02, 1.52, i * 1.0, g); m.rotation.y = -Math.PI / 2; m.userData.noShadow = true; return { cv, tx, key: "" }; });
    }
    prop_pool(g, p) {
      const s = this.stone, h = p.w / 2; for (const [x, z, w, d] of [[0, -h + 0.15, p.w, 0.3], [0, h - 0.15, p.w, 0.3], [-h + 0.15, 0, 0.3, p.w], [h - 0.15, 0, 0.3, p.w]]) this.box(w, 0.5, d, s, x, 0.25, z, g);
      this.poolMat = new THREE.MeshStandardMaterial({ color: 0x0a2430, roughness: 0.08, metalness: 0.5, bumpMap: this.waterMat.bumpMap, bumpScale: 1, emissive: 0x2f78c8, emissiveIntensity: 0 }); const w = this.mesh(new THREE.PlaneGeometry(p.w - 0.6, p.d - 0.6), this.poolMat, 0, 0.4, 0, g); w.rotation.x = -Math.PI / 2; w.userData.noShadow = true;
      this.bars = [0, 1, 2].map(i => { const m = this.mesh(new THREE.PlaneGeometry(0.34, 5), new THREE.MeshBasicMaterial({ color: [0x000309, 0x00050d, 0x000206][i], transparent: true, opacity: 0, depthWrite: false }), 0, 0.42 + i * 0.006, 0, g); m.rotation.x = -Math.PI / 2; m.userData.noShadow = true; m.renderOrder = 2 + i; return m; });
      // Hedef çizgi: suyun dibindeki bronz şerit
      const l = this.mesh(new THREE.PlaneGeometry(0.05, 5.3), new THREE.MeshBasicMaterial({ color: 0x9a7838, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.45, 0, g); l.rotation.x = -Math.PI / 2; l.userData.noShadow = true; l.renderOrder = 6;
    }
    prop_altar2(g, p) { this.box(p.w, 0.9, p.d, this.stone, 0, 0.45, 0, g); this.box(p.w + 0.2, 0.12, p.d + 0.15, this.stone, 0, 0.96, 0, g); for (const x of [-0.85, 0.85]) this.mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.2, 10), this.plain(0xb8ab8c), x, 1.12, 0.1, g); this.box(0.2, 0.12, 0.06, this.plain(0x6b241b), 0.1, 1.08, 0, g); }
    buildKandil() {
      this.flames = this.sim.level.kandil.map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 1.5, z); this.group.add(g); this.mesh(new THREE.CylinderGeometry(0.12, 0.05, 0.1, 14), this.bronze, 0, 0, 0, g); this.box(0.3, 0.03, 0.03, this.bronze, Math.sign(x) * 0.12, -0.04, 0, g); const f = this.mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0x7ab4ff }), 0, 0.1, 0, g); f.scale.y = 2; f.userData.noShadow = true; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: X.glow(), color: 0x4f8dff, opacity: 0.35, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.9); f.add(s); s.scale.y = 0.45; return f; });
    }
    level2extras() {
      const lv = this.sim.level;
      if (lv.plate) {
        const [x, y, z] = lv.plate, g = new THREE.Group(); g.position.set(x, y, z); this.group.add(g); this.plateMat = new THREE.MeshStandardMaterial({ color: 0xa67c3a, metalness: 0.95, roughness: 0.22, emissive: 0x3f86ff, emissiveIntensity: 0 });
        const d = this.mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 48), this.plateMat, 0, 0, 0, g); d.rotation.x = Math.PI / 2; for (const r of [0.95, 0.7, 0.35]) this.mesh(new THREE.TorusGeometry(r, 0.025, 8, 48), this.bronze, 0, 0, 0.04, g);
        [-24.5, -27.5, -30.5].forEach((vz, i) => {
          const v = new THREE.Group(); v.position.set(-7.85, 1.2, vz); this.group.add(v); const pipe = this.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 14), this.bronze, 0.18, 0.55, 0, v); pipe.rotation.z = Math.PI / 2; this.mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), this.bronze, 0.2, 0, 0, v).rotation.y = Math.PI / 2; this.box(0.03, 0.34, 0.03, this.bronze, 0.2, 0, 0, v); this.box(0.03, 0.03, 0.34, this.bronze, 0.2, 0, 0, v);
          if (i === 1) { this.dripMesh = this.mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.22, 6), new THREE.MeshBasicMaterial({ color: 0x9fc4e0, transparent: true, opacity: 0.75 }), 0.42, 0.4, 0, v); this.dripMesh.userData.noShadow = true; }
        });
        // Kapak yalnız geçmiş katmanında görünür.
        const h = new THREE.Group(); h.position.set(lv.hatch[0], 0.05, lv.hatch[1]); this.group.add(h); this.mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 32), this.bronze, 0, 0, 0, h); this.mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 32), this.iron, 0, 0.03, 0, h).rotation.x = Math.PI / 2; this.mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 18), this.iron, 0, 0.08, 0.25, h).rotation.x = 0.4; this.box(0.9, 0.03, 0.06, this.iron, 0, 0.05, 0, h); this.fade(h, "past", ...lv.hatch, 1, 12); this.hatchG = h;
      }
      if (lv.mirror) {
        // Aynadaki suret: mavi alevde belirir
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.9), new THREE.MeshBasicMaterial({ map: X.figure(3), blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(0, 1.15, -27.2); this.group.add(f); this.anim.push(t => { f.position.x = U.clamp(this.sim.pos.x, -0.55, 0.55) + Math.sin(t * 0.7) * 0.02; }); this.fade(f, "past", 0, -27.2, 0.8, 9);
      }
    }

    // --- 3. Perde ---
    gear(r, teeth, th, parent, x, y, z) {
      const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const m = this.plain(0x4a3a22, { metalness: 0.8, roughness: 0.5 }); const rim = this.mesh(new THREE.TorusGeometry(r * 0.86, r * 0.11, 8, 40), m, 0, 0, 0, g); rim.scale.z = th / (r * 0.22);
      for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2, b = this.box(r * 0.16, r * 0.17, th, m, Math.cos(a) * r, Math.sin(a) * r, 0, g); b.rotation.z = a; } for (let i = 0; i < 3; i++) { const b = this.box(r * 1.6, r * 0.12, th * 0.6, m, 0, 0, 0, g); b.rotation.z = i * Math.PI / 3; } const hub = this.mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, th * 1.8, 16), this.bronze, 0, 0, 0, g); hub.rotation.x = Math.PI / 2; return g;
    }
    prop_gears(g, p) {
      this.box(p.w, 0.3, p.d, this.stone, 0, 0.15, 0, g); for (const x of [-1, 1]) this.box(0.14, 3.4, 0.14, this.iron, x * p.w * 0.46, 1.7, 0, g); const k = p.x < 0 ? 1 : -1;
      const a = this.gear(1.15, 18, 0.16, g, -0.25, 1.65, 0.12), b = this.gear(0.62, 10, 0.16, g, 0.95, 2.95, 0.12), c = this.gear(0.8, 13, 0.14, g, 0.3, 1.2, -0.34); this.anim.push(t => { a.rotation.z = t * 0.16 * k; b.rotation.z = -t * 0.29 * k; c.rotation.z = -t * 0.22 * k; });
    }
    prop_crank(g) { this.box(0.3, 1.0, 0.3, this.stone, 0, 0.5, 0, g); const w = new THREE.Group(); w.position.set(0.22, 1.1, 0); g.add(w); const r = this.mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 28), this.iron, 0, 0, 0, w); r.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) { const b = this.box(0.03, 0.6, 0.03, this.iron, 0, 0, 0, w); b.rotation.x = i * Math.PI / 3; } this.crankG = w; }
    prop_altar3(g, p) {
      this.box(p.w, 0.85, p.d, this.stone, 0, 0.42, 0, g); this.box(p.w + 0.2, 0.12, p.d + 0.2, this.stone, 0, 0.92, 0, g);
      this.sealMats = [-0.7, 0, 0.7].map(x => { const m = new THREE.MeshStandardMaterial({ color: 0x2c2a26, emissive: 0x4fb0b8, emissiveIntensity: 0, metalness: 0.4, roughness: 0.5 }); this.mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), m, x, 1.0, 0, g); this.mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 28), this.bronze, x, 1.02, 0, g).rotation.x = Math.PI / 2; return m; });
    }
    prop_soundstone(g) { this.prop_pedestal(g, { w: 1, d: 1 }); this.box(1.05, 0.1, 0.8, this.stone, 0, 0.98, 0, g); this.soundMat = new THREE.MeshStandardMaterial({ color: 0x3a2622, emissive: 0xd8543c, emissiveIntensity: 0.4, roughness: 0.6 }); this.mesh(new THREE.IcosahedronGeometry(0.24, 1), this.soundMat, 0, 1.3, -0.15, g); for (let i = 0; i < 5; i++) this.box(0.02, 0.3, 0.02, this.plain(0x050303), -0.12 + i * 0.06, 1.3, 0.09, g); }
    prop_sealring(g) { this.prop_pedestal(g, { w: 1, d: 1 }); const r = new THREE.Group(); r.position.set(0, 1.35, 0); g.add(r); this.mesh(new THREE.TorusGeometry(0.36, 0.06, 12, 40), this.bronze, 0, 0, 0, r); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const b = this.box(0.03, 0.1, 0.14, this.iron, Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0, r); b.rotation.z = a - Math.PI / 2; } this.box(0.6, 0.05, 0.05, this.iron, 0, 0, 0, r); this.ringG = r; }
    prop_mirror(g, p) {
      const w = this.surf("koyuAhsap"); this.box(p.w, 3.4, 0.2, w, 0, 1.7, -0.1, g); for (const x of [-1, 1]) this.mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.5, 12), this.bronze, x * p.w / 2, 1.75, 0.1, g);
      this.mirrorMat = new THREE.MeshStandardMaterial({ color: 0x18222a, metalness: 0.95, roughness: 0.12, emissive: 0x2c5f9a, emissiveIntensity: 0.05 }); this.mesh(new THREE.PlaneGeometry(p.w - 0.4, 2.8), this.mirrorMat, 0, 1.75, 0.03, g).userData.noShadow = true;
      const c = this.mesh(new THREE.TorusGeometry(0.28, 0.05, 10, 32), this.bronze, 0, 3.4, 0.08, g); c.userData.noShadow = true;
    }

    itemMakers(br) { return { handle: g => { const r = this.mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 22), br, 0, 0, 0, g); r.rotation.x = Math.PI / 2; this.box(0.26, 0.02, 0.03, br, 0, 0, 0, g); this.mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 10), br, 0, 0.05, 0, g); } }; }

    buildLights() {
      const add = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); l.userData.base = i; this.scene.add(l); return l; };
      this.hemi = new THREE.HemisphereLight(0x8fb0b8, 0x26302e, 0.42); this.scene.add(this.hemi); const none = { intensity: 0 }; this.moon = none; this.wellMoon = none;
      if (this.sim.state.act === 2) {
        add(0x86a6d8, 12, 11, 0, 4.1, 9.5); this.kandilLight = add(0x6fa4ff, 9, 11, 0, 2.7, -0.4);
        add(0x5fb0a6, 42, 18, -4.6, 4.4, -10.8); add(0x4a9ab0, 42, 18, 4.8, 4.4, -16); this.poolLight = add(0x4a8ad0, 26, 17, 0, 3.9, -27.5); add(0xd89a50, 7, 9, 0.4, 1.9, -33.9);
      } else {
        add(0x86a6d8, 13, 14, 0, 5, 10); add(0xc08a48, 6, 9, 3.8, 2, 3.6); add(0xc8803a, 13, 13, -4.6, 3.9, -5); add(0x5f8a96, 8, 12, 4, 3.8, -9.4);
        add(0x4fa0b0, 14, 15, 0, 5, -20); this.soundLight = add(0xd8543c, 4, 6, -3.8, 1.9, -20.6);
      }
    }

    updateDeep(sim, dt, t) {
      const st = sim.state, e = sim.ext, D = (a, b, k) => U.damp(a, b, k, dt);
      // Bekçi
      const w = e.watcher, g = this.watcherG, show = !!e.watcherOn; g.visible = this.watcherR.visible = show;
      if (show) {
        const wet = sim.level.rooms[w.room].water, y = wet ? -0.35 : 0, sway = w.moving ? Math.sin(t * 3.4) * 0.045 : 0; g.position.set(w.x, y, w.z); g.rotation.set(0, w.yaw, sway); this.watcherR.visible = !!wet; this.watcherR.position.set(w.x, -y, w.z); this.watcherR.rotation.set(0, w.yaw, -sway);
        const { head, seal } = g.userData; head.rotation.y = w.core.state === "uyku" ? 0 : U.clamp(U.angDiff(w.yaw, Math.atan2(sim.pos.x - w.x, sim.pos.z - w.z)), -1, 1); head.rotation.z = w.awake ? Math.sin(t * 11) * 0.03 : 0; seal.emissiveIntensity = D(seal.emissiveIntensity, w.core.wake * w.core.wake * 0.3, 4);
      }
      // Kadın: yalnız mavi alev katmanında
      const k = e.woman, on = !!e.womanOn && sim.blend > 0.05; this.womanG.visible = this.womanR.visible = on;
      if (on) { const a = Math.atan2(sim.pos.x - k.x, sim.pos.z - k.z); this.womanG.position.set(k.x, 1.12 + Math.sin(t * 0.9) * 0.02, k.z); this.womanG.rotation.y = this.womanR.rotation.y = a; this.womanR.position.set(k.x, -1.1, k.z); this.womanR.visible = !!sim.level.rooms[sim.room].water; this.womanMat.opacity = sim.blend * (e.gazing ? 0.88 + Math.sin(t * 34) * 0.12 : 0.8); }
      if (st.act === 2) this.update2(st, e, D, t); else this.update3(sim, st, e, D, t, dt);
    }
    update2(st, e, D, t) {
      const n = st.ebced.kandil; this.kandilLight.intensity = D(this.kandilLight.intensity, 9 * n / 3 * (0.92 + Math.sin(t * 9) * 0.06), 4); this.flames.forEach((f, i) => { f.visible = i < n; f.scale.x = 1 + Math.sin(t * 12 + i) * 0.1; });
      this.tiles.forEach((o, i) => { const sel = this.sim.mode === "ebced" && e.sel === i, key = st.ebced.slots[i] + "|" + sel; if (o.key === key) return; o.key = key; drawTile(o.cv.getContext("2d"), 320, 400, st.ebced.slots[i], sel); o.tx.needsUpdate = true; });
      const y = st.yansima, lit = y.step === "tamam" ? 1 : U.clamp(y.glow / 3, 0, 1), see = y.step === "hizala" || y.step === "tamam";
      this.plateMat.emissiveIntensity = D(this.plateMat.emissiveIntensity, lit * 0.8, 3); this.poolMat.emissiveIntensity = D(this.poolMat.emissiveIntensity, lit * 0.3 * (1 - y.murk * 0.8) + (see ? 0.05 : 0), 3); this.poolLight.intensity = 26 + this.poolMat.emissiveIntensity * 30;
      this.bars.forEach((b, i) => { b.rotation.z = -y.angles[i] * Math.PI / 180; b.material.color.setHex(this.sim.mode === "sutun" && e.sel === i ? 0x4a1c02 : 0x000309); b.material.opacity = D(b.material.opacity, see ? (0.35 + lit * 0.5) * (1 - y.murk * 0.7) : 0, 4); }); this.turners.forEach((s, i) => { s.rotation.y = -y.angles[i] * Math.PI / 180; });
      this.dripMesh.visible = y.step === "damla"; this.dripMesh.position.y = 0.4 - (t * 1.6 % 1) * 1.4; this.hatchG.visible = this.hatchG.visible && y.step === "tamam";
    }
    update3(sim, st, e, D, t, dt) {
      const g = st.kule.gate; this.grate.position.y = D(this.grate.position.y, (1 - g) * 2.25, g >= 1 ? 12 : 5); this.crankG.rotation.x += e.progress("krank") > 0 ? dt * 2.4 : 0;
      const s = [st.clock.solved, st.ebced.solved, st.yansima.step === "tamam"]; this.sealMats.forEach((m, i) => { m.emissiveIntensity = s[i] ? 0.7 + Math.sin(t * 1.4 + i) * 0.2 : 0; });
      this.soundMat.emissiveIntensity = 0.35 + Math.max(0, Math.sin(t * 2.1)) * 0.35 + (e.progress("nazar") + e.progress("foto")) * 1.5; this.soundLight.intensity = 3 + this.soundMat.emissiveIntensity * 4; this.ringG.rotation.z = -e.progress("halka") * Math.PI * 2;
      this.mirrorMat.emissiveIntensity = D(this.mirrorMat.emissiveIntensity, e.mirrorReady() ? 0.5 : e.atMirror ? 0.05 + sim.blend * 0.2 : 0.05, 2);
    }
  }
  CM.DeepWorld = DeepWorld;
})();
