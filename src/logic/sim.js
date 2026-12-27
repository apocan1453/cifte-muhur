// Oyun simülasyonu. DOM ve Three.js bilmez; dışarıya yalnız olay yayar.
(function () {
  const C = CM.CONFIG, U = CM.U;

  class Sim extends CM.Emitter {
    constructor(act = 1, saved = null, seed = Date.now()) {
      super();
      if (saved) act = saved.act;
      this.level = CM.LEVELS[act]; this.story = CM.STORY[act]; this.rng = U.rng(seed);
      this.state = saved ? JSON.parse(JSON.stringify(saved)) : {
        v: 1, act, room: this.level.start, flags: {}, items: {}, docs: [],
        oil: C.lamp.start, cracks: 0, freq: C.radio.start, winch: 0,
        clock: CM.FireClock.fresh(), doors: {}, stats: { time: 0, captures: 0 }
      };
      CM.fillState(this.state);
      this.space = new CM.Space(this.level);
      for (const id in this.state.doors) Object.assign(this.space.doors[id], this.state.doors[id]);

      const [x, z, yaw] = this.level.rooms[this.state.room].spawn;
      this.room = this.state.room;
      this.pos = { x, z }; this.yaw = yaw; this.pitch = 0;
      this.crouch = 0; this.moving = 0; this.running = false; this.stepAcc = 0;
      this.hidden = null; this.breath = 1; this.breathT = 0; this.holding = false;
      this.blend = 0; this.threat = 0; this.noiseLevel = 0; this.stun = 0;
      this.mode = "oyun"; this.over = false; this.target = null; this.dirty = false;
      this.wait = {}; this.queue = []; this.winchT = 0; this.clockT = 0;

      this.amb = new CM.Ambience(this);
      this.lamp = new CM.Lamp(this);
      this.radio = new CM.Radio(this, this.story.radio);
      this.nazar = new CM.Nazar(this);
      this.kara = new CM.Karakoncolos(this);
      this.kara.away = 12;
      this.knock = null;
      if (this.state.items.lamba && this.state.oil > 5) this.lamp.on = true;
      this.visited = this.room;
      this.burnMul = 1;
      this.ext = CM.ACTS && CM.ACTS[act] ? new CM.ACTS[act](this) : null;   // 2. ve 3. Perde kuralları
    }

    // --- yardımcılar -------------------------------------------------------
    after(sec, fn) { this.queue.push({ t: sec, fn }); }
    think(text, delay = 0) { this.after(delay, () => this.emit("sub", { who: "", text, dur: 2 + text.length * 0.055, thought: true })); }
    mimicVoice(x, z, text) { this.emit("sub", { who: "DEFNE?", text: text || this.rng.pick(this.story.taklit), dur: 4, voice: "mimic", x, z }); }

    setDoor(id, open) {
      const d = this.space.doors[id]; d.open = open;
      this.state.doors[id] = { open: d.open, locked: d.locked };
    }

    // Bir ses olayını yayar: pencere ve duvar kaybını uygular, düşmana iletir.
    noise(x, z, r, kind) {
      const eff = r * (this.amb.masking ? C.noise.maskFactor : 1);
      this.noiseLevel = Math.max(this.noiseLevel, U.clamp(eff / 12, 0, 1));
      if (this.knock) { this.knock.hear(x, z, eff); return; }
      if (this.ext) this.ext.hear(x, z, eff, kind);
      const wall = kind === "bell" || this.space.clear(x, z, this.kara.x, this.kara.z) ? 1 : C.noise.wallFactor;
      this.kara.hear(x, z, eff * wall, kind);
    }

    saveSoon() { this.dirty = true; }
    checkpoint() {
      this.dirty = false;
      this.state.room = this.room;
      this.emit("checkpoint", JSON.parse(JSON.stringify(this.state)));
    }

    readDoc(id) {
      const first = !this.state.docs.includes(id);
      if (first) this.state.docs.push(id);
      this.emit("sfx", { name: "paper" });
      this.emit("doc", { id, first }); this.saveSoon();
    }

    // --- oyuncu eylemleri --------------------------------------------------
    interact() {
      if (this.over || this.stun > 0) return;
      if (this.mode === "saat") return this.pullClock();
      if (this.mode !== "oyun") return this.ext.confirm();
      if (this.hidden) return this.unhide();
      const t = this.target;
      if (!t) return;
      if (t.door) return this.useDoor(t.door);
      t.it.act(this);
    }

    useDoor(id) {
      if (this.ext && this.ext.tryDoor(id)) return;
      const d = this.space.doors[id], def = d.def, st = this.state;
      const at = { x: def.x, z: def.z };
      if (d.locked) {
        const opens = def.lock ? st.items[def.lock] : def.bolt === this.room;
        if (!opens) {
          this.emit("sfx", { name: "locked", ...at, vol: 1 }); this.noise(def.x, def.z, C.noise.doorSoft, "door");
          return this.think(this.story.dusunce[def.why]);
        }
        d.locked = false; this.emit("sfx", { name: "unlock", ...at, vol: 1 });
      }
      const soft = this.crouch > 0.5;
      this.setDoor(id, !d.open);
      this.emit("sfx", { name: soft ? "creakSoft" : "creak", ...at, vol: soft ? 0.5 : 1 });
      this.noise(def.x, def.z, soft ? C.noise.doorSoft : C.noise.door, "door");
    }

    hide(h) {
      const k = this.kara;
      h.seen = k.state === "av" && U.dist(k.x, k.z, this.pos.x, this.pos.z) < 6 && this.space.clear(k.x, k.z, this.pos.x, this.pos.z);
      this.hidden = h; this.pos = { x: h.x, z: h.z }; this.yaw = h.yaw; this.pitch = 0;
      this.lamp.on = this.lamp.blue = false; this.breathT = 0;
      this.emit("sfx", { name: "creakSoft", x: h.x, z: h.z, vol: 0.5 });
      this.noise(h.x, h.z, C.noise.doorSoft, "door");
      if (!this.state.flags.saklandi) { this.state.flags.saklandi = true; this.think(this.story.dusunce.dolap); this.emit("tip", "[Boşluk] Nefesini tut   [E] Çık"); }
    }
    unhide() {
      this.hidden = null;
      this.emit("sfx", { name: "creakSoft", x: this.pos.x, z: this.pos.z, vol: 0.5 });
      this.noise(this.pos.x, this.pos.z, C.noise.doorSoft, "door");
    }

    enterClock() { this.mode = "saat"; this.emit("clockMode", true); }
    leaveClock() { if (this.mode === "saat") { this.mode = "oyun"; this.emit("clockMode", false); } }

    turnClock(min) {
      if (this.mode !== "saat" || !min) return;
      CM.FireClock.turn(this.state.clock, min);
      this.emit("sfx", { name: "ratchet" });
      if (this.clockT <= 0) { this.clockT = 1; this.noise(this.pos.x, this.pos.z, C.noise.clockTurn, "clock"); }
    }

    pullClock() {
      const c = this.state.clock, D = this.story.dusunce, r = CM.FireClock.pull(c);
      this.emit("clockPull", { result: r });
      this.emit("sfx", { name: "bell" });
      if (r === "cozuldu") {
        this.leaveClock();
        this.state.items.yanginSaati = true;
        const d = this.space.doors.kuyuKapi; d.locked = false; this.setDoor("kuyuKapi", true);
        this.after(1.4, () => this.emit("sfx", { name: "slam", x: 0, z: -14, vol: 1 }));
        this.think(D.cozuldu, 2.2);
        // Çanı duyar ve bir süre sonra gelir.
        this.state.flags.karaAktif = true; this.kara.vanish(15);
        this.state.flags.canCaldi = true;
        return this.saveSoon();
      }
      this.radio.burst = 9; this.emit("static", { dur: 9 });
      this.think(r === "yon" ? D.yanlisYon : r === "celdirici" ? D.celdirici : D.yanlisVakit, 1.2);
      if (c.fails === 3) this.think(D.ipucu1, 7);
      if (c.fails === 5) this.think(D.ipucu2, 7);
      this.after(2, () => {
        if (this.knock || this.over || c.solved) return;
        this.leaveClock();
        const d = this.space.doors.muvKapi;
        if (d.open) { this.setDoor("muvKapi", false); this.emit("sfx", { name: "slam", x: 0, z: -6, vol: 1 }); }
        this.startKnock("muvKapi");
      });
      this.saveSoon();
    }

    startKnock(doorId) {
      if (this.knock) return;
      this.kara.vanish(0);
      this.knock = new CM.Knock(this, doorId);
      this.emit("knock", { x: this.knock.x, z: this.knock.z });
    }
    answer(i) { if (this.knock) this.knock.answer(i); }

    turnWinch(dt) {
      const st = this.state;
      if (st.winch >= C.winch.need) return;
      if (!st.flags.cikrik) { st.flags.cikrik = true; this.think(this.story.dusunce.kuyu); }
      st.winch = Math.min(C.winch.need, st.winch + dt);
      this.winchT -= dt;
      if (this.winchT <= 0) {
        this.winchT = C.winch.tick;
        this.emit("sfx", { name: "winch", x: 0, z: -18.4, vol: 1 });
        this.noise(0, -18.4, C.noise.winch, "winch");
      }
      if (st.winch >= C.winch.need) { this.emit("toast", "Zincir gergin. Kuyuya inebilirsin."); this.saveSoon(); }
    }

    // --- sonuçlar ----------------------------------------------------------
    capture(thought = "yakalandi") {
      if (this.stun > 0 || this.over) return;
      this.state.stats.captures++;
      this.hidden = null; this.leaveClock(); if (this.ext) this.ext.leaveMode();
      this.state.sanity = Math.max(0, this.state.sanity - 12);
      this.lamp.on = this.lamp.blue = false; this.radio.on = false;
      this.state.oil = Math.max(Math.min(this.state.oil, 12), this.state.oil - 15);
      this.stun = 3.2; this.kara.vanish(C.kara.awayCapture);
      this.emit("capture", {});
      this.nazar.tension = 0.4;
      this.nazar.crack("yakalanma");
      if (this.over) return;
      this.after(1.4, () => { const [x, z, yaw] = this.level.rooms[this.room].spawn; this.pos = { x, z }; this.yaw = yaw; this.pitch = 0; });
      this.think(this.story.dusunce[thought], 3.4);
      this.saveSoon();
    }
    collapse() { if (!this.over) { this.over = true; this.emit("collapse", {}); } }
    finishAct() {
      if (this.over) return;
      this.over = true; this.state.flags.perde1 = true;
      this.emit("actEnd", { act: this.state.act, stats: this.state.stats, state: this.state });
    }

    // --- ana adım ----------------------------------------------------------
    // input: { f, s, run, crouch, breath, use, clock }
    update(dt, input) {
      if (this.over) return;
      this.state.stats.time += dt;
      this.noiseLevel = Math.max(0, this.noiseLevel - dt * 0.9);
      this.stun = Math.max(0, this.stun - dt); this.clockT -= dt;
      const due = this.queue.filter(q => (q.t -= dt) <= 0);
      if (due.length) { this.queue = this.queue.filter(q => q.t > 0); due.forEach(q => q.fn()); }

      this.amb.update(dt);
      if (this.stun <= 0) this.updatePlayer(dt, input); else this.moving = 0;
      this.lamp.update(dt);
      const want = this.lamp.lit && this.lamp.blue ? 1 : 0;
      this.blend = Math.abs(want - this.blend) < 0.005 ? want : U.damp(this.blend, want, C.lamp.blendSpeed, dt);
      this.updateLayers();
      if (this.knock) this.knock.update(dt);
      this.kara.update(dt);
      if (this.over) return;
      const d = U.dist(this.kara.x, this.kara.z, this.pos.x, this.pos.z);
      this.threat = this.knock ? 0.75 : this.kara.present ? U.clamp(1 - d / C.kara.threatRange, 0, 1) : 0;
      if (this.ext) this.threat = Math.max(this.threat, this.ext.threat);
      this.radio.update(dt);
      this.nazar.update(dt);
      if (this.over) return;
      this.updateRoom();
      this.script(dt);
      if (this.over) return;
      this.target = this.mode === "oyun" && !this.hidden && this.stun <= 0 ? this.findTarget() : null;
      if (input.use && this.target && this.target.it && this.target.it.hold) this.target.it.hold(this, dt);
      if (this.dirty && this.stun <= 0 && !this.knock) this.checkpoint();
    }

    updatePlayer(dt, input) {
      const P = C.player;
      this.crouch = U.damp(this.crouch, input.crouch ? 1 : 0, 10, dt);

      if (this.hidden) {
        this.holding = !!input.breath && this.breath > 0;
        if (this.holding) {
          this.breath -= dt / P.breathTime;
          if (this.breath <= 0) { this.breath = 0; this.emit("sfx", { name: "gasp" }); this.noise(this.pos.x, this.pos.z, C.noise.gasp, "breath"); }
        } else {
          this.breath = Math.min(1, this.breath + dt / P.breathRegen); this.breathT += dt;
          if (this.breathT > 1.6) {
            this.breathT = 0;
            this.emit("sfx", { name: "breath" }); this.noise(this.pos.x, this.pos.z, C.noise.breath, "breath");
          }
        }
        this.moving = 0; return;
      }
      this.breath = Math.min(1, this.breath + dt / P.breathRegen); this.holding = false;
      if (this.mode !== "oyun") { this.moving = 0; if (this.ext) this.ext.turn(input.turn || 0, dt); return; }

      const len = Math.hypot(input.f, input.s);
      if (len < 0.01) { this.moving = 0; this.running = false; return; }
      const gait = input.crouch ? "crouch" : input.run ? "run" : "walk";
      const sp = P[gait] * Math.min(1, len) * dt / len, sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const ox = this.pos.x, oz = this.pos.z;
      this.space.move(this.pos, (-sin * input.f + cos * input.s) * sp, (-cos * input.f - sin * input.s) * sp, P.radius);
      const went = U.dist(ox, oz, this.pos.x, this.pos.z);
      this.moving = went / dt; this.running = gait === "run";
      this.stepAcc += went;
      if (this.stepAcc >= P.stride[gait]) {
        this.stepAcc = 0;
        this.emit("sfx", { name: "step", gait, room: this.room, wet: !!this.level.rooms[this.room].water });
        this.noise(this.pos.x, this.pos.z, C.noise[gait], "step");
      }
    }

    updateLayers() {
      const open = this.blend > C.lamp.solidAt, r = C.player.radius;
      for (const l of this.space.layers) {
        const inside = this.pos.x > l.x0 - r && this.pos.x < l.x1 + r && this.pos.z > l.z0 - r && this.pos.z < l.z1 + r;
        // Alev içerideyken sönerse oyuncu sıkışmaz; çıkana kadar engel katılaşmaz.
        l.solid = !(open || (inside && !l.solid));
      }
    }

    updateRoom() {
      const r = this.space.roomAt(this.pos.x, this.pos.z);
      if (!r || r === this.room) return;
      // Eşikte ileri geri titremeyi önlemek için odaya 0.4 m girilmesini bekler.
      const b = this.level.rooms[r], m = 0.4;
      if (this.pos.x < b.x0 + m || this.pos.x > b.x1 - m || this.pos.z < b.z0 + m || this.pos.z > b.z1 - m) return;
      this.room = r;
      const f = this.state.flags;
      if (r === "antre") f.girdi = true;
      if (r === "arsiv") f.arsivGirildi = true;
      if (r === "muvakkithane") f.muvGirildi = true;
      this.emit("room", { id: r, ad: b.ad, first: !f["oda_" + r] });
      f["oda_" + r] = true;
      this.saveSoon();
    }

    // Durumdan türeyen olaylar: kayıttan dönünce de kaldığı yerden sürer.
    script(dt) {
      if (this.ext) return this.ext.update(dt);
      const st = this.state, f = st.flags;
      const timer = (key, cond, sec, fn) => {
        if (!cond) { this.wait[key] = 0; return; }
        this.wait[key] = (this.wait[key] || 0) + dt;
        if (this.wait[key] >= sec) { this.wait[key] = 0; fn(); }
      };
      timer("taklit1", !f.taklit1 && st.docs.includes("kupur") && this.room !== "sokak", 4, () => {
        f.taklit1 = true;
        this.emit("sfx", { name: "knock", x: 0, z: 8, vol: 0.8 });
        this.after(1.6, () => this.mimicVoice(0, 8.6, "Abi, üşüdüm. Kapıyı aç."));
        this.think(this.story.dusunce.taklit1, 6);
      });
      timer("yoklama1", !f.ilkYoklama && !this.knock && st.items.muvAnahtari && st.docs.includes("defter"), 5, () => {
        if (this.room === "arsiv") this.startKnock("arsivArka");
        else { f.ilkYoklama = true; f.karaAktif = true; }
      });
    }

    findTarget() {
      const P = C.player, eye = U.lerp(P.eye, P.eyeCrouch, this.crouch), cp = Math.cos(this.pitch);
      const fx = -Math.sin(this.yaw) * cp, fy = Math.sin(this.pitch), fz = -Math.cos(this.yaw) * cp;
      let best = null, bs = -1;
      const test = (x, y, z, ignore, make, aim) => {
        const dx = x - this.pos.x, dy = y - eye, dz = z - this.pos.z, d = Math.hypot(dx, dy, dz);
        if (Math.hypot(dx, dz) > P.reach) return;
        const dot = d < 0.4 ? 1 : (dx * fx + dy * fy + dz * fz) / d;
        if (dot < aim) return;
        const score = dot - d * 0.06;
        if (score <= bs) return;
        const k = Math.max(0, 1 - 0.2 / Math.max(0.2, Math.hypot(dx, dz)));
        if (!this.space.clear(this.pos.x, this.pos.z, this.pos.x + dx * k, this.pos.z + dz * k, ignore)) return;
        const m = make(); if (m) { best = m; bs = score; }
      };
      for (const it of this.level.interactables)
        test(it.x, it.y, it.z, this.propAt(it), () => { const label = it.label(this); return label ? { it, label, id: it.id } : null; }, P.aim);
      for (const id in this.space.doors) {
        const d = this.space.doors[id];
        if (d.def.auto) continue;
        test(d.def.x, 1.2, d.def.z, id, () => ({
          door: id, id,
          label: d.locked ? (d.def.bolt === this.room ? "Sürgüyü aç" : "Kapıyı aç") : d.open ? "Kapıyı kapat" : "Kapıyı aç"
        }), 0.72);
      }
      return best;
    }

    // Etkileşim noktası bir eşyanın içindeyse o eşya görüşü kesmez.
    propAt(it) {
      if (it._prop === undefined) {
        const c = this.space.solids.find(c => c.prop && it.x > c.x0 - 0.05 && it.x < c.x1 + 0.05 && it.z > c.z0 - 0.05 && it.z < c.z1 + 0.05);
        it._prop = c ? c.prop : null;
      }
      return it._prop;
    }

    objective() { return this.level.objective(this); }
  }

  CM.Sim = Sim;
})();
