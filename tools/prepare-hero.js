// Gera as folhas do Herói (cavaleiro montado) no formato do jogo: quadros 192x192, cascos em (96, 150).
// As imagens de origem têm o fundo "xadrez" desenhado (sem transparência): ele é removido por
// preenchimento a partir das bordas (só cinza neutro claro que encosta no fundo some).
// Uso: node tools/prepare-hero.js <andando.webp> <atacando.webp> assets/units/hero <pasta de prévia>   (precisa do sharp)
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const [RUN, ATK, OUT, PREV] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(PREV, { recursive: true });

const CELL = 192, AX = 96, AY = 150, TARGET_H = 122;   // altura do herói (pluma → cascos) no jogo

async function load(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const img = { data, w: info.width, h: info.height };
  removeChecker(img);
  return img;
}

/** apaga o xadrez: flood fill a partir das bordas sobre cinza neutro claro; depois tira a franja clara */
function removeChecker(img) {
  const { data, w, h } = img, N = w * h;
  const neutral = (i, min) => { const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    return Math.max(r, g, b) - Math.min(r, g, b) < 16 && (r + g + b) / 3 > min; };
  const gone = new Uint8Array(N), stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop();
    if (gone[i] || !neutral(i, 172)) continue;
    gone[i] = 1;
    const x = i % w, y = (i / w) | 0;
    if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
  }
  // franja: pixels cinza-claros colados no fundo removido (mistura do contorno com o xadrez)
  for (let pass = 0; pass < 2; pass++) {
    const kill = [];
    for (let i = 0; i < N; i++) {
      if (gone[i] || !neutral(i, 135)) continue;
      const x = i % w;
      if ((x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || gone[i - w] || gone[i + w]) kill.push(i);
    }
    for (const i of kill) gone[i] = 1;
  }
  for (let i = 0; i < N; i++) if (gone[i]) data[i * 4 + 3] = 0;
}

const opaque = (img, x, y) => img.data[(y * img.w + x) * 4 + 3] > 60;

/** dentro de uma casa, apaga pedaços pequenos que encostam na borda (ponta da lança do quadro vizinho) */
function dropSpill(img, sx0, sx1) {
  const { w, h } = img, seen = new Uint8Array(w * h), comps = [];
  for (let y = 0; y < h; y++) for (let x = sx0; x <= sx1; x++) {
    const i0 = y * w + x; if (seen[i0] || !opaque(img, x, y)) continue;
    const list = [], st = [i0]; seen[i0] = 1; let edge = false;
    while (st.length) {
      const i = st.pop(), cx = i % w, cy = (i / w) | 0; list.push(i);
      if (cx === sx0 || cx === sx1) edge = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx, ny = cy + dy; if (nx < sx0 || nx > sx1 || ny < 0 || ny >= h) continue;
        const j = ny * w + nx; if (!seen[j] && opaque(img, nx, ny)) { seen[j] = 1; st.push(j); }
      }
    }
    comps.push({ list, edge });
  }
  const big = Math.max(...comps.map(c => c.list.length));
  for (const c of comps) if (c.edge && c.list.length < big * .2) for (const i of c.list) img.data[i * 4 + 3] = 0;
}

/** n quadros: cada um ocupa 1/n da largura (as lanças quase encostam no quadro vizinho, então não dá para cortar pelos vãos) */
function frames(img, n) {
  const slot = img.w / n, out = [];
  for (let f = 0; f < n; f++) {
    const sx0 = Math.round(f * slot), sx1 = Math.round((f + 1) * slot) - 1;
    dropSpill(img, sx0, sx1);
    let x0 = img.w, x1 = -1, y0 = img.h, y1 = -1;
    for (let y = 0; y < img.h; y++) for (let x = sx0; x <= sx1; x++) if (opaque(img, x, y)) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    out.push({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
  }
  return out;
}

/** recorta da imagem já limpa e reduz (vizinho mais próximo) */
async function piece(img, b, s) {
  const w = Math.max(1, Math.round(b.w * s)), h = Math.max(1, Math.round(b.h * s));
  const buf = await sharp(img.data, { raw: { width: img.w, height: img.h, channels: 4 } })
    .extract({ left: b.x, top: b.y, width: b.w, height: b.h }).resize(w, h, { kernel: 'nearest' }).raw().toBuffer();
  for (let i = 3; i < buf.length; i += 4) buf[i] = buf[i] > 110 ? 255 : 0;
  return { buf, w, h };
}
const png = (buf, w, h) => sharp(buf, { raw: { width: w, height: h, channels: 4 } }).png();

async function strip(name, pieces) {
  const W = CELL * pieces.length, out = Buffer.alloc(W * CELL * 4);
  pieces.forEach((p, f) => {
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const si = (y * p.w + x) * 4; if (!p.buf[si + 3]) continue;
      const dx = f * CELL + p.ox + x, dy = p.oy + y;
      if (dx < f * CELL || dx >= (f + 1) * CELL || dy < 0 || dy >= CELL) continue;
      p.buf.copy(out, (dy * W + dx) * 4, si, si + 4);
    }
  });
  await png(out, W, CELL).toFile(path.join(OUT, name));
  await png(out, W, CELL).resize(W * 2, CELL * 2, { kernel: 'nearest' }).toFile(path.join(PREV, name));
}

(async () => {
  const run = await load(RUN), atk = await load(ATK);
  const rb = frames(run, 4), ab = frames(atk, 4);
  const s = TARGET_H / ab[0].h;    // escala pelo cavalo parado (1º quadro do ataque)
  console.log('escala', s.toFixed(3), '\nandar', rb, '\natacar', ab);

  // cada folha tem sua linha do chão (cascos mais baixos) e cada quadro mantém a posição dentro da sua "casa" (1/4 da largura)
  const sheet = async (img, boxes) => {
    const feet = Math.max(...boxes.map(b => b.y + b.h)), slot = img.w / 4;
    const out = [];
    for (let f = 0; f < 4; f++) {
      const b = boxes[f], p = await piece(img, b, s);
      const cx = f * slot + slot / 2;   // centro da casa no original
      out.push({ ...p, ox: AX + Math.round((b.x - cx) * s) + 10, oy: AY - Math.round((feet - b.y) * s) });
    }
    return out;
  };
  const runP = await sheet(run, rb), atkP = await sheet(atk, ab);
  // alinha cada quadro ao 1º do ataque comparando a metade de baixo (cavalo): menor tremida entre quadros
  const ref = atkP[0];
  const mask = p => { const m = new Set(); for (let y = Math.round(p.h * .5); y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.buf[(y * p.w + x) * 4 + 3]) m.add((p.oy + y) * 1000 + p.ox + x); return m; };
  const refM = mask(ref);
  for (const p of [...atkP.slice(1), ...runP]) {
    let best = 0, bestN = -1;
    for (let dx = -24; dx <= 24; dx++) {
      let n = 0; for (const k of mask({ ...p, ox: p.ox + dx })) if (refM.has(k)) n++;
      if (n > bestN) { bestN = n; best = dx; }
    }
    p.ox += best;
  }
  await strip('Hero_Run.png', runP);
  await strip('Hero_Attack.png', atkP);

  // IDLE: cavalo parado (1º quadro do ataque) respirando — cavaleiro e pescoço sobem/descem 1px, patas paradas
  const base = atkP[0], cut = Math.round(base.h * .6);
  const breathe = shift => {
    const buf = Buffer.alloc(base.buf.length);
    for (let y = 0; y < base.h; y++) {
      const src = y < cut ? y - shift : y;
      if (src < 0) continue;
      base.buf.copy(buf, y * base.w * 4, src * base.w * 4, (src + 1) * base.w * 4);
    }
    return { ...base, buf };
  };
  await strip('Hero_Idle.png', [breathe(0), breathe(1), breathe(2), breathe(1)]);
  console.log('ok');
})();
