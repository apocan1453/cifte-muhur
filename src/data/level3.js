// 3. Perde: Ters Saat Kulesi ve Çifte Mühür Odası.
(function () {
  const S = CM.STORY[3], D = S.dusunce, door = (c, w = 1.3) => ({ c, w, h: 2.3, sill: 0 });
  const doc = CM.levelKit.doc(S), can = CM.levelKit.can, hide = CM.levelKit.hide;

  const rooms = {
    kule:        { ad: "Ters Saat Kulesi",  x0: -5, x1: 5, z0: 2,   z1: 14,  h: 5.5, spawn: [0, 12.6, 0] },
    disli:       { ad: "Dişli Katı",        x0: -7, x1: 7, z0: -12, z1: 2,   h: 5,   spawn: [0, 0.8, 0] },
    cifte_muhur: { ad: "Çifte Mühür Odası", x0: -7, x1: 7, z0: -28, z1: -12, h: 6,   spawn: [0, -13.2, 0] }
  };
  const W = (axis, at, from, to, h, open = [], a = "tas", b = "tas") => ({ axis, at, from, to, h, a, b, open });
  const walls = [
    W("x", 14, -5, 5, 5.5), W("z", -5, 2, 14, 5.5), W("z", 5, 2, 14, 5.5),
    W("x", 2, -5, 5, 5.5, [door(-3), door(0), door(3)]), W("x", 2, -7, -5, 5), W("x", 2, 5, 7, 5),
    W("z", -7, -12, 2, 5), W("z", 7, -12, 2, 5), W("x", -12, -7, 7, 6, [door(0, 1.8)]),
    W("z", -7, -28, -12, 6), W("z", 7, -28, -12, 6), W("x", -28, -7, 7, 6)
  ];
  const doors = [
    ...[-3, 0, 3].map((x, i) => ({ id: "kapi" + i, x, z: 2, axis: "x", w: 1.3, lock: "yol" + i, why: "duvar" })),
    // auto: oyuncu elle kullanamaz, Dişli Katı kuralları açıp kapatır.
    { id: "parmaklik", x: 0, z: -12, axis: "x", w: 1.8, auto: true }
  ];
  const props = [
    { id: "dolapKule", type: "wardrobe", x: -4.45, z: 8, w: 0.8, d: 1.4, face: 1 },
    { id: "masaKule", type: "crate", x: 4.1, z: 10.5, w: 1, d: 1, low: true },
    { id: "kolonK1", type: "column", x: -2.2, z: 6.4, w: 0.7, d: 0.7 }, { id: "kolonK2", type: "column", x: 2.2, z: 6.4, w: 0.7, d: 0.7 },
    { id: "carkA", type: "gears", x: -3.4, z: -2.8, w: 2.6, d: 1.2 }, { id: "carkB", type: "gears", x: 3.4, z: -2.8, w: 2.6, d: 1.2 },
    { id: "carkC", type: "gears", x: 0, z: -6.4, w: 2.8, d: 1.2 },
    { id: "krank", type: "crank", x: -6.5, z: -9.4, w: 0.7, d: 0.9, low: true },
    { id: "sunak3", type: "altar3", x: 0, z: -20.6, w: 2.2, d: 1.0, low: true },
    { id: "sesTasi", type: "soundstone", x: -3.8, z: -21.4, w: 1.1, d: 1.1, low: true },
    { id: "halka", type: "sealring", x: 3.8, z: -21.4, w: 1.1, d: 1.1, low: true },
    { id: "ayna", type: "mirror", x: 0, z: -27.5, w: 2.4, d: 0.5 },
    { id: "kolonM1", type: "tallcolumn", x: -5.4, z: -16, w: 0.7, d: 0.7 }, { id: "kolonM2", type: "tallcolumn", x: 5.4, z: -16, w: 0.7, d: 0.7 },
    { id: "kolonM3", type: "tallcolumn", x: -5.4, z: -25.6, w: 0.7, d: 0.7 }, { id: "kolonM4", type: "tallcolumn", x: 5.4, z: -25.6, w: 0.7, d: 0.7 }
  ];

  const at = (id, x, y, z, label, act, hold, progress) => ({ id, x, y, z, label, act, hold, progress });
  const interactables = [
    doc("kule_levha", -1.5, 1.6, 2.17, "plaqueN"), doc("vardiya", 4.1, 0.78, 10.5, "notebook"), doc("zarflar", -4.4, 1.5, -11.83, "paperN"),
    can("bidon31", -4.4, 12.8), can("bidon32", 6.2, -0.4), can("bidon33", -6.2, -13.2),
    hide("kule", -4.3, 8, -3.6, 8, -Math.PI / 2),
    at("krank", -6.3, 1.1, -9.4, s => s.state.kule.gate >= 1 ? "Parmaklığı kaldır (basılı tut)" : null, () => {}, (s, dt) => s.ext.crank(dt), s => s.ext.progress("krank")),
    at("sunakOku", 0, 1.1, -20.4, () => "Sunağı oku", s => s.ext.readAltar()),
    at("birakNazar", -4.1, 1.1, -21.4, s => s.state.items.nazar ? "Nazarı ses taşına bırak (basılı tut)" : null, () => {}, (s, dt) => s.ext.offer("nazar", dt), s => s.ext.progress("nazar")),
    at("birakFoto", -3.4, 1.1, -21.4, s => s.state.items.foto ? "Yanık fotoğrafı ses taşına bırak (basılı tut)" : null, () => {}, (s, dt) => s.ext.offer("foto", dt), s => s.ext.progress("foto")),
    at("halka", 3.8, 1.1, -21.4, s => s.ext.canReverse().ok ? "Ritüeli tersine çevir (basılı tut)" : "Mühür halkasını çevir",
      s => { const r = s.ext.canReverse(); if (!r.ok) s.think(D[r.why]); }, (s, dt) => s.ext.reverse(dt), s => s.ext.progress("halka")),
    at("ayna", 0, 1.6, -27.3, s => s.ext.mirrorReady() ? "Suretini aynaya ver (basılı tut)" : "Aynaya bak",
      s => { if (!s.ext.mirrorReady()) s.think(!s.state.ending.blueFlameDepleted ? s.lamp.lit && s.lamp.blue ? D.aynaAlev : D.aynaBak : D.aynaAkil); }, (s, dt) => s.ext.giveFace(dt), s => s.ext.progress("ayna"))
  ];

  const ghosts = [
    { type: "text", text: "SENİ ÇAĞIRANA GİTME", at: [0, 3.2, 2.14], rot: 0, w: 4 },
    { type: "text", text: "ALEVİ BİTİR\nYÜZÜNÜ UNUT", at: [-3.6, 2.6, -27.86], rot: 0, w: 2.6 },
    { type: "text", text: "BİR HATIRA BIRAK", at: [-6.86, 2, -21.4], rot: Math.PI / 2, w: 2.8 },
    { type: "text", text: "TERSİNDEN SÖYLE", at: [6.86, 2, -21.4], rot: -Math.PI / 2, w: 2.8 },
    { type: "figure", at: [3.6, 0, 5], rot: 0 }, { type: "figure", at: [-5.4, 0, -6], rot: 0 }, { type: "figure", at: [-1.8, 0, -18], rot: 0, small: true }
  ];

  const objective = s => {
    const st = s.state, g = (text, x, z) => ({ text, x, z });
    // Sahte yön: pusula, yol açılana kadar yanlış kapıyı gösterir.
    if (!st.kule.acik) { const y = [0, 1, 2].find(i => i !== st.kule.dogru && !st.kule.denenen.includes(i)); return g("Üç kapıdan gerçek olanı bul. Radyoyu 88,4'te dinle.", [-3, 0, 3][y === undefined ? 1 : y], 2); }
    if (!st.flags.muhurOdasi) return st.kule.gate >= 1 ? g("Parmaklığı çıkrıkla kaldır.", -6.3, -9.4) : g("Heykeli uyandırmadan parmaklıktan geç.", 0, -12);
    if (!st.flags.sunakOkundu) return g("Sunağı oku.", 0, -20.4);
    return g("Kararını ver: ses taşı, halka ya da ayna.", 0, -21.4);
  };

  CM.LEVELS[3] = {
    act: 3, deep: true, underground: true, start: "kule", bounds: { x0: -7, x1: 7, z0: -28, z1: 14 },
    rooms, walls, doors, props, layers: [], interactables, ghosts, objective,
    roam: ["kule"], exits: [[-4, 3.4], [4, 3.4], [4, 13], [-4, 11.5]],
    watcher: { posts: { disli: [2.4, -9.8] } }, mirror: [0, -27.3]
  };
})();
