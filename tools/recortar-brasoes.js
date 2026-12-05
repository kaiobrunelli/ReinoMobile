// Recorta a folha de brasões (grade 4×4, fundo quase preto) em PNGs 160×160 com transparência.
// O fundo sai por flood-fill dos pixels bem escuros; depois um contorno escuro de 3px é redesenhado em volta.
// Uso: node tools/recortar-brasoes.js assets/ui/originais/brasoes.webp assets/ui/badges   (precisa do pacote sharp)
const sharp = require('sharp');
const fs = require('fs');
sharp.cache(false);
const [SRC, OUT] = process.argv.slice(2);
const NAMES = ['phoenix', 'forge', 'shadow', 'kraken', 'spider', 'stag', 'frost', 'arcane', 'sun', 'demon', 'eagle', 'serpent', 'skull', 'knight', 'boar', 'abyss'];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const meta = await sharp(SRC).metadata(), cw = Math.floor(meta.width / 4), ch = Math.floor(meta.height / 4);
  for (let k = 0; k < 16; k++) {
    const { data, info } = await sharp(SRC).extract({ left: (k % 4) * cw, top: Math.floor(k / 4) * ch, width: cw, height: ch }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height, N = w * h;
    const dark = i => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 40;
    const gone = new Uint8Array(N), st = [];
    for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
    while (st.length) {
      const i = st.pop(); if (gone[i] || !dark(i)) continue;
      gone[i] = 1; const x = i % w, y = (i / w) | 0;
      if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w);
    }
    // brilho fraco em volta (halo colorido bem escuro): também sai
    for (let pass = 0; pass < 4; pass++) {
      const kill = [];
      for (let i = 0; i < N; i++) {
        if (gone[i]) continue; const x = i % w, y = (i / w) | 0;
        const nb = (x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || (y > 0 && gone[i - w]) || (y < h - 1 && gone[i + w]);
        if (nb && Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 70) kill.push(i);
      }
      for (const i of kill) gone[i] = 1;
    }
    // só o maior pedaço (some poeira solta) e contorno novo de 3px
    const lab = new Int32Array(N).fill(-1), sizes = [];
    for (let i = 0; i < N; i++) {
      if (gone[i] || lab[i] >= 0) continue;
      const id = sizes.length, q = [i]; lab[i] = id; let n = 0;
      while (q.length) { const j = q.pop(); n++; const x = j % w, y = (j / w) | 0;
        for (const t of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w]) if (t !== false && !gone[t] && lab[t] < 0) { lab[t] = id; q.push(t); } }
      sizes.push(n);
    }
    const big = Math.max(...sizes);
    for (let i = 0; i < N; i++) if (!gone[i] && sizes[lab[i]] < big * .01) gone[i] = 1;
    const ring = new Uint8Array(N), R = 3;
    for (let i = 0; i < N; i++) {
      if (!gone[i]) continue; const x = i % w, y = (i / w) | 0;
      outer: for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        if (dx * dx + dy * dy > R * R) continue;
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        if (!gone[yy * w + xx]) { ring[i] = 1; break outer; }
      }
    }
    for (let i = 0; i < N; i++) {
      if (ring[i]) { data[i * 4] = 27; data[i * 4 + 1] = 18; data[i * 4 + 2] = 12; data[i * 4 + 3] = 255; }
      else if (gone[i]) data[i * 4 + 3] = 0;
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) if (data[i * 4 + 3]) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const icon = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
      .resize(152, 152, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    await sharp({ create: { width: 160, height: 160, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: icon, left: 4, top: 4 }]).png().toFile(`${OUT}/${NAMES[k]}.png`);
  }
  console.log('ok', NAMES.length);
})();
