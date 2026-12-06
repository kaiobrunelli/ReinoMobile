// Mapa em tiles genérico (terra, planalto, penhasco, bloqueio) + auto-tile do Tilemap do Tiny Swords
// e os dois geradores: a ilha da vila e o mundo externo.
import { TILE } from './config.js';
import { A } from './assets.js';

/* ---------- ruído determinístico ---------- */
export function hash(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
export function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class TileMap {
  constructor(W, H) {
    this.W = W; this.H = H;
    const N = W * H;
    this.land = new Uint8Array(N);
    this.high = new Uint8Array(N);
    this.cliff = new Uint8Array(N);
    this.block = new Uint8Array(N);     // prédios, árvores, rochas de ouro
    this.reserved = new Uint8Array(N);  // sem decoração aleatória
    this.layout = { trees: [], gold: [], bushes: [], rocks: [], wrocks: [], sheep: [], ponds: [] };
  }
  idx(x, y) { return y * this.W + x; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
  isLand(x, y) { return this.in(x, y) && this.land[this.idx(x, y)] === 1; }
  isHigh(x, y) { return this.in(x, y) && this.high[this.idx(x, y)] === 1; }
  isCliff(x, y) { return this.in(x, y) && this.cliff[this.idx(x, y)] === 1; }
  walkable(x, y) {
    if (!this.in(x, y)) return false;
    const i = this.idx(x, y);
    return this.land[i] === 1 && !this.high[i] && !this.cliff[i] && !this.block[i];
  }
  /** chão firme, longe da água (para construir) */
  solid(x, y) {
    if (!this.walkable(x, y) || this.reserved[this.idx(x, y)] === 2) return false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!this.isLand(x + dx, y + dy)) return false;
    return true;
  }
  rect(x0, y0, x1, y1, fn) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.in(x, y)) fn(x, y, this.idx(x, y)); }

  cleanup(keep = () => false) {
    for (let pass = 0; pass < 4; pass++)
      for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
        const n = N4.reduce((s, [dx, dy]) => s + (this.isLand(x + dx, y + dy) ? 1 : 0), 0);
        const i = this.idx(x, y);
        if (this.land[i] && n <= 1 && !keep(x, y)) this.land[i] = 0;
        else if (!this.land[i] && n >= 3) this.land[i] = 1;
      }
    for (let x = 0; x < this.W; x++) { this.land[x] = 0; this.land[this.idx(x, this.H - 1)] = 0; }
    for (let y = 0; y < this.H; y++) { this.land[this.idx(0, y)] = 0; this.land[this.idx(this.W - 1, y)] = 0; }
  }
  computeCliffs() {
    this.cliff.fill(0);
    for (let y = 0; y < this.H - 1; y++) for (let x = 0; x < this.W; x++)
      if (this.isHigh(x, y) && !this.isHigh(x, y + 1)) this.cliff[this.idx(x, y + 1)] = 1;
  }
  computeCoast() {
    this.coast = [];
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      if (!this.isLand(x, y)) continue;
      let wet = false;
      for (let dy = -1; dy <= 1 && !wet; dy++) for (let dx = -1; dx <= 1; dx++) if (!this.isLand(x + dx, y + dy)) { wet = true; break; }
      if (wet) this.coast.push([x, y, Math.floor(hash(x, y, 41) * 16)]);
    }
  }
  /** decoração: arbustos, pedras e pedras na água */
  decorate(seed, bushP = .06, rockP = .04) {
    for (let y = 1; y < this.H - 1; y++) for (let x = 1; x < this.W - 1; x++) {
      const i = this.idx(x, y);
      if (!this.land[i] || this.block[i] || this.cliff[i] || this.reserved[i]) continue;
      const r = hash(x, y, seed);
      const near = N4.some(([dx, dy]) => this.block[this.idx(x + dx, y + dy)]);
      if (r < bushP || (near && r < bushP * 2.4)) this.layout.bushes.push({ x, y, kind: 1 + Math.floor(hash(x, y, seed + 1) * 4), ox: (hash(x, y, seed + 2) - .5) * 30, oy: (hash(x, y, seed + 3) - .5) * 16 });
      else if (r > 1 - rockP) this.layout.rocks.push({ x, y, kind: 1 + Math.floor(hash(x, y, seed + 4) * 4), ox: (hash(x, y, seed + 5) - .5) * 30, oy: (hash(x, y, seed + 6) - .5) * 20 });
    }
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      if (this.isLand(x, y)) continue;
      const d1 = N4.some(([dx, dy]) => this.isLand(x + dx, y + dy));
      const d2 = N4.some(([dx, dy]) => this.isLand(x + dx * 2, y + dy * 2));
      if (!d1 && d2 && hash(x, y, seed + 7) > .86) this.layout.wrocks.push({ x, y, kind: 1 + Math.floor(hash(x, y, seed + 8) * 4) });
    }
  }
  plantTree(x, y, kind, deco = true) { this.layout.trees.push({ x, y, kind, deco }); this.block[this.idx(x, y)] = 1; }

  /* ---------- auto-tile ---------- */
  autotile(has, x, y, colBase) {
    const l = has(x - 1, y), r = has(x + 1, y), u = has(x, y - 1), d = has(x, y + 1);
    const col = l && r ? 1 : (!l && r ? 0 : (l && !r ? 2 : 3));
    const row = u && d ? 1 : (!u && d ? 0 : (u && !d ? 2 : 3));
    return [colBase + col, row];
  }

  /** chão, sombras, planaltos e penhascos num canvas estático */
  renderStatic(groundSheet = 'tiles', highSheet = 'tiles2') {
    const c = document.createElement('canvas');
    c.width = this.W * TILE; c.height = this.H * TILE;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    this.paintStatic(g, 0, 0, this.W - 1, this.H - 1, groundSheet, highSheet);
    return c;
  }
  /** terreno em pedaços de CH px: canvas maiores que ~8192 px passam do limite de textura da GPU e ficam lentos */
  renderChunks(groundSheet = 'tiles', highSheet = 'tiles2', CH = 2048) {
    const out = [], n = CH / TILE, PW = this.W * TILE, PH = this.H * TILE;
    for (let cy = 0; cy < PH; cy += CH) for (let cx = 0; cx < PW; cx += CH) {
      const c = document.createElement('canvas');
      c.width = Math.min(CH, PW - cx); c.height = Math.min(CH, PH - cy);
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.translate(-cx, -cy);
      const tx = cx / TILE, ty = cy / TILE;
      this.paintStatic(g, tx - 2, ty - 2, tx + n + 1, ty + n + 1, groundSheet, highSheet);   // margem: sombras passam para o vizinho
      out.push({ x: cx, y: cy, c });
    }
    return out;
  }
  /** desenha chão, sombras, planaltos e penhascos dos tiles [x0..x1]×[y0..y1] */
  paintStatic(g, x0, y0, x1, y1, groundSheet, highSheet) {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(this.W - 1, x1); y1 = Math.min(this.H - 1, y1);
    const T = A.env[groundSheet], T2 = A.env[highSheet];
    const tile = (img, col, row, x, y) => g.drawImage(img, col * TILE, row * TILE, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isLand(x, y)) { const [cc, rr] = this.autotile((a, b) => this.isLand(a, b), x, y, 0); tile(T, cc, rr, x, y); }
    g.globalAlpha = .55;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isHigh(x, y)) g.drawImage(A.env.shadow, x * TILE - TILE, y * TILE);
    g.globalAlpha = 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isHigh(x, y)) { const [cc, rr] = this.autotile((a, b) => this.isHigh(a, b), x, y, 5); tile(T2, cc, rr, x, y); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isCliff(x, y)) {
        const l = this.isCliff(x - 1, y), r = this.isCliff(x + 1, y);
        const col = 5 + (l && r ? 1 : (!l && r ? 0 : (l && !r ? 2 : 3)));
        tile(T2, col, this.isLand(x, y + 1) ? 4 : 5, x, y);
      }
  }

  renderMini(scale = 4) {
    const c = document.createElement('canvas');
    c.width = this.W * scale; c.height = this.H * scale;
    const g = c.getContext('2d');
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      const i = this.idx(x, y);
      g.fillStyle = !this.land[i] ? '#47a9b0' : this.high[i] ? '#86b35a' : this.cliff[i] ? '#4f7f7e' : '#a7c25a';
      g.fillRect(x * scale, y * scale, scale, scale);
    }
    g.fillStyle = '#3f6b33';
    for (const t of this.layout.trees) g.fillRect(t.x * scale, t.y * scale, scale, scale);
    return c;
  }

  /** busca em largura a partir de um tile: quais tiles são alcançáveis a pé */
  reach(sx, sy) {
    const seen = new Uint8Array(this.W * this.H), q = [[sx, sy]];
    seen[this.idx(sx, sy)] = 1;
    while (q.length) {
      const [x, y] = q.pop();
      for (const [dx, dy] of N4) {
        const nx = x + dx, ny = y + dy;
        if (!this.walkable(nx, ny) || seen[this.idx(nx, ny)]) continue;
        seen[this.idx(nx, ny)] = 1; q.push([nx, ny]);
      }
    }
    return seen;
  }
}

/* =====================================================================
   VILA — ilha média, floresta na borda, planalto decorativo e um lago
   ===================================================================== */
export const VILLAGE_W = 48, VILLAGE_H = 32;   // era 36×24 (ilha maior: mais espaço para construir)
const VX = 6, VY = 4;                         // deslocamento das peças fixas (planalto, lago) em relação à ilha antiga
export function genVillage() {
  const m = new TileMap(VILLAGE_W, VILLAGE_H), { W, H } = m;
  const cx = W / 2, cy = H / 2 + .3, rx = W / 2 - 1.2, ry = H / 2 - 1.1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2;
    const n = vnoise(x / 3.6, y / 3.6, 71) * .7 + vnoise(x / 1.7, y / 1.7, 72) * .3;
    if (e + (n - .45) * .5 < 1) m.land[m.idx(x, y)] = 1;
  }
  m.rect(5, 5, W - 6, H - 5, (x, y, i) => { m.land[i] = 1; });
  m.cleanup();

  // planalto decorativo no norte
  for (const [y, x0, x1] of [[2, 20, 27], [3, 19, 28], [4, 19, 28]]) m.rect(x0, y, x1, y, (x, yy, i) => { if (m.land[i]) m.high[i] = 1; });
  m.computeCliffs();
  m.rect(0, 0, W - 1, H - 1, (x, y, i) => { if (m.high[i] || m.cliff[i] || m.isCliff(x, y - 1)) m.reserved[i] = 2; });

  // lago com o patinho
  const pond = [[29 + VX, 16 + VY], [30 + VX, 16 + VY], [29 + VX, 17 + VY], [30 + VX, 17 + VY]];
  for (const [x, y] of pond) m.land[m.idx(x, y)] = 0;
  m.rect(28 + VX, 15 + VY, 31 + VX, 18 + VY, (x, y, i) => { m.reserved[i] = 2; });
  m.layout.ponds.push({ x0: 29.2 + VX, x1: 30.8 + VX, y: 17 + VY });

  // floresta na borda (decorativa; não bloqueia a área de construção)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = m.idx(x, y);
    if (!m.land[i] || m.reserved[i] || !m.isLand(x, y + 1) || !m.isLand(x, y - 1)) continue;
    const e = ((x + .5 - cx) / (rx - 1)) ** 2 + ((y + .5 - cy) / (ry - 1)) ** 2;
    if (e > .78 && hash(x, y, 73) > .35) { m.plantTree(x, y, 1 + Math.floor(hash(x, y, 74) * 4)); m.reserved[i] = 2; }
  }
  for (const [x, y] of [[20, 3], [27, 3], [22, 2], [25, 2]]) if (m.isHigh(x, y)) m.layout.trees.push({ x, y, kind: 3 + (x & 1), deco: true });
  m.layout.gold.push({ x: 23, y: 3, kind: 6 }, { x: 24, y: 3, kind: 3 });
  m.decorate(80, .025, .02);
  m.computeCoast();
  return m;
}

/* =====================================================================
   MUNDO — ilha grande dividida em TERRITÓRIOS (áreas). Cada área tem 2–4 torres de controle,
   lugares onde acampamentos e covis aparecem (aleatórios) e um cristal arcano.
   ===================================================================== */
/* mapa de 6 reinos: grade 7×3 de territórios, cada um ~10% menor que no mapa de 4 (160×100, grade 5×3) */
export const WORLD_W = 212, WORLD_H = 95;
/** castelos dos 6 jogadores (pegada 5×2): 0 noroeste · 1 nordeste · 2 sudoeste · 3 sudeste · 4 norte · 5 sul
   (0–3 ficam nos mesmos cantos do mapa de 4, para quem já tinha assento) */
export const HOMES = [{ x: 14, y: 14 }, { x: WORLD_W - 19, y: 14 }, { x: 14, y: WORLD_H - 16 }, { x: WORLD_W - 19, y: WORLD_H - 16 },
  { x: Math.round(WORLD_W / 2) - 3, y: 14 }, { x: Math.round(WORLD_W / 2) - 3, y: WORLD_H - 16 }];
export const HOME = { ...HOMES[0] };          // castelo DESTE jogador (muda com setHomeSlot)
/** Santuário e Masmorra de um canto (espelhados para ficarem dentro do mapa) */
const sitesFor = h => {
  const left = h.x < WORLD_W / 2, top = h.y < WORLD_H / 2;
  return [
    { id: 'sanctuary', x: h.x + 1, y: top ? h.y + 9 : h.y - 8, fw: 3, fh: 2 },
    { id: 'dungeon', x: left ? h.x + 15 : h.x - 12, y: top ? h.y + 10 : h.y - 9, fw: 2, fh: 1 },
  ];
};
/* construções especiais do mundo DESTE jogador (perto do castelo dele) */
export const WORLD_SITES = sitesFor(HOME);
/** escolhe o canto do jogador · chame antes de genWorld (o terreno é o mesmo para os 4) */
export function setHomeSlot(slot) {
  const h = HOMES[slot] ?? HOMES[0];
  Object.assign(HOME, h);
  WORLD_SITES.splice(0, WORLD_SITES.length, ...sitesFor(h));
}
// nome de cada território, na ordem da grade 7×3 (linha de cima, meio, de baixo)
const AREA_NAMES = [
  'Planície do Castelo', 'Lagoa Prateada', 'Colinas do Vento', 'Campos de Lavanda', 'Pântano Sombrio', 'Desfiladeiro Rubro', 'Campos de Trigo',
  'Ruínas do Norte', 'Terras Altas', 'Planalto Gelado', 'Fortaleza Negra', 'Vale das Cinzas', 'Floresta Antiga', 'Baía dos Corsários',
  'Bosque dos Ecos', 'Pedreira Antiga', 'Bosque Encantado', 'Prado das Flores', 'Penhasco das Águias', 'Costa Esmeralda', 'Vale Dourado'];
const GC = 7, GR = 3;   // colunas × linhas da grade
const AREA_KINDS = ['wood', 'meat', 'gold', 'iron', 'crystal'];   // o que cada área rende (varia por área)

export function genWorld() {
  const m = new TileMap(WORLD_W, WORLD_H), { W, H } = m, N = W * H;
  const cx = W / 2, cy = H / 2, rx = W / 2 - 1.5, ry = H / 2 - 1.5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = Math.abs((x + .5 - cx) / rx) ** 4 + Math.abs((y + .5 - cy) / ry) ** 4;   // retângulo arredondado: os cantos têm terra
    const n = vnoise(x / 7, y / 7, 11) * .6 + vnoise(x / 3, y / 3, 12) * .4;
    if (e + (n - .45) * .6 < 1) m.land[m.idx(x, y)] = 1;
  }

  /* ---- territórios: grade 7×3 SIMÉTRICA (justa para os 6 reinos); cada tile vai para a semente mais perto (bordas onduladas)
     4 cantos + meio de cima e de baixo = terra natal de cada jogador (Nv 1) · faixa da borda = Nv 2–3, sem névoa
     miolo = Nv 4 e a Fortaleza Negra (Nv 5) no centro */
  const seeds = [], grid = [];
  for (let j = 0; j < GR; j++) for (let i = 0; i < GC; i++) {
    const mi = Math.min(i, GC - 1 - i), mj = Math.min(j, GR - 1 - j), sx = Math.sign((GC - 1) / 2 - i), sy = Math.sign((GR - 1) / 2 - j);
    seeds.push({ x: (i + .5) * W / GC + (hash(mi, mj, 201) - .5) * W / GC * .4 * sx, y: (j + .5) * H / GR + (hash(mi, mj, 202) - .5) * H / GR * .4 * sy });
    grid.push({ i, j });
  }
  const CORNER = [0, 6, 14, 20, 3, 17];   // sementes das terras natais, na ordem de HOMES
  const hcs = HOMES.map(h => { const mid = Math.abs(h.x + 2.5 - W / 2) < 8; return { x: h.x + 2.5 + (mid ? 0 : h.x < W / 2 ? 6 : -6), y: h.y + (h.y < H / 2 ? 5 : -3) }; });
  CORNER.forEach((s, k) => { seeds[s] = hcs[k]; });
  m.area = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = x + (vnoise(x / 6, y / 6, 211) - .5) * 12, wy = y + (vnoise(x / 6, y / 6, 212) - .5) * 12;
    let best = 0, bd = Infinity;
    seeds.forEach((s, i) => { const d = (s.x - wx) ** 2 + (s.y - wy) ** 2; if (d < bd) { bd = d; best = i; } });
    m.area[m.idx(x, y)] = best;
  }
  // nível pela posição: terras natais fáceis, centro forte (igual para os 6 jogadores)
  const LV = [1, 2, 2, 1, 2, 2, 1,
              3, 4, 4, 5, 4, 4, 3,
              1, 2, 2, 1, 2, 2, 1];
  const areas = seeds.map((s, i) => {
    const slot = CORNER.indexOf(i), { i: gi, j: gj } = grid[i];
    return { id: i, gi, gj, name: AREA_NAMES[i], level: LV[i], homeSlot: slot >= 0 ? slot : null, home: false, rank: i,
      edge: !(gj === 1 && gi >= 1 && gi <= GC - 2),   // faixa da borda: sempre visível para todos
      neutral: slot >= 0 ? 'camp' : (gi + gj) % 2 ? 'monster' : 'camp',   // 1 inimigo neutro por território: acampamento OU covil
      kind: slot >= 0 ? 'wood' : AREA_KINDS[Math.floor(hash(i, 5, 221) * AREA_KINDS.length)], cx: 0, cy: 0, n: 0, near: new Set(), towers: [], spots: [] };
  });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = areas[m.area[m.idx(x, y)]];
    a.cx += x; a.cy += y; a.n++;
    if (x + 1 < W && m.area[m.idx(x + 1, y)] !== a.id) { a.near.add(m.area[m.idx(x + 1, y)]); areas[m.area[m.idx(x + 1, y)]].near.add(a.id); }
    if (y + 1 < H && m.area[m.idx(x, y + 1)] !== a.id) { a.near.add(m.area[m.idx(x, y + 1)]); areas[m.area[m.idx(x, y + 1)]].near.add(a.id); }
  }
  for (const a of areas) { a.cx /= a.n; a.cy /= a.n; a.r = Math.sqrt(a.n / Math.PI); }
  CORNER.forEach((s, k) => { areas[s].cx = hcs[k].x; areas[s].cy = hcs[k].y; });

  /* ---- lugares: torres, acampamentos (aleatórios entre os lugares da área) e cristal ---- */
  const allSites = HOMES.flatMap(sitesFor);   // as 6 terras natais têm Santuário e Masmorra reservados (o mapa é igual para todos)
  const taken = [...HOMES.map(h => ({ x: h.x + 2, y: h.y + 1, d: 9 })), ...allSites.map(w => ({ x: w.x + 1, y: w.y, d: 6 }))];
  const free = (x, y, d) => taken.every(t => Math.hypot(t.x - x, t.y - y) >= (d + t.d) / 2);
  const inArea = (a, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!m.in(x, y) || m.area[m.idx(x, y)] !== a.id) return false; return true; };
  /** sorteia (com semente fixa) um lugar dentro da área: ângulo perto de 'ang' (± jit) e raio entre rMin e rMax do tamanho da área */
  const place = (a, fw, d, { ang = 0, jit = 6.283, rMin = .1, rMax = .85, salt = 0 } = {}) => {
    for (let k = 0; k < 220; k++) {
      const an = ang + (hash(a.id, k, 301 + salt) - .5) * jit, rr = a.r * (rMin + (rMax - rMin) * hash(a.id, k, 302 + salt));
      const x = Math.round(a.cx + Math.cos(an) * rr * 1.2 - fw / 2), y = Math.round(a.cy + Math.sin(an) * rr * .9);
      if (x < 5 || y < 5 || x + fw > W - 6 || y > H - 7) continue;
      if (!inArea(a, x - 1, y - 1, x + fw, y + 2) || !free(x + fw / 2, y, d)) continue;
      taken.push({ x: x + fw / 2, y, d }); return { x, y };
    }
    return null;
  };
  const towers = [], campSpots = [], crystals = [];
  for (const a of areas) {
    const nt = a.homeSlot != null ? 1 : a.level >= 5 ? 3 : 2 + Math.floor(hash(Math.min(a.gi, GC - 1 - a.gi), Math.min(a.gj, GR - 1 - a.gj), 221) * 2), rot = hash(a.id, 8, 221) * 6.28;   // 1 em casa · 2–3 fora
    for (let k = 0; k < nt; k++) {   // torres espalhadas pela área (um setor para cada)
      const p = place(a, 2, 8, { ang: rot + k * 6.283 / nt, jit: 6.283 / nt, rMin: .4, rMax: .85, salt: k * 10 }) ?? place(a, 2, 7, { rMin: .15, rMax: .95, salt: 50 + k * 10 });
      if (p) { towers.push({ ...p, area: a.id }); a.towers.push(towers.length - 1); }
    }
    const fw = a.level >= 5 ? 5 : 3, ns = 2;   // 2 lugares: o inimigo neutro renasce no outro
    for (let k = 0; k < ns; k++) {   // lugares onde acampamento e covil podem aparecer
      const p = place(a, fw, 8, { rMin: 0, rMax: .75, salt: 100 + k * 10 }) ?? place(a, fw, 6, { rMin: 0, rMax: .95, salt: 150 + k * 10 });
      if (p) { campSpots.push({ ...p, area: a.id }); a.spots.push(campSpots.length - 1); }
    }
    const c = place(a, 1, 3, { rMin: 0, rMax: .8, salt: 200 });
    if (c) crystals.push({ ...c, area: a.id });
  }
  // lugar do 2º chefe: território do centro (Fortaleza Negra), perto da borda de baixo · sorteado DEPOIS de tudo (não mexe nas torres)
  const mid = areas.find(a => a.gi === Math.floor(GC / 2) && a.gj === 1);
  if (mid) mid.bossSpot = place(mid, 2, 7, { ang: Math.PI / 2, jit: .8, rMin: .6, rMax: .9, salt: 400 }) ?? place(mid, 2, 6, { ang: Math.PI / 2, jit: 1.6, rMin: .35, rMax: .95, salt: 450 });
  if (mid?.bossSpot) { const s = mid.bossSpot; m.rect(s.x - 3, s.y - 2, s.x + 5, s.y + 4, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; }); }
  // terra garantida (sem decoração) em volta do castelo, das construções, torres, acampamentos e cristais
  for (const h of HOMES) m.rect(h.x - 3, h.y - 4, h.x + 8, h.y + 5, (x, y, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const w of allSites) m.rect(w.x - 2, w.y - 2, w.x + w.fw + 1, w.y + w.fh + 2, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const t of towers) m.rect(t.x - 2, t.y - 2, t.x + 3, t.y + 3, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const s of campSpots) m.rect(s.x - 3, s.y - 2, s.x + 7, s.y + 4, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const c of crystals) m.rect(c.x - 1, c.y - 1, c.x + 1, c.y + 1, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  // lagos: um pequeno em parte das áreas
  for (const a of areas) {
    if (a.homeSlot != null || hash(a.id, 9, 231) < .35) continue;
    const lx = a.cx + (hash(a.id, 10, 231) - .5) * a.r, ly = a.cy + (hash(a.id, 11, 231) - .5) * a.r * .7, r = 1.6 + hash(a.id, 12, 231) * 1.2;
    m.rect(Math.floor(lx - r), Math.floor(ly - r), Math.ceil(lx + r), Math.ceil(ly + r), (x, y, i) => {
      if (!m.reserved[i] && (x + .5 - lx) ** 2 + (y + .5 - ly) ** 2 < r * r) m.land[i] = 0;
    });
  }
  m.cleanup((x, y) => m.reserved[m.idx(x, y)]);

  // planaltos: manchas de ruído longe das áreas reservadas
  for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 2; x++) {
    let ok = true;
    for (let dy = -2; dy <= 3 && ok; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (!m.isLand(xx, yy) || m.reserved[m.idx(xx, yy)]) { ok = false; break; }
    }
    if (ok && vnoise(x / 5, y / 5, 31) > .67) m.high[m.idx(x, y)] = 1;
  }
  for (let pass = 0; pass < 3; pass++)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!m.isHigh(x, y)) continue;
      if ((!m.isHigh(x - 1, y) && !m.isHigh(x + 1, y)) || (!m.isHigh(x, y - 1) && !m.isHigh(x, y + 1))) m.high[m.idx(x, y)] = 0;
    }
  m.computeCliffs();
  m.rect(0, 0, W - 1, H - 1, (x, y, i) => { if (m.high[i] || m.cliff[i] || m.isCliff(x, y - 1)) m.reserved[i] = 1; });

  // florestas
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = m.idx(x, y);
    if (!m.land[i] || m.reserved[i] || m.block[i] || !m.isLand(x, y + 1) || !m.isLand(x, y - 1)) continue;
    const f = vnoise(x / 4, y / 4, 41);
    if ((f > .6 && hash(x, y, 42) > .3) || hash(x, y, 43) > .97) m.plantTree(x, y, 1 + Math.floor(hash(x, y, 44) * 4));
  }
  // caminho do castelo até cada torre e lugar de acampamento (abre trilhas se preciso)
  const start = { x: HOMES[0].x + 2, y: HOMES[0].y + 3 };   // tudo ligado ao 1º canto = tudo ligado entre si
  for (const p of [...HOMES.slice(1).map(h => ({ x: h.x + 2, y: h.y + 3 })), ...allSites.map(w => ({ x: w.x + 1, y: w.y + w.fh + 1 })), ...towers.map(t => ({ x: t.x, y: t.y + 2 })), ...campSpots.map(s => ({ x: s.x + 1, y: s.y + 3 })), ...crystals.map(c => ({ x: c.x, y: c.y + 1 }))]) {
    for (let tries = 0; tries < 3; tries++) {
      const seen = m.reach(start.x, start.y);
      if (seen[m.idx(p.x, p.y)]) break;
      carve(m, start.x, start.y, p.x, p.y);
    }
  }
  // decoração: ouro e ovelhas espalhados
  for (let k = 0; k < 60; k++) {
    const x = 3 + Math.floor(hash(k, 1, 51) * (W - 6)), y = 3 + Math.floor(hash(k, 2, 51) * (H - 6));
    if (m.walkable(x, y) && !m.reserved[m.idx(x, y)]) { m.layout.gold.push({ x, y, kind: 1 + Math.floor(hash(k, 3, 51) * 6) }); m.block[m.idx(x, y)] = 1; }
  }
  for (let k = 0; k < 64; k++) {
    const x = 3 + Math.floor(hash(k, 1, 61) * (W - 6)), y = 3 + Math.floor(hash(k, 2, 61) * (H - 6));
    if (m.walkable(x, y)) m.layout.sheep.push({ x, y });
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++)
    if (m.isHigh(x, y) && m.isHigh(x, y + 1) && hash(x, y, 71) > .8) m.layout.trees.push({ x, y, kind: 3 + Math.floor(hash(x, y, 72) * 2), deco: true });
  m.decorate(90, .05, .03);
  m.computeCoast();
  for (const a of areas) a.near = [...a.near];
  m.world = { areas, towers, campSpots, crystals, homes: CORNER };
  return m;
}

/** abre uma trilha de 2 tiles de largura entre dois pontos (remove árvores, planaltos e água) */
function carve(m, x0, y0, x1, y1) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  for (let k = 0; k <= steps; k++) {
    const x = Math.round(x0 + (x1 - x0) * k / steps), y = Math.round(y0 + (y1 - y0) * k / steps);
    m.rect(x - 1, y - 1, x + 1, y + 1, (xx, yy, i) => {
      m.land[i] = 1; m.high[i] = 0; m.block[i] = 0;
      if (m.in(xx, yy - 1)) m.high[m.idx(xx, yy - 1)] = 0;
    });
  }
  m.layout.trees = m.layout.trees.filter(t => m.block[m.idx(t.x, t.y)] || t.deco && m.isHigh(t.x, t.y));
  for (const t of m.layout.trees) if (!m.isHigh(t.x, t.y)) m.block[m.idx(t.x, t.y)] = 1;
  m.computeCliffs();
}
