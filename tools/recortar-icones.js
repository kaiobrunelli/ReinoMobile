// Recorta as folhas de ícones (grade 4×4, fundo xadrez "desenhado") em PNGs 128×128 com transparência
// e a folha de peças de interface (painéis, fitas, botões) em PNGs separados.
// Uso: node tools/recortar-icones.js <pasta-com-as-folhas> assets/ui   (precisa do pacote sharp)
const sharp = require('sharp');
const fs = require('fs');
sharp.cache(false);
const [DIR, OUT] = process.argv.slice(2);

// nome de cada ícone, linha por linha (4 por linha)
const SHEETS = {
  'icones-atributos.webp': ['hp', 'atk', 'def', 'speed', 'mind', 'range', 'luck', 'power', 'command', 'book', 'time', 'wing', 'mana', 'poison', 'crown', 'burst'],
  'icones-itens1.webp': ['sword_gem', 'shield_lion', 'knight_plume', 'heart_wing', 'staff', 'chest_glow', 'key_gold', 'ring', 'book_purple', 'map_compass', 'gold_bag', 'food', 'boot_wing', 'star_gem', 'potion_blue', 'axe'],
  'icones-itens2.webp': ['gear', 'chest_gold', 'backpack', 'helmet', 'key_ornate', 'heart_silver', 'potion_round', 'swords', 'star_wing', 'book_brown', 'treasure_map', 'shield_round', 'crown_jewel', 'hourglass', 'market', 'decree'],
  'icones-itens3.webp': ['key_fancy', 'scroll_magic', 'potion_red', 'shield_wood', 'dagger', 'gem_bag', 'gold_bars', 'crystal_green', 'chest', 'heart_guard', 'star_blue', 'meat', 'crystal_red', 'crystal_purple', 'emerald', 'pickaxe'],
  'icones-itens4.webp': ['heart_ruby', 'book_star', 'potion_red2', 'key_sparkle', 'chest_iron', 'coins', 'helmet_red', 'sword_shield', 'star_wings', 'boot', 'hourglass2', 'compass', 'map_x', 'gear2', 'scroll_blue', 'trophy'],
};

/** remove o xadrez de um bloco RGBA (flood-fill das bordas + bolsões de xadrez + borda misturada) */
function clearChecker(data, w, h) {
  const lum = i => (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3;
  const gray = i => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) - Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 16;
  // os dois tons do xadrez: os mais comuns na borda inteira (os quadrados são grandes), bem diferentes entre si
  const hist = new Map(), edge = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
  for (const i of edge) if (gray(i)) { const k = Math.round(lum(i) / 4); hist.set(k, (hist.get(k) ?? 0) + 1); }
  const sorted = [...hist.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k * 4);
  const tones = [sorted[0], sorted.find(t => Math.abs(t - sorted[0]) > 24) ?? sorted[0]];
  const isBg = i => gray(i) && tones.some(t => Math.abs(lum(i) - t) < 20);
  const gone = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const i = st.pop(); if (gone[i] || !isBg(i)) continue;
    gone[i] = 1; const x = i % w, y = (i / w) | 0;
    if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w);
  }
  const seen = new Uint8Array(w * h);   // bolsões cercados (furo da chave, do anel...)
  for (let i = 0; i < w * h; i++) {
    if (gone[i] || seen[i] || !isBg(i)) continue;
    const q = [i], reg = [], cnt = [0, 0]; seen[i] = 1;
    while (q.length) {
      const j = q.pop(); reg.push(j); cnt[Math.abs(lum(j) - tones[0]) < Math.abs(lum(j) - tones[1]) ? 0 : 1]++;
      const x = j % w, y = (j / w) | 0;
      for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w]) if (k !== false && !gone[k] && !seen[k] && isBg(k)) { seen[k] = 1; q.push(k); }
    }
    if (reg.length > 120 && Math.min(cnt[0], cnt[1]) / reg.length > .2) for (const j of reg) gone[j] = 1;
  }
  for (let pass = 0; pass < 2; pass++) {
    const kill = [];
    for (let i = 0; i < w * h; i++) {
      if (gone[i]) continue; const x = i % w, y = (i / w) | 0;
      const nb = (x > 0 && gone[i - 1]) || (x < w - 1 && gone[i + 1]) || (y > 0 && gone[i - w]) || (y < h - 1 && gone[i + w]);
      if (nb && gray(i) && lum(i) > 60) kill.push(i);
    }
    for (const i of kill) gone[i] = 1;
  }
  for (let i = 0; i < w * h; i++) if (gone[i]) data[i * 4 + 3] = 0;
}
/** caixa do que sobrou (sem os pedacinhos soltos) */
function bbox(data, w, h, minPart = 60) {
  const lab = new Int32Array(w * h).fill(-1), sizes = [];
  for (let i = 0; i < w * h; i++) {
    if (!data[i * 4 + 3] || lab[i] >= 0) continue;
    const id = sizes.length, q = [i]; lab[i] = id; let n = 0;
    while (q.length) { const j = q.pop(); n++; const x = j % w, y = (j / w) | 0;
      for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w]) if (k !== false && data[k * 4 + 3] && lab[k] < 0) { lab[k] = id; q.push(k); } }
    sizes.push(n);
  }
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let i = 0; i < w * h; i++) {
    if (lab[i] < 0) continue;
    if (sizes[lab[i]] < minPart) { data[i * 4 + 3] = 0; continue; }
    const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return x1 < 0 ? null : { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

(async () => {
  fs.mkdirSync(`${OUT}/icons`, { recursive: true });
  for (const [file, names] of Object.entries(SHEETS)) {
    const src = `${DIR}/${file}`; if (!fs.existsSync(src)) { console.log('falta', file); continue; }
    const meta = await sharp(src).metadata(), cw = Math.floor(meta.width / 4), ch = Math.floor(meta.height / 4);
    for (let k = 0; k < 16; k++) {
      const { data, info } = await sharp(src).extract({ left: (k % 4) * cw, top: Math.floor(k / 4) * ch, width: cw, height: ch }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      clearChecker(data, info.width, info.height);
      const b = bbox(data, info.width, info.height, 400); if (!b) continue;
      const icon = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).extract(b)
        .resize(120, 120, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: 'lanczos3' }).png().toBuffer();
      await sharp({ create: { width: 128, height: 128, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: icon, left: 4, top: 4 }]).png().toFile(`${OUT}/icons/${names[k]}.png`);
    }
    console.log(file, 'ok');
  }
  // peças de interface: tudo o que não é fundo vira um pedaço; nomeadas pela posição na folha
  const kit = `${DIR}/interface-kit.webp`;
  if (fs.existsSync(kit)) {
    fs.mkdirSync(`${OUT}/kit`, { recursive: true });
    const { data, info } = await sharp(kit).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height;
    clearChecker(data, w, h);
    const lab = new Int32Array(w * h).fill(-1), boxes = [];
    for (let i = 0; i < w * h; i++) {
      if (!data[i * 4 + 3] || lab[i] >= 0) continue;
      const id = boxes.length, q = [i]; lab[i] = id; let n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
      while (q.length) { const j = q.pop(); n++; const x = j % w, y = (j / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const k of [x > 0 && j - 1, x < w - 1 && j + 1, y > 0 && j - w, y < h - 1 && j + w]) if (k !== false && data[k * 4 + 3] && lab[k] < 0) { lab[k] = id; q.push(k); } }
      boxes.push({ id, n, left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 });
    }
    const big = boxes.filter(b => b.n > 4000).sort((a, b) => a.top - b.top || a.left - b.left);
    let i = 0;
    for (const b of big) {
      const piece = Buffer.from(data);   // só os pixels deste pedaço
      for (let p = 0; p < w * h; p++) if (lab[p] !== b.id) piece[p * 4 + 3] = 0;
      await sharp(piece, { raw: { width: w, height: h, channels: 4 } }).extract(b).png().toFile(`${OUT}/kit/peca${String(i).padStart(2, '0')}_${b.left}x${b.top}_${b.width}x${b.height}.png`);
      i++;
    }
    console.log('kit', big.length, 'peças');
  }
})();
