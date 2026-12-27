// Geliştirici aracı: gerçek arayüz ve tuşlarla oyunu süren bot. Oyuna dahil değildir.
window.BOT = (() => {
  const U = CM.U, g = CM.game, dt = 1 / 30;
  let n = 0;
  const S = () => g.sim;
  const tick = () => { if (g.mode === "oyun") { S().update(dt, g.input(dt)); if (g.mode === "oyun") g.ui.update(S(), dt); } if (++n % 15 === 0) g.view.update(S(), dt, false); };
  const key = c => { g.key({ code: c, repeat: false, preventDefault() {} }); g.keys[c] = false; };
  const wait = s => { for (let t = 0; t < s; t += dt) tick(); };
  const look = (x, y, z) => { const s = S(), e = U.lerp(1.62, .98, s.crouch), dx = x - s.pos.x, dz = z - s.pos.z; s.yaw = Math.atan2(-dx, -dz); s.pitch = Math.atan2(y - e, Math.hypot(dx, dz)); };
  const straight = (x, z) => { for (let i = 0; i < 700 && U.dist(S().pos.x, S().pos.z, x, z) > .25; i++) { look(x, 1.6, z); g.keys.KeyW = true; tick(); if (g.mode !== "oyun") throw Error("mod " + g.mode); } g.keys.KeyW = false; };
  const go = (x, z) => {
    const s = S(); for (const i in s.space.doors) { const d = s.space.doors[i]; if (d.def.lock && s.state.items[d.def.lock]) d.locked = false; }
    const p = s.space.path(s.pos.x, s.pos.z, x, z); if (!p) throw Error("yol yok " + x + "," + z);
    for (const q of p) { for (const i in s.space.doors) { const d = s.space.doors[i]; if (!d.open && U.dist(q.x, q.z, d.def.x, d.def.z) < 1) { look(d.def.x, 1.2, d.def.z); tick(); s.useDoor(i); } } if (U.dist(s.pos.x, s.pos.z, x, z) < .4) return; straight(q.x, q.z); }
  };
  const use = id => { const it = S().level.interactables.find(i => i.id === id); look(it.x, it.y, it.z); tick(); if (!S().target || S().target.id !== id) throw Error("hedef " + id + " yerine " + (S().target && S().target.id)); key("KeyE"); };
  return { tick, key, wait, look, straight, go, use, S };
})();
