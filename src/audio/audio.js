// Web Audio sentezi. Dosya yüklemez; bütün sesler burada üretilir.
(function () {
  const U = CM.U;

  class Audio {
    constructor() { this.ctx = null; this.vol = 0.8; }

    start() {
      if (this.ctx) { this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = this.vol;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.master.connect(comp); comp.connect(c.destination);
      this.white = this.noiseBuf(2, () => Math.random() * 2 - 1);
      let l = 0; this.brown = this.noiseBuf(4, () => { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; return l * 3.5; });
      this.verb = c.createConvolver(); const ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
      this.verb.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = 0.5; this.verb.connect(this.wet); this.wet.connect(this.master);
      // Sürekli katmanlar
      this.rain = this.loop(this.white, "bandpass", 2600, 0.4); this.rainLow = this.loop(this.brown, "lowpass", 420, 0.5);
      this.wind = this.loop(this.brown, "bandpass", 260, 1.4); this.stat = this.loop(this.white, "bandpass", 1900, 0.7); this.presence = this.loop(this.brown, "lowpass", 90, 2);
      this.whine = c.createOscillator(); this.whineG = c.createGain(); this.whineG.gain.value = 0; this.whine.connect(this.whineG); this.whineG.connect(this.master); this.whine.start();
      this.tick = 0; this.heart = 0; this.drip = 2;
    }
    setVolume(v) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
    suspend(on) { if (this.ctx) this.master.gain.setTargetAtTime(on ? this.vol * 0.12 : this.vol, this.ctx.currentTime, 0.2); }

    noiseBuf(sec, fn) { const b = this.ctx.createBuffer(1, this.ctx.sampleRate * sec, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fn(i); return b; }
    loop(buf, type, f, q) {
      const c = this.ctx, s = c.createBufferSource(); s.buffer = buf; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.master); s.start(); return { g, fl, s };
    }

    // Konumlu veya düz çıkış düğümü
    out(o = {}) {
      const c = this.ctx, g = c.createGain(); g.gain.value = o.vol === undefined ? 1 : o.vol;
      if (o.x !== undefined && o.x !== null) {
        const p = c.createPanner(); p.panningModel = "HRTF"; p.distanceModel = "inverse"; p.refDistance = 2; p.rolloffFactor = 1.3;
        p.positionX.value = o.x; p.positionY.value = 1.3; p.positionZ.value = o.z; g.connect(p); p.connect(this.master); p.connect(this.verb);
      } else { g.connect(this.master); if (o.verb) { const w = c.createGain(); w.gain.value = o.verb; g.connect(w); w.connect(this.verb); } }
      return g;
    }
    env(g, t, peak, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    tone(dst, f, t, peak, a, d, type = "sine", f2) {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
      this.env(g, t, peak, a, d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + a + d + 0.05); return o;
    }
    hiss(dst, t, peak, a, d, type, f, q = 1, buf = this.white, f2) {
      const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d); fl.Q.value = q;
      this.env(g, t, peak, a, d); s.connect(fl); fl.connect(g); g.connect(dst); s.start(t, Math.random()); s.stop(t + a + d + 0.05);
    }

    sfx(name, o = {}) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005, dst = this.out({ x: o.x, z: o.z, vol: o.vol, verb: 0.25 }), T = (...a) => this.tone(dst, ...a), H = (...a) => this.hiss(dst, ...a), r = () => 0.9 + Math.random() * 0.2;
      if (CM.SFX23 && CM.SFX23[name]) return CM.SFX23[name](this, t, T, H);
      switch (name) {
        case "step": {
          const v = { walk: 0.22, run: 0.42, crouch: 0.07 }[o.gait], wood = o.room === "antre" || o.room === "arsiv", wet = o.wet || o.room === "sokak" || o.room === "kuyu";
          T((wood ? 95 : 70) * r(), t, v, 0.004, 0.11, "sine", 48); H(t, v * (wet ? 0.7 : 0.35), 0.003, wet ? 0.14 : 0.06, "bandpass", (wood ? 700 : wet ? 2600 : 1500) * r(), 0.8);
          if (wood && Math.random() < 0.18) T(320 * r(), t + 0.05, v * 0.12, 0.05, 0.22, "sawtooth", 250); break;
        }
        case "heavyStep": T(58 * r(), t, 0.9, 0.006, 0.3, "sine", 30); H(t, 0.25, 0.01, 0.16, "lowpass", 380); H(t + 0.1, 0.08, 0.04, 0.3, "bandpass", 900 * r(), 6); break;
        case "knock": for (const d of [0, 0.012]) T(130 - d * 2000, t + d, 0.9, 0.002, 0.14, "sine", 62); H(t, 0.4, 0.001, 0.05, "bandpass", 520, 1.5); break;
        case "slam": T(62, t, 1, 0.003, 0.55, "sine", 28); H(t, 0.8, 0.002, 0.3, "lowpass", 900); H(t + 0.04, 0.3, 0.01, 0.6, "bandpass", 240, 3); break;
        case "creak": case "creakSoft": { const n = name === "creak" ? 1 : 0.35; for (let i = 0; i < 7; i++) T((210 + i * 26) * r(), t + i * 0.085, 0.09 * n, 0.02, 0.1, "sawtooth", 170 + i * 30); H(t + 0.6, 0.2 * n, 0.003, 0.09, "lowpass", 600); break; }
        case "locked": for (const d of [0, 0.13, 0.22]) { H(t + d, 0.35, 0.002, 0.05, "bandpass", 1300, 3); T(180, t + d, 0.2, 0.002, 0.06); } break;
        case "unlock": case "key": for (const d of [0, 0.09, 0.2]) { T(2100 * r(), t + d, 0.1, 0.002, 0.12, "triangle"); H(t + d, 0.16, 0.001, 0.03, "highpass", 3000); } break;
        case "paper": for (let i = 0; i < 4; i++) H(t + i * 0.07, 0.12, 0.02, 0.09, "highpass", 2500 + i * 500); break;
        case "click": H(t, 0.3, 0.001, 0.025, "bandpass", 2400, 2); break;
        case "ratchet": H(t, 0.16, 0.001, 0.022, "bandpass", 3100 * r(), 4); T(700, t, 0.05, 0.001, 0.03, "square"); break;
        case "lampOn": H(t, 0.25, 0.01, 0.25, "bandpass", 1800, 0.8); H(t + 0.12, 0.2, 0.05, 0.5, "lowpass", 500, 1, this.brown); break;
        case "lampOff": H(t, 0.22, 0.01, 0.22, "lowpass", 1400, 1, this.white, 200); break;
        case "blueOn": H(t, 0.3, 0.12, 0.9, "bandpass", 300, 2, this.white, 1800); for (const f of [220, 331, 441]) T(f, t, 0.07, 0.35, 1.7); break;
        case "blueOff": for (const f of [441, 331]) T(f, t, 0.05, 0.02, 0.8, "sine", f / 2); break;
        case "pour": for (let i = 0; i < 9; i++) T(330 + i * 45, t + i * 0.11, 0.07, 0.01, 0.12, "sine", 440 + i * 60); H(t, 0.12, 0.1, 1, "bandpass", 1200, 1); break;
        case "crack": H(t, 0.7, 0.001, 0.05, "highpass", 3200); for (const [f, d] of [[3150, 0], [4300, 0.02], [5230, 0.05], [2480, 0.09]]) T(f * r(), t + d, 0.17, 0.001, 0.9, "sine"); for (let i = 0; i < 6; i++) H(t + 0.06 + Math.random() * 0.3, 0.16, 0.001, 0.02, "highpass", 5000); T(70, t, 0.6, 0.004, 0.6, "sine", 34); break;
        case "bell": for (const [m, v, d] of [[1, 0.42, 5], [2.01, 0.24, 3.6], [2.76, 0.17, 2.6], [4.07, 0.1, 1.6], [5.4, 0.07, 0.9]]) T(196 * m, t, v, 0.003, d); H(t, 0.3, 0.001, 0.05, "bandpass", 2200); break;
        case "winch": T(140 * r(), t, 0.25, 0.03, 0.4, "sawtooth", 90); T(610 * r(), t + 0.08, 0.09, 0.06, 0.32, "sawtooth", 470); for (let i = 0; i < 3; i++) H(t + i * 0.16, 0.3, 0.001, 0.06, "bandpass", 2300 * r(), 5); break;
        case "breath": H(t, 0.1, 0.35, 0.5, "bandpass", 900, 0.9); H(t + 0.85, 0.07, 0.3, 0.5, "bandpass", 600, 0.9); break;
        case "gasp": H(t, 0.5, 0.12, 0.5, "bandpass", 1500, 0.8, this.white, 700); break;
        case "horn": this.horn(t); break;
        case "thunder": H(t, 1.0, 0.05, 3.2, "lowpass", 260, 0.6, this.brown, 60); H(t + 0.15, 0.5, 0.02, 0.9, "lowpass", 1600, 0.4, this.brown, 200); T(44, t, 0.55, 0.05, 2.2, "sine", 26); break;
        case "shipBell": for (const d of [0, 0.55]) for (const [m, v] of [[1, 0.055], [2.4, 0.025]]) T(880 * m, t + d, v, 0.003, 1.3); break;
        case "warn": for (const d of [0, 0.25, 0.5]) T(1320, t + d, 0.09, 0.005, 0.12, "square"); break;
        case "hit": T(48, t, 1, 0.01, 2.2, "sine", 24); H(t, 0.6, 0.02, 1.5, "lowpass", 700, 1, this.brown, 90); for (const f of [311, 329, 466]) T(f, t, 0.07, 0.4, 2, "sawtooth", f * 0.94); break;
        case "drip": T(1500 * r(), t, 0.05, 0.002, 0.09, "sine", 900); break;
      }
    }

    // Vapur düdüğü: iki yakın perdeli alçak ses, uzun yankı
    horn(t) {
      const c = this.ctx, out = this.out({ verb: 0.9, vol: 0.5 }), f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(200, t); f.frequency.linearRampToValueAtTime(620, t + 0.6); f.frequency.linearRampToValueAtTime(240, t + 4.4); f.connect(out);
      for (const [hz, v] of [[98, 0.5], [99.1, 0.4], [147, 0.28], [196.6, 0.16]]) { const o = c.createOscillator(), g = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(hz * 0.96, t); o.frequency.linearRampToValueAtTime(hz, t + 0.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.45); g.gain.setValueAtTime(v, t + 3.4); g.gain.linearRampToValueAtTime(0, t + 4.6); o.connect(g); g.connect(f); o.start(t); o.stop(t + 4.8); }
    }

    // Formantlı mırıltı. Sözü altyazı taşır; ses yalnız kimin konuştuğunu hissettirir.
    voice(text, o = {}) {
      if (!this.ctx) return;
      const c = this.ctx, mimic = o.voice === "mimic", dst = this.out({ x: o.x, z: o.z, vol: mimic ? 0.9 : 0.35 * (o.clarity || 1), verb: 0.4 });
      const syl = (text.match(/[aeıioöuü]/gi) || []).slice(0, 26), F = { a: [800, 1250], e: [530, 1850], ı: [420, 1350], i: [320, 2300], o: [480, 900], ö: [450, 1550], u: [340, 800], ü: [310, 1750] };
      const src = c.createOscillator(); src.type = "sawtooth"; const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(); f1.type = f2.type = "bandpass"; f1.Q.value = 7; f2.Q.value = 10; g.gain.value = 0;
      src.connect(f1); src.connect(f2); f1.connect(g); f2.connect(g); g.connect(dst);
      let t = c.currentTime + 0.05; const t0 = t;
      syl.forEach((v, i) => {
        const [a, b] = F[v.toLowerCase()] || F.a, len = mimic ? 0.19 + Math.random() * 0.09 : 0.15 + Math.random() * 0.05;
        // Taklit perdeyi cümle sonunda yanlış yere indirir.
        const base = (mimic ? 196 : 214) * (1 + Math.sin(i * 1.3) * 0.07) * (mimic && i > syl.length - 3 ? 0.62 : 1);
        src.frequency.setTargetAtTime(base, t, 0.03); f1.frequency.setTargetAtTime(a * (mimic ? 0.88 : 1), t, 0.02); f2.frequency.setTargetAtTime(b * (mimic ? 0.88 : 1), t, 0.02);
        g.gain.setTargetAtTime(0.55, t, 0.02); g.gain.setTargetAtTime(0.05, t + len * 0.65, 0.025); t += len;
      });
      g.gain.setTargetAtTime(0, t, 0.05); src.start(t0); src.stop(t + 0.4);
      this.hiss(dst, t0, mimic ? 0.09 : 0.03, 0.1, t - t0, "bandpass", 2400, 0.8);
    }

    on(name, d) {
      if (!this.ctx) return;
      if (name === "sfx") this.sfx(d.name, d);
      else if (name === "sub" && d.voice) this.voice(d.text, d);
      else if (name === "mask") { if (d.phase === "warn" && d.kind === "horn") this.sfx("shipBell"); if (d.phase === "start") this.sfx(d.kind); }
      else if (name === "crack") this.sfx("crack");
      else if (name === "capture") this.sfx("hit");
      else if (name === "halluc") { if (d.kind === "whisper") this.voice("abi abi abi", { voice: "mimic" }); if (d.kind === "knock") for (const i of [0, 1, 2]) setTimeout(() => this.sfx("knock", { vol: 0.5 }), i * 420); }
      else if (name === "maskRadio") this.sfx("warn");
    }

    update(sim, dt, cam) {
      if (!this.ctx) return;
      const c = this.ctx, t = c.currentTime, set = (p, v, k = 0.25) => p.setTargetAtTime(v, t, k), open = sim.level.rooms[sim.room].open, L = c.listener;
      const fx = -Math.sin(sim.yaw), fz = -Math.cos(sim.yaw);
      if (L.positionX) { L.positionX.value = cam.position.x; L.positionY.value = cam.position.y; L.positionZ.value = cam.position.z; L.forwardX.value = fx; L.forwardY.value = 0; L.forwardZ.value = fz; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
      else { L.setPosition(cam.position.x, cam.position.y, cam.position.z); L.setOrientation(fx, 0, fz, 0, 1, 0); }
      const deep = !!sim.level.underground, inner = (sim.hidden ? 0.5 : 1) * (deep ? 0.3 : 1);
      set(this.rain.g.gain, (open ? 0.09 : 0.012) * inner); set(this.rainLow.g.gain, (open ? 0.22 : 0.17) * inner); set(this.wind.g.gain, (open ? 0.16 : 0.09) * (1 + Math.sin(t * 0.3) * 0.5)); this.wind.fl.frequency.value = 240 + Math.sin(t * 0.21) * 90;
      set(this.stat.g.gain, sim.radio.static * 0.085, 0.06); this.stat.fl.frequency.value = 1700 + Math.sin(t * 9) * 500 * sim.radio.static;
      const near = sim.radio.on ? Math.abs(sim.radio.signal - 0.5) < 0.42 && sim.radio.signal > 0.05 : false; set(this.whineG.gain, near ? 0.012 : 0, 0.05); this.whine.frequency.value = 500 + (1 - sim.radio.signal) * 1700;
      set(this.presence.g.gain, sim.kara.present || sim.knock || sim.ext && sim.ext.threat > 0 ? sim.threat * 0.9 : 0, 0.4);
      // Kalp atışı gerilimle hızlanır
      this.heart -= dt; if (sim.nazar.tension > 0.35 && this.heart <= 0) { this.heart = 1.15 - sim.nazar.tension * 0.55; const o = this.out({ vol: sim.nazar.tension * 0.6 }); this.tone(o, 55, t, 0.6, 0.01, 0.13, "sine", 38); this.tone(o, 48, t + 0.2, 0.4, 0.01, 0.13, "sine", 34); }
      this.tick -= dt; if (this.tick <= 0) { this.tick = 1; if (sim.state.act !== 2) { const d = this.out({ x: deep ? 0 : -4.4, z: deep ? -6.4 : -10, vol: sim.state.clock.solved ? 0.5 : 0.9 }); this.hiss(d, t, 0.2, 0.001, 0.02, "bandpass", this.tock ? 1900 : 2500, 6); this.tock = !this.tock; } }
      this.drip -= dt; if (this.drip <= 0) { this.drip = 1.5 + Math.random() * 4; if (deep || sim.room === "taslik" || sim.room === "kuyu") this.sfx("drip", { x: sim.pos.x + Math.random() * 8 - 4, z: sim.pos.z + Math.random() * 8 - 4 }); }
    }
  }
  CM.Audio = Audio;
})();
