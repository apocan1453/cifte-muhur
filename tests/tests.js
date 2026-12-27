// Mantık testleri: Three.js ve DOM olmadan çalışır. Sonuç: window.TEST_SONUC
(function () {
  const C = CM.CONFIG, U = CM.U, res = [];
  const ok = (v, m) => { if (!v) throw new Error(m || "beklenen sağlanmadı"); };
  const eq = (a, b, m) => ok(a === b, (m || "") + ` beklenen ${b}, gelen ${a}`);
  const test = (ad, fn) => { try { const n = fn(); res.push({ ad, ok: true, not: n || "" }); } catch (e) { res.push({ ad, ok: false, not: e.stack || e.message }); } };
  const idle = { f: 0, s: 0 };
  const run = (s, sec, input = idle) => { for (let t = 0; t < sec && !s.over; t += 1 / 30) s.update(1 / 30, input); };

  // Oyuncu gibi yürüyen bot: yol bulur, kapı açar, yüzünü hedefe döner.
  const look = (s, x, y, z) => {
    const eye = U.lerp(C.player.eye, C.player.eyeCrouch, s.crouch), dx = x - s.pos.x, dz = z - s.pos.z;
    s.yaw = Math.atan2(-dx, -dz); s.pitch = Math.atan2(y - eye, Math.hypot(dx, dz));
  };
  const straight = (s, x, z, near = 0.25, extra = {}) => {
    for (let i = 0; i < 900; i++) {
      if (s.over) return;
      if (U.dist(s.pos.x, s.pos.z, x, z) < near) return;
      if (s.stun <= 0) look(s, x, 1.6, z);
      s.update(1 / 30, Object.assign({ f: 1, s: 0 }, extra));
    }
    throw new Error(`ulaşılamadı ${x},${z}; konum ${s.pos.x.toFixed(2)},${s.pos.z.toFixed(2)}`);
  };
  const walk = (s, x, z, near = 0.4) => {
    // Anahtarı olan kapı yol bulmada açık sayılır.
    for (const id in s.space.doors) { const d = s.space.doors[id]; if (d.def.lock && s.state.items[d.def.lock]) d.locked = false; }
    const p = s.space.path(s.pos.x, s.pos.z, x, z);
    ok(p, `yol yok: ${x},${z}`);
    for (const n of p) {
      for (const id in s.space.doors) { const d = s.space.doors[id]; if (!d.open && U.dist(n.x, n.z, d.def.x, d.def.z) < 1) s.useDoor(id); }
      if (U.dist(s.pos.x, s.pos.z, x, z) < near) return;
      straight(s, n.x, n.z);
    }
  };
  const use = (s, id) => {
    const it = s.level.interactables.find(i => i.id === id);
    look(s, it.x, it.y, it.z); s.update(1 / 30, idle);
    ok(s.target && s.target.id === id, `hedef ${id} olmalıydı, gelen ${s.target && s.target.id} (konum ${s.pos.x.toFixed(2)},${s.pos.z.toFixed(2)})`);
    s.interact();
  };
  const goUse = (s, id, x, z) => { walk(s, x, z); use(s, id); };

  // --- birim testleri ---
  test("Yangın saati: 02:15 + 47 dk = 03:02", () => { eq(U.fmtClock(C.clock.decoy), "02:15"); eq(U.fmtClock(C.clock.target), "03:02"); eq(C.clock.decoy + 47, C.clock.target); });
  test("Yangın saati: geri sararak çözülür", () => {
    const s = CM.FireClock.fresh();
    while (s.min !== C.clock.target) CM.FireClock.turn(s, -1);
    eq(CM.FireClock.pull(s), "cozuldu");
  });
  test("Yangın saati: yanlışta kadran sıfırlanmaz", () => {
    const s = CM.FireClock.fresh();
    CM.FireClock.turn(s, -60); const m = s.min;
    eq(CM.FireClock.pull(s), "vakit"); eq(s.min, m); eq(s.fails, 1);
    while (s.min !== C.clock.decoy) CM.FireClock.turn(s, -1);
    eq(CM.FireClock.pull(s), "celdirici");
    while (s.min !== C.clock.target) CM.FireClock.turn(s, 1);
    eq(CM.FireClock.pull(s), "yon"); eq(s.min, C.clock.target);
    CM.FireClock.turn(s, 12); CM.FireClock.turn(s, -12);
    eq(CM.FireClock.pull(s), "cozuldu");
  });
  test("Her odanın girişi boş ve doğru odada", () => {
    const s = new CM.Sim(1, null, 1);
    for (const id in s.level.rooms) {
      const [x, z] = s.level.rooms[id].spawn, p = { x, z };
      eq(s.space.roomAt(x, z), id); s.space.move(p, 0, 0, C.player.radius);
      ok(U.dist(p.x, p.z, x, z) < 0.01, id + " girişi bir eşyanın içinde");
    }
  });
  test("Dolap önleri boş", () => {
    const s = new CM.Sim(1, null, 1);
    for (const it of s.level.interactables.filter(i => i.id.startsWith("hide_"))) {
      let h; it.act({ hide: v => h = v });
      const p = { x: h.x, z: h.z }; s.space.move(p, 0, 0, C.player.radius);
      ok(U.dist(p.x, p.z, h.x, h.z) < 0.01, it.id);
    }
  });
  test("Gürültü penceresi erimi düşürür", () => {
    const s = new CM.Sim(1, null, 2);
    s.kara.state = "gezinme"; s.kara.x = 0; s.kara.z = 0; s.pos = { x: 0, z: 4 };
    s.amb.active = "horn"; s.noise(0, 4, C.noise.run, "step"); eq(s.kara.state, "gezinme");
    s.amb.active = null; s.noise(0, 4, C.noise.run, "step"); ok(s.kara.state !== "gezinme", "sesi duymalıydı");
  });
  test("Lamba: mavi alev daha hızlı yakar, boşalınca dipten dolar", () => {
    const s = new CM.Sim(1, null, 3); s.state.items.lamba = true; s.state.oil = 20;
    s.lamp.toggle(); run(s, 5); const y = 20 - s.state.oil; s.state.oil = 20; s.lamp.toggleBlue(); run(s, 5); const b = 20 - s.state.oil;
    ok(b > y * 5, `sarı ${y}, mavi ${b}`);
    s.state.oil = 0.1; run(s, 1); eq(s.lamp.on, false); run(s, 12); ok(s.state.oil > 4, "dolmadı");
  });
  test("Yıkıntı: mavi alevsiz geçilmez, içindeyken alev sönerse sıkışılmaz", () => {
    const s = new CM.Sim(1, null, 4); s.room = "antre"; s.pos = { x: -3.6, z: 4 }; s.yaw = Math.PI / 2;
    run(s, 3, { f: 1, s: 0 }); ok(s.pos.x > -4.2, "içinden geçti");
    Object.assign(s.state.items, { lamba: true }); s.lamp.toggleBlue(); run(s, 1.5);
    while (s.pos.x > -5) s.update(1 / 30, { f: 1, s: 0 });
    s.lamp.toggle(); run(s, 1); ok(Math.abs(s.pos.x + 5) < 0.2, "fırlatıldı");
    run(s, 2, { f: 1, s: 0 }); ok(s.pos.x < -6, "sıkıştı");
  });
  test("Kapı yoklaması: üç yol", () => {
    const mk = () => { const s = new CM.Sim(1, null, 5); s.room = "arsiv"; s.pos = { x: -8.5, z: 3 }; s.state.flags.ilkYoklama = true; s.startKnock("arsivArka"); run(s, C.knock.ask + 0.2); return s; };
    let s = mk(); s.answer(s.knock.q.opts.findIndex(o => o.ok)); eq(s.knock, null); eq(s.state.cracks, 0); ok(s.kara.away > 30);
    s = mk(); run(s, C.knock.timer + 0.5); eq(s.knock, null); eq(s.state.cracks, 0);
    s = mk(); s.answer(s.knock.q.opts.findIndex(o => o.ok === false)); eq(s.state.cracks, 1); ok(s.space.doors.arsivArka.open);
  });
  test("Doğru cevapların hepsinde 'kara' geçer, yanlışlarda geçmez", () => {
    for (const q of CM.STORY[1].sorular) { ok(/kara/i.test(q.kara), q.kara); ok(!/kara/i.test(q.diger), q.diger); }
  });
  test("Beşinci çatlak çöküş getirir, yakalanma tek başına öldürmez", () => {
    const s = new CM.Sim(1, null, 6); s.capture(); eq(s.over, false); eq(s.state.cracks, 1);
    s.state.cracks = 4; s.stun = 0; s.capture(); eq(s.over, true);
  });
  test("Kayıt, durumu aynen geri getirir", () => {
    const s = new CM.Sim(1, null, 7); s.state.clock.min = 300; s.state.items.lamba = true; s.space.doors.sokakKapi.locked = false; s.setDoor("sokakKapi", true); s.room = "antre";
    let snap; s.on("checkpoint", v => snap = v); s.checkpoint();
    const t = new CM.Sim(1, JSON.parse(JSON.stringify(snap)), 8);
    eq(t.room, "antre"); eq(t.state.clock.min, 300); eq(t.space.doors.sokakKapi.open, true);
  });

  // --- 2. ve 3. Perde kuralları ---
  test("Ebced: vav + tı + ye = 25, hata doğru sütunu silmez", () => {
    eq(CM.HARF.vav + CM.HARF.ti + CM.HARF.ye, 25);
    const e = new CM.Ebced(); e.set(0, "vav"); e.set(1, "ha"); e.set(2, "ye");
    const r = e.submit(); eq(r.ok, false); eq(e.kandil, 2); eq(e.slots[0], "vav"); eq(e.slots[1], null);
    e.set(1, "ti"); eq(e.submit().ok, true);
  });
  test("Yansıma: sıra ve hizalama", () => {
    const y = new CM.Yansima(1), m = { light: "mavi", onPlate: true };
    y.turnValve(0); eq(y.step, "damla"); y.turnValve(1); eq(y.step, "levha");
    eq(y.update(0.1, { light: "sari", onPlate: true }), "bekci");
    for (let i = 0; i < 100; i++) y.update(0.1, m);
    y.rotate(0, -40); y.rotate(1, 65); y.rotate(2, -120);
    let r = null; for (let i = 0; i < 40 && !r; i++) r = y.update(0.1, m);
    eq(r, "kadin");
  });
  test("Bekçi ışıkla uyanır, karanlıkta yatışır", () => {
    const b = new CM.Bekci(); for (let i = 0; i < 60; i++) b.update(0.1, { dist: 5, light: "sari", lit: true, gaze: true });
    eq(b.state, "takip"); for (let i = 0; i < 120; i++) b.update(0.1, { dist: 5, light: "yok", lit: false, gaze: false }); eq(b.state, "uyku");
  });
  test("Mühürlü Kadın yalnız mavi alevde ve bakılınca yaklaşır", () => {
    const k = new CM.MuhurluKadin(10); k.update(1, { blue: true, gaze: false }); eq(k.dist, 10); k.update(1, { blue: false, gaze: true }); eq(k.dist, 10); ok(k.update(1, { blue: true, gaze: true }) > 0); ok(k.dist < 10);
  });
  // --- tam perde ---
  const play = (seed, inspect) => {
    const s = new CM.Sim(1, null, seed); let end = null, cps = 0;
    s.on("actEnd", e => end = e).on("checkpoint", () => cps++);
    const settle = () => { while (s.stun > 0 && !s.over) s.update(1 / 30, idle); };
    // Yakalanma oyuncuyu taşır; adımı baştan dener.
    const step = fn => { for (let i = 0; ; i++) { const c = s.state.stats.captures; try { fn(); return; } catch (e) { if (s.over || i > 5 || c === s.state.stats.captures) throw e; settle(); } } };
    goUse(s, "zarf", 0.9, 9); walk(s, 0, 6.5); eq(s.room, "antre");
    goUse(s, "lamba", 3.6, 1.6); goUse(s, "radyo", 3.6, 6.8);
    s.radio.toggle(); s.radio.tune(88.4 - s.state.freq); run(s, 25); ok(s.state.docs.includes("kayit1"), "kayıt 1"); s.radio.toggle();
    goUse(s, "doc_kupur", 8.4, 4.4); run(s, 12); ok(s.state.flags.taklit1, "taklit");
    walk(s, -3.6, 4); s.lamp.toggleBlue(); run(s, 1.5); straight(s, -6.6, 4); s.lamp.toggleBlue(); eq(s.room, "arsiv");
    walk(s, -10.4, 3.2); use(s, "doc_defter"); use(s, "muvAnahtari"); goUse(s, "foto", -7, 6.6);
    walk(s, -8.5, 2); run(s, 8); ok(s.knock, "ilk yoklama"); run(s, C.knock.ask);
    s.answer(s.knock.q.opts.findIndex(o => o.ok)); ok(s.state.flags.karaAktif, "etkinleşmedi");
    eq(s.space.doors.arsivArka.locked, true); walk(s, -8.5, -1); look(s, -8.5, 1.2, -2); s.update(1 / 30, idle); eq(s.target.label, "Sürgüyü aç"); s.interact();
    straight(s, -8.5, -3.5); walk(s, 0, -4); step(() => { walk(s, 0, -7.4); eq(s.room, "muvakkithane"); });
    step(() => { s.radio.on = true; s.radio.tune(97.3 - s.state.freq); run(s, 40); ok(s.state.docs.includes("kayit2"), "kayıt 2"); s.radio.on = false; });
    step(() => { walk(s, 3.9, -10); s.state.oil = Math.max(s.state.oil, 20); if (!s.lamp.blue) s.lamp.toggleBlue(); run(s, 1.5); use(s, "doc_mavi_yon"); s.lamp.toggleBlue(); });
    step(() => {
      walk(s, -3.6, -10); use(s, "saat"); eq(s.mode, "saat");
      while (s.state.clock.min !== C.clock.target) s.turnClock(-1);
      s.interact(); ok(s.state.clock.solved, "saat çözülmedi");
    });
    step(() => {
      walk(s, 0, -16.6);
      for (let t = 0; t < 240 && s.state.winch < C.winch.need; t += 1 / 30) {
        look(s, 0, 1.2, -18.1); s.update(1 / 30, { f: 0, s: 0, use: s.amb.masking });
        if (s.stun > 0) throw new Error("yakalandı");
      }
      ok(s.state.winch >= C.winch.need, "çıkrık bitmedi"); use(s, "cikrik");
    });
    ok(end, "perde bitmedi"); if (inspect) inspect(s, end);
    return { sure: Math.round(s.state.stats.time), yakalanma: s.state.stats.captures, catlak: s.state.cracks, checkpoint: cps, yag: Math.round(s.state.oil) };
  };
  test("1. Perde baştan sona oynanır (12 farklı tohum)", () => {
    const out = []; for (let i = 1; i <= 12; i++) { try { out.push(play(i * 101)); } catch (e) { e.message = `tohum ${i * 101}: ` + e.message; throw e; } }
    return JSON.stringify(out);
  });
  test("Gürültülü oynayan oyuncu yakalanır", () => {
    let n = 0;
    for (let i = 1; i <= 8; i++) {
      const s = new CM.Sim(1, null, i); s.state.flags.karaAktif = true; s.state.flags.ilkYoklama = true; s.kara.away = 0; s.room = "antre"; s.pos = { x: 0, z: 3 };
      for (let t = 0; t < 90 && !s.state.stats.captures; t += 1 / 30) { s.yaw += 0.03; s.update(1 / 30, { f: 1, s: 0, run: true }); }
      n += s.state.stats.captures;
    }
    ok(n >= 6, `8 koşuda ${n} yakalanma`); return `${n}/8`;
  });
  test("Dolapta nefes tutan oyuncu genelde kurtulur", () => {
    let n = 0;
    for (let i = 1; i <= 10; i++) {
      const s = new CM.Sim(1, null, i); s.state.flags.karaAktif = true; s.state.flags.ilkYoklama = true; s.room = "antre"; s.pos = { x: -3.4, z: 6.4 }; s.kara.away = 0;
      s.update(1 / 30, idle); s.kara.x = 0; s.kara.z = 1; s.noise(-3.4, 6.4, 8, "step");
      s.level.interactables.find(v => v.id === "hide_antre").act(s);
      for (let t = 0; t < 30; t += 1 / 30) { const d = U.dist(s.kara.x, s.kara.z, s.pos.x, s.pos.z); s.update(1 / 30, { f: 0, s: 0, breath: d < 3 && (s.breath > 0.1) }); }
      n += s.state.stats.captures ? 0 : 1;
    }
    ok(n >= 7, `10 koşuda ${n} kurtuluş`); return `${n}/10`;
  });

  // tests23.js aynı araçları kullanır; sonuçları en son yüklenen dosya yazdırır.
  window.TK = { ok, eq, test, idle, run, look, straight, walk, use, goUse, play };
  TK.render = () => {
    window.TEST_SONUC = { gecen: res.filter(r => r.ok).length, toplam: res.length, hatalar: res.filter(r => !r.ok), notlar: res.filter(r => r.not && r.ok) };
    const out = document.getElementById("out"); out.replaceChildren();
    for (const r of res) { const p = document.createElement("div"); p.className = r.ok ? "ok" : "no"; p.textContent = (r.ok ? "GEÇTİ  " : "KALDI  ") + r.ad + (r.not ? "  " + r.not : ""); out.appendChild(p); }
    const h = document.createElement("h2"); h.textContent = `${TEST_SONUC.gecen} / ${TEST_SONUC.toplam} geçti`; out.appendChild(h);
  };
})();