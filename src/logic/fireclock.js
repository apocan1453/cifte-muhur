// Yangın Saati. Kadran 12 saatlik (720 dk); yanlış denemede sıfırlanmaz.
(function () {
  const C = CM.CONFIG.clock;

  CM.FireClock = {
    fresh: () => ({ min: C.start, dir: 0, run: 0, fails: 0, solved: false }),

    // delta: dakika. Negatif geri sarar. run, aynı yönde kesintisiz çevrilen dakikadır.
    turn(s, delta) {
      if (s.solved || !delta) return;
      const dir = Math.sign(delta);
      if (dir !== s.dir) { s.dir = dir; s.run = 0; }
      s.run += Math.abs(delta);
      s.min = (((s.min + delta) % 720) + 720) % 720;
    },

    // "cozuldu" | "yon" | "celdirici" | "vakit"
    pull(s) {
      if (s.solved) return "cozuldu";
      if (s.min === C.target) {
        if (s.dir === -1 && s.run >= C.minBackRun) { s.solved = true; return "cozuldu"; }
        s.fails++; return "yon";
      }
      s.fails++;
      return s.min === C.decoy ? "celdirici" : "vakit";
    }
  };
})();
