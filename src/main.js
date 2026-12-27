// Girdi, ekran akışı ve ana döngü.
(function () {
  const C = CM.CONFIG, U = CM.U;
  const THREE_SOURCES = [
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
    "https://unpkg.com/three@0.160.0/build/three.min.js",
    "vendor/three.min.js"      // internetsiz kullanım için isteğe bağlı yerel kopya
  ];
  const EVENTS = ["sfx", "sub", "tip", "toast", "room", "crack", "capture", "choice", "clockMode", "clockPull", "mask", "halluc", "knock", "knockEnd", "watcher", "woman", "womanTouch", "ritual"];

  const loadThree = async () => {
    if (window.THREE) return;
    for (const src of THREE_SOURCES) {
      const ok = await new Promise(r => { const s = document.createElement("script"); s.src = src; s.onload = () => r(!!window.THREE); s.onerror = () => r(false); document.head.append(s); });
      if (ok) return;
    }
    throw new Error("Three.js yüklenemedi. İnternet bağlantını kontrol et ya da three.min.js (r160) dosyasını vendor klasörüne koy.");
  };

  class Game {
    constructor() {
      this.canvas = document.getElementById("sahne"); this.ui = new CM.UI(); this.audio = new CM.Audio(); this.view = new CM.View(this.canvas);
      this.settings = CM.Save.settings.get(); this.keys = {}; this.crouch = false; this.drag = null; this.clockHold = 0; this.mode = "menu"; this.lockedAt = 0;
      this.ui.onAnswer = i => this.sim.answer(i);
      this.bind(); this.applySettings(); this.toMenu();
      this.last = performance.now(); requestAnimationFrame(t => this.frame(t));
    }

    applySettings() { this.audio.setVolume(this.settings.volume); this.view.bright = this.settings.bright; this.view.calm = this.settings.calm; }

    // --- akış ---
    load(saved) {
      this.sim = new CM.Sim(1, saved); this.keys = {}; this.crouch = false; this.ui.reset();
      for (const n of EVENTS) this.sim.on(n, d => { this.ui.on(n, d); this.audio.on(n, d); this.view.on(n, d); });
      this.sim.on("mask", d => { const s = this.sim.radio.station; if (d.phase === "warn" && s && s.id === "deniz") this.audio.on("maskRadio"); });
      this.sim.on("checkpoint", s => { if (!this.demo) CM.Save.checkpoint.set(s); });
      this.sim.on("doc", d => this.openDoc(d.id));
      this.sim.on("collapse", () => this.onCollapse());
      this.sim.on("actEnd", e => this.onActEnd(e));
      this.sim.on("ending", e => this.onEnding(e));
      this.sim.on("panel", d => { this.mode = "belge"; this.keys = {}; this.audio.suspend(true); this.ui.doc(d, () => this.play()); });
      this.view.setSim(this.sim, this.settings.quality);
    }

    toMenu() {
      this.mode = "menu"; this.demo = true; this.unlock(); this.audio.stopEnding(); this.ui.hud(false);
      this.load(null); this.sim.pos = { x: -3.2, z: 15.8 }; this.sim.yaw = -0.02; this.sim.pitch = 0.12;
      const cp = CM.Save.checkpoint.get(), menu = () => this.toMenuScreen(cp, menu); menu();
    }
    toMenuScreen(cp, back) {
      const fresh = () => { CM.Save.checkpoint.clear(); this.startNew(); };
      const meta = CM.Save.meta.get(), seen = CM.Save.checkpoint.endingReached();
      const jump = act => { this.audio.start(); this.demo = false; const st = CM.stateForAct(act, meta); CM.Save.checkpoint.set(st); this.load(CM.Save.checkpoint.get()); this.play(); };
      const chapters = [2, 3].filter(a => meta.acts[a - 1]).map(a => ({ ad: `${a}. Perde'den başla`, fn: () => cp ? this.ui.confirm("Kayıtlı ilerlemenin üzerine yazılacak.", `${a}. Perde'den başla`, () => jump(a), back) : jump(a) }));
      this.ui.menu({
        canContinue: !!cp, meta, chapters, continueText: seen ? "Karardan önceye dön" : cp ? `Devam et (${cp.act}. Perde, ${CM.LEVELS[cp.act].rooms[cp.room].ad})` : "",
        onReset: () => this.ui.confirm("Kayıt silinecek. Görülen finaller kalır.", "Kaydı sıfırla", () => { CM.Save.checkpoint.clear(); this.toMenu(); }, back),
        onContinue: () => { this.audio.start(); this.demo = false; this.load(cp); this.play(); },
        onNew: () => { this.audio.start(); cp ? this.ui.confirm("Kayıtlı oyunun silinecek.", "Yeniden başla", fresh, back) : fresh(); },
        onSettings: () => this.openSettings(back), onKeys: () => this.ui.keys(back)
      });
    }
    startNew() {
      this.demo = false; this.load(null); this.mode = "anlati"; this.ui.hud(false);
      this.next = () => { this.next = null; this.play(); this.ui.on("tip", "[W A S D] Yürü   [E] Etkileşim   [C] Çömel   [Shift] Koş"); };
      this.ui.story(CM.STORY[1].intro, () => this.next && this.next());
    }
    play() { this.mode = "oyun"; this.ui.close(); this.ui.hud(true); this.audio.suspend(false); this.lock(); }
    pause() {
      if (this.mode !== "oyun") return;
      this.mode = "durak"; this.unlock(); this.audio.suspend(true); this.keys = {}; const back = () => { this.mode = "oyun"; this.pause(); };
      this.ui.pause({ objective: this.sim.objective().text, onResume: () => this.play(), onJournal: () => this.openJournal(), onSettings: () => this.openSettings(back), onKeys: () => this.ui.keys(back), onMenu: () => { this.audio.suspend(false); this.toMenu(); },
        onCheckpoint: CM.store.exists() ? () => this.toCheckpoint() : null,
        onReset: () => this.ui.confirm("Kayıt silinecek ve ana menüye döneceksin. Görülen finaller kalır.", "Kaydı sıfırla", () => { CM.Save.checkpoint.clear(); this.audio.suspend(false); this.toMenu(); }, back) });
    }
    toCheckpoint() { this.audio.stopEnding(); this.load(CM.Save.checkpoint.get()); this.play(); }
    openSettings(back) {
      this.ui.settings(this.settings, (k, v) => {
        this.settings[k] = v; CM.Save.settings.set(this.settings); this.applySettings();
        if (k === "quality") { this.view.setSim(this.sim, v); }
      }, back);
    }
    openDoc(id) { this.mode = "belge"; this.keys = {}; this.audio.suspend(true); this.ui.doc(this.sim.story.docs[id], () => this.play()); }
    openJournal() { this.mode = "gunluk"; this.keys = {}; this.unlock(); this.audio.suspend(true); this.ui.journal(this.sim, () => this.play()); }
    onCollapse() {
      this.mode = "cokus"; this.view.on("fade");
      setTimeout(() => {
        this.unlock(); this.ui.hud(false);
        this.ui.collapse(() => { const s = CM.Save.checkpoint.get(); if (s) s.cracks = Math.min(s.cracks, C.nazar.collapseTo); this.load(s); this.play(); });
      }, 1600);
    }
    onActEnd(e) {
      this.mode = "son"; this.view.on("fade");
      CM.Save.meta.update(m => { m.acts[e.act] = { rituel: !!e.state.flags.rituel, foto: !!e.state.items.foto, karaCevap: e.state.flags.karaCevap || 0, cracks: e.state.cracks, captures: e.state.stats.captures, sure: Math.round(e.state.stats.time) }; });
      const next = CM.transition(e.state, e.act + 1); CM.Save.checkpoint.set(next);   // çıkılırsa sonraki perdeden devam eder
      setTimeout(() => {
        this.unlock(); this.ui.hud(false); this.mode = "anlati";
        this.next = () => { this.next = null; this.mode = "son"; this.ui.actEnd(e, () => this.toMenu(), () => this.toCheckpoint()); };
        this.ui.story(CM.STORY[e.act].final, () => this.next && this.next());
      }, 1800);
    }

    onEnding(e) {
      this.mode = "son"; this.view.on("fade");
      CM.Save.checkpoint.markEnding(e.id, e.state.ending); const meta = CM.Save.meta.update(m => { m.finals[e.id] = true; });
      setTimeout(() => {
        this.unlock(); this.ui.hud(false); this.audio.ending(e.id); this.mode = "anlati";
        const step = this.ui.epilogue(e.id, e, { meta, onStep: () => this.next && this.next(), onBack: () => this.toCheckpoint(), onMenu: () => this.toMenu() });
        this.next = () => { if (step()) this.next = null; };
      }, 2200);
    }

    // --- girdi ---
    lock() {
      if (document.pointerLockElement === this.canvas) return;
      try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { /* fare sürükleyerek bakış yedeği devrede */ }); } catch (e) { /* aynı yedek */ }
    }
    unlock() { if (document.pointerLockElement) document.exitPointerLock(); }

    bind() {
      const look = (dx, dy) => {
        if (this.mode !== "oyun" || this.sim.mode !== "oyun" || this.sim.stun > 0) return;
        const k = 0.0021 * this.settings.sens; this.sim.yaw -= dx * k; this.sim.pitch = U.clamp(this.sim.pitch - dy * k, -1.45, 1.45);
        if (this.sim.hidden) { const h = this.sim.hidden; this.sim.yaw = h.yaw + U.clamp(U.angDiff(h.yaw, this.sim.yaw), -0.8, 0.8); this.sim.pitch = U.clamp(this.sim.pitch, -0.5, 0.5); }
      };
      addEventListener("mousemove", e => {
        if (document.pointerLockElement === this.canvas) look(e.movementX, e.movementY);
        else if (this.drag) { look((e.clientX - this.drag[0]) * 1.6, (e.clientY - this.drag[1]) * 1.6); this.drag = [e.clientX, e.clientY]; }
      });
      this.canvas.addEventListener("mousedown", e => { if (this.mode !== "oyun") return; if (document.pointerLockElement !== this.canvas) { this.drag = [e.clientX, e.clientY]; this.lock(); } });
      addEventListener("mouseup", () => { this.drag = null; });
      addEventListener("wheel", e => { if (this.mode !== "oyun") return; const d = -Math.sign(e.deltaY); if (this.sim.mode === "saat") this.sim.turnClock(d); else if (this.sim.mode === "ebced") this.sim.ext.cycle(d); else if (this.sim.mode === "oyun") this.sim.radio.tune(d * C.radio.step); }, { passive: true });
      document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && this.mode === "oyun") this.pause(); });
      addEventListener("blur", () => { this.keys = {}; if (this.mode === "oyun") this.pause(); });
      addEventListener("keyup", e => { this.keys[e.code] = false; });
      addEventListener("keydown", e => this.key(e));
    }

    key(e) {
      const k = e.code, s = this.sim;
      if (this.mode === "belge") { if (k === "KeyE" || k === "Escape") { e.preventDefault(); if (!e.repeat) this.play(); } return; }
      if (this.mode === "gunluk") { if (k === "KeyJ" || k === "Escape") { e.preventDefault(); this.play(); } return; }
      if (this.mode === "anlati") { if (k === "KeyE" && !e.repeat && this.next) this.next(); return; }
      if (this.mode !== "oyun") return;
      if (["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) e.preventDefault();
      if (e.repeat) return;
      this.keys[k] = true;
      if (k === "Escape") return this.pause();
      if (k === "KeyE") { s.interact(); return; }
      if (/^(Digit|Numpad)[1-3]$/.test(k)) return s.answer(+k.slice(-1) - 1);
      if (k === "KeyJ" || k === "Tab") return this.openJournal();
      if (s.mode === "saat") {
        if (k === "KeyS" || k === "ArrowDown") s.leaveClock();
        const d = k === "KeyA" || k === "ArrowLeft" ? -1 : k === "KeyD" || k === "ArrowRight" ? 1 : 0;
        if (d) { s.turnClock(d); this.clockHold = 0; this.clockAcc = 0; }
        return;
      }
      if (s.mode !== "oyun") return s.ext.key(k);
      if (k === "KeyF") s.lamp.toggle();
      if (k === "KeyQ") s.lamp.toggleBlue();
      if (k === "KeyR") s.radio.toggle();
      if (k === "KeyC") this.crouch = !this.crouch;
    }

    input(dt) {
      const k = this.keys, d = (...c) => c.some(x => k[x]) ? 1 : 0, s = this.sim;
      if (s.mode === "saat") {
        // Basılı tutunca hızlanır: 0.3 sn sonra 15, en çok 130 dk/sn.
        const dir = d("KeyD", "ArrowRight") - d("KeyA", "ArrowLeft");
        if (dir) { this.clockHold += dt; if (this.clockHold > 0.3) { this.clockAcc = (this.clockAcc || 0) + Math.min(130, 15 + (this.clockHold - 0.3) * 55) * dt; const n = Math.floor(this.clockAcc); if (n) { this.clockAcc -= n; s.turnClock(dir * n); } } } else this.clockHold = 0;
        return { f: 0, s: 0 };
      }
      if (s.mode !== "oyun") return { f: 0, s: 0, turn: d("KeyD", "ArrowRight") - d("KeyA", "ArrowLeft") };
      const z = d("KeyX") - d("KeyZ");
      if (z) { this.tuneT = (this.tuneT || 0) - dt; if (this.tuneT <= 0) { this.tuneT = 0.07; s.radio.tune(z * C.radio.step); } } else this.tuneT = 0;
      return { f: d("KeyW", "ArrowUp") - d("KeyS", "ArrowDown"), s: d("KeyD", "ArrowRight") - d("KeyA", "ArrowLeft"), run: !!d("ShiftLeft", "ShiftRight") && !this.crouch, crouch: this.crouch, breath: !!k.Space, use: !!k.KeyE };
    }

    frame(now) {
      requestAnimationFrame(t => this.frame(t));
      const dt = Math.min(C.loop.maxDt, Math.max(0, (now - this.last) / 1000)); this.last = now;
      this.step(dt);
    }
    step(dt) {
      const live = this.mode === "oyun";
      if (live) this.sim.update(dt, this.input(dt));
      const idle = !live && !["menu", "cokus", "son", "anlati"].includes(this.mode);
      this.view.update(this.sim, dt, idle);
      if (live || this.mode === "menu") this.audio.update(this.sim, dt, this.view.camera);
      if (this.mode === "oyun") this.ui.update(this.sim, dt);
    }
  }

  loadThree().then(() => { CM.game = new Game(); }).catch(e => { console.error(e); new CM.UI().error(e.message); });
})();
