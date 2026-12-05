// Gera as folhas do Mago no formato do Tiny Swords (quadros 192x192, pés em 96,134).
// Uso: node tools/prepare-wizard.js <pasta com 14.png (corrida), 15.png (ataque), 16.webp (magia)> assets/units/wizard <pasta de prévia>  (precisa do sharp: npm install)
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const [IN, OUT, PREV] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(PREV, { recursive: true });

const CELL = 192, AX = 96, AY = 134, TARGET_H = 84;   // altura do mago (chapéu → pés) no jogo
const FX = 64;

async function raw(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, file };
}
const opaque = (img, x, y) => img.data[(y * img.w + x) * 4 + 3] > 60;

/** separa os N quadros pelas maiores faixas vazias entre colunas */
function frames(img, n) {
  const col = new Uint8Array(img.w);
  for (let x = 0; x < img.w; x++) for (let y = 0; y < img.h; y++) if (opaque(img, x, y)) { col[x] = 1; break; }
  const runs = []; let s = -1;
  for (let x = 0; x <= img.w; x++) { const v = x < img.w && col[x]; if (v && s < 0) s = x; if (!v && s >= 0) { runs.push([s, x - 1]); s = -1; } }
  // junta pedaços até sobrarem n grupos (corta nos n-1 maiores buracos)
  const gaps = runs.slice(1).map((r, i) => ({ i, g: r[0] - runs[i][1] })).sort((a, b) => b.g - a.g).slice(0, n - 1).map(o => o.i).sort((a, b) => a - b);
  const groups = []; let start = 0;
  for (const gi of [...gaps, runs.length - 1]) { groups.push([runs[start][0], runs[gi][1]]); start = gi + 1; }
  return groups.map(([x0, x1]) => {
    let y0 = img.h, y1 = -1;
    for (let y = 0; y < img.h; y++) for (let x = x0; x <= x1; x++) if (opaque(img, x, y)) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  });
}

/** recorta, reduz (vizinho mais próximo) e devolve buffer RGBA + tamanho */
async function piece(file, b, s) {
  const w = Math.max(1, Math.round(b.w * s)), h = Math.max(1, Math.round(b.h * s));
  const buf = await sharp(file).extract({ left: b.x, top: b.y, width: b.w, height: b.h })
    .resize(w, h, { kernel: 'nearest' }).ensureAlpha().raw().toBuffer();
  // limpa semitransparência (pixel art: ou tem pixel, ou não tem)
  for (let i = 3; i < buf.length; i += 4) buf[i] = buf[i] > 110 ? 255 : 0;
  return { buf, w, h };
}
const png = (buf, w, h) => sharp(buf, { raw: { width: w, height: h, channels: 4 } }).png();

/** monta uma tira de quadros 192x192; cada peça é posicionada com os pés em (AX, AY) */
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
  const run = await raw(path.join(IN, '14.png')), atk = await raw(path.join(IN, '15.png')), fx = await raw(path.join(IN, '16.webp'));
  const rb = frames(run, 4), ab = frames(atk, 4), fb = frames(fx, 4);
  const s = TARGET_H / rb[0].h;   // mesma escala para correr e atacar
  console.log('escala', s.toFixed(3), 'run', rb, 'atk', ab, 'fx', fb);

  // âncora: pés na base; na horizontal alinha pela borda esquerda (mochila), que não muda entre quadros
  const bodyW = Math.round(rb[0].w * s);
  // vertical: todos os quadros usam a mesma régua do desenho original (topo do chapéu do 1º quadro → pés em AY)
  const top0 = rb[0].y, feet = Math.max(...rb.map(b => b.y + b.h));
  const place = (p, b, ref) => ({ ...p, ox: AX - Math.round(bodyW / 2) + Math.round((b.x - ref.x) * s), oy: AY - Math.round((feet - b.y) * s) });
  // corta a sombra que alguns quadros têm abaixo dos pés
  const trim = b => ({ ...b, h: Math.min(b.h, feet - b.y) });

  const runP = []; for (const b0 of rb) { const b = trim(b0); runP.push(place(await piece(run.file, b, s), b, b)); }
  // ataque: a borda esquerda de cada quadro fica no mesmo lugar do corpo parado
  const atkP = []; for (const b0 of ab) { const b = trim(b0); atkP.push(place(await piece(atk.file, b, s), b, b)); }
  await strip('Wizard_Run.png', runP);
  await strip('Wizard_Attack.png', atkP);

  // IDLE "respirando": parte de cima desce 2px e volta (padrão de pixel art), pernas paradas
  const base = { ...runP[3], oy: AY - runP[3].h }, cut = Math.round(base.h * .62);   // apoiado no chão
  const breathe = shift => {
    const buf = Buffer.alloc(base.buf.length);
    for (let y = 0; y < base.h; y++) {
      const src = y < cut ? y - shift : y;            // cima desce "shift" px; pernas iguais
      if (src < 0) continue;
      base.buf.copy(buf, y * base.w * 4, src * base.w * 4, (src + 1) * base.w * 4);
    }
    // a linha logo abaixo do corte recebe o corpo (sem buraco)
    return { ...base, buf };
  };
  await strip('Wizard_Idle.png', [breathe(0), breathe(1), breathe(2), breathe(1)]);

  // ---- efeitos: [0] carga, [1] estouro, [2] raio (projétil), [3] fumaça ----
  const fs2 = 46 / fb[2].w;                       // raio com ~46px de comprimento
  const fxPiece = async b => { const p = await piece(fx.file, b, fs2); return { ...p, ox: Math.round((FX - p.w) / 2), oy: Math.round((FX - p.h) / 2) }; };
  const fxStrip = async (name, list) => {
    const W = FX * list.length, out = Buffer.alloc(W * FX * 4);
    list.forEach((p, f) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const si = (y * p.w + x) * 4; if (!p.buf[si + 3]) continue;
      const dx = f * FX + p.ox + x, dy = p.oy + y; if (dy < 0 || dy >= FX || dx < f * FX || dx >= (f + 1) * FX) continue;
      p.buf.copy(out, (dy * W + dx) * 4, si, si + 4); } });
    await png(out, W, FX).toFile(path.join(OUT, name));
    await png(out, W, FX).resize(W * 3, FX * 3, { kernel: 'nearest' }).toFile(path.join(PREV, name));
  };
  const orb = await fxPiece(fb[0]), burst = await fxPiece(fb[1]), bolt = await fxPiece(fb[2]), smoke = await fxPiece(fb[3]);
  await fxStrip('Magic_Bolt.png', [bolt]);
  await fxStrip('Magic_Hit.png', [orb, burst, burst, smoke]);
  console.log('ok');
})();
