// Kalıcı kayıt şeması. save.js'ten sonra yüklenir ve CM.Save.checkpoint'i yeni anahtara taşır.
// Zorunlu alanlar oyunun okunabilir özetidir. `runtime` isteğe bağlıdır: kapılar ve kadran gibi
// ayrıntıları taşır; yoksa ya da bozuksa oyun zorunlu alanlardan yeniden kurulur.
(function () {
  const SAVE_KEY = "istanbul_horror_save_v1", LEGACY_KEY = "muhur.checkpoint.v1", VERSION = 1;
  const CHECKPOINTS = { antre: 1, muvakkithane: 1, sarnic_esigi: 2, sunak_havuzu: 2, cifte_muhur: 3 };
  const FIRST = { 1: "antre", 2: "sarnic_esigi", 3: "cifte_muhur" };
  const ROOM_CP = {
    sokak: "antre", antre: "antre", mutfak: "antre", arsiv: "antre", taslik: "antre", muvakkithane: "muvakkithane", kuyu: "muvakkithane",
    sahanlik: "sarnic_esigi", cinili_nis: "sarnic_esigi", sarnic_esigi: "sarnic_esigi", sunak_havuzu: "sunak_havuzu",
    kule: "cifte_muhur", disli: "cifte_muhur", cifte_muhur: "cifte_muhur"
  };
  const ENDINGS = ["renew", "break", "cycle"];

  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  const obj = v => isObj(v) ? v : {};
  const num = (v, d, a, b) => typeof v === "number" && isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
  const bool = (v, d) => typeof v === "boolean" ? v : d;
  const strs = v => Array.isArray(v) ? [...new Set(v.filter(s => typeof s === "string"))] : [];
  const clone = v => JSON.parse(JSON.stringify(v));

  const defaultSave = () => ({
    version: VERSION, act: 1, checkpointId: "antre",
    player: { lanternOil: CM.CONFIG.lamp.start, sanity: 100, nazarCracks: 0, radioFreq: CM.CONFIG.radio.start, inventory: [] },
    puzzles: { fireClockSolved: false, ebcedSolved: false, reflectionSolved: false },
    clues: { defneRitualSeen: false, archiveLogs: [] },
    threats: { karakoncolosAlert: 0, cisternWatcherAwake: false, sealedWomanProximity: 0 },
    endingFlags: { nazarOffered: false, ritualReversed: false, blueFlameDepleted: false, endingReached: null }
  });

  // Ham girdi ne olursa olsun geçerli bir kayıt döndürür: metin, null, eksik alan, yanlış tür, eski sürüm.
  function migrateSave(raw) {
    let r = raw;
    if (typeof r === "string") { try { r = JSON.parse(r); } catch (e) { r = null; } }
    if (!isObj(r)) return defaultSave();
    // Sürüm 0: 1. Perde prototipinin "muhur.checkpoint.v1" biçimi (ham Sim.state)
    if (r.v === 1 && typeof r.room === "string" && !r.player) { try { r = saveFromState(fillState(clone(r))); } catch (e) { return defaultSave(); } }

    const d = defaultSave(), p = obj(r.player), z = obj(r.puzzles), c = obj(r.clues), t = obj(r.threats), e = obj(r.endingFlags);
    const cpOk = Object.prototype.hasOwnProperty.call(CHECKPOINTS, r.checkpointId);
    const act = [1, 2, 3].includes(r.act) ? r.act : cpOk ? CHECKPOINTS[r.checkpointId] : 1;
    const out = {
      version: VERSION, act,
      checkpointId: cpOk && CHECKPOINTS[r.checkpointId] === act ? r.checkpointId : FIRST[act],
      player: {
        lanternOil: num(p.lanternOil, d.player.lanternOil, 0, CM.CONFIG.lamp.max), sanity: num(p.sanity, 100, 0, 100),
        nazarCracks: Math.round(num(p.nazarCracks, 0, 0, CM.CONFIG.nazar.max - 1)),
        radioFreq: num(p.radioFreq, d.player.radioFreq, CM.CONFIG.radio.min, CM.CONFIG.radio.max), inventory: strs(p.inventory)
      },
      // İleri perdede olmak, önceki bulmacaların çözüldüğü anlamına gelir.
      puzzles: { fireClockSolved: bool(z.fireClockSolved, act > 1), ebcedSolved: bool(z.ebcedSolved, act > 2), reflectionSolved: bool(z.reflectionSolved, act > 2) },
      clues: { defneRitualSeen: bool(c.defneRitualSeen, false), archiveLogs: strs(c.archiveLogs) },
      threats: { karakoncolosAlert: num(t.karakoncolosAlert, 0, 0, 100), cisternWatcherAwake: bool(t.cisternWatcherAwake, false), sealedWomanProximity: num(t.sealedWomanProximity, 0, 0, 100) },
      endingFlags: { nazarOffered: bool(e.nazarOffered, false), ritualReversed: bool(e.ritualReversed, false), blueFlameDepleted: bool(e.blueFlameDepleted, false), endingReached: ENDINGS.includes(e.endingReached) ? e.endingReached : null }
    };
    const rt = r.runtime;
    if (isObj(rt) && rt.v === 1 && rt.act === act && CM.LEVELS[act] && CM.LEVELS[act].rooms[rt.room] && isObj(rt.items) && isObj(rt.flags) && isObj(rt.clock) && isObj(rt.doors) && Array.isArray(rt.docs)) out.runtime = fillState(clone(rt));
    return out;
  }

  // 1. Perde durumuna yeni blokları ekler; var olan değerlere dokunmaz.
  function fillState(st) {
    const def = (k, v) => { st[k] = isObj(v) ? Object.assign({}, v, obj(st[k])) : st[k] === undefined || st[k] === null ? v : st[k]; };
    def("sanity", 100);
    def("stats", { time: 0, captures: 0 });
    def("clock", CM.FireClock.fresh());
    def("ebced", { slots: [null, null, null], kandil: 3, solved: false, fails: 0 });
    def("yansima", { step: "damla", angles: [40, -65, 120], hold: 0, murk: 0, glow: 0 });
    def("kule", { dogru: -1, denenen: [], acik: false, gate: 0 });
    def("threats", { karakoncolosAlert: 0, cisternWatcherAwake: false, sealedWomanProximity: 0 });
    def("ending", { nazarOffered: false, ritualReversed: false, blueFlameDepleted: false, endingReached: null });
    return st;
  }

  const freshState = act => fillState({
    v: 1, act, room: CM.LEVELS[act].start, flags: {}, items: {}, docs: [],
    oil: CM.CONFIG.lamp.start, cracks: 0, freq: CM.CONFIG.radio.start, winch: 0, doors: {}
  });

  function saveFromState(st) {
    return {
      version: VERSION, act: st.act, checkpointId: ROOM_CP[st.room] || FIRST[st.act],
      player: { lanternOil: st.oil, sanity: st.sanity, nazarCracks: st.cracks, radioFreq: st.freq, inventory: Object.keys(st.items).filter(k => st.items[k]) },
      puzzles: { fireClockSolved: st.clock.solved, ebcedSolved: st.ebced.solved, reflectionSolved: st.yansima.step === "tamam" },
      clues: { defneRitualSeen: !!st.flags.rituel, archiveLogs: st.docs.slice() },
      threats: Object.assign({}, st.threats), endingFlags: Object.assign({}, st.ending), runtime: clone(st)
    };
  }

  const KIT = ["zarf", "lamba", "radyo", "pusula", "nazar"];
  // Kayıttan çalışır bir Sim.state üretir. Zorunlu alanlar runtime ile çelişirse zorunlu alanlar kazanır.
  function stateFromSave(raw) {
    const s = migrateSave(raw), p = s.player, st = s.runtime ? clone(s.runtime) : freshState(s.act);
    if (!s.runtime) {
      const cp = s.checkpointId, give = (...ids) => ids.forEach(i => { if (!p.inventory.includes(i)) p.inventory.push(i); });
      if (s.act === 1 && cp === "antre") st.room = p.inventory.includes("sokakAnahtari") ? "antre" : "sokak";
      if (s.act === 1 && cp === "muvakkithane") {
        st.room = "muvakkithane"; give(...KIT, "sokakAnahtari", "muvAnahtari");
        Object.assign(st.flags, { girdi: true, arsivGirildi: true, muvGirildi: true, taklit1: true, ilkYoklama: true, karaAktif: true });
        st.doors = { sokakKapi: { open: false, locked: false }, muvKapi: { open: true, locked: false } };
        s.clues.archiveLogs = strs(s.clues.archiveLogs.concat("zarf", "kayit1", "kupur", "defter"));
      }
      if (s.act > 1 && !p.inventory.length) give(...KIT);
      if (s.act > 1) give("lamba", "radyo", "pusula");
      if (s.act === 2) {
        st.room = cp === "sunak_havuzu" ? "sunak_havuzu" : s.puzzles.ebcedSolved ? "sarnic_esigi" : "sahanlik";
        if (st.room !== "sahanlik") s.puzzles.ebcedSolved = true;
      }
      if (s.act === 3) st.room = "kule";
    }
    // Tutarsız kayıt onarımı: konağa girildiyse zarf ve içindekiler alınmış olmalıdır.
    if (s.act === 1 && (st.flags.girdi || !["sokak", "antre"].includes(st.room))) ["zarf", "sokakAnahtari", "pusula", "nazar"].forEach(i => { if (!p.inventory.includes(i)) p.inventory.push(i); });
    st.items = {}; p.inventory.forEach(i => { st.items[i] = true; });
    st.oil = p.lanternOil; st.sanity = p.sanity; st.cracks = p.nazarCracks; st.freq = p.radioFreq;
    st.docs = s.clues.archiveLogs.filter(id => CM.STORY[s.act].docs[id]); st.flags.rituel = s.clues.defneRitualSeen; st.threats = Object.assign({}, s.threats);
    st.clock.solved = s.puzzles.fireClockSolved;
    if (st.clock.solved && s.act === 1) { st.items.yanginSaati = true; st.doors.kuyuKapi = { open: true, locked: false }; }
    st.ebced.solved = s.puzzles.ebcedSolved;
    if (st.ebced.solved) { st.ebced.slots = ["vav", "ti", "ye"]; st.items.ebcedMuhru = true; if (s.act === 2 && !st.doors.esikKapi) st.doors.esikKapi = { open: true, locked: false }; }
    if (s.puzzles.reflectionSolved) st.yansima.step = "tamam"; else if (st.yansima.step === "tamam") st.yansima.step = "damla";
    // Ulaşılmış bir final checkpoint'i bitirmez: "Son Checkpoint'e Dön" seçimden önceye götürür.
    if (s.endingFlags.endingReached) { st.ending = { nazarOffered: false, ritualReversed: false, blueFlameDepleted: false, endingReached: null }; st.flags.alevTukendi = false; st.oil = Math.max(st.oil, 45); st.sanity = Math.max(st.sanity, 55); }
    else { st.ending = Object.assign({}, s.endingFlags, { nazarOffered: false, ritualReversed: false }); st.flags.alevTukendi = st.ending.blueFlameDepleted; }
    return st;
  }

  // Perde geçişi: eşya, belge, nazar ve seçimler taşınır; mekâna ait bayraklar taşınmaz.
  function transition(prev, act) {
    const old = fillState(clone(prev)), st = freshState(act);
    for (const k of ["items", "docs", "cracks", "freq", "clock", "ebced", "yansima", "stats", "sanity"]) st[k] = old[k];
    KIT.forEach(i => { st.items[i] = true; });
    st.cracks = Math.min(st.cracks, CM.CONFIG.nazar.collapseTo);
    st.oil = Math.max(old.oil, 45); st.sanity = Math.max(st.sanity, act === 2 ? 70 : 55);
    st.flags = { karaCevap: old.flags.karaCevap || 0, saklandi: !!old.flags.saklandi, rituel: !!old.flags.rituel };
    if (act >= 2) st.clock.solved = true;
    if (act >= 3) { st.ebced.solved = true; st.yansima.step = "tamam"; }
    return st;
  }

  // Menüden doğrudan bir perdeye başlamak için; önceki perdenin özetini kullanır.
  function stateForAct(act, meta) {
    const st = freshState(act - 1), a1 = obj(meta.acts[1]), a2 = obj(meta.acts[2]);
    KIT.forEach(i => { st.items[i] = true; });
    if (a1.foto || a2.foto) st.items.foto = true;
    st.cracks = num((act === 3 ? a2 : a1).cracks, 0, 0, 4); st.flags = { karaCevap: a1.karaCevap || 0, rituel: act === 3 && !!a2.rituel };
    st.docs = strs(["zarf", "defter"].concat(st.items.foto ? "foto" : [], st.flags.rituel ? "rituel" : []));
    return transition(st, act);
  }

  const mem = {};
  const read = k => { let s = null; try { s = localStorage.getItem(k); } catch (e) { /* bellek modu */ } return s || mem[k] || null; };
  const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const drop = k => { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* bellek modu */ } };

  const store = {
    raw: () => read(SAVE_KEY) || read(LEGACY_KEY),
    exists: () => !!store.raw(),
    load: () => migrateSave(store.raw()),
    save: s => write(SAVE_KEY, JSON.stringify(migrateSave(s))),
    reset() { drop(SAVE_KEY); drop(LEGACY_KEY); }
  };

  // main.js'in kullandığı eski arayüz aynen korunur: Sim.state alır, Sim.state verir.
  CM.Save.checkpoint = {
    get: () => store.exists() ? stateFromSave(store.raw()) : null,
    set: st => store.save(saveFromState(st)),
    clear: store.reset,
    markEnding(id, flags) { const s = store.load(); s.endingFlags = Object.assign({}, s.endingFlags, flags, { endingReached: id }); store.save(s); },
    endingReached: () => store.exists() ? store.load().endingFlags.endingReached : null
  };

  Object.assign(CM, { SAVE_KEY, SAVE_VERSION: VERSION, defaultSave, migrateSave, fillState, freshState, saveFromState, stateFromSave, transition, stateForAct, store });
})();
