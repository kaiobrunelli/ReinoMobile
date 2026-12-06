// Recorta folhas de personagem (arte gerada com fundo transparente, quadros lado a lado em faixas)
// no formato do jogo: quadros CELL×CELL, pés em (CELL/2, AY), olhando para a direita.
// Cada animação escolhe seus quadros: uma faixa inteira (número) ou uma lista [faixa, posição na faixa].
// O "parado" é gerado de um quadro (respiração). "runFrom" monta o andar com pulinhos a partir de 2 quadros.
// Também grava <Nome>_Icon.png (1º quadro parado, recortado) para miniaturas.
// Uso: node tools/preparar-tropa.js <pasta-das-originais> <pasta-de-prévia> [só-este-arquivo]   (precisa do sharp)
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const [SRC, PREV, ONLY] = process.argv.slice(2);
const ROOT = path.join(__dirname, '..');
const FACE = 60;   // do topo do rosto até o chão, em px do jogo (o Guerreiro do pacote tem ~62)

/* faceH = altura (px da original) do topo do rosto até o chão · ou scale = escala fixa
   bodyMin = tamanho mínimo (px) de um quadro · near = distância máx. de um efeito solto até o seu quadro */
const T = (r, ...is) => is.map(i => [r, i]);   // quadros i… da faixa r
const MAP = { src: 'mapa-unidades.webp', scale: .64, bodyMin: 4000, near: 30 };   // folha com 12 personagens do mapa (6 faixas × 12 quadros)
const JOBS = [
  { src: 'machado-ataque.webp', out: 'assets/units/axeman', name: 'Axeman', faceH: 269,
    anims: { Attack: 0 }, idle: [0, 0], runFrom: T(0, 0, 3) },
  { src: 'espada-longa.webp', out: 'assets/units/swordsman', name: 'Swordsman', faceH: 396,
    anims: { Attack: 0, Run: 1 }, idle: [1, 1] },
  { src: 'heroi-dourado.webp', out: 'assets/units/goldhero', name: 'GoldHero', faceH: 392,
    anims: { Attack: 0, Run: 1 }, idle: [1, 0] },
  // ---- inimigos do mapa ----
  { ...MAP, out: 'assets/units/map', name: 'Rogue',     anims: { Attack: T(0, 0, 1, 2, 3),  Run: T(1, 0, 1, 2, 3) },   idle: [1, 0] },
  { ...MAP, out: 'assets/units/map', name: 'Priestess', anims: { Attack: T(0, 4, 5, 6),     Run: T(1, 4, 5, 6, 7) },   idle: [1, 4] },
  { ...MAP, out: 'assets/units/map', name: 'Elf',       anims: { Attack: T(0, 8, 9, 10, 11), Run: T(1, 8, 9, 10, 11) }, idle: [1, 8] },
  { ...MAP, out: 'assets/units/map', name: 'Necro',     anims: { Attack: T(2, 0, 1, 2, 3),  Run: T(3, 0, 1, 2, 3) },   idle: [3, 0] },
  { ...MAP, out: 'assets/units/map', name: 'Dwarf',     anims: { Attack: T(2, 4, 5, 6, 7),  Run: T(3, 4, 5, 6, 7) },   idle: [3, 4] },
  { ...MAP, out: 'assets/units/map', name: 'Barbarian', anims: { Attack: T(2, 8, 9, 10, 11), Run: T(3, 8, 9, 10, 11) }, idle: [3, 8] },
  { ...MAP, out: 'assets/units/map', name: 'Paladin',   anims: { Attack: T(4, 0, 1, 2, 3),  Run: T(5, 0, 1, 2, 3) },   idle: [5, 0] },
  { ...MAP, out: 'assets/units/map', name: 'Druid',     anims: { Attack: T(4, 4, 5, 6),     Run: T(5, 4, 5, 4, 5) },   idle: [5, 4] },
  { ...MAP, out: 'assets/units/map', name: 'Spearman',  anims: { Attack: [[5, 6], [4, 7], [5, 7]] }, idle: [5, 6], runFrom: T(5, 6, 7) },
  { ...MAP, out: 'assets/units/map', name: 'Assassin',  anims: { Attack: T(4, 8, 9, 10, 11), Run: T(5, 8, 9, 10, 11) }, idle: [5, 8] },
  // ---- Elfos (Árvore Élfica): folha com 6 faixas — cada elfo tem parado+andar numa faixa e o ataque na seguinte.
  //      Os quadros só com projétil (bola de fogo, flecha) ficam de fora (bodyMin) e viram o projétil (tools/preparar-elfos.js)
  { src: 'elfos-tropas.webp', out: 'assets/units/elves', name: 'ElfBlade', scale: .8, bodyMin: 2500, near: 20,
    anims: { Idle: T(0, 0, 1, 2, 3), Run: T(0, 4, 5, 6, 7, 8), Attack: 1 }, idle: [0, 0] },
  { src: 'elfos-tropas.webp', out: 'assets/units/elves', name: 'ElfMage', scale: .8, bodyMin: 2500, near: 20,
    anims: { Idle: T(2, 0, 1, 2, 3), Run: T(2, 4, 5, 6, 7, 8, 9), Attack: T(3, 0, 1, 2, 3, 4, 5, 6, 7) }, idle: [2, 0] },
  { src: 'elfos-tropas.webp', out: 'assets/units/elves', name: 'ElfArcher', scale: .8, bodyMin: 2500, near: 20,
    anims: { Idle: T(4, 0, 1, 2, 3), Run: T(4, 4, 5, 6, 7, 8), Attack: T(5, 0, 1, 2, 3, 4, 5, 6, 7) }, idle: [4, 0] },
  // ---- chefe do mapa (quadro maior: 320 px, pés em y 262) ----
  { src: 'chefe-cavaleiro.webp', out: 'assets/units/boss', name: 'DarkKnight', scale: .36, cell: 320, ay: 262,
    anims: { Run: 0, Attack: 1 }, idle: [0, 0] },
];

async function load(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** pedaços conectados (alfa > 120) */
function components(img) {
  const { data, w, h } = img, lab = new Int32Array(w * h).fill(-1), comps = [];
  for (let i = 0; i < w * h; i++) {
    if (lab[i] >= 0 || data[i * 4 + 3] <= 120) continue;
    const c = { id: comps.length, n: 0, x0: w, x1: 0, y0: h, y1: 0, px: [] }, st = [i]; lab[i] = c.id;
    while (st.length) {
      const j = st.pop(), x = j % w, y = (j / w) | 0; c.n++; c.px.push(j);
      if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w])
        if (k !== false && lab[k] < 0 && data[k * 4 + 3] > 120) { lab[k] = c.id; st.push(k); }
    }
    comps.push(c);
  }
  return comps;
}

/** separa as faixas (linhas com personagem) e os quadros de cada faixa */
function layout(img, comps, J) {
  const MIN = J.bodyMin ?? 20000, NEAR = J.near ?? 160;
  const bodies = comps.filter(c => c.n > MIN).sort((a, b) => a.y0 - b.y0);
  const rows = [];
  for (const b of bodies) {
    const r = rows.find(r => b.y0 < r.y1 && b.y1 > r.y0);
    if (r) { r.bodies.push(b); r.y0 = Math.min(r.y0, b.y0); r.y1 = Math.max(r.y1, b.y1); } else rows.push({ y0: b.y0, y1: b.y1, bodies: [b] });
  }
  for (const r of rows) {
    r.bodies.sort((a, b) => a.x0 - b.x0);
    r.frames = r.bodies.map(b => ({ body: b, parts: [b] }));
    r.base = Math.max(...r.bodies.map(b => b.y1));
  }
  // pedaços pequenos (faíscas, rastro do golpe) vão para o quadro mais perto, na faixa com mais sobreposição
  for (const c of comps) {
    if (c.n > MIN || c.n < 15) continue;
    let r = null, ov = 0;
    for (const q of rows) { const o = Math.min(c.y1, q.y1 + 10) - Math.max(c.y0, q.y0 - 40); if (o > ov) { ov = o; r = q; } }
    if (!r) continue;
    let best = null, bd = 1e9;
    for (const f of r.frames) { const b = f.body, d = Math.max(0, b.x0 - c.x1, c.x0 - b.x1); if (d < bd) { bd = d; best = f; } }
    if (best && bd < NEAR) best.parts.push(c);
  }
  // ponto dos pés: média dos pixels escuros (sombra) perto do chão de cada quadro
  for (const r of rows) for (const f of r.frames) {
    const b = f.body, band = Math.max(10, (b.y1 - b.y0) * .07); let sx = 0, n = 0;
    for (const j of b.px) {
      const y = (j / img.w) | 0; if (y < b.y1 - band) continue;
      const d = img.data, l = (d[j * 4] + d[j * 4 + 1] + d[j * 4 + 2]) / 3; if (l < 70) { sx += j % img.w; n++; }
    }
    f.ax = n > 8 ? sx / n : (b.x0 + b.x1) / 2;
  }
  return rows;
}

(async () => {
  fs.mkdirSync(PREV, { recursive: true });
  const cache = new Map();
  for (const J of JOBS) {
    if (ONLY && J.src !== ONLY) continue;
    const CELL = J.cell ?? 192, AY = J.ay ?? 150;
    if (!cache.has(J.src)) { const img = await load(path.join(SRC, J.src)), comps = components(img); cache.set(J.src, { img, rows: layout(img, comps, J) }); }
    const { img, rows } = cache.get(J.src);
    const s = J.scale ?? FACE / J.faceH, dir = path.join(ROOT, J.out); fs.mkdirSync(dir, { recursive: true });

    /** um quadro CELL×CELL (só os pedaços dele), reduzido para a escala do jogo */
    const frameBuf = async ([ri, fi], { onlyBody = false } = {}) => {
      const row = rows[ri], f = row?.frames[fi]; if (!f) throw new Error(`${J.name}: quadro ${ri},${fi} não existe`);
      const half = CELL / 2 / s, up = AY / s, down = (CELL - AY) / s;
      const x0 = Math.round(f.ax - half), y0 = Math.round(row.base - up), W = Math.round(half * 2), H = Math.round(up + down);
      const buf = Buffer.alloc(W * H * 4);
      for (const c of onlyBody ? [f.body] : f.parts) for (const j of c.px) {
        const x = j % img.w - x0, y = ((j / img.w) | 0) - y0; if (x < 0 || y < 0 || x >= W || y >= H) continue;
        img.data.copy(buf, (y * W + x) * 4, j * 4, j * 4 + 4);
      }
      const out = await sharp(buf, { raw: { width: W, height: H, channels: 4 } }).resize(CELL, CELL, { kernel: 'lanczos3' }).raw().toBuffer();
      for (let i = 3; i < out.length; i += 4) out[i] = out[i] > 110 ? 255 : 0;
      return out;
    };
    const shift = (buf, dy, cut = 0) => {   // sobe (dy < 0) só o que está acima de "cut" (respiração) ou tudo (cut = 0)
      const out = Buffer.alloc(buf.length), row = CELL * 4;
      for (let y = 0; y < CELL; y++) {
        const src = (cut === 0 || y < cut) ? y - dy : y;
        if (src < 0 || src >= CELL) continue;
        buf.copy(out, y * row, src * row, (src + 1) * row);
      }
      return out;
    };
    const topOf = buf => { for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (buf[(y * CELL + x) * 4 + 3]) return y; return 0; };
    const strip = async (file, frames) => {
      const W = CELL * frames.length, out = Buffer.alloc(W * CELL * 4);
      frames.forEach((b, f) => { for (let y = 0; y < CELL; y++) b.copy(out, (y * W + f * CELL) * 4, y * CELL * 4, (y + 1) * CELL * 4); });
      await sharp(out, { raw: { width: W, height: CELL, channels: 4 } }).png().toFile(file);
      return { out, W };
    };

    const anims = {};
    for (const [a, sel] of Object.entries(J.anims)) {
      const list = typeof sel === 'number' ? rows[sel].frames.map((_, i) => [sel, i]) : sel;
      anims[a] = []; for (const q of list) anims[a].push(await frameBuf(q));
    }
    // parado: o quadro escolhido (sem faíscas) respirando — a metade de cima sobe 0/1/2/1 px
    const base = await frameBuf(J.idle, { onlyBody: true });
    const cut = Math.round(topOf(base) + (AY - topOf(base)) * .55);
    if (!anims.Idle) anims.Idle = [0, -1, -2, -1].map(d => shift(base, d, cut));   // a folha já pode trazer o parado
    if (J.runFrom) {   // andar com pulinhos a partir de 2 quadros
      const b = []; for (const q of J.runFrom) b.push(await frameBuf(q, { onlyBody: true }));
      anims.Run = [shift(b[0], 0), shift(b[0], -4), shift(b[1], 0), shift(b[1], -4)];
    }
    const prev = [];
    for (const a of ['Idle', 'Run', 'Attack']) {
      const r = await strip(path.join(dir, `${J.name}_${a}.png`), anims[a]);
      prev.push(r); console.log(`${J.out}/${J.name}`, a, anims[a].length, 'quadros', 'escala', s.toFixed(3));
    }
    // miniatura: 1º quadro parado recortado
    await sharp(base, { raw: { width: CELL, height: CELL, channels: 4 } }).png().trim().toFile(path.join(dir, `${J.name}_Icon.png`));
    // prévia: as 3 tiras empilhadas sobre grama, 2× maior
    const PW = Math.max(...prev.map(p => p.W)), comp = prev.map((p, i) => ({ input: p.out, raw: { width: p.W, height: CELL, channels: 4 }, left: 0, top: i * CELL }));
    const sheetBuf = await sharp({ create: { width: PW, height: CELL * 3, channels: 4, background: '#5c9e44' } }).composite(comp).png().toBuffer();
    await sharp(sheetBuf).resize(PW * 2, CELL * 6, { kernel: 'nearest' }).toFile(path.join(PREV, J.name + '.png'));
  }
})();
