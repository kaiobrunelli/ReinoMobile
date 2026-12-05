// Prepara arte de prédio gerada com fundo xadrez "desenhado" (sem transparência de verdade):
// remove o xadrez por flood-fill a partir das bordas, recorta e reduz para a escala do jogo.
// Uso: node tools/preparar-predio.js <entrada.png> <saida.png> <largura-final> [conferencia.png]
// Precisa do pacote "sharp" (rode com NODE_PATH apontando para onde ele estiver).
const sharp = require('sharp');
sharp.cache(false);
const [IN, OUT, WIDTH, CHECK] = process.argv.slice(2);

(async () => {
  const { data, info } = await sharp(IN).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  // as duas cores do xadrez: amostra dos cantos (cinza escuro e cinza claro)
  const lum = i => (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3;
  const gray = i => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) - Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 14;
  const hist = new Map();
  for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) { const k = Math.round(lum(y * w + x) / 8); hist.set(k, (hist.get(k) ?? 0) + 1); }
  const tones = [...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k * 8);
  const isBg = (i, tol) => gray(i) && tones.some(t => Math.abs(lum(i) - t) < tol);
  const gone = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const i = st.pop(); if (gone[i] || !isBg(i, 18)) continue;
    gone[i] = 1; const x = i % w, y = (i / w) | 0;
    if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w);
  }
  // bolsões de xadrez cercados pelo prédio (vistos por vãos): regiões de fundo com os DOIS tons misturados
  {
    const seen = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (gone[i] || seen[i] || !isBg(i, 18)) continue;
      const q = [i], reg = []; seen[i] = 1; const cnt = [0, 0];
      while (q.length) {
        const j = q.pop(); reg.push(j); cnt[Math.abs(lum(j) - tones[0]) < Math.abs(lum(j) - tones[1]) ? 0 : 1]++;
        const x = j % w, y = (j / w) | 0;
        for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w])
          if (k !== false && !gone[k] && !seen[k] && isBg(k, 18)) { seen[k] = 1; q.push(k); }
      }
      const n = reg.length, mix = Math.min(cnt[0], cnt[1]) / n;
      if (n > 300 && mix > .2) for (const j of reg) gone[j] = 1;          // xadrez de verdade: some
    }
  }
  // borda: pixels cinza misturados com o fundo (até 3 passadas)
  for (let pass = 0; pass < 3; pass++) {
    const kill = [];
    for (let i = 0; i < w * h; i++) {
      if (gone[i]) continue; const x = i % w, y = (i / w) | 0;
      const nb = (x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || (y > 0 && gone[i - w]) || (y < h - 1 && gone[i + w]);
      if (nb && gray(i) && lum(i) > 95) kill.push(i);
    }
    for (const i of kill) gone[i] = 1;
  }
  // só o maior pedaço conectado e os pedaços grandes (some sujeira solta do fundo)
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
  for (let i = 0; i < w * h; i++) if (gone[i] || sizes[lab[i]] < big * .004) data[i * 4 + 3] = 0;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3]) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cut = sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 });
  const out = await cut.resize({ width: +WIDTH, kernel: 'lanczos3' }).png().toBuffer();
  await sharp(out).toFile(OUT);
  const m = await sharp(out).metadata();
  console.log(OUT, m.width + '×' + m.height, 'fundo', tones.join('/'));
  if (CHECK) await sharp({ create: { width: m.width + 40, height: m.height + 40, channels: 4, background: '#6aa84f' } })
    .composite([{ input: out, left: 20, top: 20 }]).png().toFile(CHECK);
})();
