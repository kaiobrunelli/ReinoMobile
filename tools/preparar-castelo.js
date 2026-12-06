// Prepara a arte nova dos prédios:
//  - castelo-niveis.webp: 4 castelos (1º a 4º nível) num quadro 2×2 com fundo preto e o nome embaixo de cada um.
//    Cada quadrante vira assets/buildings/castelo<N>.png (fundo preto removido por preenchimento a partir das bordas).
//  - torre-arcana.webp (já transparente): recorta e reduz → assets/buildings/torre-arcana.png (Casa do Mago)
// Uso: node tools/preparar-castelo.js <pasta-das-originais> [pasta-de-prévia]   (precisa do sharp)
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const [SRC, PREV] = process.argv.slice(2);
const OUT = path.join(__dirname, '..', 'assets', 'buildings');

// quadrantes [x, y, largura, altura] sem o texto · largura final no jogo (o castelo ocupa 5 tiles = 320 px)
const CASTLES = [
  { box: [0, 150, 1000, 700],     width: 236 },
  { box: [1000, 150, 1000, 700],  width: 300 },
  { box: [0, 1020, 1000, 862],    width: 318 },
  { box: [1000, 1000, 1000, 885], width: 330 },
];

/** apaga o fundo quase preto que encosta nas bordas; depois a franja escura colada nele */
function dropBlack(data, w, h) {
  const dark = (i, t) => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < t;
  const gone = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const i = st.pop(); if (gone[i] || !dark(i, 16)) continue;
    gone[i] = 1; const x = i % w, y = (i / w) | 0;
    if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w);
  }
  for (let pass = 0; pass < 2; pass++) {
    const kill = [];
    for (let i = 0; i < w * h; i++) {
      if (gone[i] || !dark(i, 9)) continue; const x = i % w, y = (i / w) | 0;
      if ((x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || (y > 0 && gone[i - w]) || (y < h - 1 && gone[i + w])) kill.push(i);
    }
    for (const i of kill) gone[i] = 1;
  }
  // pedaços soltos pequenos (pedrinhas longe, sujeira) somem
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
  for (let i = 0; i < w * h; i++) data[i * 4 + 3] = gone[i] || sizes[lab[i]] < big * .002 ? 0 : 255;
}

async function trimResize(buf, w, h, width, file) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) if (buf[i * 4 + 3] > 20) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).resize({ width, kernel: 'lanczos3' }).png().toBuffer();
  await sharp(out).toFile(file);
  const m = await sharp(out).metadata();
  console.log(path.basename(file), m.width + '×' + m.height);
  if (PREV) {
    fs.mkdirSync(PREV, { recursive: true });
    await sharp({ create: { width: m.width + 40, height: m.height + 40, channels: 4, background: '#5c9e44' } })
      .composite([{ input: out, left: 20, top: 20 }]).png().toFile(path.join(PREV, path.basename(file)));
  }
}

(async () => {
  const src = await sharp(path.join(SRC, 'castelo-niveis.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let n = 0; n < CASTLES.length; n++) {
    const [bx, by, bw, bh] = CASTLES[n].box, buf = Buffer.alloc(bw * bh * 4);
    for (let y = 0; y < bh; y++) src.data.copy(buf, y * bw * 4, ((by + y) * src.info.width + bx) * 4, ((by + y) * src.info.width + bx + bw) * 4);
    dropBlack(buf, bw, bh);
    await trimResize(buf, bw, bh, CASTLES[n].width, path.join(OUT, `castelo${n + 1}.png`));
  }
  const t = await sharp(path.join(SRC, 'torre-arcana.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < t.data.length; i += 4) t.data[i] = t.data[i] > 90 ? 255 : 0;
  await trimResize(t.data, t.info.width, t.info.height, 176, path.join(OUT, 'torre-arcana.png'));
})();
