// 2. ve 3. Perde denetçileri. Sim bunları `ext` olarak taşır; 1. Perde'de ext yoktur.
(function () {
  const C = CM.CONFIG, U = CM.U;

  C.deep = {
    beam: 0.5, gaze: 0.28, womanGaze: 0.4,          // radyan: ışık konisi ve bakış açıları
    watcherSpeed: 1.6, watcherHome: 0.9, contact: 1.0,
    sanityThreat: 1.2, sanityWoman: 2.2, sanityRest: 0.9, sanityRestMax: 80, sanityCapture: 12,
    mirrorBurn: 4, mirrorDrain: 3, cycleSanity: 20,
    ritual: 4, hatch: 3, crank: 5, offer: 2.5, reverse: 5, face: 4,
    plateGlow: 26, turnSpeed: 34, gateSpeed: 0.075, womanReach: 15
  };
  const G = C.deep;

  // ---------------------------------------------------------------- final değerlendirici
  // Kayıt şemasını okur, yan etkisi yoktur. Final eylemi tamamlandığında çağrılır.
  // Öncelik: açıkça yapılan eylem (bırakma, tersine çevirme) edilgen koşuldan (alev + akıl) önce gelir.
  function evaluateEnding(state) {
    const s = CM.migrateSave(state), e = s.endingFlags, p = s.puzzles;
    if (s.act !== 3) return null;
    if (e.nazarOffered && s.player.inventory.some(i => i === "nazar" || i === "foto")) return "renew";
    if (e.ritualReversed && s.clues.defneRitualSeen && p.fireClockSolved && p.ebcedSolved && p.reflectionSolved) return "break";
    if (e.blueFlameDepleted && s.player.sanity < G.cycleSanity) return "cycle";
    return null;
  }

  // ---------------------------------------------------------------- Sarnıç Bekçisi (mekânda)
  class Watcher {
    constructor(sim, posts) {
      this.sim = sim; this.posts = posts; this.core = new CM.Bekci(); this.room = null;
      this.x = 0; this.z = -99; this.yaw = 0; this.splash = 0; this.path = null; this.repath = 0; this.moving = false; this.stepAcc = 0; this.saw = false;
      const first = posts[sim.room] ? sim.room : Object.keys(posts)[0]; this.station(first);
      if (sim.state.threats.cisternWatcherAwake) { this.core.wake = 0.6; this.core.state = "tetikte"; }
    }
    get awake() { return this.core.state === "takip"; }
    station(room) { this.room = room;[this.x, this.z] = this.posts[room]; this.yaw = 0; this.path = null; }
    sleep() { this.core.wake = 0; this.core.state = "uyku"; }

    hear(x, z, r) {
      const d = U.dist(x, z, this.x, this.z), wet = this.sim.level.rooms[this.sim.room].water ? 1.7 : 1;
      if (d < r * wet) this.splash = Math.max(this.splash, (1 - d / (r * wet)) * 1.2);
    }

    go(tx, tz, dist, dt) {
      this.repath -= dt;
      if (!this.path || this.repath <= 0) { this.path = this.sim.space.path(this.x, this.z, tx, tz); this.repath = 0.5; if (this.path && this.path.length > 1) this.path.shift(); }
      if (!this.path || !this.path.length) return;
      const n = this.path[0], d = U.dist(this.x, this.z, n.x, n.z);
      for (const id in this.sim.space.doors) { const o = this.sim.space.doors[id]; if (!o.open && U.dist(n.x, n.z, o.def.x, o.def.z) < 0.8) return; }   // kapı açmaz
      this.moving = true; this.yaw += U.angDiff(this.yaw, Math.atan2(n.x - this.x, n.z - this.z)) * Math.min(1, dt * 5);
      if (d <= dist) { this.x = n.x; this.z = n.z; this.path.shift(); } else { this.x += (n.x - this.x) / d * dist; this.z += (n.z - this.z) / d * dist; }
      this.stepAcc += dist; if (this.stepAcc > 0.9) { this.stepAcc = 0; this.sim.emit("sfx", { name: "stoneStep", x: this.x, z: this.z, vol: 1 }); }
    }

    update(dt) {
      const s = this.sim, p = s.pos; this.moving = false; this.splash = Math.max(0, this.splash - dt * 1.4);
      // Uyurken ve gözden uzakken oyuncunun olduğu odaya geçer: "heykel yer değiştirmiş".
      if (this.posts[s.room] && s.room !== this.room && this.core.state === "uyku" && !s.space.clear(p.x, p.z, this.x, this.z)) this.station(s.room);
      const d = U.dist(this.x, this.z, p.x, p.z), los = s.space.clear(p.x, p.z, this.x, this.z, null), lit = s.lamp.lit, blue = s.lamp.blue;
      const off = Math.abs(U.angDiff(s.yaw, Math.atan2(-(this.x - p.x), -(this.z - p.z)))), looking = s.mode === "oyun" && !s.hidden;
      const beam = lit && looking && los && d < 14 && off < G.beam, gaze = looking && los && off < G.gaze && Math.abs(s.pitch) < 0.7 && (beam || d < 5);
      const inCone = Math.abs(U.angDiff(this.yaw, Math.atan2(p.x - this.x, p.z - this.z))) < 0.95;
      const seen = lit && !blue && los && inCone && d < 11, was = this.awake, prev = this.core.state;
      this.saw = beam;
      const adv = this.core.update(dt, { dist: d, light: lit ? blue ? "mavi" : "sari" : "yok", lit: beam, seen, gaze, splash: this.splash });
      if (!was && this.awake) { s.emit("sfx", { name: "watcherWake", x: this.x, z: this.z, vol: 1 }); s.emit("watcher", { awake: true }); s.think(s.story.dusunce.bekciUyandi); }
      if (was && !this.awake) s.emit("watcher", { awake: false });
      if (this.core.state === "tetikte" && prev === "uyku") { s.emit("sfx", { name: "grind", x: this.x, z: this.z, vol: 1 }); s.think(s.story.dusunce.bekciTetik); }
      if (this.awake) {
        if (adv > 0) this.go(p.x, p.z, adv, dt); else if (this.splash > 0.3) this.go(p.x, p.z, 1.1 * dt, dt);
        if (d < G.contact && los && s.stun <= 0) { s.capture("bekciYakaladi"); this.sleep(); this.station(this.room); }
      } else {
        const [hx, hz] = this.posts[this.room];
        if (U.dist(this.x, this.z, hx, hz) > 0.4) this.go(hx, hz, G.watcherHome * dt, dt);
        else if (this.core.state === "tetikte" && !beam) this.yaw += U.angDiff(this.yaw, Math.atan2(p.x - this.x, p.z - this.z)) * Math.min(1, dt * 0.8);
      }
      this.dist = d;
    }
    get threat() { return this.core.state === "uyku" ? 0 : U.clamp(1 - this.dist / 12, 0, 1) * (this.awake ? 1 : 0.55); }
  }

  // ---------------------------------------------------------------- Mühürlü Kadın (mekânda)
  class Woman {
    constructor(sim) { this.sim = sim; this.core = new CM.MuhurluKadin(12); this.active = false; this.x = 0; this.z = 0; this.gazed = false; }
    place(x, z) { this.x = x; this.z = z; this.active = true; }
    update(dt) {
      const s = this.sim, p = s.pos; this.gazed = false;
      if (!this.active) return 0;
      const d = U.dist(this.x, this.z, p.x, p.z), dx = this.x - p.x, dz = this.z - p.z, eye = U.lerp(C.player.eye, C.player.eyeCrouch, s.crouch);
      // Üç boyutlu bakış açısı: yere bakmak da göz kaçırmaktır.
      const dy = 1.55 - eye, l = Math.hypot(dx, dy, dz) || 1, cp = Math.cos(s.pitch);
      const dot = (-Math.sin(s.yaw) * cp * dx + Math.sin(s.pitch) * dy - Math.cos(s.yaw) * cp * dz) / l;
      const blue = s.lamp.lit && s.lamp.blue && s.blend > 0.4;
      this.gazed = blue && s.mode === "oyun" && dot > Math.cos(G.womanGaze) && s.space.clear(p.x, p.z, this.x, this.z);
      this.core.dist = d;
      const t = this.core.update(dt, { blue, gaze: this.gazed });
      if (this.gazed && d > 0.01) { const k = Math.max(0, d - this.core.dist) / d; this.x -= dx * k; this.z -= dz * k; }
      if (this.gazed) s.nazar.tension = U.clamp(s.nazar.tension + t, 0, 1);
      return this.gazed ? 1 : 0;
    }
    get dist() { return U.dist(this.x, this.z, this.sim.pos.x, this.sim.pos.z); }
    get proximity() { return this.active ? U.clamp((13 - this.dist) / 12.2, 0, 1) * 100 : 0; }
  }

  // ---------------------------------------------------------------- ortak taban
  class ActBase {
    constructor(sim) {
      this.sim = sim; this.prog = {}; this.held = {}; this.threat = 0; this.wait = {}; this.sel = 0; this.active = null;
      this.watcher = new Watcher(sim, sim.level.watcher.posts); this.woman = new Woman(sim); this.gazing = 0;
    }
    get D() { return this.sim.story.dusunce; }
    progress(k) { return this.prog[k] || 0; }
    // Basılı tutma: bırakılınca yavaşça geri sayar. Dolunca fn bir kez çalışır.
    hold(k, need, dt, fn) { this.held[k] = 0.15; this.prog[k] = (this.prog[k] || 0) + dt / need; if (this.prog[k] >= 1) { this.prog[k] = 0; fn(); } }
    timer(k, cond, sec, fn) { if (!cond) { this.wait[k] = 0; return; } this.wait[k] = (this.wait[k] || 0) + this.dt; if (this.wait[k] >= sec) { this.wait[k] = 0; fn(); } }
    once(flag, fn) { const f = this.sim.state.flags; if (!f[flag]) { f[flag] = true; fn(); } }
    addSanity(v) { const st = this.sim.state; st.sanity = U.clamp(st.sanity + v, 0, 100); }

    enter(mode) { this.sim.mode = mode; this.dialKey = 0; this.sim.emit("clockMode", true); }
    leaveMode() { if (this.sim.mode !== "oyun" && this.sim.mode !== "saat") { this.sim.mode = "oyun"; this.sim.emit("clockMode", false); } }
    key() {} turn() {} confirm() { this.leaveMode(); } panel() { return { big: "", hint: "" }; }
    jam() { return 0; } tryDoor() { return false; } onBlueOut() {} onRoom() {}
    hear(x, z, r) { if (this.watcherOn) this.watcher.hear(x, z, r); }

    tick(dt) {
      this.dt = dt; const s = this.sim, st = s.state;
      for (const k in this.prog) { this.held[k] = (this.held[k] || 0) - dt; if (this.held[k] <= 0) this.prog[k] = Math.max(0, this.prog[k] - dt * 0.5); }
      if (this.watcherOn) this.watcher.update(dt);
      if (s.over) return;
      this.gazing = this.womanOn ? this.woman.update(dt) : 0;
      if (this.gazing) {
        this.addSanity(-G.sanityWoman * dt);
        if (this.woman.core.reached) this.womanReach();
      }
      this.threat = Math.max(this.watcherOn ? this.watcher.threat : 0, this.womanOn && this.woman.core.visible ? this.woman.proximity / 100 * 0.9 : 0);
      if (s.threat > 0.5) this.addSanity(-G.sanityThreat * s.threat * dt);
      st.threats.karakoncolosAlert = Math.round(U.clamp(s.kara.suspicion, 0, 1) * 100);
      st.threats.cisternWatcherAwake = !!this.watcherOn && this.watcher.awake;
      st.threats.sealedWomanProximity = Math.round(this.womanOn ? this.woman.proximity : 0);
    }
  }

  // ---------------------------------------------------------------- 2. Perde
  const HARFLER = Object.keys(CM.HARF);
  class Act2 extends ActBase {
    constructor(sim) {
      super(sim); const st = sim.state;
      this.ebced = Object.assign(new CM.Ebced(), JSON.parse(JSON.stringify(st.ebced)));
      this.yansima = Object.assign(new CM.Yansima(1), JSON.parse(JSON.stringify(st.yansima)));
      if (st.yansima.step === "tamam") this.placeWoman();
    }
    get watcherOn() { return this.sim.room === "sarnic_esigi" || this.sim.room === "sunak_havuzu"; }
    get womanOn() { return this.woman.active && this.sim.room === "sunak_havuzu"; }
    placeWoman() { const [x, z] = this.sim.level.hatch; this.woman.place(x + 1.3, z + 1.8); }
    womanReach() {
      const s = this.sim; this.addSanity(-G.womanReach); s.emit("sfx", { name: "womanTouch" }); s.emit("womanTouch", {}); s.nazar.crack("kadin"); s.think(this.D.kadinDegdi, 1);
      if (!s.over) { s.lamp.blue = false; this.placeWoman(); }
    }
    sync() {
      const st = this.sim.state, e = this.ebced, y = this.yansima;
      Object.assign(st.ebced, { slots: e.slots.slice(), kandil: e.kandil, solved: e.solved }); Object.assign(st.yansima, { step: y.step, angles: y.angles.slice(), hold: y.hold, murk: y.murk });
    }

    // Ebced panosu
    key(k) {
      const s = this.sim;
      if (k === "Space" || k === "Backspace") return this.leaveMode();
      if (s.mode === "ebced") {
        if (k === "KeyA" || k === "ArrowLeft") this.sel = (this.sel + 2) % 3;
        if (k === "KeyD" || k === "ArrowRight") this.sel = (this.sel + 1) % 3;
        const d = k === "KeyW" || k === "ArrowUp" ? 1 : k === "KeyS" || k === "ArrowDown" ? -1 : 0;
        if (d) this.cycle(d);
      }
    }
    cycle(d) {
      if (this.sim.mode !== "ebced") return;
      const i = HARFLER.indexOf(this.ebced.slots[this.sel]), n = HARFLER.length;
      this.ebced.set(this.sel, HARFLER[i < 0 ? d > 0 ? 0 : n - 1 : (i + d + n) % n]);
      this.sim.emit("sfx", { name: "tile" }); this.sync();
    }
    confirm() {
      if (this.sim.mode !== "ebced") return this.leaveMode();
      const s = this.sim, sum = this.ebced.sum, r = this.ebced.submit();
      if (r.eksik) return s.think(this.D.ebcedEksik);
      this.sync();
      if (r.ok) {
        this.leaveMode(); s.state.items.ebcedMuhru = true; const d = s.space.doors.esikKapi; d.locked = false; s.setDoor("esikKapi", true);
        s.emit("sfx", { name: "stone", x: 0, z: -5, vol: 1 }); s.think(this.D.ebcedTamam, 0.8); return s.saveSoon();
      }
      const f = ++s.state.ebced.fails; s.emit("sfx", { name: "lampOff" }); s.noise(s.pos.x, s.pos.z, C.noise.door, "tile");
      s.nazar.crack("ebced"); this.addSanity(-6); if (s.over) return;
      s.think(sum === 25 ? this.D.ebced25 : this.D.ebcedYanlis, 0.6); if (f === 2) s.think(this.D.ebcedIpucu, 5); s.saveSoon();
    }
    relight() {
      const s = this.sim; if (!(s.blend > C.lamp.solidAt)) return s.think(this.D.kandilMavi);
      this.ebced.relight(); this.sync(); s.emit("sfx", { name: "blueOn" }); s.think(this.D.kandil); s.saveSoon();
    }

    // Su yansıması
    valve(i) {
      const s = this.sim;
      if (!s.state.items.vanaKolu) return s.think(this.D.vanaKol);
      s.emit("sfx", { name: "stone", x: s.pos.x, z: s.pos.z, vol: 0.7 });
      if (this.yansima.turnValve(i)) { s.think(this.D.vanaDogru, 0.8); s.saveSoon(); }
      else { s.emit("sfx", { name: "splash" }); s.noise(s.pos.x, s.pos.z, C.noise.run, "splash"); s.think(this.D.vanaYanlis, 0.6); }
      this.sync();
    }
    enterColumn(i) {
      if (this.yansima.step !== "hizala") return this.sim.think(this.D.sutunKuru);
      this.sel = i; this.enter("sutun");
    }
    turn(dir, dt) {
      if (this.sim.mode !== "sutun" || !dir) return;
      this.yansima.rotate(this.sel, dir * G.turnSpeed * dt); this.grind = (this.grind || 0) - dt;
      if (this.grind <= 0) { this.grind = 0.5; this.sim.emit("sfx", { name: "grind" }); this.sim.noise(this.sim.pos.x, this.sim.pos.z, 2.5, "grind"); }
    }
    panel() {
      if (this.sim.mode === "ebced") return { big: this.ebced.slots.map((h, i) => { const t = h ? `${CM.HARF_AD[h]} ${CM.HARF[h]}` : "?"; return i === this.sel ? `[ ${t} ]` : t; }).join("   ") + "   =   " + this.ebced.sum, hint: "[A] [D] Sütun seç   [W] [S] Harf değiştir   [E] Mührü bas   [Boşluk] Bırak" };
      const a = Math.round(this.yansima.angles[this.sel]);
      return { big: Math.abs(a) <= 6 ? "Gölge çizgide" : `Gölge ${Math.abs(a)}° ${a > 0 ? "sağda" : "solda"}`, hint: "[A] Sola çevir   [D] Sağa çevir   [E] Bırak" };
    }
    aimPlate() {
      const s = this.sim, [px, py, pz] = s.level.plate, dx = px - s.pos.x, dz = pz - s.pos.z, d = Math.hypot(dx, dz);
      return s.mode === "oyun" && s.lamp.lit && d < 6.5 && Math.abs(U.angDiff(s.yaw, Math.atan2(-dx, -dz))) < 0.4 && Math.abs(s.pitch - Math.atan2(py - 1.5, d)) < 0.5;
    }
    ritual(dt) {
      const s = this.sim;
      if (!this.ritT) { this.ritT = true; s.emit("sfx", { name: "ritual" }); }
      this.hold("rituel", G.ritual, dt, () => { this.ritT = false; s.state.flags.rituel = true; this.addSanity(-10); s.emit("ritual", {}); s.readDoc("rituel"); });
    }
    hatch(dt) {
      const s = this.sim; if (!(s.blend > C.lamp.solidAt)) return;
      if (this.gazing) { this.prog.kapak = 0; return this.once("kapakBakti", () => s.think(this.D.kapakBak)); }
      this.hold("kapak", G.hatch, dt, () => s.finishAct());
    }

    update(dt) {
      this.tick(dt); const s = this.sim, st = s.state, y = this.yansima; if (s.over) return;
      if (s.room === "sahanlik") this.once("inis", () => s.think(this.D.inis, 1.5));
      // Kandil ışığı aklı toparlar.
      if (s.room === "cinili_nis" && st.ebced.kandil > 0 && st.sanity < G.sanityRestMax) this.addSanity(G.sanityRest * st.ebced.kandil / 3 * dt);
      if (st.sanity <= 0) { st.sanity = 30; s.nazar.crack("akil"); if (s.over) return; }
      st.yansima.glow = Math.max(0, st.yansima.glow - dt);
      if (s.room === "sunak_havuzu") {
        const on = this.aimPlate(), before = y.step, r = y.update(dt, { light: s.lamp.lit ? s.lamp.blue ? "mavi" : "sari" : "yok", onPlate: on, splash: s.running && s.moving > 1 });
        if (on && s.lamp.blue && y.step !== "damla") st.yansima.glow = G.plateGlow;
        if (on && y.step === "damla") this.once("levhaKuru", () => s.think(this.D.levhaKuru));
        if (before === "levha" && y.step === "hizala") { s.emit("sfx", { name: "plate" }); s.think(this.D.levha); s.saveSoon(); }
        // Levhaya sarı alev tutulunca Bekçi 0,8 sn içinde uyanır; kısa bir kazara bakış cezalandırılmaz.
        this.yellow = r === "bekci" ? (this.yellow || 0) + dt : 0;
        if (this.yellow > 0.8 && !this.watcher.awake) { this.watcher.core.wake = 1; this.watcher.core.state = "takip"; s.emit("sfx", { name: "watcherWake", x: this.watcher.x, z: this.watcher.z, vol: 1 }); s.emit("watcher", { awake: true }); s.think(this.D.levhaSari); }
        if (r === "kadin") { this.placeWoman(); s.emit("sfx", { name: "woman" }); s.emit("woman", {}); s.think(this.D.hizaTamam, 0.5); s.think(this.D.kapak, 6); s.saveSoon(); }
      }
      this.sync();
    }
  }

  // ---------------------------------------------------------------- 3. Perde
  // Zincirleme baskı: her odada tek tehdit etkindir. ses -> isik -> bakis
  class Act3 extends ActBase {
    constructor(sim) {
      super(sim); const k = sim.state.kule;
      if (k.dogru < 0) k.dogru = Math.floor(sim.rng() * 3);
      sim.space.doors.parmaklik.locked = k.gate >= 1; sim.setDoor("parmaklik", k.gate < 1);
      this.voice = 6; if (sim.room === "cifte_muhur") this.woman.place(0, -25.6);
    }
    get phase() { return { kule: "ses", disli: "isik", cifte_muhur: "bakis" }[this.sim.room]; }
    get watcherOn() { return this.sim.room === "disli"; }
    get womanOn() { return this.woman.active && this.sim.room === "cifte_muhur"; }

    // Radyo yalnız gerçek kapının önünde temizlenir.
    jam() {
      const s = this.sim, k = s.state.kule; if (s.room !== "kule" || k.acik) return 0;
      let best = 9, i = -1; for (let n = 0; n < 3; n++) { const d = U.dist(s.pos.x, s.pos.z, [-3, 0, 3][n], 2); if (d < best) { best = d; i = n; } }
      return best < 1.9 ? i === k.dogru ? 0 : 1 : 0.8;
    }
    tryDoor(id) {
      const m = /^kapi(\d)$/.exec(id); if (!m) return false;
      const s = this.sim, k = s.state.kule, i = +m[1];
      if (i === k.dogru) {
        if (!k.acik) { k.acik = true; s.state.items["yol" + i] = true; s.state.flags.karaAktif = false; s.kara.vanish(999); s.think(this.D.yol); s.saveSoon(); }
        return false;
      }
      if (!k.denenen.includes(i)) k.denenen.push(i);
      s.emit("sfx", { name: "slam", x: [-3, 0, 3][i], z: 2, vol: 1 }); s.think(this.D.duvar, 0.4); this.addSanity(-8); s.radio.burst = 6; s.state.flags.karaAktif = true;
      s.noise(s.pos.x, s.pos.z, C.noise.run, "door"); if (!s.kara.present) s.kara.away = Math.min(s.kara.away, 2.5); s.saveSoon(); return true;
    }
    crank(dt) {
      const s = this.sim, k = s.state.kule; if (k.gate < 1) return;
      this.grind = (this.grind || 0) - dt; if (this.grind <= 0) { this.grind = 0.6; s.emit("sfx", { name: "winch", x: -6.3, z: -9.4, vol: 0.8 }); s.noise(s.pos.x, s.pos.z, 3, "winch"); }
      this.hold("krank", G.crank, dt, () => { k.gate = 0; s.space.doors.parmaklik.locked = false; s.setDoor("parmaklik", true); this.watcher.sleep(); s.think(this.D.gateAcildi); s.saveSoon(); });
    }

    // Final sunağı
    seals() { return CM.saveFromState(this.sim.state); }
    canReverse() {
      const s = this.seals(), p = s.puzzles;
      if (!(p.fireClockSolved && p.ebcedSolved && p.reflectionSolved)) return { ok: false, why: "halkaEksik" };
      return s.clues.defneRitualSeen ? { ok: true } : { ok: false, why: "halkaRituel" };
    }
    mirrorReady() { const st = this.sim.state; return st.ending.blueFlameDepleted && st.sanity < G.cycleSanity; }
    readAltar() {
      const s = this.sim, v = this.seals(), p = v.puzzles, y = b => b ? "açık" : "kapalı"; s.state.flags.sunakOkundu = true;
      s.emit("panel", {
        baslik: "Çifte Mühür sunağı", tur: "Üç mühür, üç karar",
        metin: `Yangın saati: ${y(p.fireClockSolved)}\nEbced panosu: ${y(p.ebcedSolved)}\nSu yansıması: ${y(p.reflectionSolved)}\nDefne'nin ritüeli: ${v.clues.defneRitualSeen ? "gördün, sözlerini biliyorsun" : "görmedin"}

SES TAŞI (solda). Sevilmiş bir hatıra ister. ${s.state.items.foto ? "Nazar ve yanık fotoğraf sende." : "Nazar sende."} Sarnıç içeriden mühürlenir.

HALKA (sağda). Ritüelin tersini ister. ${this.canReverse().ok ? "Halka elinin altında gevşiyor." : "Halka kıpırdamıyor."} Taş aldığı her şeyi geri verir.

AYNA (karşıda). Alevin sonunu ve kendini tanımayan birini ister. ${s.state.ending.blueFlameDepleted ? "Alevin bitti." : "Alevin hâlâ yanıyor."} ${s.state.sanity < G.cycleSanity ? "Yüzün sana yabancı." : "Yüzünü hâlâ tanıyorsun."} Defne'nin yerine sen kalırsın.`
      });
      s.saveSoon();
    }
    offer(item, dt) { const s = this.sim; if (s.state.items[item]) this.hold(item, G.offer, dt, () => { s.state.ending.nazarOffered = true; s.state.flags.birakilan = item; this.finish(); }); }
    reverse(dt) { if (this.canReverse().ok) this.hold("halka", G.reverse, dt, () => { this.sim.state.ending.ritualReversed = true; this.finish(); }); }
    giveFace(dt) { if (this.mirrorReady()) this.hold("ayna", G.face, dt, () => this.finish()); }
    finish() {
      const s = this.sim, id = evaluateEnding(CM.saveFromState(s.state)); if (!id || s.over) return;
      s.state.ending.endingReached = id; s.over = true; s.emit("ending", { id, state: s.state });
    }

    onBlueOut() {
      const s = this.sim; if (s.room !== "cifte_muhur") return;
      s.state.ending.blueFlameDepleted = true; s.state.flags.alevTukendi = true; s.think(this.D.alevBitti, 0.5); s.saveSoon();
    }
    womanReach() { const s = this.sim; this.addSanity(-G.womanReach); s.emit("sfx", { name: "womanTouch" }); s.emit("womanTouch", {}); this.woman.place(U.clamp(-s.pos.x, -4, 4), s.pos.z < -20 ? -14.5 : -26); }

    update(dt) {
      this.tick(dt); const s = this.sim, st = s.state, k = st.kule; if (s.over) return;
      const L = s.level.mirror, md = U.dist(s.pos.x, s.pos.z, L[0], L[1]);
      const facing = Math.abs(U.angDiff(s.yaw, Math.atan2(-(L[0] - s.pos.x), -(L[1] - s.pos.z)))) < 0.6;
      this.atMirror = s.room === "cifte_muhur" && md < 3.4 && facing; s.burnMul = this.atMirror ? G.mirrorBurn : 1;

      if (s.room === "kule") {
        this.once("kuleGiris", () => s.think(this.D.kuleGiris, 1.5));
        if (!k.acik) {
          this.timer("kara", !st.flags.karaAktif, 24, () => { st.flags.karaAktif = true; s.kara.away = 0; });
          this.voice -= dt;
          if (this.voice <= 0) { this.voice = s.rng.range(10, 17); const wrong = [0, 1, 2].filter(i => i !== k.dogru && !k.denenen.includes(i)); if (wrong.length) s.mimicVoice([-3, 0, 3][s.rng.pick(wrong)], 1.4); }
        }
      } else if (st.flags.karaAktif) { st.flags.karaAktif = false; s.kara.vanish(999); }

      if (s.room === "disli") {
        this.once("disliGiris", () => s.think(this.D.disli, 1));
        // Çıkışı daraltma: Bekçi uyanıkken parmaklık iner, uyurken durur.
        if (this.watcher.awake && k.gate < 1) {
          k.gate = Math.min(1, k.gate + G.gateSpeed * dt); this.clank = (this.clank || 0) - dt; if (this.clank <= 0) { this.clank = 0.8; s.emit("sfx", { name: "ratchet" }); }
          if (k.gate >= 1) { s.space.doors.parmaklik.locked = true; s.setDoor("parmaklik", false); s.emit("sfx", { name: "slam", x: 0, z: -12, vol: 1 }); s.think(this.D.gateKapandi, 0.5); s.saveSoon(); }
        }
      }
      if (s.room === "cifte_muhur") {
        this.once("muhurOdasi", () => { s.think(this.D.muhur, 1); s.saveSoon(); });
        if (!this.woman.active) this.woman.place(0, -25.6);
        // Aynaya mavi alevle bakmak yağı ve aklı birlikte tüketir. Alev bittikten sonra bakmak da sürer.
        if (this.atMirror && (st.ending.blueFlameDepleted || s.lamp.lit && s.lamp.blue)) this.addSanity(-G.mirrorDrain * dt);
        if (this.mirrorReady()) this.once("aynaHazir", () => { s.think(this.D.aynaHazir); s.emit("sfx", { name: "woman" }); });
      }
    }
  }

  Object.assign(CM, { evaluateEnding, Watcher, Woman, HARF_AD: { elif: "elif", be: "be", cim: "cim", dal: "dal", he: "he", vav: "vav", ze: "ze", ha: "ha", ti: "tı", ye: "ye" }, ACTS: { 2: Act2, 3: Act3 } });
})();
