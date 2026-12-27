// 2. ve 3. Perde sesleri. audio.js bu tabloya kendi listesinden önce bakar.
// T: tone(f, t, tepe, atak, sönüm, tür, f2)   H: hiss(t, tepe, atak, sönüm, filtre, f, q, tampon, f2)
(function () {
  const r = () => 0.9 + Math.random() * 0.2;
  CM.SFX23 = {
    tile: (a, t, T, H) => { H(t, 0.3, 0.002, 0.07, "bandpass", 1500 * r(), 3); T(230 * r(), t, 0.22, 0.003, 0.12, "triangle", 150); },
    stone: (a, t, T, H) => { H(t, 0.75, 0.15, 1.7, "lowpass", 420, 1, a.brown); H(t + 0.1, 0.22, 0.1, 1.4, "bandpass", 900, 2, a.white, 380); T(46, t, 0.6, 0.1, 1.7, "sine", 32); H(t + 1.7, 0.6, 0.003, 0.25, "lowpass", 500); },
    grind: (a, t, T, H) => { H(t, 0.4, 0.05, 0.5, "bandpass", 420 * r(), 3, a.brown); H(t, 0.1, 0.05, 0.4, "bandpass", 1300 * r(), 4); },
    stoneStep: (a, t, T, H) => { T(44 * r(), t, 0.9, 0.008, 0.4, "sine", 26); H(t, 0.35, 0.01, 0.3, "lowpass", 300, 1, a.brown); H(t + 0.08, 0.16, 0.05, 0.5, "bandpass", 1500, 1, a.white, 500); },
    splash: (a, t, T, H) => { H(t, 0.45, 0.01, 0.7, "bandpass", 1300, 0.7, a.white, 420); for (let i = 0; i < 5; i++) T(500 + Math.random() * 700, t + 0.1 + i * 0.09, 0.05, 0.004, 0.1, "sine", 300); },
    watcherWake: (a, t, T, H) => { CM.SFX23.stone(a, t, T, H); for (const f of [55, 58.3, 82]) T(f, t + 0.2, 0.3, 0.8, 2.6, "sawtooth", f * 0.7); },
    plate: (a, t, T) => { for (const [m, v, d] of [[1, 0.2, 5], [1.51, 0.13, 4], [2.67, 0.1, 3], [4.2, 0.05, 2]]) T(174 * m, t, v, 0.25, d); },
    ritual: (a, t, T, H) => { for (const [f, d] of [[146, 0], [174, 0.6], [220, 1.3], [207, 2.2]]) T(f, t + d, 0.14, 0.7, 2.6, "triangle", f * 0.99); H(t, 0.12, 1.5, 3, "bandpass", 700, 4); },
    woman: (a, t, T, H) => { for (const f of [622, 659, 740]) T(f, t, 0.05, 1.2, 3.4, "sine", f * 0.92); H(t, 0.2, 1, 2.4, "bandpass", 2600, 5, a.white, 900); T(52, t, 0.5, 0.6, 2.6, "sine", 38); },
    womanTouch: (a, t, T, H) => { H(t, 0.6, 0.25, 1.1, "bandpass", 3200, 1.2, a.white, 500); T(40, t + 0.2, 0.9, 0.02, 1.6, "sine", 25); for (const f of [466, 494]) T(f, t, 0.1, 0.3, 1.6, "sawtooth", f * 0.5); }
  };

  // Epilog sesi: oyun katmanlarını kısar, finale özgü bir yatak kurar.
  CM.Audio.prototype.ending = function (id) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, set = (g, v) => { g.cancelScheduledValues(t); g.setTargetAtTime(v, t, 1.2); };
    set(this.presence.g.gain, 0); set(this.whineG.gain, 0); set(this.rain.g.gain, id === "cycle" ? 0.03 : 0.012); set(this.rainLow.g.gain, 0.12); set(this.wind.g.gain, id === "break" ? 0.24 : 0.14); set(this.stat.g.gain, id === "renew" ? 0.05 : 0);
    this.stopEnding(); const beat = () => { if (id === "renew" || id === "break") this.sfx("horn"); else this.sfx("click"); };
    this.endTimer = setInterval(beat, id === "cycle" ? 1000 : 15000); setTimeout(() => { if (this.endTimer && id !== "cycle") this.sfx("horn"); }, 2500);
  };
  CM.Audio.prototype.stopEnding = function () { clearInterval(this.endTimer); this.endTimer = null; };
})();
