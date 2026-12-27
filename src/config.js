// Merkezi ayarlar. Denge değişikliklerinin tamamı buradan yapılır.
window.CM = window.CM || {};

CM.CONFIG = {
  quality: {
    dusuk:  { ad: "Düşük",  pixelRatio: 0.75, shadows: false, shadowSize: 0,    rain: 350,  dust: 60,  aa: 0 },
    orta:   { ad: "Orta",   pixelRatio: 1,    shadows: true,  shadowSize: 512,  rain: 700,  dust: 140, aa: 2 },
    yuksek: { ad: "Yüksek", pixelRatio: 1.5,  shadows: true,  shadowSize: 1024, rain: 1300, dust: 260, aa: 4 }
  },

  loop: { maxDt: 0.05 },

  player: {
    radius: 0.3, eye: 1.62, eyeCrouch: 0.98,
    walk: 2.2, run: 3.9, crouch: 1.1,
    stride: { walk: 1.45, run: 1.9, crouch: 1.2 },
    reach: 2.2, aim: 0.8,
    breathTime: 7, breathRegen: 3
  },

  lamp: {
    max: 100, start: 60,
    burnYellow: 0.12, burnBlue: 1.4,   // saniyede yağ
    can: 55,                           // bir bidonluk dolum
    emberMax: 12, emberRate: 0.45,     // kilitlenmeyi önleyen yavaş dolum
    blendSpeed: 3.2,                   // katman geçiş hızı
    solidAt: 0.6                       // bu değerin üstünde yıkıntılar geçirgen
  },

  radio: { min: 87.5, max: 108, start: 92, step: 0.1, width: 0.32, lock: 0.5, warn: 3 },

  noise: {                             // metre cinsinden işitilme erimi
    walk: 5, run: 11, crouch: 1.5, radio: 3.4,
    door: 6, doorSoft: 2.2, winch: 13, clockTurn: 3, bell: 40,
    breath: 2.4, gasp: 5,
    maskFactor: 0.15, wallFactor: 0.65
  },

  mask: {                              // düdük / gök gürültüsü pencereleri
    horn: 4.5, thunder: 3.2, telegraph: 2.6,
    gap: [22, 36], gapOpen: [12, 19]   // gapOpen: sokak ve kuyu
  },

  kara: {
    roam: 1.1, investigate: 1.7, hunt: 3.0, maskSpeed: 1.35,
    contact: 0.95, sightLamp: 4, huntRange: 7,
    search: 7, huntForget: 5, suspicionDecay: 0.06,
    awayCapture: 24, awayKara: 38, awaySilence: 14,
    threatRange: 14, mimicGap: [28, 50]
  },

  knock: { ask: 5, timer: 14, silenceRadius: 2.4, leaveDist: 9 },

  nazar: {
    max: 5, hallucAt: 3, collapseTo: 3,
    threatGain: 0.06, blueGain: 0.012, darkGain: 0.004, calm: 0.045,
    hallucGap: [22, 45]
  },

  clock: { start: 460, target: 182, decoy: 135, minBackRun: 10 },
  winch: { need: 10, tick: 0.6 }
};

CM.LEVELS = {};
CM.STORY = {};
