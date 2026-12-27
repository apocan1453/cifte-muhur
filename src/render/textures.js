// Prosedürel dokular. Her fonksiyon bir canvas çizer; metre başına tekrar userData.m içinde.
(function () {
  const R = CM.U.rng(1894);
  const cache = {};

  const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; };
  const speck = (g, w, h, n, a, dark = true) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${dark ? "0,0,0" : "255,240,210"},${R() * a})`;
      const s = 1 + R() * 3; g.fillRect(R() * w, R() * h, s, s);
    }
  };
  const stains = (g, w, h, n, color, a) => {
    for (let i = 0; i < n; i++) {
      const x = R() * w, y = R() * h, r = 20 + R() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${color},${a * R()})`); gr.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  };
  // Tavandan inen is lekeleri: yangının izi.
  const soot = (g, w, h, a) => {
    for (let i = 0; i < 26; i++) {
      const x = R() * w, l = h * (0.15 + R() * 0.5), ww = 10 + R() * 60, gr = g.createLinearGradient(0, 0, 0, l);
      gr.addColorStop(0, `rgba(8,6,5,${a * (0.4 + R() * 0.6)})`); gr.addColorStop(1, "rgba(8,6,5,0)");
      g.fillStyle = gr; g.fillRect(x - ww / 2, 0, ww, l);
    }
  };

  const planks = (base, n, vertical, gap = 3) => (g, w, h) => {
    const s = (vertical ? w : h) / n;
    for (let i = 0; i < n; i++) {
      const k = 0.75 + R() * 0.4, c = base.map(v => Math.min(255, v * k) | 0);
      g.fillStyle = `rgb(${c})`;
      vertical ? g.fillRect(i * s, 0, s, h) : g.fillRect(0, i * s, w, s);
      for (let j = 0; j < 16; j++) {
        g.strokeStyle = `rgba(0,0,0,${0.05 + R() * 0.14})`; g.lineWidth = 0.6 + R() * 1.6;
        const o = i * s + R() * s, b = (R() - 0.5) * 8; g.beginPath();
        if (vertical) { g.moveTo(o, 0); g.bezierCurveTo(o + b, h * 0.3, o - b, h * 0.6, o, h); }
        else { g.moveTo(0, o); g.bezierCurveTo(w * 0.3, o + b, w * 0.6, o - b, w, o); }
        g.stroke();
      }
      g.fillStyle = "rgba(0,0,0,.75)"; vertical ? g.fillRect(i * s, 0, gap, h) : g.fillRect(0, i * s, w, gap);
    }
    stains(g, w, h, 14, "10,8,6", 0.5); speck(g, w, h, 1500, 0.2);
  };

  const paper = (bg, fg) => (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // Lale ve dal motifi
    g.strokeStyle = g.fillStyle = fg; g.lineWidth = 2;
    const s = w / 6;
    for (let j = -1; j < 8; j++) for (let i = -1; i < 7; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0), y = j * s;
      g.globalAlpha = 0.28 + R() * 0.12;
      g.beginPath(); g.moveTo(x, y + s * 0.42); g.quadraticCurveTo(x + s * 0.18, y + s * 0.1, x, y - s * 0.1); g.stroke();
      g.beginPath(); g.moveTo(x, y - s * 0.38);
      g.quadraticCurveTo(x + s * 0.2, y - s * 0.18, x, y - s * 0.02); g.quadraticCurveTo(x - s * 0.2, y - s * 0.18, x, y - s * 0.38); g.fill();
    }
    g.globalAlpha = 1;
    stains(g, w, h, 30, "20,14,8", 0.55); stains(g, w, h, 10, "120,110,80", 0.2);
    speck(g, w, h, 2500, 0.18); soot(g, w, h, 0.9);
  };

  const plaster = (rgb, dirt) => (g, w, h) => {
    g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, w, h);
    stains(g, w, h, 40, "25,20,15", dirt); stains(g, w, h, 16, "230,220,200", 0.12); speck(g, w, h, 3500, 0.16);
    for (let i = 0; i < 7; i++) {
      g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 1 + R(); g.beginPath();
      let x = R() * w, y = R() * h; g.moveTo(x, y);
      for (let k = 0; k < 9; k++) { x += (R() - 0.5) * 60; y += R() * 40; g.lineTo(x, y); } g.stroke();
    }
    soot(g, w, h, 0.7);
  };

  const stone = (base, rows, brick) => (g, w, h) => {
    g.fillStyle = "#15130f"; g.fillRect(0, 0, w, h);
    const rh = h / rows;
    for (let j = 0; j < rows; j++) {
      const isBrick = brick && j % 4 > 1, n = isBrick ? 6 : 4, cw = w / n, off = j % 2 ? cw / 2 : 0;
      for (let i = -1; i <= n; i++) {
        const k = 0.65 + R() * 0.5, c = (isBrick ? [104, 58, 42] : base).map(v => v * k | 0);
        g.fillStyle = `rgb(${c})`;
        g.beginPath(); g.roundRect(i * cw + off + 2, j * rh + 2, cw - 4, rh - 4, isBrick ? 2 : 7); g.fill();
      }
    }
    stains(g, w, h, 26, "8,12,8", 0.6); speck(g, w, h, 4500, 0.3);
  };

  const cini = (g, w, h) => {
    const n = 4, s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      g.save(); g.translate(i * s + s / 2, j * s + s / 2);
      g.fillStyle = R() < 0.08 ? "#4a4640" : "#c9d0c8"; g.fillRect(-s / 2 + 1, -s / 2 + 1, s - 2, s - 2);
      for (let k = 0; k < 8; k++) {
        g.rotate(Math.PI / 4);
        g.fillStyle = k % 2 ? "#1c4f86" : "#1f7a80"; g.beginPath(); g.ellipse(0, -s * 0.24, s * 0.07, s * 0.17, 0, 0, 7); g.fill();
      }
      g.fillStyle = "#96341f"; g.beginPath(); g.arc(0, 0, s * 0.08, 0, 7); g.fill();
      g.strokeStyle = "#1c4f86"; g.lineWidth = 3; g.strokeRect(-s / 2 + 5, -s / 2 + 5, s - 10, s - 10);
      g.restore();
    }
    stains(g, w, h, 16, "15,12,8", 0.6); speck(g, w, h, 1500, 0.25);
  };

  const kilim = (g, w, h) => {
    g.fillStyle = "#3d1613"; g.fillRect(0, 0, w, h);
    const cols = ["#5c241b", "#8a7348", "#1c2836", "#15110f", "#74412a"];
    for (let r = 0; r < 5; r++) for (let k = 5; k > 0; k--) {
      g.fillStyle = cols[(k + r) % 5]; const cy = h * (r + 0.5) / 5, q = k / 5;
      g.beginPath(); g.moveTo(w / 2, cy - h * 0.1 * q); g.lineTo(w / 2 + w * 0.36 * q, cy); g.lineTo(w / 2, cy + h * 0.1 * q); g.lineTo(w / 2 - w * 0.36 * q, cy); g.fill();
    }
    for (let y = 0; y < h; y += h / 32) { g.fillStyle = cols[(y / (h / 32) | 0) % 5]; g.fillRect(0, y, w * 0.07, h / 34); g.fillRect(w * 0.93, y, w * 0.07, h / 34); }
    for (let y = 0; y < h; y += 3) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, w, 1); }
    stains(g, w, h, 34, "5,4,3", 0.85);
  };

  const defs = {
    cephe:    [3, planks([86, 62, 54], 18, false, 4)],
    antre:    [3.6, paper("#4d5a45", "#a99a62")],
    arsiv:    [3.6, paper("#5a4632", "#94724a")],
    mutfak:   [3.6, plaster([122, 114, 96], 0.6)],
    taslik:   [3.6, plaster([104, 98, 88], 0.75)],
    muvakkit: [4.2, plaster([62, 84, 98], 0.55)],
    tas:      [3, stone([92, 90, 82], 10, true)],
    doseme:   [2.4, planks([88, 62, 40], 10, true)],
    tasZemin: [3, stone([84, 82, 78], 6, false)],
    kaldirim: [2.4, stone([58, 60, 66], 12, false)],
    tavan:    [2.4, planks([48, 36, 27], 8, false)],
    ahsap:    [1.4, planks([74, 46, 28], 5, true)],
    koyuAhsap: [1.4, planks([44, 28, 19], 5, true)],
    cini:     [1.2, cini],
    kilim:    [0, kilim]
  };

  const T = {
    canvas,
    // Aynı canvas hem renk hem kabartma olarak kullanılır.
    surface(name) {
      if (cache[name]) return cache[name];
      const [m, draw] = defs[name], c = canvas(512, 512, draw);
      const mk = srgb => {
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
        if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
      };
      return cache[name] = { map: mk(true), bump: mk(false), m };
    },
    fromDraw(w, h, draw) { const t = new THREE.CanvasTexture(canvas(w, h, draw)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; },

    writing(text) {
      const lines = text.split("\n");
      return T.fromDraw(1024, 256 * lines.length, (g, w, h) => {
        g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 150px Georgia,serif";
        lines.forEach((l, i) => {
          for (let k = 0; k < 5; k++) {
            g.fillStyle = `rgba(150,200,255,${0.12 + k * 0.14})`;
            g.fillText(l, w / 2 + (R() - 0.5) * (12 - k * 2), 128 + i * 256 + (R() - 0.5) * (12 - k * 2), w * 0.94);
          }
        });
        g.globalCompositeOperation = "destination-out"; speck(g, w, h, 5000, 0.8);
      });
    },
    page(kind) {
      return T.fromDraw(256, 340, (g, w, h) => {
        g.fillStyle = kind === "gazete" ? "#b9b096" : kind === "levha" ? "#6e5a35" : "#c9b98e"; g.fillRect(0, 0, w, h);
        stains(g, w, h, 12, "70,40,15", 0.6); g.fillStyle = "rgba(25,18,12,.8)";
        if (kind === "gazete") { g.font = "bold 27px Georgia"; g.fillText("BALAT'TA", 16, 40); g.fillText("KONAK KÜL OLDU", 16, 70, w - 32); g.fillRect(16, 84, 104, 84); g.font = "bold 34px Georgia"; g.fillText("02:15", 134, 134); }
        for (let y = kind === "gazete" ? 186 : 40; y < h - 24; y += 13) for (let x = 18; x < w - 24;) { const l = 8 + R() * 30; g.fillRect(x, y, Math.min(l, w - 22 - x), 3); x += l + 6; }
      });
    },
    photo() {
      return T.fromDraw(256, 190, (g, w, h) => {
        g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, w, h); g.fillStyle = "#6d6455"; g.fillRect(12, 12, w - 24, h - 24);
        g.fillStyle = "#3a352d"; g.fillRect(12, 110, w - 24, h - 122);
        for (const x of [96, 156]) { g.fillStyle = "#1d1a16"; g.beginPath(); g.arc(x, 78, 17, 0, 7); g.fill(); g.fillRect(x - 22, 95, 44, 70); }
        const gr = g.createRadialGradient(156, 74, 4, 156, 74, 42); gr.addColorStop(0, "#050302"); gr.addColorStop(0.7, "#120a05"); gr.addColorStop(1, "rgba(60,30,10,0)"); g.fillStyle = gr; g.fillRect(100, 20, 120, 120);
      });
    },
    dial() {
      return T.fromDraw(1024, 1024, (g, w) => {
        const c = w / 2; g.fillStyle = "#cdbd93"; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
        stains(g, w, w, 26, "60,30,10", 0.5);
        g.strokeStyle = "#2a1a10"; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 30, 0, 7); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.arc(c, c, c - 72, 0, 7); g.stroke();
        for (let i = 0; i < 60; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 30); g.fillStyle = "#2a1a10"; g.fillRect(-(i % 5 ? 2 : 6), -c + 32, i % 5 ? 4 : 12, 38); g.restore(); }
        g.fillStyle = "#24160e"; g.font = "bold 84px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle";
        ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = i * Math.PI / 6; g.fillText(n, c + Math.sin(a) * (c - 134), c - Math.cos(a) * (c - 134)); });
        g.font = "italic 40px Georgia,serif"; g.fillText("Muvakkit Konağı 1894", c, c + 170);
      });
    },
    // Geçmişten kalan bulanık insan izi; ayaklara doğru erir.
    figure(seed) {
      return T.fromDraw(256, 512, (g, w, h) => {
        const r = CM.U.rng(seed), lean = (r() - 0.5) * 26;
        const body = () => {
          g.beginPath(); g.ellipse(128 + lean, 74, 25, 34, lean * 0.01, 0, 7); g.fill();
          g.beginPath(); g.moveTo(116 + lean, 100); g.quadraticCurveTo(108, 128, 74, 142); g.quadraticCurveTo(56, 210, 62, 292); g.lineTo(80, 294); g.quadraticCurveTo(80, 230, 88, 190);
          g.quadraticCurveTo(84, 330, 70, 505); g.lineTo(190, 505); g.quadraticCurveTo(174, 330, 168, 190); g.quadraticCurveTo(178, 230, 178, 294); g.lineTo(196, 292); g.quadraticCurveTo(200, 210, 182, 142); g.quadraticCurveTo(148, 128, 140 + lean, 100); g.fill();
        };
        g.fillStyle = "rgba(130,180,255,.35)"; g.filter = "blur(16px)"; body();
        g.fillStyle = "rgba(170,205,255,.5)"; g.filter = "blur(6px)"; body(); g.filter = "none";
        // Yüz ve göğüs boşluğu
        g.globalCompositeOperation = "destination-out"; g.filter = "blur(7px)"; g.fillStyle = "rgba(0,0,0,.75)"; g.beginPath(); g.ellipse(128 + lean, 80, 13, 21, 0, 0, 7); g.fill(); g.filter = "none";
        const gr = g.createLinearGradient(0, 200, 0, 500); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = gr; g.fillRect(0, 200, w, h - 200);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.35})`; g.fillRect(r() * w, 0, 1 + r() * 3, h); }
      });
    },
    glow() {
      return T.fromDraw(128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    },
    windowLight() {
      return T.fromDraw(128, 256, (g, w, h) => { g.filter = "blur(7px)"; g.fillStyle = "#fff"; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) g.fillRect(20 + i * 48, 22 + j * 74, 40, 62); });
    }
  };
  CM.Textures = T;
})();
