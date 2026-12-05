// Dá nome às peças recortadas da folha de interface (assets/ui/kit/pecaNN_*.png) e cria variações:
// pergaminho e pedra separados, cartão sem a barra verde, a barra verde como botão, botões vermelho/azul,
// moldura azul-marinho sem a aba de cima (para esticar em 9 fatias).
// Uso: node tools/preparar-kit.js assets/ui/kit   (precisa do pacote sharp)
const sharp = require('sharp');
const fs = require('fs');
sharp.cache(false);
const K = process.argv[2];
const files = fs.readdirSync(K).filter(f => f.startsWith('peca'));
const P = n => `${K}/${files.find(f => f.startsWith(`peca${String(n).padStart(2, '0')}_`))}`;
const out = n => `${K}/${n}`;

(async () => {
  // 00 = pedra (esquerda) + pergaminho (direita) grudados: separa na coluna onde começa o pergaminho
  {
    const { data, info } = await sharp(P(0)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height, y = Math.floor(h / 2);
    let cut = Math.floor(w * .27);
    for (let x = Math.floor(w * .2); x < w * .4; x++) { const i = (y * w + x) * 4; if (data[i] > 200 && data[i + 1] > 170) { cut = x - 14; break; } }   // primeiro tom de pergaminho
    await sharp(P(0)).extract({ left: 0, top: 0, width: cut, height: h }).png().toFile(out('stone-panel.png'));
    await sharp(P(0)).extract({ left: cut, top: 0, width: w - cut, height: h }).png().toFile(out('parchment.png'));
    console.log('pedra/pergaminho cortados em', cut);
  }
  const copy = (n, name) => fs.copyFileSync(P(n), out(name));
  copy(4, 'ribbon-gold.png'); copy(5, 'ribbon-navy.png'); copy(13, 'ribbon-red.png'); copy(18, 'ribbon-blue.png');
  copy(11, 'frame-navy.png'); copy(12, 'frame-parchment.png');
  copy(14, 'btn-wood.png'); copy(15, 'btn-gold.png'); copy(16, 'btn-stone.png'); copy(17, 'btn-stone2.png');
  copy(19, 'btn-hex.png'); copy(20, 'btn-hex-gold.png'); copy(21, 'btn-plank.png');
  await sharp(P(10)).webp({ quality: 86 }).toFile(out('bg-library.webp'));
  // cartão: corpo marrom sem a barra verde (9 fatias) + a barra verde sozinha (botão)
  {
    const m = await sharp(P(6)).metadata(), w = m.width, h = m.height;
    const { data } = await sharp(P(6)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let top = h, bot = 0;   // linhas onde aparece o verde
    for (let y = 0; y < h; y++) for (let x = Math.floor(w * .3); x < w * .7; x++) { const i = (y * w + x) * 4; if (data[i + 1] > 150 && data[i] < 150 && data[i + 2] < 90) { top = Math.min(top, y); bot = Math.max(bot, y); } }
    let left = w, right = 0;
    for (let x = 0; x < w; x++) { const i = (Math.floor((top + bot) / 2) * w + x) * 4; if (data[i + 1] > 150 && data[i] < 150 && data[i + 2] < 90) { left = Math.min(left, x); right = Math.max(right, x); } }
    const pad = 3;
    await sharp(P(6)).extract({ left: left - pad, top: top - pad, width: right - left + 1 + pad * 2, height: bot - top + 1 + pad * 2 }).png().toFile(out('btn-green.png'));
    // corpo: o miolo de cima (sem a barra) repetido até o fundo, e a borda de baixo original
    const body = await sharp(P(6)).extract({ left: 0, top: 0, width: w, height: top - 6 }).png().toBuffer();
    const base = await sharp(P(6)).extract({ left: 0, top: h - 22, width: w, height: 22 }).png().toBuffer();
    const H = top - 6 + 22;
    await sharp({ create: { width: w, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: body, left: 0, top: 0 }, { input: base, left: 0, top: H - 22 }]).png().toFile(out('card.png'));
    console.log('cartão', w, H, 'barra', left, top, right, bot);
  }
  // botões coloridos a partir do dourado (girando a cor)
  await sharp(P(20)).modulate({ hue: -45, saturation: 1.15 }).png().toFile(out('btn-hex-red.png'));
  await sharp(P(15)).modulate({ hue: -45, saturation: 1.15 }).png().toFile(out('btn-red.png'));
  await sharp(P(15)).modulate({ hue: 160, saturation: .9 }).png().toFile(out('btn-blue.png'));
  // moldura azul-marinho sem a aba do meio em cima: copia um trecho liso da borda de cima por cima da aba
  {
    const m = await sharp(P(11)).metadata(), w = m.width, h = m.height;
    const strip = await sharp(P(11)).extract({ left: Math.round(w * .16), top: 0, width: Math.round(w * .1), height: Math.round(h * .17) }).png().toBuffer();
    const comp = [];
    for (let x = Math.round(w * .26); x < w * .74; x += Math.round(w * .1) - 2) comp.push({ input: strip, left: Math.min(x, Math.round(w * .74) - Math.round(w * .1)), top: 0 });
    await sharp(P(11)).composite(comp).png().toFile(out('frame-navy-plain.png'));
  }
  for (const f of files) fs.unlinkSync(`${K}/${f}`);   // os recortes numerados já viraram arquivos com nome
  console.log('ok');
})();
