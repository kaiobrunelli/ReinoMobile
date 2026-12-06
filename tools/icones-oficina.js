// Ícones pintados dos materiais da Ferraria, feitos a partir de arte do pacote que ainda não era usada:
// lingotes (gold_bars) recoloridos → Ferro e Aço · esmeralda lapidada recolorida → Gema arcana · pilha de toras (log) → Madeira nobre
// Uso: node tools/icones-oficina.js   (precisa do pacote sharp)
const sharp = require('sharp');
const I = n => `assets/ui/icons/${n}.png`;
(async () => {
  // ferro: lingotes escuros, cinza-chumbo
  await sharp(I('gold_bars')).tint({ r: 118, g: 112, b: 108 }).linear(.8, -4).png().toFile(I('iron_bars'));
  // aço: lingotes claros, azul-prateados
  await sharp(I('gold_bars')).tint({ r: 110, g: 175, b: 245 }).linear(1.08, 6).png().toFile(I('steel_bars'));
  // gema arcana: a esmeralda lapidada girada para o roxo
  await sharp(I('emerald')).modulate({ hue: 175, saturation: 1.15, brightness: 1.05 }).png().toFile(I('arcane_gem'));
  // madeira nobre: três toras empilhadas (duas embaixo, uma em cima), num tom mais quente
  const trim = await sharp(I('log')).trim().png().toBuffer({ resolveWithObject: true }), S = 128;
  const w = Math.round(S * .56), h = Math.round(trim.info.height * w / trim.info.width);
  const log = await sharp(trim.data).resize(w, h).modulate({ hue: -8, saturation: 1.25, brightness: .95 }).png().toBuffer();
  const base = Math.round(S * .66);
  await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: log, left: 0, top: base - Math.round(h / 2) },
      { input: log, left: S - w, top: base - Math.round(h / 2) },
      { input: log, left: Math.round((S - w) / 2), top: base - Math.round(h * 1.1) },
    ]).png().toFile(I('plank_stack'));
  console.log('ícones da oficina gerados');
})();
