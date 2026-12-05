// Monta as peças de UI do Tiny Swords (que vêm separadas por espaços vazios)
// em imagens contínuas prontas para 9-slice (CSS border-image).
// Uso: npm run ui:reino   →  gera assets/ui/*.png + ui.json
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const PACK = path.join(__dirname, '..', 'Tiny Swords (Free Pack)(1)', 'Tiny Swords (Free Pack)', 'UI Elements', 'UI Elements');
const OUT = path.join(__dirname, '..', 'assets', 'ui');
fs.mkdirSync(OUT, { recursive: true });

async function raw(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

// faixas contínuas de colunas/linhas com algum pixel opaco
function runs(img, axis, from = 0, to = axis === 'x' ? img.w : img.h, crossFrom = 0, crossTo = axis === 'x' ? img.h : img.w) {
  const out = []; let start = -1;
  for (let i = from; i < to; i++) {
    let any = false;
    for (let j = crossFrom; j < crossTo && !any; j++) {
      const x = axis === 'x' ? i : j, y = axis === 'x' ? j : i;
      if (img.data[(y * img.w + x) * 4 + 3] > 8) any = true;
    }
    if (any && start < 0) start = i;
    if (!any && start >= 0) { out.push([start, i]); start = -1; }
  }
  if (start >= 0) out.push([start, to]);
  return out;
}

// junta as peças (cols × rows) numa imagem contínua
async function compose(file, name, { region } = {}) {
  const img = await raw(file);
  const [rx0, ry0, rx1, ry1] = region || [0, 0, img.w, img.h];
  const cols = runs(img, 'x', rx0, rx1, ry0, ry1);
  const rows = runs(img, 'y', ry0, ry1, rx0, rx1);
  const W = cols.reduce((s, [a, b]) => s + b - a, 0);
  const H = rows.reduce((s, [a, b]) => s + b - a, 0);
  const layers = []; let oy = 0;
  for (const [y0, y1] of rows) {
    let ox = 0;
    for (const [x0, x1] of cols) {
      const piece = await sharp(file).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer();
      layers.push({ input: piece, left: ox, top: oy });
      ox += x1 - x0;
    }
    oy += y1 - y0;
  }
  await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers).png({ compressionLevel: 9 }).toFile(path.join(OUT, name + '.png'));
  const meta = {
    w: W, h: H,
    left: cols[0][1] - cols[0][0], right: cols.at(-1)[1] - cols.at(-1)[0],
    top: rows[0][1] - rows[0][0], bottom: rows.at(-1)[1] - rows.at(-1)[0],
  };
  console.log(name.padEnd(14), JSON.stringify(meta), `cols=${cols.length} rows=${rows.length}`);
  return meta;
}

(async () => {
  const meta = {};
  meta.paper     = await compose(path.join(PACK, 'Papers', 'RegularPaper.png'), 'paper');
  meta.paper2    = await compose(path.join(PACK, 'Papers', 'SpecialPaper.png'), 'paper-special');
  meta.wood      = await compose(path.join(PACK, 'Wood Table', 'WoodTable.png'), 'woodtable');
  meta.banner    = await compose(path.join(PACK, 'Banners', 'Banner.png'), 'banner');
  meta.bar       = await compose(path.join(PACK, 'Bars', 'BigBar_Base.png'), 'bar-base');
  meta.barSmall  = await compose(path.join(PACK, 'Bars', 'SmallBar_Base.png'), 'bar-small');
  meta.btnBig    = await compose(path.join(PACK, 'Buttons', 'BigBlueButton_Regular.png'), 'btn-big');
  meta.btnBigDn  = await compose(path.join(PACK, 'Buttons', 'BigBlueButton_Pressed.png'), 'btn-big-down');
  meta.btnRed    = await compose(path.join(PACK, 'Buttons', 'BigRedButton_Regular.png'), 'btn-big-red');
  meta.btnRedDn  = await compose(path.join(PACK, 'Buttons', 'BigRedButton_Pressed.png'), 'btn-big-red-down');
  // SmallRibbons: 10 faixas de 64px (azul→, azul←, vermelho→, vermelho←, amarelo, roxo, preto)
  const ribbons = { 'ribbon-blue': 0, 'ribbon-red': 2, 'ribbon-yellow': 4, 'ribbon-purple': 6 };
  for (const [name, row] of Object.entries(ribbons))
    meta[name] = await compose(path.join(PACK, 'Ribbons', 'SmallRibbons.png'), name, { region: [0, row * 64, 320, row * 64 + 64] });
  fs.writeFileSync(path.join(OUT, 'ui.json'), JSON.stringify(meta, null, 1));
})();
