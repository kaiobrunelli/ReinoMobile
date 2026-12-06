// Arte dos Elfos que não é tropa: a Árvore Élfica (prédio) e os projéteis tirados da folha das tropas.
//  - elfos-predio.webp (fundo transparente) → assets/buildings/arvore-elfica.png
//  - elfos-tropas.webp: bola de fogo solta (faixa 4) → assets/units/elves/Fireball.png · flecha roxa (faixa 6) → Elf_Arrow.png
// As tropas em si saem de tools/preparar-tropa.js (ElfBlade, ElfMage, ElfArcher).
// Uso: node tools/preparar-elfos.js <pasta-das-originais>   (precisa do sharp)
const sharp = require('sharp');
const path = require('path');
const SRC = process.argv[2];
const ROOT = path.join(__dirname, '..');

/** recorta pela transparência (alfa duro) e reduz para a largura pedida */
async function cut(file, box, width, out, kernel = 'lanczos3') {
  let img = sharp(path.join(SRC, file)).ensureAlpha();
  if (box) img = img.extract({ left: box[0], top: box[1], width: box[2], height: box[3] });
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) data[i] = data[i] > 100 ? 255 : 0;
  const trimmed = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().trim().toBuffer();
  const res = await sharp(trimmed).resize({ width, kernel }).raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < res.data.length; i += 4) res.data[i] = res.data[i] > 110 ? 255 : 0;
  await sharp(res.data, { raw: { width: res.info.width, height: res.info.height, channels: 4 } }).png().toFile(path.join(ROOT, out));
  console.log(out, res.info.width + '×' + res.info.height);
}

(async () => {
  await cut('elfos-predio.webp', null, 236, 'assets/buildings/arvore-elfica.png');
  await cut('elfos-tropas.webp', [945, 355, 118, 66], 64, 'assets/units/elves/Fireball.png', 'nearest');
  await cut('elfos-tropas.webp', [1090, 595, 102, 36], 62, 'assets/units/elves/Elf_Arrow.png', 'nearest');
})();
