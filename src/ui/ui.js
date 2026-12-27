// HUD ve tam ekran paneller. Oyun durumunu yalnız okur; eylemler geri çağrılarla main.js'e gider.
(function () {
  const C = CM.CONFIG, U = CM.U, $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const keyText = s => { const f = document.createDocumentFragment(); s.split(/(\[[^\]]+\])/).forEach(p => p[0] === "[" ? f.append(el("kbd", "", p.slice(1, -1))) : f.append(p)); return f; };
  // Zayıf sinyalde harfler düşer
  const garble = (t, c) => c === undefined || c > 0.86 ? t : [...t].map(h => /\S/.test(h) && Math.random() > c * 1.05 ? "·" : h).join("");

  const KEYS = [["W A S D", "Yürü"], ["Shift", "Koş (gürültülü)"], ["C", "Çömel (sessiz)"], ["E", "Etkileşim"], ["F", "Lamba"], ["Q", "Mavi alev"], ["R", "Radyo"], ["Tekerlek, Z X", "Frekans"], ["Boşluk", "Dolapta nefesini tut"], ["1 2 3", "Kapıdaki sese cevap"], ["E (basılı)", "Çıkrık, sunak ve kapak"], ["J", "Günlük"], ["Esc", "Duraklat"]];

  class UI {
    constructor() {
      this.screen = $("ekran"); this.subs = []; this.timers = {}; this.maskT = 0; this.needle = 0; this.lastObj = "";
    }
    hud(on) { $("hud").hidden = !on; }
    reset() { this.subs.forEach(s => s.p.remove()); this.subs = []; this.lastObj = ""; this.maskT = 0; $("secim").hidden = true; $("kadran").hidden = true; ["ipucu", "bildirim", "hedef", "ortu"].forEach(i => $(i).classList.remove("var")); }

    // --- olaylar ---
    on(name, d) {
      if (name === "sub") this.sub(d);
      else if (name === "tip") this.flash("ipucu", keyText(d), 7);
      else if (name === "toast") this.flash("bildirim", d, 3.5);
      else if (name === "room" && d.first) this.flash("bildirim", d.ad, 3);
      else if (name === "crack") { const n = $("nazar"); n.classList.remove("sarsil"); void n.getBoundingClientRect(); n.classList.add("sarsil"); }
      else if (name === "choice") this.choice(d.opts ? d : null);
      else if (name === "clockMode") $("kadran").hidden = d !== true;
      else if (name === "mask") {
        const o = $("ortu");
        if (d.phase === "warn") { o.replaceChildren(d.kind === "horn" ? "Uzakta gemi çanı" : "Şimşek"); o.classList.add("var"); }
        else if (d.phase === "start") { this.maskT = this.maskDur = d.dur; o.replaceChildren(d.kind === "horn" ? "Vapur düdüğü sesini örtüyor" : "Gök gürültüsü sesini örtüyor", el("i")); o.classList.add("var"); }
        else o.classList.remove("var");
      }
      else if (name === "sfx" && d.name === "knock" && d.x !== undefined) this.flash("ipucu", "(Kapı çalınıyor)", 2);
    }
    flash(id, content, sec) { const e = $(id); e.replaceChildren(content); e.classList.add("var"); this.timers[id] = sec; }
    sub(d) {
      const p = el("p", d.thought ? "ic" : d.voice === "mimic" ? "taklit" : ""); if (d.who) p.append(el("b", "", d.who)); p.append(garble(d.text, d.clarity));
      $("altyazi").append(p); this.subs.push({ p, t: d.dur || 4 }); if (this.subs.length > 3) this.subs.shift().p.remove();
    }
    choice(q) {
      const s = $("secim"); s.hidden = !q; if (!q) return;
      this.choiceBar = el("i"); s.replaceChildren(...q.opts.map((t, i) => { const b = el("button"); b.append(el("b", "", i + 1), t); b.onclick = () => this.onAnswer(i); return b; }), this.choiceBar);
    }

    update(sim, dt) {
      for (const id in this.timers) if ((this.timers[id] -= dt) <= 0) { $(id).classList.remove("var"); delete this.timers[id]; }
      this.subs = this.subs.filter(s => { s.t -= dt; if (s.t <= 0) s.p.remove(); return s.t > 0; });
      const o = sim.objective(); if (o.text !== this.lastObj) { this.lastObj = o.text; this.flash("hedef", o.text, 9); }
      if (this.maskT > 0) { this.maskT -= dt; const i = $("ortu").querySelector("i"); if (i) i.style.transform = `scaleX(${Math.max(0, this.maskT / this.maskDur)})`; }

      const t = sim.target, lbl = sim.hidden ? "Dolaptan çık" : t ? t.label : "", key = lbl; $("nisan").className = t ? "var" : "";
      if (key !== this.lastLbl) { this.lastLbl = key; $("etkilesim").replaceChildren(...(lbl ? [el("kbd", "", "E"), lbl] : [])); }
      if (t && t.id === "cikrik" && sim.state.winch < C.winch.need) { const e = $("etkilesim"); let b = e.querySelector("span"); if (!b) { b = el("span"); e.append(b); } b.textContent = "  %" + Math.floor(sim.state.winch / C.winch.need * 100); }

      if (t && t.it && t.it.progress) { const v = t.it.progress(sim), e = $("etkilesim"); let b = e.querySelector("i"); if (!b) { b = el("i"); e.append(b); } b.style.transform = `scaleX(${v})`; }
      const st = sim.state, it = st.items;
      $("nazar").style.visibility = it.nazar ? "" : "hidden"; $("pusula").style.visibility = it.pusula ? "" : "hidden"; $("yag").style.visibility = it.lamba ? "" : "hidden";
      document.querySelectorAll("#nazar path").forEach((p, i) => { p.style.opacity = i < st.cracks ? 1 : 0; });
      $("yag").className = sim.lamp.blue ? "mavi" : ""; $("yag").firstElementChild.style.transform = `scaleY(${st.oil / C.lamp.max})`;
      const s = $("ses"); s.className = sim.noiseLevel > 0.6 ? "yuksek" : ""; s.firstElementChild.style.transform = `scaleY(${sim.noiseLevel})`;

      $("akil").style.visibility = st.act > 1 ? "" : "hidden"; $("akil").className = st.sanity < 20 ? "yuksek" : ""; $("akil").firstElementChild.style.transform = `scaleY(${st.sanity / 100})`;
      // Pusula: hedefi gösterir, tehlikede titrer ve varlığa döner
      let tx = o.x, tz = o.z; if (sim.threat > 0.65) { const k = sim.knock || (sim.kara.present || !sim.ext ? sim.kara : sim.ext.womanOn ? sim.ext.woman : sim.ext.watcher); tx = k.x; tz = k.z; }
      const want = sim.yaw - Math.atan2(-(tx - sim.pos.x), -(tz - sim.pos.z)); this.needle += U.angDiff(this.needle, want) * (1 - Math.exp(-dt * 5));
      const jit = sim.threat > 0.3 ? (Math.random() - 0.5) * sim.threat * 50 : 0; $("ibre").setAttribute("transform", `rotate(${this.needle * 57.2958 + jit} 50 50)`);

      const r = $("radyo"); r.hidden = !sim.radio.on;
      if (sim.radio.on) { r.querySelector("b").textContent = st.freq.toFixed(1).replace(".", ","); const live = sim.radio.station, done = live && sim.radio.done[live.id]; r.querySelector("span").textContent = done ? "kayıt bitti" : live ? "sinyal var" : "parazit"; r.querySelector(".skala i").style.left = (st.freq - C.radio.min) / (C.radio.max - C.radio.min) * 100 + "%"; r.querySelector(".sinyal i").style.transform = `scaleX(${sim.radio.signal})`; }

      const n = $("nefes"); n.hidden = !sim.hidden; n.firstElementChild.style.transform = `scaleX(${sim.breath})`;
      if (sim.knock && sim.knock.asked && this.choiceBar) this.choiceBar.style.transform = `scaleX(${Math.max(0, sim.knock.left / C.knock.timer)})`;
      if (sim.mode === "saat") this.dial(sim.state.clock); else if (sim.mode !== "oyun") this.modePanel(sim.ext.panel());
    }
    dial(c) {
      const k = c.min + "|" + c.dir; if (this.dialKey === k && $("kadran").firstChild) return; this.dialKey = k;
      const h = el("span"); h.append(keyText("[A] Geri sar   [D] İleri sar   [E] Kolu çek   [S] Bırak")); $("kadran").replaceChildren(el("strong", "", U.fmtClock(c.min)), h);
    }

    modePanel(p) { const k = p.big + p.hint; if (this.dialKey === k && $("kadran").firstChild) return; this.dialKey = k; const h = el("span"); h.append(keyText(p.hint)); $("kadran").replaceChildren(el("strong", "", p.big), h); }

    // --- paneller ---
    show(cls, node) { this.screen.className = cls; this.screen.replaceChildren(node); this.screen.scrollTop = 0; const b = node.querySelector("button"); if (b) b.focus({ preventScroll: true }); }
    close() { this.screen.className = ""; this.screen.replaceChildren(); }
    btn(text, fn) { const b = el("button", "dugme", text); b.onclick = fn; return b; }

    menu(o) {
      const k = el("div", "menu-kutu"); k.append(el("h1", "", "Çifte Mühür"), el("p", "alt", "Balat'ta yanmış bir konak, kurumamış bir mürekkep, kapının ardında kardeşinin sesi. Kulaklıkla oyna."));
      if (o.canContinue) k.append(this.btn(o.continueText || "Devam et", o.onContinue)); if (o.chapters) for (const c of o.chapters) k.append(this.btn(c.ad, c.fn));
      k.append(this.btn(o.canContinue ? "Yeni oyun" : "Başla", o.onNew), this.btn("Ayarlar", o.onSettings), this.btn("Tuşlar", o.onKeys)); if (o.canContinue && o.onReset) k.append(this.btn("Kaydı sıfırla", o.onReset));
      const F = CM.STORY[3].epilog, done = Object.keys(F).filter(i => o.meta.finals[i]); if (done.length) k.append(el("p", "durum", `Görülen finaller (${done.length} / 3): ` + done.map(i => F[i].ad).join(", "))); this.show("menu", k);
    }
    confirm(text, yes, onYes, onNo) { const k = el("div", "kutu"); k.append(el("h2", "", text), this.btn(yes, onYes), this.btn("Vazgeç", onNo)); this.show("perde", k); }
    pause(o) { const k = el("div", "kutu"); k.append(el("h2", "", "Duraklatıldı"), el("p", "", o.objective), el("br"), this.btn("Devam et", o.onResume), this.btn("Günlük", o.onJournal), ...(o.onCheckpoint ? [this.btn("Son Checkpoint'e Dön", o.onCheckpoint)] : []), this.btn("Ayarlar", o.onSettings), this.btn("Tuşlar", o.onKeys), this.btn("Ana menü", o.onMenu), ...(o.onReset ? [this.btn("Kaydı sıfırla", o.onReset)] : [])); this.show("perde", k); }
    keys(back) { const k = el("div", "kutu"), g = el("div", "tuslar"); for (const [a, b] of KEYS) { const c = el("span"); c.append(el("kbd", "", a)); g.append(c, el("span", "", b)); } k.append(el("h2", "", "Tuşlar"), g, this.btn("Geri", back)); this.show("perde", k); }
    settings(s, change, back) {
      const k = el("div", "kutu"), g = el("div", "ayar");
      const row = (label, input, id) => { const l = el("label", "", label); l.htmlFor = input.id = id; g.append(l, input); };
      const q = el("select"); for (const id in C.quality) { const op = el("option", "", C.quality[id].ad); op.value = id; op.selected = id === s.quality; q.append(op); } q.onchange = () => change("quality", q.value); row("Görüntü kalitesi", q, "a-kalite");
      const range = (label, key, a, b) => { const r = el("input"); r.type = "range"; r.min = a; r.max = b; r.step = 0.05; r.value = s[key]; r.oninput = () => change(key, +r.value); row(label, r, "a-" + key); };
      range("Ses", "volume", 0, 1); range("Fare hassasiyeti", "sens", 0.2, 2.5); range("Parlaklık", "bright", 0.6, 2.2);
      const c = el("input"); c.type = "checkbox"; c.checked = s.calm; c.onchange = () => change("calm", c.checked); row("Sarsıntı ve parlamayı azalt", c, "a-calm");
      k.append(el("h2", "", "Ayarlar"), g, this.btn("Geri", back)); this.show("perde", k);
    }
    doc(d, close) { const k = el("div", "belge" + (d.tur === "Mavi alevde" ? " mavi" : "")), dip = el("div", "dip"), b = el("button", "", "Kapat (E)"); b.onclick = close; dip.append(el("span", "", d.tur), b); k.append(el("h2", "", d.baslik), el("pre", "", d.metin), dip); this.show("perde", k); }
    journal(sim, close, sel) {
      const docs = sim.state.docs, k = el("div", "gunluk"), nav = el("nav"), art = el("article"), list = [["hedef", "Şimdi"], ...docs.map(id => [id, sim.story.docs[id].baslik]).reverse()]; sel = sel || "hedef";
      for (const [id, t] of list) { const b = el("button", id === sel ? "secili" : "", t); b.onclick = () => this.journal(sim, close, id); nav.append(b); }
      const d = sim.story.docs[sel]; art.append(el("h2", "", d ? d.baslik : "Şimdi"), el("pre", "", d ? d.metin : sim.objective().text + `\n\nNazar: ${sim.state.cracks} çatlak (en çok ${C.nazar.max})\nLamba yağı: %${Math.round(sim.state.oil)}` + (sim.state.act > 1 ? `\nAkıl: %${Math.round(sim.state.sanity)}` : "")));
      nav.append(el("br"), Object.assign(el("button", "", "Kapat (J)"), { onclick: close })); k.append(nav, art); this.show("perde", k);
      const cur = nav.querySelector(".secili"); if (cur) cur.focus({ preventScroll: true });
    }
    story(lines, next, label = "Devam (E)") { const k = el("div", "anlati"); lines.forEach((t, i) => { const p = el("p", "", t); p.style.animationDelay = i * 1.7 + "s"; k.append(p); }); const p = el("p", "sonra"); p.style.animationDelay = "1s"; const b = this.btn(label, next); p.append(b); k.append(p); this.show("kara", k); }
    collapse(back) { const k = el("div", "anlati"); for (const t of ["Beşinci çatlak boncuğu ortadan ikiye ayırdı.", "Bir an için kendi sesini kapının öteki tarafından duydun."]) k.append(el("p", "", t)); k.append(this.btn("Son eşiğe dön", back)); this.show("kara", k); }
    stats(e) {
      const g = el("div", "istatistik"), s = e.state, m = Math.floor(s.stats.time / 60), sn = String(Math.floor(s.stats.time % 60)).padStart(2, "0"), own = CM.STORY[s.act].ownDocs || Object.keys(CM.STORY[s.act].docs), rows = [["Toplam süre", `${m}:${sn}`], ["Yakalanma", s.stats.captures], ["Nazardaki çatlak", s.cracks]];
      if (s.act === 1) rows.push(["Yanlış çekilen kol", s.clock.fails]); else rows.push(["Akıl", "%" + Math.round(s.sanity)]);
      if (s.act === 2) rows.push(["Yanlış basılan mühür", s.ebced.fails], ["Defne'nin ritüeli", s.flags.rituel ? "Görüldü" : "Görülmedi"]);
      rows.push(["Okunan belge", `${s.docs.filter(d => own.includes(d)).length} / ${own.length}`], ["“Kara” ile savuşturma", s.flags.karaCevap || 0], ["Yanık fotoğraf", s.items.foto ? "Yanında" : "Geride kaldı"]);
      for (const [a, b] of rows) g.append(el("span", "", a), el("span", "", b)); return g;
    }
    actEnd(e, onMenu, onNext) {
      const k = el("div", "anlati"), h = el("p", "", `${e.act}. Perde bitti`); h.style.fontSize = "38px"; k.append(h, this.stats(e));
      if (onNext) k.append(this.btn(`${e.act + 1}. Perde'ye geç`, onNext)); k.append(this.btn("Ana menü", onMenu)); this.show("kara", k);
    }
    // Epilog iki sayfadır: metin, sonra final adı ve seçenekler. Dönen step() önce metni tamamlar, sonra sayfayı çevirir; bitince true verir.
    epilogue(id, e, o) {
      const F = CM.STORY[3].epilog, s = F[id], k = el("div", "epilog"), txt = el("div", "epilog-metin"), end = el("div", "epilog-son"); let page = 0;
      s.metin.forEach((t, i) => { const p = el("p", "", t); p.style.animationDelay = 1 + i * 4.2 + "s"; txt.append(p); });
      const total = (1 + s.metin.length * 4.2) * 1000, t0 = performance.now(), bar = el("ul", "finaller");
      for (const i in F) bar.append(el("li", i === id ? "simdi" : o.meta.finals[i] ? "var" : "", o.meta.finals[i] || i === id ? F[i].ad : "Görülmemiş final"));
      end.append(el("h2", "", s.ad), el("p", "epilog-alt", s.alt), this.stats(e), bar, this.btn("Karardan önceye dön", o.onBack), this.btn("Ana menü", o.onMenu)); end.hidden = true;
      const step = () => {
        if (page === 0 && performance.now() - t0 < total) { page = 1; k.classList.add("hepsi"); return false; }
        page = 2; txt.hidden = true; end.hidden = false; end.querySelector("button").focus({ preventScroll: true }); return true;
      };
      const next = el("p", "sonra"); next.append(this.btn("Devam (E)", () => o.onStep())); txt.append(next); k.append(CM.Epilogue.canvas(id), txt, end);
      this.screen.className = "kara"; this.screen.replaceChildren(k); return step;
    }
    error(text) { const k = el("div", "kutu"); k.append(el("h2", "", "Oyun açılamadı"), el("p", "", text)); this.show("kara", k); }
  }
  CM.UI = UI;
})();
