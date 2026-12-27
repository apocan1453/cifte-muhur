// 2. ve 3. Perde, kayıt şeması ve final testleri. tests.js'ten sonra yüklenir.
(function () {
  const { ok, eq, test, idle, run, look, straight, walk, use, goUse, play } = TK, C = CM.CONFIG, U = CM.U, dt = 1 / 30;
  const J = v => JSON.stringify(v), copy = v => JSON.parse(J(v));
  const valid = s => {
    eq(s.version, 1); ok([1, 2, 3].includes(s.act)); ok(["antre", "muvakkithane", "sarnic_esigi", "sunak_havuzu", "cifte_muhur"].includes(s.checkpointId), s.checkpointId);
    for (const k of ["lanternOil", "sanity", "nazarCracks", "radioFreq"]) ok(isFinite(s.player[k]), k);
    ok(Array.isArray(s.player.inventory) && Array.isArray(s.clues.archiveLogs));
    for (const k of ["fireClockSolved", "ebcedSolved", "reflectionSolved"]) eq(typeof s.puzzles[k], "boolean");
    eq(typeof s.clues.defneRitualSeen, "boolean"); eq(typeof s.threats.cisternWatcherAwake, "boolean");
    ok(isFinite(s.threats.karakoncolosAlert) && isFinite(s.threats.sealedWomanProximity));
    for (const k of ["nazarOffered", "ritualReversed", "blueFlameDepleted"]) eq(typeof s.endingFlags[k], "boolean");
    ok([null, "renew", "break", "cycle"].includes(s.endingFlags.endingReached));
  };

  // --- kayıt ---
  test("migrateSave: bozuk girdilerin hiçbiri çökertmez", () => {
    const bad = [null, undefined, "", "{bozuk", "[]", 7, true, [], {}, { act: 9, checkpointId: "yok" }, { player: null, puzzles: 3, clues: "x", threats: [], endingFlags: false },
      { act: 2, player: { lanternOil: "çok", sanity: NaN, nazarCracks: 99, inventory: [1, null, "nazar", "nazar"] } }, { act: 3, runtime: { v: 1, act: 3, room: "yok" } }, { act: 2, runtime: { v: 1, act: 2, room: "cinili_nis" } }, { v: 1, room: "antre" }, { v: 1, room: 5 }, { checkpointId: "__proto__" }];
    for (const b of bad) { const s = CM.migrateSave(b); valid(s); const sim = new CM.Sim(1, CM.stateFromSave(b), 1); run(sim, 0.5); }
    return `${bad.length} bozuk girdi`;
  });
  test("migrateSave: eksik alanlar dolar, var olanlar korunur", () => {
    const s = CM.migrateSave({ version: 0, act: 2, checkpointId: "sunak_havuzu", player: { lanternOil: 33, inventory: ["nazar"] }, endingFlags: { endingReached: "saçma" } });
    eq(s.player.lanternOil, 33); eq(s.player.sanity, 100); eq(s.checkpointId, "sunak_havuzu"); eq(s.puzzles.fireClockSolved, true); eq(s.endingFlags.endingReached, null);
    eq(CM.migrateSave({ checkpointId: "cifte_muhur" }).act, 3); eq(CM.migrateSave({ act: 1, checkpointId: "sunak_havuzu" }).checkpointId, "antre");
    eq(J(CM.migrateSave(s)), J(s), "iki kez göç");
  });
  test("1. Perde'nin eski kaydı (muhur.checkpoint.v1) kayıpsız taşınır", () => {
    const old = { v: 1, act: 1, room: "muvakkithane", flags: { girdi: true, karaAktif: true }, items: { lamba: true, nazar: true, muvAnahtari: true }, docs: ["zarf", "defter"], oil: 41, cracks: 2, freq: 97.3, winch: 0, clock: { min: 300, dir: -1, run: 5, fails: 1, solved: false }, doors: { muvKapi: { open: true, locked: false } }, stats: { time: 99, captures: 1 } };
    const s = CM.migrateSave(J(old)); valid(s); eq(s.checkpointId, "muvakkithane"); eq(s.player.nazarCracks, 2);
    const st = CM.stateFromSave(s); eq(st.room, "muvakkithane"); eq(st.clock.min, 300); eq(st.doors.muvKapi.open, true); eq(st.docs.length, 2); eq(st.oil, 41);
  });
  test("Konağa girilmiş ama zarfsız kayıt onarılır", () => {
    const st = CM.freshState(1); st.room = "arsiv"; st.flags.girdi = true; st.items = { lamba: true, radyo: true };
    const b = CM.stateFromSave(J(st)), s = new CM.Sim(1, b, 1); ok(b.items.zarf && b.items.nazar && b.items.pusula); ok(!/zarf/i.test(s.objective().text), s.objective().text);
  });
  test("runtime olmadan her checkpoint oynanabilir açılır", () => {
    for (const [act, cp] of [[1, "antre"], [1, "muvakkithane"], [2, "sarnic_esigi"], [2, "sunak_havuzu"], [3, "cifte_muhur"]]) {
      const s = new CM.Sim(1, CM.stateFromSave({ act, checkpointId: cp }), 4); eq(s.state.act, act); run(s, 2); ok(!s.over); ok(s.objective().text);
    }
  });
  test("Kayıt gidiş dönüşü: durum -> kayıt -> durum", () => {
    const st = CM.stateForAct(2, { acts: { 1: { foto: true, cracks: 2 } } }); st.room = "cinili_nis"; st.ebced.slots = ["vav", null, null]; st.ebced.kandil = 2; st.sanity = 63;
    const b = CM.stateFromSave(J(CM.saveFromState(st))); eq(b.room, "cinili_nis"); eq(J(b.ebced), J(st.ebced)); eq(b.sanity, 63); eq(b.items.foto, true); eq(b.cracks, 2);
  });
  test("Yeni odaların girişleri ve dolap önleri boş", () => {
    for (const act of [2, 3]) { const s = new CM.Sim(act, null, 1); for (const id in s.level.rooms) { const [x, z] = s.level.rooms[id].spawn, p = { x, z }; eq(s.space.roomAt(x, z), id); s.space.move(p, 0, 0, C.player.radius); ok(U.dist(p.x, p.z, x, z) < 0.01, id); } }
  });

  // --- final değerlendirici ---
  const base = o => { const s = CM.defaultSave(); s.act = 3; s.checkpointId = "cifte_muhur"; s.player.inventory = ["nazar"]; s.puzzles = { fireClockSolved: true, ebcedSolved: true, reflectionSolved: true }; o(s); return s; };
  test("evaluateEnding: renew", () => { eq(CM.evaluateEnding(base(s => { s.endingFlags.nazarOffered = true; })), "renew"); eq(CM.evaluateEnding(base(s => { s.endingFlags.nazarOffered = true; s.player.inventory = []; })), null); });
  test("evaluateEnding: break yalnız ritüel görüldüyse ve bulmacalar tamamsa", () => {
    const f = (r, p) => CM.evaluateEnding(base(s => { s.endingFlags.ritualReversed = true; s.clues.defneRitualSeen = r; s.puzzles.ebcedSolved = p; })); eq(f(true, true), "break"); eq(f(false, true), null); eq(f(true, false), null);
  });
  test("evaluateEnding: cycle yalnız alev bittiyse ve akıl 20'nin altındaysa", () => {
    const f = (b, n) => CM.evaluateEnding(base(s => { s.endingFlags.blueFlameDepleted = b; s.player.sanity = n; })); eq(f(true, 19), "cycle"); eq(f(true, 20), null); eq(f(false, 5), null);
  });
  test("evaluateEnding: 3. Perde dışında ve eylemsizken null, girdiyi değiştirmez", () => {
    eq(CM.evaluateEnding(base(() => {})), null); const s = base(v => { v.act = 2; v.endingFlags.nazarOffered = true; }), k = J(s); eq(CM.evaluateEnding(s), null); eq(J(s), k); eq(CM.evaluateEnding(null), null);
  });

  // --- bekçi ve kadın, mekânda ---
  const act2 = (room, fn) => { const st = CM.stateForAct(2, { acts: {} }); st.ebced.solved = true; st.items.ebcedMuhru = true; st.doors.esikKapi = { open: true, locked: false }; st.room = room; if (fn) fn(st); return new CM.Sim(2, st, 9); };
  test("Bekçi: doğrudan sarı ışık uyandırır, karanlık ve sessizlik geri gönderir", () => {
    const s = act2("sarnic_esigi"); s.lamp.on = true; s.lamp.blue = false; let t = 0; for (; t < 12 && !s.ext.watcher.awake; t += dt) s.update(dt, idle);
    ok(s.ext.watcher.awake, "uyanmadı"); eq(s.state.threats.cisternWatcherAwake, true); run(s, 1); ok(s.ext.watcher.z > -13.3, "takip etmedi");
    s.lamp.on = false; s.yaw = Math.PI; run(s, 14); eq(s.state.threats.cisternWatcherAwake, false); run(s, 14); ok(U.dist(s.ext.watcher.x, s.ext.watcher.z, 0, -13.4) < 1, "yerine dönmedi"); eq(s.state.stats.captures, 0);
    return `uyanma ${t.toFixed(1)} sn`;
  });
  test("Bekçi: ışık konisi dışındayken uyanmaz", () => { const s = act2("sarnic_esigi"); s.lamp.on = true; s.lamp.toggleBlue(); s.lamp.toggleBlue(); s.yaw = Math.PI / 2; s.pos = { x: 6, z: -19 }; s.yaw = -Math.PI / 2; run(s, 6); ok(!s.ext.watcher.awake); });
  test("Kadın: mavi alevde bakınca yaklaşır, yere bakınca durur", () => {
    const s = act2("sunak_havuzu", st => { st.yansima.step = "tamam"; }); s.pos = { x: 2, z: -34.9 }; s.lamp.on = true; s.lamp.blue = true; const w = s.ext.woman;
    look(s, w.x, 1.55, w.z); run(s, 1.2); const d = w.dist, p = s.state.threats.sealedWomanProximity, a = s.state.sanity; run(s, 1); ok(w.dist < d - 0.8, "yaklaşmadı"); ok(s.state.threats.sealedWomanProximity > p); ok(s.state.sanity < a);
    s.pitch = -1.3; const e = w.dist; run(s, 1); ok(Math.abs(w.dist - e) < 0.01, "yere bakarken yaklaştı");
  });

  // --- tam koşular ---
  const settle = s => { while (s.stun > 0 && !s.over) s.update(dt, idle); };
  const retry = (s, fn) => { for (let i = 0; ; i++) { const c = s.state.stats.captures; try { return fn(); } catch (e) { if (s.over || i > 8 || c === s.state.stats.captures) throw e; settle(s); } } };
  const hold = (s, id, sec, aim) => { const it = s.level.interactables.find(i => i.id === id); for (let t = 0; t < sec && !s.over; t += dt) { look(s, ...(aim || [it.x, it.y, it.z])); s.update(dt, { f: 0, s: 0, use: true }); } };
  const dark = s => { s.lamp.on = s.lamp.blue = false; };
  const blue = s => { if (s.state.oil < 30) s.state.oil = 60; s.lamp.on = true; s.lamp.blue = true; run(s, 1.4); };

  const playAct2 = (st, seed, ritual) => {
    const s = new CM.Sim(2, copy(st), seed); let end = null, cps = []; s.on("actEnd", e => end = e).on("checkpoint", v => cps.push(CM.saveFromState(v).checkpointId));
    goUse(s, "doc_fis", 2.2, 9.2); walk(s, 0, 2.4); eq(s.room, "cinili_nis");
    walk(s, -4, -0.5); blue(s); use(s, "doc_kazinti"); s.lamp.blue = false;
    goUse(s, "pano", 3.6, -0.5); eq(s.mode, "ebced");
    const put = arr => arr.forEach((h, i) => { s.ext.sel = i; while (s.ext.ebced.slots[i] !== h) s.ext.key("KeyW"); });
    const c0 = s.state.cracks; put(["ze", "ha", "ye"]); s.interact(); eq(s.state.cracks, c0 + 1, "çatlak"); eq(s.state.ebced.kandil, 2, "kandil"); eq(s.state.ebced.slots[2], "ye"); eq(s.space.doors.esikKapi.locked, true);
    put(["vav", "ti", "ye"]); s.interact(); eq(s.mode, "oyun"); ok(s.state.ebced.solved); dark(s);
    retry(s, () => { walk(s, 0, -6); walk(s, -8.6, -17.6); use(s, "vanaKolu"); });
    retry(s, () => { walk(s, 0, -22.4); eq(s.room, "sunak_havuzu"); });
    walk(s, -7, -24.5); use(s, "vana0"); eq(s.state.yansima.step, "damla"); walk(s, -7, -27.5); use(s, "vana1"); eq(s.state.yansima.step, "levha");
    if (ritual) { walk(s, 0, -32.4); blue(s); hold(s, "rituel", 4.6); ok(s.state.flags.rituel, "ritüel"); dark(s); }
    const plate = sec => { walk(s, 0, -34.4); look(s, 0, 2, -36.8); blue(s); for (let t = 0; t < sec; t += dt) { look(s, 0, 2, -36.8); s.update(dt, idle); } };
    plate(0.5); eq(s.state.yansima.step, "hizala"); dark(s);
    [[-3.9, -29], [3.9, -29], [3.4, -24.6]].forEach(([x, z], i) => { walk(s, x, z, 0.3); use(s, "sutun" + i); eq(s.mode, "sutun"); for (let n = 0; n < 900 && Math.abs(s.ext.yansima.angles[i]) > 2; n++) s.update(dt, { f: 0, s: 0, turn: s.ext.yansima.angles[i] > 0 ? -1 : 1 }); s.interact(); eq(s.mode, "oyun"); });
    run(s, 4); plate(3); eq(s.state.yansima.step, "tamam"); ok(s.state.threats.sealedWomanProximity > 20, "yakınlık yükselmedi"); dark(s);
    walk(s, 4.7, -35, 0.3); look(s, 5.6, 0.15, -35); blue(s); hold(s, "kapak", 3.6); ok(end, "2. Perde bitmedi");
    return { s, cps: [...new Set(cps)] };
  };
  const playAct3 = (st, seed, final) => {
    const s = new CM.Sim(3, copy(st), seed); let end = null; s.on("ending", e => end = e); const k = s.state.kule, X = [-3, 0, 3];
    s.radio.on = true; s.radio.tune(88.4 - s.state.freq);
    // Yön yalnız radyodan bulunur: gerçek kapıda sinyal temizdir.
    let right = -1; retry(s, () => { for (let i = 0; i < 3 && right < 0; i++) { walk(s, X[i], 3); run(s, 0.4); if (s.radio.signal > 0.55) right = i; } }); eq(right, k.dogru, "radyo yanlış kapıyı gösterdi");
    const wrong = (right + 1) % 3; if (final === "break") { s.useDoor("kapi" + wrong); eq(s.space.doors["kapi" + wrong].open, false); settle(s); }
    s.radio.on = false; retry(s, () => { walk(s, X[right], 3); s.useDoor("kapi" + right); }); ok(k.acik); eq(s.kara.present, false);
    walk(s, X[right], 0.6);
    if (final === "cycle") { s.lamp.on = true; s.lamp.blue = false; for (let t = 0; t < 60 && k.gate < 1; t += dt) { settle(s); look(s, s.ext.watcher.x, 1.5, s.ext.watcher.z); if (!s.ext.watcher.awake) { s.ext.watcher.core.wake = 1; s.ext.watcher.core.state = "takip"; } s.update(dt, idle); } eq(s.space.doors.parmaklik.open, false, "parmaklık"); dark(s); settle(s); retry(s, () => { walk(s, -5.7, -9.4); hold(s, "krank", 6); }); eq(s.space.doors.parmaklik.open, true, "çıkrık"); }
    dark(s); retry(s, () => walk(s, 0, -13.4)); run(s, 0.2); eq(s.room, "cifte_muhur"); eq(s.ext.phase, "bakis");
    goUse(s, "sunakOku", 0, -19.4); ok(s.state.flags.sunakOkundu);
    if (final === "renew") { walk(s, -4.1, -20.3); hold(s, "birakNazar", 3); }
    if (final === "break") { walk(s, 3.8, -20.3); hold(s, "halka", 5.6); }
    if (final === "cycle") {
      walk(s, 0, -26.4); s.lamp.on = s.lamp.blue = true;
      for (let t = 0; t < 90 && !s.ext.mirrorReady(); t += dt) { look(s, 0, 1.6, -27.3); s.update(dt, idle); }
      ok(s.state.ending.blueFlameDepleted, "alev bitmedi"); ok(s.state.sanity < 20, "akıl " + s.state.sanity); s.lamp.toggle(); eq(s.lamp.lit, false); hold(s, "ayna", 4.6);
    }
    ok(end, final + " tetiklenmedi"); eq(end.id, final); return s;
  };
  const st1 = seed => { let out; play(seed, s => out = s.state); return out; };
  test("Perde 1 -> 2 -> 3 zinciri: üç final de oynanarak bitirilir (3 tohum)", () => {
    const out = [];
    for (const seed of [11, 22, 33]) {
      const a = CM.transition(st1(seed * 7), 2), r2 = playAct2(a, seed, true); ok(r2.cps.includes("sarnic_esigi") && r2.cps.includes("sunak_havuzu"), J(r2.cps));
      const b = CM.transition(r2.s.state, 3); eq(b.flags.rituel, true); eq(b.items.foto, true);
      for (const f of ["renew", "break", "cycle"]) { const s = playAct3(b, seed, f); out.push(`${f}:${Math.round(s.state.stats.time)}sn/${s.state.stats.captures}y`); }
    }
    return out.join(" ");
  });
  test("Ritüel görülmediyse halka dönmez, ötekiler açıktır", () => {
    const b = CM.transition(playAct2(CM.stateForAct(2, { acts: {} }), 5, false).s.state, 3); let err = ""; try { playAct3(b, 5, "break"); } catch (e) { err = e.message; } ok(/tetiklenmedi/.test(err), err); playAct3(b, 5, "renew"); playAct3(b, 5, "cycle");
  });
  test("Finalden sonra checkpoint seçimden önceye döner", () => {
    const st = CM.stateForAct(3, { acts: {} }); st.room = "cifte_muhur"; const v = CM.saveFromState(st); v.endingFlags = { nazarOffered: true, ritualReversed: false, blueFlameDepleted: true, endingReached: "cycle" };
    const b = CM.stateFromSave(v); eq(b.ending.endingReached, null); eq(b.ending.blueFlameDepleted, false); eq(b.flags.alevTukendi, false); eq(b.room, "cifte_muhur");
  });
  TK.render();
})();
