// 1. Perde: Balat Konağı. Birim metre; +x doğu, +z güney.
(function () {
  const S = CM.STORY[1];

  const rooms = {
    sokak:        { ad: "Çıkmaz Sokak",    x0: -12, x1: 12, z0: 8,   z1: 17,  h: 0,   open: true,  spawn: [0, 15.2, 0] },
    antre:        { ad: "Cumbalı Antre",   x0: -5,  x1: 5,  z0: -2,  z1: 8,   h: 3.6, spawn: [0, 6.8, 0] },
    mutfak:       { ad: "Mutfak",          x0: 5,   x1: 12, z0: -2,  z1: 8,   h: 3.0, spawn: [6.1, 5, -Math.PI / 2] },
    arsiv:        { ad: "Defne'nin Odası", x0: -12, x1: -5, z0: -2,  z1: 8,   h: 3.2, spawn: [-6.3, 4, Math.PI / 2] },
    taslik:       { ad: "Taşlık Sofa",     x0: -12, x1: 12, z0: -6,  z1: -2,  h: 3.2, spawn: [0, -3.1, 0] },
    muvakkithane: { ad: "Muvakkithane",    x0: -5,  x1: 5,  z0: -14, z1: -6,  h: 4.2, spawn: [0, -7.2, 0] },
    kuyu:         { ad: "Kuyu İnişi",      x0: -5,  x1: 5,  z0: -22, z1: -14, h: 5,   open: true,  spawn: [0, -15.1, 0] }
  };

  // axis: duvarın uzandığı eksen. a: negatif taraf (kuzey/batı) dokusu, b: pozitif taraf.
  const door = (c, w = 1.3) => ({ c, w, h: 2.3, sill: 0 });
  const win = c => ({ c, w: 1.1, h: 2.5, sill: 1.0, window: true });
  const walls = [
    { axis: "x", at: 8, from: -12, to: -5, h: 3.6, a: "arsiv", b: "cephe", open: [win(-10.4)] },
    { axis: "x", at: 8, from: -5, to: 5, h: 3.6, a: "antre", b: "cephe", open: [win(-2.9), door(0, 1.4), win(2.9)] },
    { axis: "x", at: 8, from: 5, to: 12, h: 3.6, a: "mutfak", b: "cephe", open: [win(8.5)] },
    { axis: "z", at: -12, from: -2, to: 8, h: 3.6, a: "tas", b: "arsiv", open: [] },
    { axis: "z", at: -12, from: -6, to: -2, h: 3.6, a: "tas", b: "taslik", open: [] },
    { axis: "z", at: 12, from: -2, to: 8, h: 3.6, a: "mutfak", b: "tas", open: [] },
    { axis: "z", at: 12, from: -6, to: -2, h: 3.6, a: "taslik", b: "tas", open: [] },
    { axis: "z", at: -5, from: -2, to: 8, h: 3.6, a: "arsiv", b: "antre", open: [door(4, 1.5)] },
    { axis: "z", at: 5, from: -2, to: 8, h: 3.6, a: "antre", b: "mutfak", open: [door(5)] },
    { axis: "x", at: -2, from: -12, to: -5, h: 3.6, a: "taslik", b: "arsiv", open: [door(-8.5)] },
    { axis: "x", at: -2, from: -5, to: 5, h: 3.6, a: "taslik", b: "antre", open: [{ c: 0, w: 2, h: 2.6, sill: 0 }] },
    { axis: "x", at: -2, from: 5, to: 12, h: 3.6, a: "taslik", b: "mutfak", open: [door(8.5)] },
    { axis: "x", at: -6, from: -12, to: -5, h: 3.6, a: "tas", b: "taslik", open: [] },
    { axis: "x", at: -6, from: -5, to: 5, h: 4.2, a: "muvakkit", b: "taslik", open: [door(0)] },
    { axis: "x", at: -6, from: 5, to: 12, h: 3.6, a: "tas", b: "taslik", open: [] },
    { axis: "z", at: -5, from: -14, to: -6, h: 4.2, a: "tas", b: "muvakkit", open: [] },
    { axis: "z", at: 5, from: -14, to: -6, h: 4.2, a: "muvakkit", b: "tas", open: [] },
    { axis: "x", at: -14, from: -5, to: 5, h: 4.2, a: "tas", b: "muvakkit", open: [door(0)] },
    { axis: "z", at: -5, from: -22, to: -14, h: 4.2, a: "tas", b: "tas", open: [] },
    { axis: "z", at: 5, from: -22, to: -14, h: 4.2, a: "tas", b: "tas", open: [] },
    { axis: "x", at: -22, from: -5, to: 5, h: 4.2, a: "tas", b: "tas", open: [] },
    // sokağın görünmez sınırları (cepheleri world.js kurar)
    { axis: "z", at: -12, from: 8, to: 17, h: 0, open: [] },
    { axis: "z", at: 12, from: 8, to: 17, h: 0, open: [] },
    { axis: "x", at: 17, from: -12, to: 12, h: 0, open: [] }
  ];

  const doors = [
    { id: "sokakKapi",  x: 0,    z: 8,   axis: "x", w: 1.4, lock: "sokakAnahtari", why: "sokakKilit" },
    { id: "mutfakKapi", x: 5,    z: 5,   axis: "z", w: 1.3 },
    { id: "mutfakArka", x: 8.5,  z: -2,  axis: "x", w: 1.3 },
    { id: "arsivArka",  x: -8.5, z: -2,  axis: "x", w: 1.3, bolt: "arsiv", why: "arsivSurgu" },
    { id: "muvKapi",    x: 0,    z: -6,  axis: "x", w: 1.3, lock: "muvAnahtari", why: "muvKilit" },
    { id: "kuyuKapi",   x: 0,    z: -14, axis: "x", w: 1.3, lock: "yanginSaati", why: "kuyuKilit" }
  ];

  // Zemini kaplayan eşyalar. low: üstünden görülür ve ses engellemez.
  const props = [
    { id: "merdiven",  type: "stairs",   x: -4.2,  z: 0.1,   w: 1.4, d: 3.8 },
    { id: "konsol",    type: "console",  x: 4.45,  z: 1.8,   w: 0.7, d: 1.7, low: true },
    { id: "radyoSehpa", type: "stool",   x: 4.35,  z: 7.2,   w: 0.8, d: 0.8, low: true },
    { id: "dolapAntre", type: "wardrobe", x: -4.45, z: 6.4,  w: 0.8, d: 1.4, face: 1 },
    { id: "mutfakMasa", type: "table",   x: 8.6,   z: 3.4,   w: 1.8, d: 1.0, low: true },
    { id: "ocak",      type: "hearth",   x: 11.45, z: 3,     w: 0.9, d: 2.4 },
    { id: "dolapMutfak", type: "wardrobe", x: 11.45, z: 6.7, w: 0.8, d: 1.4, face: -1 },
    { id: "kup1",      type: "jar",      x: 5.7,   z: -1.2,  w: 0.7, d: 0.7, low: true },
    { id: "kup2",      type: "jar",      x: 6.5,   z: -1.4,  w: 0.6, d: 0.6, low: true },
    { id: "calisma",   type: "desk",     x: -11.3, z: 3.2,   w: 1.0, d: 2.2, low: true },
    { id: "raf",       type: "shelf",    x: -7.4,  z: 7.6,   w: 3.4, d: 0.5 },
    { id: "dolapArsiv", type: "wardrobe", x: -11.45, z: -0.9, w: 0.8, d: 1.4, face: 1 },
    { id: "sandik",    type: "chest",    x: -11.3, z: -4,    w: 0.8, d: 1.3, low: true },
    { id: "dolapTaslik", type: "wardrobe", x: 11.45, z: -4,  w: 0.8, d: 1.4, face: -1 },
    { id: "saat",      type: "fireclock", x: -4.6, z: -10,   w: 0.6, d: 1.9 },
    { id: "rasat",     type: "astrolabe", x: 3.4,  z: -12.4, w: 1.2, d: 1.2, low: true },
    { id: "dolapMuv",  type: "wardrobe", x: 4.45,  z: -7.6,  w: 0.8, d: 1.4, face: -1 },
    { id: "kuyuBilezik", type: "well",   x: 0,     z: -18.4, w: 2.3, d: 2.3, low: true },
    { id: "sutun1",    type: "column",   x: -3.2,  z: -16.6, w: 0.7, d: 0.7 },
    { id: "sutun2",    type: "column",   x: 3.2,   z: -16.6, w: 0.7, d: 0.7 },
    { id: "sutun3",    type: "column",   x: -3.2,  z: -20.4, w: 0.7, d: 0.7 },
    { id: "sutun4",    type: "column",   x: 3.2,   z: -20.4, w: 0.7, d: 0.7 }
  ];

  // Mavi alevde katılığını yitiren engeller.
  const layers = [{ id: "yikinti", x: -5, z: 4, w: 1.2, d: 1.7 }];

  const past = s => s.blend > CM.CONFIG.lamp.solidAt;
  const doc = (id, x, y, z, mesh, when) => ({
    id: "doc_" + id, x, y, z, mesh,
    label: s => (!when || when(s)) ? (s.state.docs.includes(id) ? "Yeniden oku: " : "Oku: ") + S.docs[id].baslik : null,
    act: s => s.readDoc(id)
  });
  const hide = (id, x, z, fx, fz, yaw) => ({
    id: "hide_" + id, x, y: 1.2, z,
    label: () => "Dolaba saklan",
    act: s => s.hide({ x: fx, z: fz, yaw, inX: x, inZ: z })
  });
  const can = (id, x, z) => ({
    id, x, y: 0.35, z, mesh: "can", taken: s => s.state.items[id],
    label: s => s.state.items[id] || !s.state.items.lamba || s.state.flags.alevTukendi ? null : "Gaz bidonundan doldur",
    act: s => {
      if (s.state.oil > 90) return s.think("Haznesi dolu.");
      s.state.items[id] = true; s.lamp.refill(); s.emit("sfx", { name: "pour" });
      s.emit("toast", "Lamba dolduruldu");
    }
  });

  const interactables = [
    {
      id: "zarf", x: 1.15, y: 1.25, z: 8.2, mesh: "envelope", taken: s => s.state.items.zarf,
      label: s => s.state.items.zarf ? null : "Zarfı al",
      act: s => {
        Object.assign(s.state.items, { zarf: true, sokakAnahtari: true, pusula: true, nazar: true });
        s.emit("sfx", { name: "paper" }); s.readDoc("zarf"); s.saveSoon();
      }
    },
    {
      id: "lamba", x: 4.4, y: 1.05, z: 1.5, mesh: "lamp", taken: s => s.state.items.lamba,
      label: s => s.state.items.lamba ? null : "Gaz lambasını al",
      act: s => {
        s.state.items.lamba = true; s.lamp.on = true; s.emit("sfx", { name: "lampOn" });
        s.emit("tip", "[F] Lamba   [Q] Mavi alev"); s.saveSoon();
      }
    },
    {
      id: "radyo", x: 4.35, y: 0.75, z: 7.2, mesh: "radio", taken: s => s.state.items.radyo,
      label: s => s.state.items.radyo ? null : "Cep radyosunu al",
      act: s => {
        s.state.items.radyo = true; s.emit("sfx", { name: "click" });
        s.emit("tip", "[R] Radyo   [Fare tekerleği] veya [Z] / [X] Frekans"); s.saveSoon();
      }
    },
    {
      id: "yikinti", x: -4.9, y: 1.1, z: 4,
      label: s => past(s) || s.pos.x < -5 && s.state.flags.arsivGirildi ? null : "Yıkıntıya bak",
      act: s => s.think(S.dusunce.yikinti)
    },
    doc("kupur", 8.4, 0.86, 3.4, "clipping"),
    doc("defter", -11.1, 0.86, 3.6, "notebook"),
    {
      id: "muvAnahtari", x: -11.1, y: 0.86, z: 2.6, mesh: "key", taken: s => s.state.items.muvAnahtari,
      label: s => s.state.items.muvAnahtari ? null : "Muvakkithane anahtarını al",
      act: s => {
        s.state.items.muvAnahtari = true; s.emit("sfx", { name: "key" });
        s.emit("toast", "Muvakkithane anahtarı"); s.saveSoon();
      }
    },
    {
      id: "foto", x: -7, y: 1.35, z: 7.35, mesh: "photo", taken: s => s.state.items.foto,
      label: s => s.state.items.foto ? null : "Fotoğrafı al",
      act: s => { s.state.items.foto = true; s.readDoc("foto"); }
    },
    {
      id: "muska", x: -11.2, y: 0.75, z: -4, mesh: "charm", taken: s => s.state.items.muska,
      label: s => s.state.items.muska ? null : "Kurşun dökmesini al",
      act: s => {
        s.state.items.muska = true;
        if (s.state.cracks > 0) { s.state.cracks--; s.emit("toast", "Nazar bir çatlağını kapattı"); }
        else { s.state.items.kursun = true; s.emit("toast", "Kurşun dökmesi: ilk çatlağı üstlenecek"); }
        s.emit("sfx", { name: "key" });
      }
    },
    doc("tulumbaci", -4, 1.5, -5.83, "paperN"),
    doc("muvakkit", -2.2, 1.55, -13.83, "plaqueN"),
    doc("mavi_yon", 4.83, 1.6, -10, null, past),
    doc("kitabe", 0.9, 0.7, -17.2, null),
    can("bidon1", 7.4, 0.2), can("bidon2", 3.9, -5.4), can("bidon3", -5.7, 0.2),
    hide("antre", -4.3, 6.4, -3.6, 6.4, -Math.PI / 2),
    hide("mutfak", 11.3, 6.7, 10.6, 6.7, Math.PI / 2),
    hide("arsiv", -11.3, -0.9, -10.6, -0.9, -Math.PI / 2),
    hide("taslik", 11.3, -4, 10.6, -4, Math.PI / 2),
    hide("muv", 4.3, -7.6, 3.6, -7.6, Math.PI / 2),
    {
      id: "saat", x: -4.25, y: 1.6, z: -10,
      label: s => s.state.clock.solved ? null : "Yangın saatini kur",
      act: s => s.enterClock()
    },
    {
      id: "cikrik", x: 0, y: 1.2, z: -18.1,
      label: s => s.state.winch >= CM.CONFIG.winch.need ? "Kuyuya in" : "Çıkrığı çevir (basılı tut)",
      act: s => { if (s.state.winch >= CM.CONFIG.winch.need) s.finishAct(); },
      hold: (s, dt) => s.turnWinch(dt)
    }
  ];

  // Sonraki perdeler aynı etkileşim kurucularını kullanır.
  CM.levelKit = {
    can, hide,
    doc: story => (id, x, y, z, mesh, when) => Object.assign(doc(id, x, y, z, mesh, when), {
      label: s => (!when || when(s)) ? (s.state.docs.includes(id) ? "Yeniden oku: " : "Oku: ") + story.docs[id].baslik : null
    })
  };

  // Mavi alevde görünen, etkileşimsiz sahne öğeleri.
  const ghosts = [
    { type: "text", text: "KEREM\nBURADAYIM", at: [-4.86, 2.0, 2.4], rot: Math.PI / 2, w: 1.3 },
    { type: "text", text: "TERS YÖNE", at: [4.86, 1.75, -10], rot: -Math.PI / 2, w: 2.6 },
    { type: "text", text: "O SENİ DUYUYOR", at: [6, 1.9, -2.14], rot: Math.PI, w: 2.4 },
    { type: "text", text: "SÖYLE: KARA", at: [-8.5, 2.65, -1.86], rot: 0, w: 1.8 },
    { type: "text", text: "SES BİRİNCİ\nSURET İKİNCİ", at: [0, 2.4, -21.86], rot: 0, w: 3 },
    { type: "figure", at: [1.6, 0, 0.6], rot: 2.6 },
    { type: "figure", at: [10.2, 0, 2.4], rot: -1.6 },
    { type: "figure", at: [-10, 0, 3.9], rot: 1.4, small: true },
    { type: "figure", at: [6.5, 0, -4.9], rot: 0.4 },
    { type: "figure", at: [-2.9, 0, -9.2], rot: 2.2 },
    { type: "figure", at: [1.9, 0, -19.6], rot: -2.4, small: true }
  ];

  const objective = s => {
    const f = s.state.flags, i = s.state.items, d = s.state.docs;
    if (!i.zarf) return { text: "Konağın eşiğindeki zarfı al.", x: 1.15, z: 8.2 };
    if (!f.girdi) return { text: "Konağa gir.", x: 0, z: 7 };
    if (!i.lamba) return { text: "Antrede bir ışık bul.", x: 4.4, z: 1.5 };
    if (!i.radyo) return { text: "Defne'nin radyosunu bul.", x: 4.35, z: 7.2 };
    if (!d.includes("kayit1")) return { text: "Radyoyu 88,4'e ayarla ve kaydı dinle.", x: 0, z: 3 };
    if (!d.includes("kupur")) return { text: "Mutfaktaki gazeteyi bul.", x: 8.4, z: 3.4 };
    if (!i.muvAnahtari || !d.includes("defter")) return { text: "Mavi alevle yıkıntıdan geç, Defne'nin odasını ara.", x: s.room === "arsiv" ? -11.1 : -5, z: s.room === "arsiv" ? 3.1 : 4 };
    if (!f.muvGirildi) return { text: "Taşlık sofadan muvakkithaneye git.", x: 0, z: -6.5 };
    if (!s.state.clock.solved) return d.includes("kayit2")
      ? { text: "Yangın saatini hakiki vakte getir ve kolu çek.", x: -4.2, z: -10 }
      : { text: "Yangının hakiki vaktini öğren. Defne kaydı 97,3'e bıraktı.", x: -4.2, z: -10 };
    if (s.state.winch < CM.CONFIG.winch.need) return { text: "Kuyunun çıkrığını düdükler sırasında çevir.", x: 0, z: -18 };
    return { text: "Kuyuya in.", x: 0, z: -18 };
  };

  CM.LEVELS[1] = {
    start: "sokak", bounds: { x0: -12, x1: 12, z0: -22, z1: 17 },
    rooms, walls, doors, props, layers, interactables, ghosts, objective,
    roam: ["antre", "mutfak", "taslik", "muvakkithane"],
    exits: [[11, -5], [-11, -5], [10, 0], [0, 0]]   // Karakoncolos'un belirebileceği noktalar
  };
})();
