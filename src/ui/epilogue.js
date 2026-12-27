// Üç finalin epilog sahnesi: canvas'ta çizilen hareketli bir görüntü ve metin.
(function () {
  const U = CM.U;
  const fog = (g, w, h, t, y, a, tint) => { for (let i = 0; i < 7; i++) { const x = ((i * 0.23 + t * (0.006 + i * 0.0012)) % 1.5 - 0.25) * w, r = w * (0.2 + (i % 3) * 0.07), gr = g.createRadialGradient(x, 0, 0, x, 0, r); gr.addColorStop(0, `rgba(${tint},${a})`); gr.addColorStop(1, `rgba(${tint},0)`); g.save(); g.translate(0, y * h + Math.sin(i * 2 + t * 0.1) * 18); g.scale(1, 0.32); g.fillStyle = gr; g.fillRect(x - r, -r, r * 2, r * 2); g.restore(); } };
  const glow = (g, x, y, r, c, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const sea = (g, w, h, t, y) => { const gr = g.createLinearGradient(0, y * h, 0, h); gr.addColorStop(0, "#101a22"); gr.addColorStop(1, "#04070a"); g.fillStyle = gr; g.fillRect(0, y * h, w, h); for (let i = 0; i < 46; i++) { const k = i / 46, yy = (y + (1 - y) * k * k) * h; g.fillStyle = `rgba(150,180,200,${0.025 + 0.03 * Math.sin(t * 0.8 + i * 1.7)})`; g.fillRect(((i * 0.37 + t * 0.004 * (1 + k)) % 1.2 - 0.1) * w, yy, w * (0.05 + k * 0.16), 1 + k * 2); } };
  // Kubbeler ve minareler
  const skyline = (g, w, h, y, s, c) => {
    g.fillStyle = c; const b = y * h; const dome = (x, r) => { g.beginPath(); g.arc(x * w, b - r * s * 0.35, r * s, Math.PI, 0); g.fill(); g.fillRect(x * w - r * s * 1.25, b - r * s * 0.4, r * s * 2.5, r * s * 0.6); }, min = (x, l) => { g.fillRect(x * w - 2, b - l * s, 4, l * s); g.beginPath(); g.moveTo(x * w - 3, b - l * s); g.lineTo(x * w, b - l * s - 16); g.lineTo(x * w + 3, b - l * s); g.fill(); g.fillRect(x * w - 5, b - l * s * 0.72, 10, 3); };
    dome(0.6, 0.5); dome(0.565, 0.24); dome(0.635, 0.24); min(0.53, 1.35); min(0.67, 1.35); dome(0.83, 0.34); min(0.79, 1); min(0.87, 1); for (let i = 0; i < 26; i++) g.fillRect(i / 26 * w, b - (0.1 + ((i * 37) % 10) * 0.018) * s, w / 24, s * 0.4);
  };
  const ferry = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#070a0d"; g.beginPath(); g.moveTo(-120, 0); g.lineTo(125, 0); g.lineTo(108, 22); g.lineTo(-106, 22); g.fill(); g.fillRect(-92, -20, 178, 20); g.fillRect(-64, -36, 118, 17); g.fillRect(-10, -66, 18, 32); for (let i = 0; i < 11; i++) glow(g, -80 + i * 16, -9, 9, "255,190,110", 0.55); glow(g, 110, -14, 26, "255,90,70", 0.7); g.restore(); };

  const scenes = {
    renew(g, w, h, t) {
      g.fillStyle = "#0b1218"; g.fillRect(0, 0, w, h); skyline(g, w, h, 0.56, h * 0.13, "#0f1820"); sea(g, w, h, t, 0.56); ferry(g, (1.15 - (t * 0.011) % 1.5) * w, h * 0.575, h / 1100); for (const y of [0.45, 0.56, 0.66]) fog(g, w, h, t + y * 40, y, 0.17, "120,140,155");
      // Rıhtımda unutulmuş radyo
      g.fillStyle = "#050709"; g.fillRect(0, h * 0.86, w, h * 0.14); const x = w * 0.78, y = h * 0.86, s = h / 9; g.fillStyle = "#2a100c"; g.fillRect(x - s, y - s * 0.95, s * 2, s * 0.95); g.fillStyle = "#0a0605"; g.beginPath(); g.arc(x - s * 0.5, y - s * 0.45, s * 0.3, 0, 7); g.fill(); g.strokeStyle = "#5b5347"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + s * 0.8, y - s * 0.95); g.lineTo(x + s * 1.35, y - s * 2.5); g.stroke();
      const f = 0.5 + Math.sin(t * 13) * 0.08; g.fillStyle = `rgba(240,162,74,${f})`; g.fillRect(x, y - s * 0.72, s * 0.78, s * 0.16); glow(g, x + s * 0.4, y - s * 0.64, s * 1.1, "240,150,70", 0.24 * f); g.fillStyle = "#7a1a12"; g.fillRect(x + s * 0.05, y - s * 0.74, 2, s * 0.2);
    },
    break(g, w, h, t) {
      const roll = Math.sin(t * 0.42) * 0.012; g.fillStyle = "#0a1016"; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(roll); g.scale(1.06, 1.06); g.translate(-w / 2, -h / 2); skyline(g, w, h, 0.5, h * 0.17, "#101a22"); sea(g, w, h, t, 0.5);
      const a = Math.sin(t * 0.25) * 0.5 + 0.1; g.save(); g.translate(w * 0.6, h * 0.36); g.rotate(a); const lg = g.createLinearGradient(0, 0, 0, h * 0.8); lg.addColorStop(0, "rgba(255,225,170,.16)"); lg.addColorStop(1, "rgba(255,225,170,0)"); g.fillStyle = lg; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(h * 0.16, h * 0.8); g.lineTo(-h * 0.16, h * 0.8); g.fill(); g.restore(); for (const y of [0.42, 0.52, 0.62]) fog(g, w, h, t * 1.6 + y * 50, y, 0.15, "115,130,145"); g.restore();
      // Güverte, korkuluk ve üç nefeste bir beliren yolcu
      g.fillStyle = "#06080b"; g.fillRect(0, h * 0.88, w, h * 0.12); g.fillRect(0, h * 0.7, w, 7); g.fillRect(0, h * 0.79, w, 4); for (let i = 0; i < 15; i++) g.fillRect(i / 14 * w - 3, h * 0.7, 6, h * 0.2); glow(g, w * 0.93, h * 0.3, h * 0.3, "255,170,80", 0.22);
      const v = U.smooth(0.55, 0.9, Math.sin(t * 0.33 - 1)); if (v > 0) { const x = w * 0.84, y = h * 0.88, s = h * 0.34; g.save(); g.globalAlpha = v; g.fillStyle = "#020304"; g.beginPath(); g.ellipse(x, y - s * 0.9, s * 0.07, s * 0.1, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 0.17, y); g.quadraticCurveTo(x - s * 0.2, y - s * 0.75, x, y - s * 0.82); g.quadraticCurveTo(x + s * 0.2, y - s * 0.75, x + s * 0.17, y); g.fill(); g.beginPath(); g.ellipse(x + s * 0.13, y - s * 0.78, s * 0.2, s * 0.27, 0.3, 0, 7); g.fill(); g.restore(); }
    },
    cycle(g, w, h, t) {
      g.fillStyle = "#07090b"; g.fillRect(0, 0, w, h); const wx = w * 0.62, wy = h * 0.1, ww = w * 0.27, wh = h * 0.4; g.fillStyle = "#121d29"; g.fillRect(wx, wy, ww, wh); g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); skyline(g, w, h, 0.5, h * 0.12, "#0a121a"); g.strokeStyle = "rgba(170,195,220,.22)"; g.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = wx + (i * 61 % 100) / 100 * ww, y = wy + ((i * 0.173 + t * (0.5 + i % 4 * 0.1)) % 1) * wh; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 17); g.stroke(); } g.restore(); g.fillStyle = "#0b0806"; g.fillRect(wx + ww / 2 - 4, wy, 8, wh); g.fillRect(wx, wy + wh / 2 - 4, ww, 8);
      g.fillStyle = "#1a0f09"; g.fillRect(0, h * 0.68, w, h * 0.32); const f = 1 + Math.sin(t * 7) * 0.015, lx = w * 0.76; glow(g, lx, h * 0.76, h * 0.52 * f, "240,160,80", 0.42); g.fillStyle = "#0d0906"; g.fillRect(lx + h * 0.27, h * 0.42, 7, h * 0.29); g.beginPath(); g.moveTo(lx + h * 0.17, h * 0.45); g.lineTo(lx + h * 0.37, h * 0.45); g.lineTo(lx + h * 0.32, h * 0.36); g.lineTo(lx + h * 0.22, h * 0.36); g.fill();
      // İsimsiz zarf
      g.save(); g.translate(lx - h * 0.04, h * 0.82); g.transform(1, 0.03, -0.32, 0.52, 0, 0); const s = h * 0.2; g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(-s + 8, -s * 0.6 + 12, s * 2, s * 1.25); g.fillStyle = "#cdbf97"; g.fillRect(-s, -s * 0.62, s * 2, s * 1.25); g.strokeStyle = "rgba(90,60,30,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-s, -s * 0.62); g.lineTo(0, s * 0.12); g.lineTo(s, -s * 0.62); g.stroke(); g.fillStyle = "#6d1711"; g.beginPath(); g.arc(0, s * 0.1, s * 0.13, 0, 7); g.fill();
      const wet = 0.35 + Math.sin(t * 1.3) * 0.25; g.fillStyle = "#1a2238"; for (let i = 0; i < 3; i++) g.fillRect(-s * 0.35 + i * s * 0.26, s * 0.42, s * 0.19, 3); g.fillStyle = `rgba(190,210,255,${wet})`; g.fillRect(-s * 0.35 + s * 0.52, s * 0.42, s * 0.19, 1.5); g.restore();
    }
  };

  CM.Epilogue = {
    // Döndürülen canvas belgeden çıkınca çizim kendiliğinden durur.
    canvas(id) {
      const c = document.createElement("canvas"), g = c.getContext("2d"), t0 = performance.now(); c.className = "epilog-gorsel"; c.setAttribute("aria-hidden", "true"); let seen = false;
      const loop = () => { if (c.isConnected) seen = true; else if (seen) return; const w = Math.min(1600, innerWidth), h = Math.round(w * innerHeight / Math.max(1, innerWidth)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } scenes[id](g, w, h, (performance.now() - t0) / 1000); requestAnimationFrame(loop); };
      requestAnimationFrame(loop); return c;
    }
  };
})();
