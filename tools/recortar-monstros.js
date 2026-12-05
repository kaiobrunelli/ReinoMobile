// Recorta monstros da folha de bestiário (uma imagem com todos): flood-fill a partir das bordas
// removendo o fundo bege (e o azul-petróleo de fora do pergaminho). Saída: PNG 2× (pixel art nítido).
// Uso: node tools/recortar-monstros.js <bestiario.webp> assets/units/monsters [pasta-de-conferencia]
// Precisa do pacote "sharp" (não fica no projeto: rode com NODE_PATH apontando para onde ele estiver).
const sharp = require('sharp');
sharp.cache(false);
const [SRC, OUT, CHECK] = process.argv.slice(2);
// nome: [x, y, largura, altura, opções] — opções: maxL (luz máx. do fundo), pockets (limpa bolsões bege), keep (elipse protegida)
const C = (x, y) => [x, y, 120, 104];
const cells = {
  skeleton: [78, 34, 80, 72, { maxL: 217, keep: [122, 54, 17, 15] }],
  shaman:   [...C(566, 24), {}],
  spider:   [...C(314, 150), { pockets: 1 }],
  goblin:   [694, 27, 120, 95, { lines: 1 }],
  goblinT:  [...C(820, 24), {}],
  bat:      [...C(566, 276), { pockets: 1 }],
  hyena:    [...C(186, 150), {}],
  reaper:   [...C(314, 276), {}],
  bee:      [...C(694, 276), { strict: 1, minPart: .15 }],
  bear:     [58, 282, 120, 98, { lines: 1 }],
  panda:    [694, 154, 120, 100, { lines: 1 }],
  turtle:   [812, 140, 156, 116, { lines: 1 }],
  minotaur: [12, 116, 170, 142, { lines: 1 }],
  ogre:     [760, 398, 196, 228, { lines: 1 }],
};

let MAXL = 999, STRICT = 0;
const REFS = [[204, 180, 140], [222, 210, 173], [221, 220, 168], [200, 170, 137], [207, 183, 139]];
const bgLike = (r, g, b, loose) => {
  const l = .3 * r + .59 * g + .11 * b;
  if (STRICT) return REFS.some(([a, c, d]) => Math.hypot(r - a, g - c, b - d) < (loose ? 48 : 34));
  if (g > r + 30 && b > r + 30 && l > 50) return true;          // azul-petróleo fora do pergaminho
  return l < MAXL && l > (loose ? 60 : 85) && r >= g - 6 && r - b > 12 && r - b < 140 && g - b > -4;
};

(async () => {
  const only = process.env.ONLY?.split(',');
  for (const [name, [L, T, W, H, o]] of Object.entries(cells)) {
    if (only && !only.includes(name)) continue;
    const { data, info } = await sharp(SRC).extract({ left: L, top: T, width: W, height: H }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    MAXL = o.maxL ?? 999; STRICT = o.strict ?? 0;
    const w = info.width, h = info.height, px = i => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    const gone = new Uint8Array(w * h), st = [];
    for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
    while (st.length) {
      const i = st.pop(); if (gone[i]) continue;
      const [r, g, b] = px(i); if (!bgLike(r, g, b, false)) continue;
      gone[i] = 1; const x = i % w, y = (i / w) | 0;
      if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w);
    }
    for (let pass = 0; pass < 2; pass++) {   // borda misturada com o fundo
      const kill = [];
      for (let i = 0; i < w * h; i++) {
        if (gone[i]) continue; const x = i % w, y = (i / w) | 0;
        const nb = (x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || (y > 0 && gone[i - w]) || (y < h - 1 && gone[i + w]);
        const [r, g, b] = px(i);
        if (nb && bgLike(r, g, b, true)) kill.push(i);
      }
      for (const i of kill) gone[i] = 1;
    }
    if (o.pockets) for (let i = 0; i < w * h; i++) { const [r, g, b] = px(i); if (bgLike(r, g, b, false) && Math.hypot(r - 204, g - 180, b - 140) < 30) gone[i] = 1; }
    if (o.keep) { const [kx, ky, rx, ry] = o.keep; for (let i = 0; i < w * h; i++) { const x = i % w + L, y = ((i / w) | 0) + T; if (((x - kx) / rx) ** 2 + ((y - ky) / ry) ** 2 < 1) gone[i] = 0; } }
    for (let i = 0; i < w * h; i++) if (gone[i]) data[i * 4 + 3] = 0;
    // linhas retas finas (bordas das células do bestiário): somem
    if (o.lines) {
      const dark = i => data[i * 4 + 3] && (.3 * data[i * 4] + .59 * data[i * 4 + 1] + .11 * data[i * 4 + 2]) < 105;
      const op = i => data[i * 4 + 3] > 0, kill = new Set();
      const thinH = (x, y) => { let a = 0, b = 0; while (a < 4 && x - a - 1 >= 0 && dark(y * w + x - a - 1)) a++; while (b < 4 && x + b + 1 < w && dark(y * w + x + b + 1)) b++;
        return a + b + 1 <= 3 && !(x - a - 1 >= 0 && op(y * w + x - a - 1)) || a + b + 1 <= 3 && !(x + b + 1 < w && op(y * w + x + b + 1)) && !(x - a - 1 >= 0 && op(y * w + x - a - 1)); };
      const thinV = (x, y) => { let a = 0, b = 0; while (a < 4 && y - a - 1 >= 0 && dark((y - a - 1) * w + x)) a++; while (b < 4 && y + b + 1 < h && dark((y + b + 1) * w + x)) b++;
        return a + b + 1 <= 3 && !(y - a - 1 >= 0 && op((y - a - 1) * w + x)) || a + b + 1 <= 3 && !(y + b + 1 < h && op((y + b + 1) * w + x)) && !(y - a - 1 >= 0 && op((y - a - 1) * w + x)); };
      for (let x = 0; x < w; x++) for (let y = 0; y < h;) {          // colunas: trechos verticais longos
        if (!dark(y * w + x)) { y++; continue; }
        let e = y; while (e < h && dark(e * w + x)) e++;
        if (e - y >= (o.run ?? 20)) for (let k = y; k < e; k++) if (thinH(x, k)) kill.add(k * w + x);
        y = e;
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w;) {          // linhas: trechos horizontais longos
        if (!dark(y * w + x)) { x++; continue; }
        let e = x; while (e < w && dark(y * w + e)) e++;
        if (e - x >= (o.run ?? 20)) for (let k = x; k < e; k++) if (thinV(k, y)) kill.add(y * w + k);
        x = e;
      }
      for (const i of kill) data[i * 4 + 3] = 0;
    }
    // fica só o maior pedaço conectado (+ pedaços grandes): some com sujeira solta
    const lab = new Int32Array(w * h).fill(-1), sizes = [];
    for (let i = 0; i < w * h; i++) {
      if (!data[i * 4 + 3] || lab[i] >= 0) continue;
      const id = sizes.length, q = [i]; lab[i] = id; let n = 0;
      while (q.length) {
        const j = q.pop(); n++; const x = j % w, y = (j / w) | 0;
        for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w])
          if (k !== false && data[k * 4 + 3] && lab[k] < 0) { lab[k] = id; q.push(k); }
      }
      sizes.push(n);
    }
    const big = Math.max(...sizes);
    for (let i = 0; i < w * h; i++) if (lab[i] >= 0 && sizes[lab[i]] < Math.max(12, big * (o.minPart ?? .02))) data[i * 4 + 3] = 0;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < w * h; i++) if (data[i * 4 + 3]) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const cut = () => sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: cw, height: ch });
    await cut().resize(cw * 2, ch * 2, { kernel: 'nearest' }).png().toFile(`${OUT}/${name}.png`);
    if (CHECK) await sharp({ create: { width: cw * 3, height: ch * 3, channels: 4, background: '#4a8a4a' } })
      .composite([{ input: await cut().resize(cw * 3, ch * 3, { kernel: 'nearest' }).png().toBuffer() }]).png().toFile(`${CHECK}/${name}_check.png`);
    console.log(name, cw, ch);
  }
})();
