// Cores derivadas prontas em arquivo (hoje só o Verde): a arte azul com o azul trocado de matiz, igual ao recolorImg do assets.js.
// Por quê: aberto pelo arquivo (file://) o navegador proíbe ler os pixels das imagens (canvas "contaminado"),
// então o jogo não consegue pintar o verde na hora e carrega estas imagens prontas.
// Saída: assets/cores/<cor>/<mesmo caminho dentro do pacote Tiny Swords>.
// Rode de novo se mudar a arte azul ou o "recolor" de uma cor no config.js.
// Uso: node tools/gerar-cores.js   (precisa do sharp)
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, '..');

/** mesmo cálculo do recolorImg (assets.js): só os pixels azuis mudam de matiz */
function recolor(p, [h0, h1], to) {
  const mid = (h0 + h1) / 2;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn;
    if (dl < .08) continue;
    let h = mx === r ? ((gg - b) / dl) % 6 : mx === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4; h *= 60; if (h < 0) h += 360;
    if (h < h0 || h > h1) continue;
    const l = (mx + mn) / 2, s = dl / (1 - Math.abs(2 * l - 1));
    const nh = ((to + (h - mid) * .6) % 360 + 360) % 360;
    const C2 = (1 - Math.abs(2 * l - 1)) * s, X = C2 * (1 - Math.abs((nh / 60) % 2 - 1)), m0 = l - C2 / 2;
    const [rr, g2, bb] = nh < 60 ? [C2, X, 0] : nh < 120 ? [X, C2, 0] : nh < 180 ? [0, C2, X] : nh < 240 ? [0, X, C2] : nh < 300 ? [X, 0, C2] : [C2, 0, X];
    p[i] = (rr + m0) * 255; p[i + 1] = (g2 + m0) * 255; p[i + 2] = (bb + m0) * 255;
  }
}

(async () => {
  const { COLORS, UNIT_SHEETS, packUrl } = await import(pathToFileURL(path.join(ROOT, 'src/config.js')).href);
  const PACK = decodeURI(packUrl(''));
  const BUILDING_FILES = ['Castle', 'Barracks', 'Archery', 'Monastery', 'Tower', 'House1', 'House2', 'House3'];   // = assets.js
  let n = 0;
  for (const [id, c] of Object.entries(COLORS)) if (c.recolor) {
    const files = [];
    for (const def of Object.values(UNIT_SHEETS)) {
      if (def.proc || def.only || def.dir) continue;   // só as tropas do pacote que existem em todas as cores (= deriveColor)
      for (const [file] of Object.values(def.anims)) files.push(`Units/${def.folder ?? c.folder} Units/${file}`);
    }
    for (const f of BUILDING_FILES) files.push(`Buildings/${c.folder} Buildings/${f}.png`);
    files.push(`Units/${c.folder} Units/Archer/Arrow.png`, `Units/${c.folder} Units/Monk/Heal_Effect.png`);
    for (const rel of files) {
      const { data, info } = await sharp(path.join(ROOT, PACK, rel)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const p = new Uint8ClampedArray(data.buffer, data.byteOffset, data.length);   // arredonda como o canvas
      recolor(p, c.recolor.from, c.recolor.to);
      const out = path.join(ROOT, 'assets/cores', id, rel);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      await sharp(Buffer.from(p.buffer, p.byteOffset, p.length), { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out);
      n++;
    }
  }
  console.log(`cores derivadas: ${n} imagens em assets/cores/`);
})();
