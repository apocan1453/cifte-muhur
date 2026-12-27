// Ekipman ve ortam: gürültü pencereleri, lamba, radyo, nazar.
(function () {
  const C = CM.CONFIG, U = CM.U;

  // Vapur düdüğü ve gök gürültüsü, sesi örten kısa pencereler açar.
  class Ambience {
    constructor(sim) { this.sim = sim; this.active = null; this.left = 0; this.next = 9; this.kind = "horn"; this.warned = false; }
    get masking() { return this.active !== null; }
    update(dt) {
      if (this.active) {
        this.left -= dt;
        if (this.left <= 0) {
          this.sim.emit("mask", { kind: this.active, phase: "end" });
          this.active = null; this.warned = false;
          const open = this.sim.level.rooms[this.sim.room].open;
          this.next = this.sim.rng.range(...(open ? C.mask.gapOpen : C.mask.gap));
          this.kind = this.sim.rng() < 0.6 || this.sim.level.underground ? "horn" : "thunder";
        }
        return;
      }
      this.next -= dt;
      if (!this.warned && this.next <= C.mask.telegraph) {
        this.warned = true;
        this.sim.emit("mask", { kind: this.kind, phase: "warn" });
      }
      if (this.next <= 0) {
        this.active = this.kind; this.left = C.mask[this.kind];
        this.sim.emit("mask", { kind: this.kind, phase: "start", dur: this.left });
      }
    }
  }

  class Lamp {
    constructor(sim) { this.sim = sim; this.on = false; this.blue = false; }
    get lit() { return this.on && this.sim.state.oil > 0 && !!this.sim.state.items.lamba; }
    toggle() {
      if (!this.sim.state.items.lamba) return;
      if (this.sim.state.flags.alevTukendi) return this.sim.think(this.sim.story.dusunce.alevBitti);
      if (!this.on && this.sim.state.oil < 1) return this.sim.think(this.sim.story.dusunce.yagBitti);
      this.on = !this.on; if (!this.on) this.blue = false;
      this.sim.emit("sfx", { name: this.on ? "lampOn" : "lampOff" });
    }
    toggleBlue() {
      if (!this.sim.state.items.lamba) return;
      if (!this.on) { this.toggle(); if (!this.on) return; }
      this.blue = !this.blue;
      this.sim.emit("sfx", { name: this.blue ? "blueOn" : "blueOff" });
    }
    refill() { this.sim.state.oil = Math.min(C.lamp.max, this.sim.state.oil + C.lamp.can); }
    update(dt) {
      const st = this.sim.state;
      if (this.on) {
        st.oil -= (this.blue ? C.lamp.burnBlue * (this.sim.burnMul || 1) : C.lamp.burnYellow) * dt;
        if (st.oil <= 0) {
          const wasBlue = this.blue;
          st.oil = 0; this.on = this.blue = false;
          this.sim.emit("sfx", { name: "lampOff" });
          if (wasBlue && this.sim.ext) this.sim.ext.onBlueOut();
          if (!st.flags.alevTukendi) this.sim.think(this.sim.story.dusunce.yagBitti);
        }
      } else if (st.items.lamba && !st.flags.alevTukendi && st.oil < C.lamp.emberMax) {
        st.oil = Math.min(C.lamp.emberMax, st.oil + C.lamp.emberRate * dt);
      }
    }
  }

  class Radio {
    constructor(sim, stations) { this.sim = sim; this.stations = stations; this.on = false; this.t = {}; this.done = {}; this.signal = 0; this.static = 0; this.burst = 0; this.hum = 0; this.station = null; }
    toggle() {
      if (!this.sim.state.items.radyo) return;
      this.on = !this.on; this.sim.emit("sfx", { name: "click" });
    }
    tune(d) {
      if (!this.on) return;
      const st = this.sim.state;
      st.freq = Math.round(U.clamp(st.freq + d, C.radio.min, C.radio.max) * 10) / 10;
      this.done = {};
    }
    update(dt) {
      this.burst = Math.max(0, this.burst - dt);
      const threat = this.sim.threat;
      let best = null, bs = 0;
      for (const s of this.stations) {
        if (s.rooms && !s.rooms.includes(this.sim.room)) continue;
        const k = Math.exp(-Math.pow((this.sim.state.freq - s.freq) / C.radio.width, 2));
        if (k > bs) { bs = k; best = s; }
      }
      const jam = U.clamp(threat * 0.6 + (this.burst > 0 ? 1 : 0) + (this.sim.ext ? this.sim.ext.jam() : 0), 0, 1);
      this.signal = this.on ? bs * (1 - jam * 0.8) : 0;
      // Yanlış kol denemesinde radyo kapalıyken bile cızırdar.
      this.static = this.on ? U.clamp(0.25 + (1 - bs) * 0.35 + jam * 0.6, 0, 1) : this.burst > 0 && this.sim.state.items.radyo ? 0.8 : 0;
      this.station = this.on && this.signal > C.radio.lock ? best : null;
      if (!this.on) return;
      this.hum += dt;
      if (this.hum >= 1) { this.hum = 0; this.sim.noise(this.sim.pos.x, this.sim.pos.z, C.noise.radio, "radio"); }

      const s = this.station;
      if (!s || this.done[s.id]) return;
      const t0 = this.t[s.id] || 0, t1 = t0 + dt;
      this.t[s.id] = t1;
      s.lines.forEach(([at, text], i) => {
        if (at > t0 && at <= t1) this.sim.emit("sub", { who: s.who, text, clarity: this.signal, dur: (s.lines[i + 1] ? s.lines[i + 1][0] : s.dur) - at, voice: "defne" });
      });
      if (t1 >= s.dur) {
        this.t[s.id] = 0;
        if (!s.loop) this.done[s.id] = true;
        if (s.doc && !this.sim.state.docs.includes(s.doc)) {
          this.sim.state.docs.push(s.doc);
          this.sim.emit("toast", "Kayıt günlüğe geçti"); this.sim.saveSoon();
        }
      }
    }
  }

  // Gerilim 0-1 arası dolar; dolunca nazar çatlar.
  class Nazar {
    constructor(sim) { this.sim = sim; this.tension = 0; this.full = 0; this.next = 20; }
    get halluc() {
      const n = this.sim.state.cracks, sn = this.sim.state.sanity;
      return U.clamp((sn < 50 ? (50 - sn) / 90 : 0) + (n >= C.nazar.hallucAt ? 0.35 + (n - C.nazar.hallucAt) * 0.25 : 0) + this.tension * 0.4, 0, 1);
    }
    crack(reason) {
      const st = this.sim.state;
      if (st.items.kursun) { st.items.kursun = false; this.sim.emit("toast", "Kurşun dökmesi çatladı"); this.sim.emit("sfx", { name: "crack" }); return; }
      st.cracks = Math.min(C.nazar.max, st.cracks + 1);
      this.sim.emit("crack", { n: st.cracks, reason });
      if (st.cracks >= C.nazar.max) this.sim.collapse();
    }
    update(dt) {
      const s = this.sim, N = C.nazar;
      let d = 0;
      if (s.threat > 0.35) d += s.threat * N.threatGain * (s.hidden ? 0.6 : 1);
      if (s.lamp.lit && s.lamp.blue) d += N.blueGain;
      if (!s.lamp.lit && s.state.items.lamba && !s.level.rooms[s.room].open && !s.hidden) d += N.darkGain;
      if (d === 0) d = -N.calm;
      this.tension = U.clamp(this.tension + d * dt, 0, 1);
      this.full = this.tension >= 1 ? this.full + dt : 0;
      if (this.full > 4) { this.full = 0; this.tension = 0.45; this.crack("gerilim"); }

      if (s.state.cracks >= N.hallucAt) {
        this.next -= dt;
        if (this.next <= 0) {
          this.next = s.rng.range(...N.hallucGap);
          s.emit("halluc", { kind: s.rng.pick(["whisper", "knock", "figure"]) });
        }
      }
    }
  }

  Object.assign(CM, { Ambience, Lamp, Radio, Nazar });
})();
