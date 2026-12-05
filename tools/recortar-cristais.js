// Recorta a folha de cristais míticos (grade 4×4, fundo preto com linhas de grade) em ícones 128×128.
// O brilho dos cristais depende do fundo escuro, então cada um vira um "ladrilho" com cantos arredondados
// (como uma casa de inventário) em vez de recortar o contorno.
// Uso: node tools/recortar-cristais.js assets/ui/originais/cristais-miticos.webp assets/ui/crystals   (precisa do pacote sharp)
const sharp = require('sharp');
const fs = require('fs');
sharp.cache(false);
const [SRC, OUT] = process.argv.slice(2);
const NAMES = ['fire', 'void', 'nature', 'ocean', 'frost', 'storm', 'moon', 'rune', 'venom', 'royal', 'sun', 'spirit', 'blood', 'sky', 'gear', 'fae'];
const S = 128, R = 22;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="${S}" height="${S}" rx="${R}" ry="${R}" fill="#fff"/></svg>`);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const m = await sharp(SRC).metadata(), cw = Math.floor(m.width / 4), ch = Math.floor(m.height / 4), inset = Math.round(cw * .035);
  for (let k = 0; k < 16; k++) {
    const tile = await sharp(SRC).extract({ left: (k % 4) * cw + inset, top: Math.floor(k / 4) * ch + inset, width: cw - inset * 2, height: ch - inset * 2 })
      .resize(S, S).png().toBuffer();
    await sharp(tile).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toFile(`${OUT}/${NAMES[k]}.png`);
  }
  console.log('ok', NAMES.length);
})();
