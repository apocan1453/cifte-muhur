// Kat planı geometrisi: çarpışma, görüş hattı ve ızgara üstünde A*.
(function () {
  const T = 0.12;      // yarım duvar kalınlığı
  const CELL = 0.5;

  const segHitsBox = (ax, az, bx, bz, c) => {
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dz = bz - az;
    for (const [p, d, lo, hi] of [[ax, dx, c.x0, c.x1], [az, dz, c.z0, c.z1]]) {
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, b = (hi - p) / d;
      if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
      if (t0 > t1) return false;
    }
    return true;
  };

  class Space {
    constructor(level) {
      this.level = level;
      this.solids = [];
      for (const w of level.walls) {
        let at = w.from;
        const add = (a, b) => {
          if (b - a < 0.01) return;
          this.solids.push(w.axis === "x"
            ? { x0: a, x1: b, z0: w.at - T, z1: w.at + T, wall: true }
            : { x0: w.at - T, x1: w.at + T, z0: a, z1: b, wall: true });
        };
        // Pencereler geçirmez; yalnız kapı boşlukları açıklık bırakır.
        for (const o of w.open.filter(o => !o.window).sort((p, q) => p.c - q.c)) {
          add(at, o.c - o.w / 2); at = o.c + o.w / 2;
        }
        add(at, w.to);
      }
      const box = (p, extra) => Object.assign({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 }, extra);
      for (const p of level.props) this.solids.push(box(p, { low: !!p.low, prop: p.id }));

      this.doors = {};
      for (const d of level.doors) {
        const b = d.axis === "x" ? { x: d.x, z: d.z, w: d.w, d: 0.16 } : { x: d.x, z: d.z, w: 0.16, d: d.w };
        this.doors[d.id] = Object.assign(box(b, { door: true }), { def: d, open: false, locked: !!(d.lock || d.bolt) });
      }
      this.layers = level.layers.map(l => box(l, { layer: l.id, solid: true }));
      this.buildGrid();
    }

    blockers() {
      const out = this.solids.slice();
      for (const id in this.doors) if (!this.doors[id].open) out.push(this.doors[id]);
      for (const l of this.layers) if (l.solid) out.push(l);
      return out;
    }

    // Daireyi eksen hizalı kutulardan dışarı iterek ilerletir.
    move(p, dx, dz, r) {
      const boxes = this.blockers();
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (r * 0.5)));
      for (let i = 0; i < n; i++) {
        p.x += dx / n; p.z += dz / n;
        for (let k = 0; k < 2; k++) for (const c of boxes) {
          const qx = Math.max(c.x0, Math.min(p.x, c.x1)), qz = Math.max(c.z0, Math.min(p.z, c.z1));
          const ex = p.x - qx, ez = p.z - qz, d2 = ex * ex + ez * ez;
          if (d2 >= r * r) continue;
          if (d2 > 1e-9) {
            const d = Math.sqrt(d2);
            p.x = qx + ex / d * r; p.z = qz + ez / d * r;
          } else {
            const pushes = [[p.x - c.x0, -1, 0], [c.x1 - p.x, 1, 0], [p.z - c.z0, 0, -1], [c.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
            p.x += pushes[1] * (pushes[0] + r); p.z += pushes[2] * (pushes[0] + r);
          }
        }
      }
      return p;
    }

    clear(ax, az, bx, bz, ignore) {
      for (const c of this.solids) if (!c.low && c.prop !== ignore && segHitsBox(ax, az, bx, bz, c)) return false;
      for (const id in this.doors) {
        const d = this.doors[id];
        if (!d.open && id !== ignore && segHitsBox(ax, az, bx, bz, d)) return false;
      }
      return true;
    }

    roomAt(x, z) {
      for (const id in this.level.rooms) {
        const r = this.level.rooms[id];
        if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return id;
      }
      return null;
    }

    buildGrid() {
      const b = this.level.bounds;
      this.gw = Math.round((b.x1 - b.x0) / CELL); this.gh = Math.round((b.z1 - b.z0) / CELL);
      this.grid = new Uint8Array(this.gw * this.gh);
      const pad = 0.27;
      const fixed = this.solids.concat(this.layers);
      for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++) {
        const [x, z] = this.center(i, j);
        if (fixed.some(c => x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad)) this.grid[j * this.gw + i] = 1;
      }
    }
    center(i, j) { const b = this.level.bounds; return [b.x0 + (i + 0.5) * CELL, b.z0 + (j + 0.5) * CELL]; }
    cell(x, z) {
      const b = this.level.bounds;
      return [Math.max(0, Math.min(this.gw - 1, Math.floor((x - b.x0) / CELL))), Math.max(0, Math.min(this.gh - 1, Math.floor((z - b.z0) / CELL)))];
    }

    nearestFree(x, z, blocked) {
      const [ci, cj] = this.cell(x, z);
      let best = -1, bd = 1e9;
      for (let r = 0; r <= 4 && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (i < 0 || j < 0 || i >= this.gw || j >= this.gh || blocked(j * this.gw + i)) continue;
        const [px, pz] = this.center(i, j), d = Math.hypot(px - x, pz - z);
        if (d < bd) { bd = d; best = j * this.gw + i; }
      }
      return best;
    }

    // Kilitli kapılar geçilmez, kapalı ama kilitsiz kapılar geçilir (varlık onları açar).
    path(ax, az, bx, bz) {
      const locked = [];
      for (const id in this.doors) if (this.doors[id].locked) locked.push(this.doors[id]);
      const W = this.gw, blocked = n => {
        if (this.grid[n]) return true;
        if (!locked.length) return false;
        const [x, z] = this.center(n % W, Math.floor(n / W));
        return locked.some(c => x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3);
      };
      const s = this.nearestFree(ax, az, blocked), g = this.nearestFree(bx, bz, blocked);
      if (s < 0 || g < 0) return null;
      const N = W * this.gh, cost = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
      const gi = g % W, gj = Math.floor(g / W), h = n => Math.hypot(n % W - gi, Math.floor(n / W) - gj);
      const heap = [[h(s), s]];
      const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
      const pop = () => {
        const top = heap[0], last = heap.pop();
        if (heap.length) {
          heap[0] = last;
          for (let i = 0; ;) {
            const l = 2 * i + 1; if (l >= heap.length) break;
            const m = l + 1 < heap.length && heap[l + 1][0] < heap[l][0] ? l + 1 : l;
            if (heap[i][0] <= heap[m][0]) break;
            [heap[i], heap[m]] = [heap[m], heap[i]]; i = m;
          }
        }
        return top;
      };
      cost[s] = 0;
      while (heap.length) {
        const n = pop()[1];
        if (n === g) break;
        if (done[n]) continue; done[n] = 1;
        const i = n % W, j = Math.floor(n / W);
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const a = i + di, b = j + dj;
          if (a < 0 || b < 0 || a >= W || b >= this.gh) continue;
          const m = b * W + a;
          if (done[m] || blocked(m)) continue;
          if (di && dj && (blocked(j * W + a) || blocked(b * W + i))) continue;   // köşe kesme yok
          const c = cost[n] + (di && dj ? 1.4142 : 1);
          if (c < cost[m]) { cost[m] = c; from[m] = n; push([c + h(m), m]); }
        }
      }
      if (cost[g] === Infinity) return null;
      const out = [];
      for (let n = g; n !== -1; n = from[n]) { const [x, z] = this.center(n % W, Math.floor(n / W)); out.push({ x, z }); }
      return out.reverse();
    }
  }

  CM.Space = Space;
})();
