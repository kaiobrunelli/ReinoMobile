// Recorta a 2ª folha de interface (fundo xadrez "falso", pintado na imagem) em peças PNG transparentes.
// 1) pinta de transparente tudo que é xadrez cinza-claro ligado à borda (flood fill)
// 2) acha as peças (componentes ligados) e salva cada uma: assets/ui/kit2/pecaNN_x_y.png
// Uso: node tools/recortar-kit2.js assets/ui/originais/kit2-folha.webp assets/ui/kit2   (precisa do pacote sharp)
const sharp = require('sharp');
const fs = require('fs');
const [SRC, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const isBg = p => { const i = p * 4, r = data[i], g = data[i + 1], b = data[i + 2]; return Math.max(r, g, b) - Math.min(r, g, b) < 20 && r > 160; };
  // 1) flood fill do fundo a partir das bordas
  const bg = new Uint8Array(N), st = [];
  for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
  while (st.length) {
    const p = st.pop(); if (bg[p] || !isBg(p)) continue; bg[p] = 1;
    const x = p % W;
    if (x > 0) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (p >= W) st.push(p - W); if (p < N - W) st.push(p + W);
  }
  // borda macia: pixel de peça encostado no fundo e claro/cinza fica meio transparente
  for (let p = 0; p < N; p++) {
    if (bg[p]) { data[p * 4 + 3] = 0; continue; }
    const x = p % W, near = (x > 0 && bg[p - 1]) || (x < W - 1 && bg[p + 1]) || (p >= W && bg[p - W]) || (p < N - W && bg[p + W]);
    if (near) { const i = p * 4, r = data[i], g = data[i + 1], b = data[i + 2]; if (Math.max(r, g, b) - Math.min(r, g, b) < 28 && r > 140) data[i + 3] = 110; }
  }
  // 2) componentes ligados (8 vizinhos) = peças
  const lab = new Int32Array(N).fill(-1), boxes = [];
  for (let p0 = 0; p0 < N; p0++) {
    if (bg[p0] || lab[p0] >= 0) continue;
    const id = boxes.length, b = { x0: W, y0: H, x1: 0, y1: 0, n: 0 }; boxes.push(b);
    const s = [p0]; lab[p0] = id;
    while (s.length) {
      const p = s.pop(), x = p % W, y = (p / W) | 0; b.n++;
      if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const q = ny * W + nx; if (!bg[q] && lab[q] < 0) { lab[q] = id; s.push(q); }
      }
    }
  }
  const keep = boxes.map((b, id) => ({ ...b, id })).filter(b => b.n > 1500).sort((a, b) => (a.y0 - b.y0) || (a.x0 - b.x0));
  const img = sharp(Buffer.from(data), { raw: { width: W, height: H, channels: 4 } });
  const raw = await img.png().toBuffer();
  let k = 0;
  for (const b of keep) {
    const pad = 2, left = Math.max(0, b.x0 - pad), top = Math.max(0, b.y0 - pad), width = Math.min(W - left, b.x1 - b.x0 + 1 + pad * 2), height = Math.min(H - top, b.y1 - b.y0 + 1 + pad * 2);
    // só os pixels desta peça (outras peças vizinhas dentro da caixa somem)
    const crop = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const p = (top + y) * W + left + x, o = (y * width + x) * 4;
      if (lab[p] === b.id) data.copy(crop, o, p * 4, p * 4 + 4);
    }
    const name = `peca${String(k++).padStart(2, '0')}_${b.x0}_${b.y0}.png`;
    await sharp(crop, { raw: { width, height, channels: 4 } }).png().toFile(`${OUT}/${name}`);
    console.log(name, `${width}x${height}`);
  }
})();
