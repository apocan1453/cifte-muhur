// localStorage sarmalayıcı. Depolama kapalıysa bellekte tutar.
(function () {
  const mem = {};
  const KEY = { checkpoint: "muhur.checkpoint.v1", meta: "muhur.meta.v1", settings: "muhur.ayar.v1" };

  const read = k => {
    try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; }
    catch (e) { return mem[k] ? JSON.parse(mem[k]) : null; }
  };
  const write = (k, v) => {
    const s = JSON.stringify(v);
    mem[k] = s;
    try { localStorage.setItem(k, s); return true; } catch (e) { return false; }
  };

  CM.Save = {
    checkpoint: {
      get() { const s = read(KEY.checkpoint); return s && s.v === 1 ? s : null; },
      set: s => write(KEY.checkpoint, s),
      clear() { delete mem[KEY.checkpoint]; try { localStorage.removeItem(KEY.checkpoint); } catch (e) { /* bellek modu */ } }
    },
    meta: {
      get: () => Object.assign({ acts: {}, finals: { renew: false, break: false, cycle: false } }, read(KEY.meta) || {}),
      update(fn) { const m = this.get(); fn(m); write(KEY.meta, m); return m; }
    },
    settings: {
      get: () => Object.assign({ quality: "orta", volume: 0.8, sens: 1, bright: 1, calm: false }, read(KEY.settings) || {}),
      set: s => write(KEY.settings, s)
    }
  };
})();
