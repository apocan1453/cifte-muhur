// Kamera, el lambası, Karakoncolos modeli, yağmur ve son işlem. Simülasyonu yalnız okur.
(function () {
  const C = CM.CONFIG, U = CM.U;
  const POST_FS = `
    varying vec2 vUv; uniform sampler2D tex; uniform float time, blue, hall, dark, bright, crackF; uniform vec2 res;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
    void main(){
      vec2 uv = vUv, c = uv - .5; float r = dot(c, c);
      uv += c * sin(r * 22. - time * 1.6) * .012 * hall;
      uv.x += sin(uv.y * 14. + time * 1.1) * .0035 * hall + sin(uv.y * 40. + time * 3.) * .0011 * blue;
      float ca = (.0012 + .006 * hall + .02 * crackF) * (r * 3. + .2);
      vec3 col = vec3(texture2D(tex, uv + c * ca * 4.).r, texture2D(tex, uv).g, texture2D(tex, uv - c * ca * 4.).b);
      float l = dot(col, vec3(.3, .55, .15));
      col = mix(col, l * vec3(.42, .78, 1.5) + col * vec3(.05, .16, .3), blue * .82);
      col = mix(col, vec3(l) * vec3(1.05, .96, .9), hall * .45);
      col = aces(col * bright * 3.2);
      col = mix(col * 12.92, 1.055 * pow(max(col, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), col));
      col *= 1. - smoothstep(.12, .62, r * (1. + hall * .5)) * .8;
      col += (h(uv * res + fract(time) * 91.) - .5) * (.035 + .05 * hall);
      gl_FragColor = vec4(col * (1. - dark), 1.);
    }`;

  class View {
    constructor(canvas) {
      this.canvas = canvas;
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.camera = new THREE.PerspectiveCamera(70, 1, 0.05, 60); this.camera.rotation.order = "YXZ";
      this.post = new THREE.ShaderMaterial({
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: POST_FS, depthTest: false, depthWrite: false,
        uniforms: { tex: { value: null }, time: { value: 0 }, blue: { value: 0 }, hall: { value: 0 }, dark: { value: 0 }, bright: { value: 1 }, crackF: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } }
      });
      this.quadScene = new THREE.Scene(); this.quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post)); this.quadCam = new THREE.Camera();
      this.t = 0; this.bob = 0; this.eye = C.player.eye; this.flash = 0; this.dark = 1; this.darkTo = 0; this.crackF = 0; this.focus = 0; this.phantom = 0; this.shake = 0;
      this.bright = 1; this.calm = false;
      addEventListener("resize", () => this.resize());
    }

    setSim(sim, qualityKey) {
      if (this.world) { this.world.dispose(); this.renderer.renderLists.dispose(); }
      this.q = C.quality[qualityKey] || C.quality.orta;
      this.renderer.shadowMap.enabled = this.q.shadows;
      this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x0b1017); this.scene.fog = new THREE.FogExp2(0x0b1017, 0.075);
      this.world = new (sim.level.deep ? CM.DeepWorld : CM.World)(sim, this.scene, this.q);
      this.scene.add(this.camera); this.camera.clear();
      this.hand = CM.makeLamp(this.world, true); this.hand.scale.setScalar(0.85); this.hand.position.set(0.34, -0.3, -0.6); this.camera.add(this.hand);
      this.lampLight = new THREE.PointLight(0xffb066, 0, 15, 1.7); this.lampLight.position.set(0.3, -0.05, -0.42); this.camera.add(this.lampLight);
      if (this.q.shadows) { this.lampLight.castShadow = true; this.lampLight.shadow.mapSize.setScalar(this.q.shadowSize); this.lampLight.shadow.bias = -0.004; this.lampLight.shadow.normalBias = 0.03; this.lampLight.shadow.camera.near = 0.15; this.lampLight.shadow.camera.far = 13; }
      this.buildKara(); this.buildRain(); this.buildDust();
      this.focus = 0; this.dark = 1; this.darkTo = 0; this.eye = C.player.eye;
      this.resize();
    }

    resize() {
      if (!this.q) return;
      const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight, pr = Math.min(devicePixelRatio || 1, 1.5) * this.q.pixelRatio / (this.q.pixelRatio > 1 ? 1.5 : 1);
      this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false);
      const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr));
      if (this.rt) this.rt.dispose();
      this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.q.aa });
      this.post.uniforms.tex.value = this.rt.texture; this.post.uniforms.res.value.set(W, H);
      this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    }

    // Sırtında küfesiyle iki büklüm bir hamal. Neredeyse ışık yansıtmaz; aydınlıkta bile siluet kalır.
    buildKara() {
      const R = U.rng(66), g = new THREE.Group();
      const cloth = new THREE.MeshLambertMaterial({ color: 0x0a0807, side: THREE.DoubleSide }), skin = new THREE.MeshLambertMaterial({ color: 0x1c1613 }), wick = new THREE.MeshLambertMaterial({ map: CM.Textures.surface("koyuAhsap").map, color: 0x4a423a, side: THREE.DoubleSide });
      const M = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
      // Aynı noktadaki köşeleri birlikte kaydırır; yüzey yırtılmadan pürüzlenir.
      const rough = (geo, k) => { const a = geo.attributes.position, seen = {}; for (let i = 0; i < a.count; i++) { const key = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(3)).join(); const d = seen[key] = seen[key] || [0, 0, 0].map(() => (R() - 0.5) * k); a.setXYZ(i, a.getX(i) + d[0], a.getY(i) + d[1], a.getZ(i) + d[2]); } geo.computeVertexNormals(); return geo; };
      const rags = (n, r, y, len, p) => { for (let i = 0; i < n; i++) { const an = i / n * 6.283 + R() * 0.4, l = len * (0.5 + R() * 0.8); const m = M(new THREE.PlaneGeometry(0.1 + R() * 0.09, l), cloth, Math.cos(an) * r, y - l / 2, Math.sin(an) * r, p); m.rotation.set((R() - 0.5) * 0.35, -an + Math.PI / 2, (R() - 0.5) * 0.3); } };

      const torso = new THREE.Group(); torso.position.y = 0.98; torso.rotation.x = 0.8; g.add(torso);
      M(rough(new THREE.SphereGeometry(0.36, 14, 12), 0.09), cloth, 0, 0.5, -0.06, torso).scale.set(1.15, 1.25, 0.85);
      M(rough(new THREE.CylinderGeometry(0.2, 0.27, 0.6, 12, 4), 0.07), cloth, 0, 0.08, 0, torso); rags(12, 0.3, 0.42, 0.55, torso);
      M(rough(new THREE.CylinderGeometry(0.24, 0.33, 0.55, 14, 4, true), 0.09), cloth, 0, 0.82, -0.02); rags(18, 0.31, 0.66, 0.5, g);

      // Baş göğse gömülü, kukuletanın altında; yüz yerine bir çukur
      const head = new THREE.Group(); head.position.set(0.04, 0.82, 0.24); torso.add(head);
      M(rough(new THREE.SphereGeometry(0.17, 14, 12, 0, 6.3, 0, 1.9), 0.05), cloth, 0, 0.03, -0.03, head).scale.set(1, 1.3, 1.1);
      M(rough(new THREE.SphereGeometry(0.115, 12, 10), 0.03), skin, 0, -0.05, 0.05, head).scale.set(0.85, 1.5, 0.9);
      const eye = new THREE.MeshBasicMaterial({ color: 0x6b5c40 }); for (const [x, y] of [[-0.042, 0.0], [0.05, 0.018]]) M(new THREE.SphereGeometry(0.008, 8, 6), eye, x, y, 0.158, head).castShadow = false;

      // Küfe: içinden sarkan bez parçaları ve kollar
      const k = new THREE.Group(); k.position.set(-0.05, 0.62, -0.46); k.rotation.set(-0.5, 0, 0.12); torso.add(k);
      M(rough(new THREE.CylinderGeometry(0.5, 0.33, 1.0, 14, 5, true), 0.05), wick, 0, 0.12, 0, k); for (const y of [-0.3, 0.1, 0.55]) M(new THREE.TorusGeometry(0.36 + (y + 0.3) * 0.17, 0.022, 6, 20), wick, 0, y, 0, k).rotation.x = Math.PI / 2;
      M(rough(new THREE.SphereGeometry(0.47, 14, 10, 0, 6.3, 0, 1.5), 0.14), cloth, 0, 0.5, 0, k).scale.y = 0.75; rags(9, 0.49, 0.62, 0.6, k);
      for (const [an, tilt] of [[0.8, 0.5], [2.6, -0.35]]) { const h = new THREE.Group(); h.position.set(Math.cos(an) * 0.42, 0.62, Math.sin(an) * 0.42); h.rotation.set(tilt, 0, -Math.cos(an) * 1.9); k.add(h); M(new THREE.CapsuleGeometry(0.03, 0.3, 4, 8), skin, 0, 0.12, 0, h); for (let i = 0; i < 4; i++) M(new THREE.CapsuleGeometry(0.009, 0.12, 3, 6), skin, -0.03 + i * 0.02, 0.36, 0, h).rotation.z = 0.25 - i * 0.16; }

      this.karaArms = [-1, 1].map(s => {
        const a = new THREE.Group(); a.position.set(s * 0.36, 0.66, 0.1); a.rotation.z = s * 0.14; torso.add(a);
        M(rough(new THREE.CapsuleGeometry(0.065, 0.55, 4, 8), 0.03), cloth, 0, -0.3, 0.03, a); M(new THREE.CapsuleGeometry(0.034, 0.62, 4, 8), skin, 0, -0.85, 0.1, a).rotation.x = -0.12;
        for (let i = 0; i < 4; i++) M(new THREE.CapsuleGeometry(0.01, 0.24, 3, 6), skin, -0.036 + i * 0.024, -1.32, 0.15, a).rotation.set(-0.15, 0, (i - 1.5) * 0.09);
        return a;
      });
      this.karaLegs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 0.14, 0.9, 0); g.add(l); M(rough(new THREE.CapsuleGeometry(0.075, 0.7, 4, 8), 0.03), cloth, 0, -0.43, 0, l); M(new THREE.SphereGeometry(0.09, 8, 6), skin, 0, -0.85, 0.07, l).scale.set(0.8, 0.45, 1.6); return l; });
      g.scale.setScalar(1.28); g.visible = false; this.scene.add(g); this.kara = g; this.karaTorso = torso; this.karaHead = head; this.karaT = 0;
    }
    buildRain() {
      const n = this.q.rain, p = new Float32Array(n * 6), R = U.rng(3); this.drops = [];
      // Sokak ve kuyu avlusu açık havadır.
      for (let i = 0; i < n; i++) { const well = i % 3 === 0; this.drops.push({ x: well ? R.range(-4.8, 4.8) : R.range(-11.8, 11.8), z: well ? R.range(-21.8, -14.2) : R.range(8.4, 16.4), y: R.range(0, 7), v: R.range(8, 12) }); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9fb4cc, transparent: true, opacity: 0.24, depthWrite: false })); this.rain.frustumCulled = false; this.scene.add(this.rain);
    }
    buildDust() {
      const n = this.q.dust, p = new Float32Array(n * 3), R = U.rng(4); for (let i = 0; i < n; i++) { p[i * 3] = R.range(-5, 5); p[i * 3 + 1] = R.range(0.2, 3); p[i * 3 + 2] = R.range(-5, 5); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe0b0, size: 0.016, map: CM.Textures.glow(), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); this.dust.frustumCulled = false; this.scene.add(this.dust);
    }

    on(name, d) {
      if (name === "mask" && d.kind === "thunder" && d.phase === "warn") this.flash = this.calm ? 0.35 : 1;
      if (name === "crack") this.crackF = 1;
      if (name === "capture") { this.dark = 1; this.darkTo = 1; this.shake = 0.6; setTimeout(() => { this.darkTo = 0; }, 2400); }
      if (name === "clockPull") { this.world.leverT = 1; this.shake = 0.15; }
      if (name === "halluc" && d.kind === "figure") this.phantom = 1.6;
      if (name === "fade") this.darkTo = 1;
      if (name === "womanTouch") { this.crackF = 1; this.dark = 0.95; this.shake = 0.4; }
      if (name === "watcher" && d.awake) this.shake = 0.25;
    }

    update(sim, dt, paused) {
      if (!paused) this.t += dt;
      const t = this.t, cam = this.camera, k = (s) => 1 - Math.exp(-dt * s), p = sim.pos;
      this.world.update(sim, paused ? 0 : dt, t);

      // Kamera
      if (sim.moving > 0.1 && !paused) this.bob += sim.moving * dt * 2.15;
      const amp = Math.min(1, sim.moving / 2.2) * (sim.running ? 0.05 : 0.028);
      this.eye += (U.lerp(C.player.eye, C.player.eyeCrouch, sim.crouch) - this.eye) * k(12);
      const h = sim.hidden;
      let x = p.x, z = p.z, y = this.eye + Math.sin(this.bob * 2) * amp;
      if (h) { x = U.lerp(h.inX, h.x, 0.62); z = U.lerp(h.inZ, h.z, 0.62); y = 1.45 + Math.sin(t * 1.7) * (sim.holding ? 0.002 : 0.012); }
      this.shake = Math.max(0, this.shake - dt * 0.5); const sh = this.calm ? 0 : this.shake * 0.05;
      let yaw = sim.yaw, pitch = sim.pitch;
      const fo = sim.mode === "saat" ? { x: -2.75, y: 1.72, z: -9.9, yaw: Math.PI / 2 } : sim.level.focus && sim.level.focus[sim.mode];
      if (fo) this.fo = fo;
      this.focus += ((fo ? 1 : 0) - this.focus) * k(5);
      if (this.focus > 0.002) { const f = this.focus, q = this.fo; x = U.lerp(x, q.x, f); y = U.lerp(y, q.y, f); z = U.lerp(z, q.z, f); yaw += U.angDiff(yaw, q.yaw) * f; pitch = U.lerp(pitch, q.pitch || 0, f); }
      cam.position.set(x + Math.cos(sim.yaw) * Math.sin(this.bob) * amp + (Math.random() - 0.5) * sh, y + (Math.random() - 0.5) * sh, z);
      cam.rotation.set(pitch, yaw, Math.sin(this.bob) * amp * 0.12);

      // Lamba
      const lit = sim.lamp.lit, b = sim.blend, flick = 0.9 + Math.sin(t * 13) * 0.04 + Math.sin(t * 8.1 + 2) * 0.05 + (sim.threat > 0.5 ? Math.sin(t * 37) * 0.18 * sim.threat : 0);
      this.hand.visible = !!sim.state.items.lamba && !h; this.hand.userData.flame.visible = lit;
      this.hand.position.y = -0.3 + Math.sin(this.bob * 2) * amp * 0.5 - this.focus * 0.25; this.hand.position.x = 0.34 + Math.sin(this.bob) * amp * 0.5; this.hand.rotation.z = Math.sin(this.bob) * amp * 2;
      this.lampLight.color.setRGB(U.lerp(1, 0.25, b), U.lerp(0.62, 0.55, b), U.lerp(0.3, 1, b)); this.hand.userData.flame.material.color.setRGB(U.lerp(1, 0.35, b), U.lerp(0.75, 0.65, b), U.lerp(0.4, 1.4, b));
      // Yakındaki yüzey patlamasın diye göz uyumunu taklit eder.
      const ahead = d => sim.space.clear(p.x, p.z, p.x - Math.sin(sim.yaw) * d, p.z - Math.cos(sim.yaw) * d);
      const adapt = this.focus > 0.4 ? 0.2 : !ahead(0.7) ? 0.22 : !ahead(1.2) ? 0.42 : !ahead(1.9) ? 0.7 : 1; this.adapt = U.lerp(this.adapt || 1, adapt, k(4));
      this.lampLight.intensity += ((lit ? U.lerp(9, 11, b) * flick * this.adapt : 0) - this.lampLight.intensity) * k(14);

      // Şimşek
      this.flash = Math.max(0, this.flash - dt * 1.6); const fl = this.flash > 0 ? Math.max(0, Math.sin(this.flash * 17)) * this.flash : 0;
      const open = !!sim.level.rooms[sim.room].open;
      const deep = !!sim.level.deep; this.world.hemi.intensity = (deep ? 0.85 : 0.5) + fl * (open ? 3.2 : 1.1) + b * 0.2; if (this.world.pane) this.world.pane.emissiveIntensity = 0.35 + fl * 7;
      if (!deep) this.world.moon.intensity = 7 + fl * 60; if (!deep) this.world.wellMoon.intensity = 16 + fl * 90;
      this.fogOpen = U.lerp(this.fogOpen === undefined ? 0.075 : this.fogOpen, open ? 0.085 : 0.05, k(2)); this.scene.fog.density = this.fogOpen + b * 0.03;
      const o = this.fogMix = U.lerp(this.fogMix || 0, open ? 1 : 0, k(2)); this.scene.fog.color.setRGB(0.002 + o * 0.009 + fl * 0.03, 0.003 + o * 0.011 + fl * 0.035 + b * 0.002, 0.005 + o * 0.016 + fl * 0.05 + b * 0.007); this.scene.background.copy(this.scene.fog.color);

      this.updateKara(sim, paused ? 0 : dt, t);
      if (!paused) this.updateParticles(dt, p, deep);

      // Son işlem
      this.crackF = Math.max(0, this.crackF - dt * 1.4); this.dark += (this.darkTo - this.dark) * k(this.darkTo > this.dark ? 9 : 1.6);
      const u = this.post.uniforms; u.time.value = t % 100; u.blue.value = b; u.hall.value += (sim.nazar.halluc * (this.calm ? 0.35 : 1) - u.hall.value) * k(1.5);
      u.crackF.value = this.calm ? 0 : this.crackF; u.dark.value = this.dark; u.bright.value = this.bright * (h ? 0.8 : 1);
      this.renderer.setRenderTarget(this.rt); this.renderer.render(this.scene, cam);
      this.renderer.setRenderTarget(null); this.renderer.render(this.quadScene, this.quadCam);
    }

    updateKara(sim, dt, t) {
      const k = sim.kara, g = this.kara;
      this.phantom = Math.max(0, this.phantom - dt);
      if (k.present) { g.visible = true; g.position.set(k.x, 0, k.z); g.rotation.y = k.yaw; }
      else if (this.phantom > 0) {
        // Halüsinasyon: görüş alanının kenarında, bakınca silinen suret
        if (!this.phAt) { const a = sim.yaw + (Math.random() < 0.5 ? 0.5 : -0.5); this.phAt = [sim.pos.x - Math.sin(a) * 5, sim.pos.z - Math.cos(a) * 5]; if (!sim.space.clear(sim.pos.x, sim.pos.z, ...this.phAt)) { this.phantom = 0; this.phAt = null; g.visible = false; return; } }
        g.visible = Math.sin(t * 40) > -0.4; g.position.set(this.phAt[0], 0, this.phAt[1]); g.rotation.y = Math.atan2(sim.pos.x - this.phAt[0], sim.pos.z - this.phAt[1]);
      } else { g.visible = false; this.phAt = null; return; }
      this.karaT += k.speed * dt * 2.3; const s = Math.sin(this.karaT), run = k.state === "av" ? 1 : 0;
      this.karaLegs[0].rotation.x = s * 0.5; this.karaLegs[1].rotation.x = -s * 0.5; this.karaArms[0].rotation.x = -0.85 - s * 0.25 - run * 0.8; this.karaArms[1].rotation.x = -0.7 + s * 0.25 - run * 0.9;
      this.karaTorso.rotation.x = 0.8 + run * 0.12 + Math.sin(t * 1.3) * 0.03; this.karaTorso.rotation.z = s * 0.06; this.karaHead.rotation.x = -0.75; this.karaHead.rotation.z = Math.sin(t * 0.7) * 0.25 + (k.speed < 0.1 ? Math.sin(t * 9) * 0.03 : 0);
    }

    updateParticles(dt, p, deep) {
      const a = this.rain.geometry.attributes.position, d = this.drops; this.rain.visible = !deep && (p.z > 1 || p.z < -5);
      if (this.rain.visible) { for (let i = 0; i < d.length; i++) { const r = d[i]; r.y -= r.v * dt; if (r.y < 0) r.y += 7; a.setXYZ(i * 2, r.x, r.y, r.z); a.setXYZ(i * 2 + 1, r.x + 0.02, r.y + 0.28, r.z); } a.needsUpdate = true; }
      const q = this.dust.geometry.attributes.position; for (let i = 0; i < q.count; i++) { let y = q.getY(i) - dt * 0.03; if (y < 0.1) y = 3; q.setXYZ(i, q.getX(i) + Math.sin(this.t * 0.3 + i) * dt * 0.05, y, q.getZ(i)); } q.needsUpdate = true;
      this.dust.position.set(Math.round(p.x / 2) * 2, 0, Math.round(p.z / 2) * 2); this.dust.visible = deep || p.z < 8 && p.z > -14;
    }
  }
  CM.View = View;
})();
