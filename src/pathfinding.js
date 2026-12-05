// A* em grade com 8 direções (sem cortar quinas) + suavização por linha de visão.
class Heap {
  constructor(score) { this.a = []; this.s = score; }
  get size() { return this.a.length; }
  push(v) { const a = this.a; a.push(v); let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (this.s(a[p]) <= this.s(a[i])) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop();
    if (a.length) { a[0] = last; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.s(a[l]) < this.s(a[m])) m = l;
        if (r < a.length && this.s(a[r]) < this.s(a[m])) m = r;
        if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
    return top; }
}

const DIRS = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];

export class Pathfinder {
  /** @param grid objeto com W, H e walkable(x,y) */
  constructor(grid) { this.g = grid; }

  find(sx, sy, tx, ty) {
    const { W, H } = this.g, ok = (x, y) => this.g.walkable(x, y);
    if (!ok(tx, ty)) [tx, ty] = this.nearestWalkable(tx, ty) ?? [tx, ty];
    if (!ok(sx, sy)) [sx, sy] = this.nearestWalkable(sx, sy) ?? [sx, sy];
    if (sx === tx && sy === ty) return [[tx, ty]];
    const N = W * H, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    const f = new Float32Array(N);
    const open = new Heap(i => f[i]);
    const s = sy * W + sx; g[s] = 0; f[s] = h(sx, sy); open.push(s);
    while (open.size) {
      const cur = open.pop(); if (closed[cur]) continue; closed[cur] = 1;
      const cx = cur % W, cy = (cur / W) | 0;
      if (cx === tx && cy === ty) break;
      for (const [dx, dy, c] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (!ok(nx, ny)) continue;
        if (dx && dy && (!ok(cx + dx, cy) || !ok(cx, cy + dy))) continue; // não corta quina
        const ni = ny * W + nx; if (closed[ni]) continue;
        const ng = g[cur] + c;
        if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; f[ni] = ng + h(nx, ny); open.push(ni); }
      }
    }
    const end = ty * W + tx;
    if (from[end] < 0) return null;
    const path = []; for (let i = end; i !== s; i = from[i]) path.push([i % W, (i / W) | 0]);
    path.reverse();
    return this.smooth([[sx, sy], ...path]).slice(1);
  }

  /** remove pontos intermediários quando há linha de visão livre */
  smooth(p) {
    if (p.length < 3) return p;
    const out = [p[0]]; let i = 0;
    while (i < p.length - 1) {
      let j = p.length - 1;
      while (j > i + 1 && !this.lineClear(p[i], p[j])) j--;
      out.push(p[j]); i = j;
    }
    return out;
  }

  lineClear([x0, y0], [x1, y1]) {
    // amostra a linha em passos de 1/4 de tile, checando uma "largura" de unidade
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, x = x0 + (x1 - x0) * t + 0.5, y = y0 + (y1 - y0) * t + 0.5;
      for (const [ox, oy] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]])
        if (!this.g.walkable(Math.floor(x + ox), Math.floor(y + oy))) return false;
    }
    return true;
  }

  nearestWalkable(x, y, maxR = 8) {
    for (let r = 0; r <= maxR; r++) {
      let best = null, bd = Infinity;   // no mesmo anel, o mais perto de verdade (não o primeiro de cima)
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const d = dx * dx + dy * dy;
        if (d < bd && this.g.walkable(x + dx, y + dy)) { bd = d; best = [x + dx, y + dy]; }
      }
      if (best) return best;
    }
    return null;
  }
}
