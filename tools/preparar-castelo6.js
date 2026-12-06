// Castelo em 6 níveis: castelo-6-niveis.webp (2000×2000, fundo branco, "NÍVEL N" embaixo de cada um)
// A imagem já vem com fundo transparente: só corta a transparência e tira pedacinhos soltos.
// Cada castelo vira assets/buildings/castelo<N>.png (fundo branco removido por preenchimento a partir das bordas do recorte).
// Uso: node tools/preparar-castelo6.js <arquivo.webp> [pasta-de-prévia]   (precisa do sharp)
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const [SRC, PREV] = process.argv.slice(2);
const OUT = path.join(__dirname, '..', 'assets', 'buildings');

// [x, y, largura, altura] sem o texto · largura final no jogo (o castelo ocupa 5 tiles = 320 px)
const CASTLES = [
  { box: [80, 100, 520, 505],   width: 250 },
  { box: [700, 25, 600, 590],   width: 290 },
  { box: [1300, 130, 700, 488], width: 320 },
  { box: [45, 665, 750, 590],   width: 330 },
  { box: [55, 1320, 770, 628],  width: 345 },
  { box: [920, 725, 1080, 1162], width: 390 },
];

/** apaga o fundo branco que encosta nas bordas, a franja clara colada nele e pedacinhos soltos */
function dropWhite(data, w, h) {
  if (data[3] === 0 && data[(w * h - 1) * 4 + 3] === 0) return dropAlpha(data, w, h);   // fundo transparente
  const light = (i, t) => { const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2]; return Math.min(r, g, b) > t && Math.max(r, g, b) - Math.min(r, g, b) < 28; };
  const gone = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const i = st.pop(); if (gone[i] || !light(i, 222)) continue;
    gone[i] = 1; const x = i % w, y = (i / w) | 0;
    if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w);
  }
  for (let pass = 0; pass < 2; pass++) {
    const kill = [];
    for (let i = 0; i < w * h; i++) {
      if (gone[i] || !light(i, 170)) continue; const x = i % w, y = (i / w) | 0;
      if ((x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || (y > 0 && gone[i - w]) || (y < h - 1 && gone[i + w])) kill.push(i);
    }
    for (const i of kill) gone[i] = 1;
  }
  const lab = new Int32Array(w * h).fill(-1), sizes = [];
  for (let i = 0; i < w * h; i++) {
    if (gone[i] || lab[i] >= 0) continue;
    const id = sizes.length, q = [i]; lab[i] = id; let n = 0;
    while (q.length) {
      const j = q.pop(); n++; const x = j % w, y = (j / w) | 0;
      for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w])
        if (k !== false && !gone[k] && lab[k] < 0) { lab[k] = id; q.push(k); }
    }
    sizes.push(n);
  }
  const big = Math.max(...sizes);
  for (let i = 0; i < w * h; i++) data[i * 4 + 3] = gone[i] || sizes[lab[i]] < big * .01 ? 0 : 255;
}

/** fundo já transparente: alfa duro (pixel art) e some com fiapos soltos */
function dropAlpha(data, w, h) {
  const on = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) on[i] = data[i * 4 + 3] > 100 ? 1 : 0;
  const lab = new Int32Array(w * h).fill(-1), sizes = [], edge = [];
  for (let i = 0; i < w * h; i++) {
    if (!on[i] || lab[i] >= 0) continue;
    const id = sizes.length, q = [i]; lab[i] = id; let n = 0; edge[id] = false;
    while (q.length) {
      const j = q.pop(); n++; const x = j % w, y = (j / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge[id] = true;   // encosta na borda: letras do vizinho
      for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w])
        if (k !== false && on[k] && lab[k] < 0) { lab[k] = id; q.push(k); }
    }
    sizes.push(n);
  }
  const big = Math.max(...sizes);
  for (let i = 0; i < w * h; i++) data[i * 4 + 3] = on[i] && sizes[lab[i]] >= big * .004 && (!edge[lab[i]] || sizes[lab[i]] === big) ? 255 : 0;
}

async function trimResize(buf, w, h, width, file) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) if (buf[i * 4 + 3] > 20) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).resize({ width, kernel: 'lanczos3' }).png().toBuffer();
  await sharp(out).toFile(file);
  const m = await sharp(out).metadata();
  console.log(path.basename(file), m.width + '×' + m.height, 'recorte', [x0, y0, x1, y1].join(','), 'de', w + '×' + h);
  if (PREV) {
    fs.mkdirSync(PREV, { recursive: true });
    await sharp({ create: { width: m.width + 40, height: m.height + 40, channels: 4, background: '#5c9e44' } })
      .composite([{ input: out, left: 20, top: 20 }]).png().toFile(path.join(PREV, path.basename(file)));
  }
}

(async () => {
  const src = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let n = 0; n < CASTLES.length; n++) {
    const [bx, by, bw0, bh0] = CASTLES[n].box, bw = Math.min(bw0, src.info.width - bx), bh = Math.min(bh0, src.info.height - by), buf = Buffer.alloc(bw * bh * 4);
    for (let y = 0; y < bh; y++) src.data.copy(buf, y * bw * 4, ((by + y) * src.info.width + bx) * 4, ((by + y) * src.info.width + bx + bw) * 4);
    dropWhite(buf, bw, bh);
    await trimResize(buf, bw, bh, CASTLES[n].width, path.join(OUT, `castelo${n + 1}.png`));
  }
})();
