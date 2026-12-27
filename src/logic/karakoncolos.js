// Karakoncolos: işitme odaklı düşman ve kapı yoklaması.
(function () {
  const C = CM.CONFIG, K = C.kara, U = CM.U;

  class Karakoncolos {
    constructor(sim) {
      this.sim = sim; this.x = 0; this.z = -30; this.yaw = 0;
      this.state = "yok"; this.t = 0; this.away = 0;
      this.suspicion = 0; this.target = null; this.path = null; this.repath = 0;
      this.stepAcc = 0; this.mimic = sim.rng.range(...K.mimicGap); this.pause = 0; this.speed = 0;
    }
    get present() { return this.state !== "yok"; }

    vanish(sec) { this.state = "yok"; this.away = sec; this.suspicion = 0; this.path = null; this.sim.emit("kara", { state: "yok" }); }

    appear() {
      // Oyuncudan en uzak, ulaşılabilir çıkış noktasında belirir.
      const p = this.sim.pos;
      const pts = this.sim.level.exits.slice().sort((a, b) => U.dist(b[0], b[1], p.x, p.z) - U.dist(a[0], a[1], p.x, p.z));
      [this.x, this.z] = pts[0];
      this.set("gezinme"); this.target = null;
      // Yangın çanı çaldıysa önce sesin geldiği yere gelir.
      if (this.sim.state.flags.canCaldi) { this.set("yoklama"); this.target = { x: 0, z: -10 }; }
    }

    set(state) {
      if (this.state === state) return;
      this.state = state; this.t = 0; this.path = null;
      this.sim.emit("kara", { state });
    }

    hear(x, z, r, kind) {
      if (!this.present) return;
      const d = U.dist(x, z, this.x, this.z);
      if (d > r) return;
      const s = 1 - d / r;
      this.suspicion = Math.min(1.6, this.suspicion + (kind === "bell" ? 1 : 0.3 + 0.55 * s));
      const j = (1 - s) * 1.5;
      this.target = { x: x + this.sim.rng.range(-j, j), z: z + this.sim.rng.range(-j, j) };
      this.path = null; this.t = 0;
      if (this.suspicion >= 1 && d < K.huntRange && kind !== "bell") this.set("av");
      else if (this.state !== "av") this.set("yoklama");
    }

    // Yolu izler; hedefe varınca true döner.
    go(tx, tz, speed, dt) {
      this.repath -= dt;
      if (!this.path || this.repath <= 0) {
        this.path = this.sim.space.path(this.x, this.z, tx, tz); this.repath = 0.6;
        if (this.path && this.path.length > 1) this.path.shift();
      }
      if (!this.path) return true;
      if (this.pause > 0) { this.pause -= dt; this.speed = 0; return false; }
      let left = speed * (this.sim.amb.masking ? K.maskSpeed : 1) * dt;
      this.speed = speed;
      while (left > 0 && this.path.length) {
        const n = this.path[0], d = U.dist(this.x, this.z, n.x, n.z);
        for (const id in this.sim.space.doors) {
          const door = this.sim.space.doors[id];
          if (!door.open && !door.locked && U.dist(n.x, n.z, door.def.x, door.def.z) < 0.9) {
            this.sim.setDoor(id, true); this.sim.emit("sfx", { name: "creak", x: door.def.x, z: door.def.z, vol: 1 });
            this.pause = 0.7; return false;
          }
        }
        if (d > 0.01) this.yaw += U.angDiff(this.yaw, Math.atan2(n.x - this.x, n.z - this.z)) * Math.min(1, dt * 7);
        if (d <= left) { this.x = n.x; this.z = n.z; left -= d; this.path.shift(); }
        else { this.x += (n.x - this.x) / d * left; this.z += (n.z - this.z) / d * left; this.step(left); left = 0; }
      }
      return this.path.length === 0;
    }

    step(d) {
      this.stepAcc += d;
      if (this.stepAcc < 0.95) return;
      this.stepAcc = 0;
      if (!this.sim.amb.masking) this.sim.emit("sfx", { name: "heavyStep", x: this.x, z: this.z, vol: 1 });
    }

    update(dt) {
      const s = this.sim, p = s.pos;
      if (!s.state.flags.karaAktif || s.knock) return;
      if (!this.present) {
        this.away -= dt;
        // Oyuncu sokaktayken ortaya çıkmaz.
        if (this.away <= 0 && s.room !== "sokak") this.appear();
        return;
      }
      this.t += dt; this.speed = 0;
      this.suspicion = Math.max(0, this.suspicion - K.suspicionDecay * dt);

      const d = U.dist(this.x, this.z, p.x, p.z);
      const los = d < 8 && s.space.clear(this.x, this.z, p.x, p.z);
      if (!s.hidden) {
        if (d < K.contact && los) return s.capture();
        if (s.lamp.lit && d < K.sightLamp && los) { this.target = { x: p.x, z: p.z }; this.t = 0; this.set("av"); this.path = this.path || null; }
      } else if (d < 1.9 && (this.suspicion >= 1 || s.hidden.seen)) return s.capture();

      if (this.state === "gezinme") {
        if (!this.target) {
          if (this.t < this.wait) return;
          const r = s.level.rooms[s.rng.pick(s.level.roam.filter(id => id !== "muvakkithane" || !s.space.doors.muvKapi.locked))];
          this.target = { x: s.rng.range(r.x0 + 1.2, r.x1 - 1.2), z: s.rng.range(r.z0 + 1.2, r.z1 - 1.2) };
        }
        if (this.go(this.target.x, this.target.z, K.roam, dt)) { this.target = null; this.path = null; this.t = 0; this.wait = s.rng.range(2, 6); }
        this.mimic -= dt;
        if (this.mimic <= 0 && d > 5) { this.mimic = s.rng.range(...K.mimicGap); s.mimicVoice(this.x, this.z); }
      } else if (this.state === "yoklama") {
        if (this.target && this.go(this.target.x, this.target.z, K.investigate, dt)) { this.target = null; this.t = 0; }
        if (!this.target && this.t > K.search) { this.set("gezinme"); this.wait = 1; }
      } else if (this.state === "av") {
        if (this.target && this.go(this.target.x, this.target.z, K.hunt, dt)) this.target = null;
        if (!this.target && this.t > K.huntForget) this.set("yoklama");
      }
    }
  }
  Karakoncolos.prototype.wait = 2;

  // Kapıyı çalar ve soru sorar. Cevapta "kara" geçerse gider.
  class Knock {
    constructor(sim, doorId) {
      this.sim = sim; this.door = sim.space.doors[doorId]; this.id = doorId; this.t = 0; this.asked = false; this.beat = 0;
      const q = sim.rng.pick(sim.story.sorular);
      const opts = [{ text: q.kara, ok: true }, { text: q.diger, ok: false }];
      if (sim.rng() < 0.5) opts.reverse();
      this.q = { soru: q.soru, opts: opts.concat({ text: "(Sus ve kıpırdama)", silent: true }) };
      this.left = C.knock.timer;
    }
    get x() { return this.door.def.x; }
    get z() { return this.door.def.z; }

    update(dt) {
      const s = this.sim, a = this.t; this.t += dt;
      const at = v => a < v && this.t >= v;
      if (at(0.3) || at(1.0) || at(1.7)) s.emit("sfx", { name: "knock", x: this.x, z: this.z, vol: 1 });
      if (at(2.6)) s.mimicVoice(this.x, this.z, "Abi? Ben geldim.");
      if (!this.asked && this.t >= C.knock.ask) {
        this.asked = true;
        s.emit("sub", { who: "KAPININ ARDI", text: this.q.soru, dur: 5, voice: "mimic", x: this.x, z: this.z });
        s.emit("choice", { soru: this.q.soru, opts: this.q.opts.map(o => o.text) });
      }
      if (this.asked) {
        this.left -= dt;
        if (this.left <= 0) return this.end("sessizlik");
      }
      if (U.dist(s.pos.x, s.pos.z, this.x, this.z) > C.knock.leaveDist) this.end("uzaklasti");
    }

    hear(x, z, r) {
      if (this.asked && U.dist(x, z, this.x, this.z) < r + C.knock.silenceRadius && r > 1.2) this.end("gurultu");
    }

    answer(i) {
      if (!this.asked) return;
      const o = this.q.opts[i];
      if (!o || o.silent) return;     // susmak: süreyi beklemek demektir
      this.sim.emit("sub", { who: "KEREM", text: o.text, dur: 2.5 });
      this.end(o.ok ? "kara" : "yanlis");
    }

    end(how) {
      const s = this.sim, k = s.kara, f = s.state.flags, D = s.story.dusunce;
      s.knock = null; f.karaAktif = true; f.ilkYoklama = true;
      s.emit("choice", null); s.emit("knockEnd", { how });
      if (how === "kara") { f.karaCevap = (f.karaCevap || 0) + 1; k.vanish(K.awayKara); s.think(D.kapiKara, 1); }
      else if (how === "sessizlik") { k.vanish(K.awaySilence); s.think(D.kapiSus, 1); }
      else if (how === "uzaklasti") { k.vanish(K.awaySilence); }
      else {
        this.door.locked = false; s.setDoor(this.id, true);
        s.emit("sfx", { name: "slam", x: this.x, z: this.z, vol: 1 });
        s.nazar.crack("cevap"); s.think(D.kapiYanlis, 0.5);
        // Kapının öteki tarafında belirir; oyuncuya kaçacak zaman kalsın diye duraklar.
        const side = this.door.def.axis === "x" ? [0, Math.sign(this.z - s.pos.z) || 1] : [Math.sign(this.x - s.pos.x) || 1, 0];
        k.x = this.x + side[0] * 1.2; k.z = this.z + side[1] * 1.2;
        k.set("yoklama"); k.target = { x: s.pos.x, z: s.pos.z }; k.pause = 2.2; k.suspicion = 0.5;
      }
      s.saveSoon();
    }
  }

  Object.assign(CM, { Karakoncolos, Knock });
})();
