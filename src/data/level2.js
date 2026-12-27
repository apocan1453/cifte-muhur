// 2. Perde: Sarnıç Dehlizleri. 1. Perde ile aynı şema; oyuncu kuzeye (-z) ilerler.
(function () {
  const S = CM.STORY[2], D = S.dusunce, door = (c, w = 1.3) => ({ c, w, h: 2.3, sill: 0 });
  const past = s => s.blend > CM.CONFIG.lamp.solidAt;
  const doc = CM.levelKit.doc(S), can = CM.levelKit.can;

  const rooms = {
    sahanlik:     { ad: "Merdiven Sahanlığı", x0: -4,  x1: 4,  z0: 4,   z1: 12,  h: 4.4, spawn: [0, 10.6, 0] },
    cinili_nis:   { ad: "Çinili Niş",         x0: -5,  x1: 5,  z0: -5,  z1: 4,   h: 3.8, spawn: [0, 3, 0] },
    sarnic_esigi: { ad: "Sarnıç Eşiği",       x0: -10, x1: 10, z0: -21, z1: -5,  h: 6,   water: true, spawn: [0, -6, 0] },
    sunak_havuzu: { ad: "Sunak Havuzu",       x0: -8,  x1: 8,  z0: -37, z1: -21, h: 6,   water: true, spawn: [0, -22, 0] }
  };

  const W = (axis, at, from, to, h, open = [], a = "tas", b = "tas") => ({ axis, at, from, to, h, a, b, open });
  const walls = [
    W("x", 12, -4, 4, 4.4), W("z", -4, 4, 12, 4.4), W("z", 4, 4, 12, 4.4),
    W("x", 4, -4, 4, 4.4, [door(0)]), W("x", 4, -5, -4, 3.8), W("x", 4, 4, 5, 3.8),
    W("z", -5, -5, 4, 3.8), W("z", 5, -5, 4, 3.8), W("x", -5, -5, 5, 6, [door(0)]),
    W("x", -5, -10, -5, 6), W("x", -5, 5, 10, 6), W("z", -10, -21, -5, 6), W("z", 10, -21, -5, 6),
    W("x", -21, -10, 10, 6, [{ c: 0, w: 2.4, h: 3, sill: 0 }]),
    W("z", -8, -37, -21, 6), W("z", 8, -37, -21, 6), W("x", -37, -8, 8, 6)
  ];

  const doors = [
    { id: "nisKapi",  x: 0, z: 4,  axis: "x", w: 1.3 },
    { id: "esikKapi", x: 0, z: -5, axis: "x", w: 1.3, lock: "ebcedMuhru", why: "esikKilit" }
  ];

  const props = [
    { id: "sandik2", type: "crate", x: 2.8, z: 8.2, w: 1.1, d: 0.8, low: true },
    { id: "moloz", type: "crate", x: -3.2, z: 5.2, w: 0.9, d: 0.9, low: true },
    { id: "pano", type: "cinipano", x: 4.65, z: -0.5, w: 0.5, d: 3.6 },
    { id: "kaide", type: "pedestal", x: -9.3, z: -18.2, w: 0.8, d: 0.8, low: true },
    { id: "havuz", type: "pool", x: 0, z: -29, w: 6, d: 6, low: true },
    { id: "sunak", type: "altar2", x: 0, z: -33.4, w: 2.2, d: 0.9, low: true },
    { id: "don0", type: "turncolumn", x: -4.8, z: -29, w: 0.8, d: 0.8, i: 0 },
    { id: "don1", type: "turncolumn", x: 4.8, z: -29, w: 0.8, d: 0.8, i: 1 },
    { id: "don2", type: "turncolumn", x: 2.6, z: -24.6, w: 0.8, d: 0.8, i: 2 },
    { id: "heykel1", type: "statue", x: -5, z: -15.2, w: 0.8, d: 0.8, yaw: 0.6 },
    { id: "heykel2", type: "statue", x: 5, z: -10.8, w: 0.8, d: 0.8, yaw: -0.5 }
  ];
  for (const x of [-7.5, -2.5, 2.5, 7.5]) for (const z of [-8.6, -13, -17.4]) props.push({ id: `s${x}${z}`, type: "tallcolumn", x, z, w: 0.8, d: 0.8 });
  for (const [x, z] of [[-6.4, -23], [6.4, -23], [-6.4, -35], [2.9, -35.8]]) props.push({ id: `h${x}${z}`, type: "tallcolumn", x, z, w: 0.7, d: 0.7 });

  const kandil = [[-4.7, 2.9], [-4.7, -4], [4.7, 2.9]];
  const interactables = [
    doc("fis", 2.8, 0.78, 8.2, "notebook"),
    can("bidon21", -3.2, 6.8), can("bidon22", -4.4, 0.6), can("bidon23", 9.2, -20.2), can("bidon24", -7.3, -36.2),
    doc("kazinti", -4.83, 1.7, -0.5, null, past),
    {
      id: "pano", x: 4.4, y: 1.5, z: -0.5,
      label: s => s.state.ebced.solved ? null : "Çini sütunlarını çevir",
      act: s => s.ext.enter("ebced")
    },
    ...kandil.map(([x, z], i) => ({
      id: "kandil" + i, x, y: 1.55, z,
      label: s => s.state.ebced.kandil > i ? null : past(s) ? "Kandili mavi alevle yak" : "Sönük kandil",
      act: s => s.ext.relight()
    })),
    doc("bekci", -6, 1.5, -20.83, "paperN"),
    {
      id: "vanaKolu", x: -9.3, y: 1.02, z: -18.2, mesh: "handle", taken: s => s.state.items.vanaKolu,
      label: s => s.state.items.vanaKolu ? null : "Vana kolunu al",
      act: s => { s.state.items.vanaKolu = true; s.emit("sfx", { name: "key" }); s.think(D.kol); s.saveSoon(); }
    },
    doc("suyolu", -3, 1.5, -36.83, "paperN"),
    ...[-24.5, -27.5, -30.5].map((z, i) => ({
      id: "vana" + i, x: -7.7, y: 1.2, z,
      label: s => s.state.yansima.step === "damla" ? `${["Birinci", "Ortadaki", "Üçüncü"][i]} vanayı çevir` : null,
      act: s => s.ext.valve(i)
    })),
    ...[0, 1, 2].map(i => ({
      id: "sutun" + i, x: props.find(p => p.id === "don" + i).x, y: 1.2, z: props.find(p => p.id === "don" + i).z,
      label: s => s.state.yansima.step === "tamam" ? null : "Sütunu çevir",
      act: s => s.ext.enterColumn(i)
    })),
    {
      id: "rituel", x: 0, y: 1.15, z: -33.2,
      label: s => s.state.flags.rituel ? null : past(s) ? "Sunağın geçmişini izle (basılı tut)" : "Sunağa bak",
      act: s => { if (!past(s)) s.think("Taş ılık. Bu ışıkta yalnızca taş."); },
      hold: (s, dt) => { if (past(s) && !s.state.flags.rituel) s.ext.ritual(dt); },
      progress: s => s.state.flags.rituel ? 0 : s.ext.progress("rituel")
    },
    {
      id: "kapak", x: 5.6, y: 0.15, z: -35,
      label: s => s.state.yansima.step === "tamam" && past(s) ? "Kapaktan in (basılı tut)" : null,
      act: () => {}, hold: (s, dt) => s.ext.hatch(dt), progress: s => s.ext.progress("kapak")
    }
  ];

  const ghosts = [
    { type: "text", text: "TOPLAM YİRMİ BEŞ\nSONUNCUSU YE", at: [-4.86, 1.9, -0.5], rot: Math.PI / 2, w: 2.6 },
    { type: "text", text: "IŞIK TUTMA", at: [0, 3.6, -20.86], rot: 0, w: 2.6 },
    { type: "text", text: "YÜZÜNE BAKMA", at: [4.6, 2.6, -36.86], rot: 0, w: 2.4 },
    { type: "figure", at: [-2.6, 0, 9.6], rot: 0 }, { type: "figure", at: [2.2, 0, -3.6], rot: 0 }, { type: "figure", at: [8.6, 0, -13], rot: 0 },
    { type: "figure", at: [0, 0, -34.5], rot: 0, small: true, id: "defne" }
  ];

  const objective = s => {
    const st = s.state, y = st.yansima.step, d = st.docs, at = (text, x, z) => ({ text, x, z });
    if (!st.ebced.solved && !d.includes("fis")) return at("Sahanlığı araştır.", 2.8, 8.2);
    if (!st.ebced.solved) return d.includes("kazinti") ? at("Üç çini sütununu 25'e tamamla.", 4.4, -0.5) : at("Çinili Niş'te gizli yazıyı ara.", -4.8, -0.5);
    if (!st.items.vanaKolu && y === "damla") return at("Sarnıçta vana kolunu bul. Işığını heykellere tutma.", -9.3, -18.2);
    if (y === "damla") return at("Sunak Havuzu'nda damlayan oluğu kapat.", -7.7, -27.5);
    if (y === "levha") return at("Mavi alevi bronz levhaya tut.", 0, -36.5);
    if (y === "hizala") return st.yansima.angles.every(a => Math.abs(a) <= 6) ? at("Gölgeler hizalı. Levhayı yeniden yak ve bekle.", 0, -36.5) : at("Üç sütunun gölgesini tek çizgiye getir.", 0, -29);
    if (!st.flags.rituel) return at("Sunağın geçmişini mavi alevde izle ya da kapaktan in.", 0, -33.2);
    return at("Kapağa in. Kadına bakma.", 5.6, -35);
  };

  CM.LEVELS[2] = {
    act: 2, deep: true, underground: true, start: "sahanlik", bounds: { x0: -10, x1: 10, z0: -37, z1: 12 },
    rooms, walls, doors, props, layers: [], interactables, ghosts, objective, kandil,
    roam: ["cinili_nis"], exits: [[0, 0]],
    watcher: { posts: { sarnic_esigi: [0, -13.4], sunak_havuzu: [6.6, -25.4] } },
    hatch: [5.6, -35], plate: [0, 2, -36.8],
    focus: { ebced: { x: 2.1, y: 1.62, z: -0.5, yaw: -Math.PI / 2 }, sutun: { x: 0, y: 4.5, z: -24.4, yaw: 0, pitch: -0.86 } }
  };
})();
