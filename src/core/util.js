(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

  // Tohumlu RNG: testler tekrarlanabilir olsun diye Math.random yerine kullanılır.
  function rng(seed) {
    let s = seed >>> 0;
    const next = () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.range = (a, b) => a + (b - a) * next();
    next.pick = arr => arr[Math.floor(next() * arr.length)];
    return next;
  }

  class Emitter {
    constructor() { this.map = {}; }
    on(name, fn) { (this.map[name] = this.map[name] || []).push(fn); return this; }
    emit(name, data) { (this.map[name] || []).forEach(fn => fn(data || {})); }
  }

  const fmtClock = min => {
    const m = ((Math.round(min) % 720) + 720) % 720;
    return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  };

  Object.assign(CM, { U: { clamp, lerp, damp, smooth, dist, angDiff, rng, fmtClock }, Emitter });
})();
