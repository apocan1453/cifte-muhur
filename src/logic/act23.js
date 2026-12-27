// 2. ve 3. Perdenin çekirdek kuralları. Mekâna acts.js bağlar; finalleri evaluateEnding değerlendirir.
(function () {
  const U = CM.U;

  // Sarnıç Bekçisi: ışıkla uyanır, göz temasıyla yaklaşır, suda sesi izler.
  // ctx: { dist, light: "yok"|"mavi"|"sari", lit: ışık üstünde mi, gaze: göz teması, splash: 0-1 }
  class Bekci {
    constructor() { this.wake = 0; this.state = "uyku"; this.advance = 0; }
    update(dt, ctx) {
      const near = U.clamp(1 - ctx.dist / 18, 0.15, 1);
      let d = -0.12;
      if (ctx.lit && ctx.light === "sari") d = 0.38 * near;
      else if (ctx.lit && ctx.light === "mavi") d = 0.1 * near;
      d += (ctx.splash || 0) * 0.35 * near;
      if (ctx.seen) d += 0.2 * near;                       // yanan lambayı kendi görüş konisinde gördü
      if (this.state === "takip" && ctx.gaze) d = Math.max(d, 0.2);
      this.wake = U.clamp(this.wake + d * dt, 0, 1);
      if (this.state === "uyku" && this.wake > 0.35) this.state = "tetikte";
      if (this.state === "tetikte" && this.wake >= 1) this.state = "takip";
      if (this.state === "takip" && this.wake < 0.4) this.state = "tetikte";
      if (this.state === "tetikte" && this.wake <= 0.02) this.state = "uyku";
      // Yalnız takipte ve bakılırken ya da aydınlıkken ilerler.
      this.advance = this.state === "takip" && (ctx.gaze || ctx.lit || ctx.seen) ? 1.6 : 0;
      return this.advance * dt;
    }
  }

  // Mühürlü Kadın: yalnız mavi alevde görünür, bakıldıkça yaklaşır.
  class MuhurluKadin {
    constructor(dist = 14) { this.dist = dist; this.visible = false; }
    // Dönüş: bu karede eklenecek gerilim.
    update(dt, ctx) {
      this.visible = !!ctx.blue;
      if (!this.visible || !ctx.gaze) return 0;
      this.dist = Math.max(0.8, this.dist - 1.4 * dt);
      return U.clamp(0.22 * (1 - this.dist / 16), 0.03, 0.22) * dt;
    }
    get reached() { return this.dist <= 0.8; }
  }

  // Üç çini sütunu, toplam 25: vav (6), tı (9), ye (10).
  const HARF = { elif: 1, be: 2, cim: 3, dal: 4, he: 5, vav: 6, ze: 7, ha: 8, ti: 9, ye: 10 };
  class Ebced {
    constructor() { this.slots = [null, null, null]; this.kandil = 3; this.solved = false; }
    set(i, harf) { if (!this.solved && HARF[harf]) this.slots[i] = harf; }
    get sum() { return this.slots.reduce((t, h) => t + (HARF[h] || 0), 0); }
    // Yalnız toplam yetmez: birinci ve üçüncü sütun ipuçlarla sabittir.
    submit() {
      if (this.slots.includes(null)) return { ok: false, eksik: true };
      const key = ["vav", "ti", "ye"], right = this.slots.map((h, i) => h === key[i]);
      if (right.every(Boolean)) { this.solved = true; return { ok: true }; }
      this.kandil = Math.max(0, this.kandil - 1);
      this.slots = this.slots.map((h, i) => right[i] ? h : null);
      return { ok: false, crack: true, kandil: this.kandil };
    }
    relight() { this.kandil = Math.min(3, this.kandil + 1); }
  }

  // Su yansıması: damla -> levha -> hizalama.
  class Yansima {
    constructor(dogruVana = 1) { this.vana = dogruVana; this.step = "damla"; this.angles = [40, -65, 120]; this.hold = 0; this.murk = 0; }
    turnValve(i) { if (this.step !== "damla") return false; if (i !== this.vana) { this.murk = 1; return false; } this.step = "levha"; return true; }
    rotate(i, deg) { if (this.step === "hizala") this.angles[i] = ((this.angles[i] + deg + 540) % 360) - 180; }
    // ctx: { light, onPlate, splash }. Dönüş: "bekci" doğrudan fenerin uyandırdığını bildirir.
    update(dt, ctx) {
      this.murk = U.clamp(this.murk + (ctx.splash ? 0.6 : -0.25) * dt, 0, 1);
      if (this.step === "tamam" || this.step === "damla") return null;
      if (ctx.onPlate && ctx.light === "sari") return "bekci";
      const lit = ctx.onPlate && ctx.light === "mavi";
      if (this.step === "levha" && lit) this.step = "hizala";
      const aligned = this.step === "hizala" && lit && this.murk < 0.3 && this.angles.every(a => Math.abs(a) <= 6);
      this.hold = aligned ? this.hold + dt : 0;
      if (this.hold >= 2) { this.step = "tamam"; return "kadin"; }
      return null;
    }
  }

  Object.assign(CM, { Bekci, MuhurluKadin, Ebced, Yansima, HARF });
})();
