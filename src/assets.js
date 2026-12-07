// Carregamento de imagens e criação das "folhas" de animação.
import { packUrl, UNIT_SHEETS, COLORS, BUILDINGS, AREA_BADGE } from './config.js';

const cache = new Map();

export function loadImage(url) {
  if (cache.has(url)) return cache.get(url);
  const p = new Promise((res, rej) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Falha ao carregar ' + decodeURI(url)));
    img.src = url;
  });
  cache.set(url, p);
  return p;
}

/** Sheet = uma tira horizontal de quadros. */
export function sheet(img, fw, fh, frames, fps, ax = fw / 2, ay = fh) {
  return { img, fw, fh, n: frames ?? Math.floor(img.width / fw), fps, ax, ay };
}

export const A = { units: {}, buildings: {}, env: {}, fx: {}, monsters: {}, art: {}, badges: {} };

/* Monstro de UMA imagem só: gera as folhas idle/run/attack redesenhando a mesma arte
   com respiração (estica/achata), pulos ao andar e investida ou feitiço no ataque. */
const LUNGE = [{ dx: -3, rot: -.07, sx: 1.02, sy: 1.03 }, { dx: -8, rot: -.16, sx: .96, sy: 1.07 }, { dx: 15, rot: .18, sx: 1.09, sy: .92 },
  { dx: 10, rot: .1, sx: 1.04, sy: .97 }, { dx: 4, rot: .03 }, {}];
const CAST = [{ sy: 1.04, sx: .98, glow: .4 }, { dy: -5, sy: 1.09, sx: .95, rot: -.06, glow: .9 }, { dx: 6, sy: .93, sx: 1.07, rot: .08, glow: 1.4 },
  { dx: 3, sy: .98, rot: .04, glow: .6 }, { dx: 1, glow: .25 }, {}];
function procSheets(img, def) {
  const h = def.h, w = img.width * h / img.height, TAU = Math.PI * 2;
  const strip = (n, fps, frame) => {
    const c = document.createElement('canvas'); c.width = def.fw * n; c.height = def.fh;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let i = 0; i < n; i++) {
      const f = { ...frame(i / n, i) }, cx = i * def.fw + def.ax, cy = def.ay;
      if (def.fly) { f.dy = (f.dy ?? 0) - def.fly - 5 * Math.sin(i / n * TAU * (n > 6 ? 2 : 1)); f.lift = (f.lift ?? 0) + 6; }
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath();
      g.ellipse(cx + (f.dx ?? 0) * .5, cy - 2, w * .36 * (1 - (f.lift ?? 0) * .015), 7 * (1 - (f.lift ?? 0) * .02), 0, 0, TAU); g.fill();
      g.save(); g.translate(cx + (f.dx ?? 0), cy + (f.dy ?? 0)); g.rotate(f.rot ?? 0); g.scale(f.sx ?? 1, f.sy ?? 1);
      g.drawImage(img, -w / 2, -h, w, h);
      if (f.glow && def.cast) {   // brilho do feitiço na mão/chama
        const gx = -w / 2 + w * def.cast[0], gy = -h + h * def.cast[1], r = 26 * f.glow;
        const rg = g.createRadialGradient(gx, gy, 0, gx, gy, r);
        rg.addColorStop(0, 'rgba(255,235,255,.95)'); rg.addColorStop(.35, 'rgba(200,120,255,.7)'); rg.addColorStop(1, 'rgba(140,60,255,0)');
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.beginPath(); g.arc(gx, gy, r, 0, TAU); g.fill();
      }
      g.restore();
    }
    return sheet(c, def.fw, def.fh, n, fps, def.ax, def.ay);
  };
  return {
    idle: strip(8, 7, t => ({ sx: 1 - .025 * Math.sin(t * TAU), sy: 1 + .035 * Math.sin(t * TAU) })),
    run: strip(6, 12, t => { const p = Math.abs(Math.sin(t * TAU)); return { dy: -p * 9, lift: p * 9, rot: Math.sin(t * TAU) * .07, sx: 1 + (1 - p) * .05, sy: 1 - (1 - p) * .06 }; }),
    attack: strip(6, 11, (t, i) => (def.cast ? CAST : LUNGE)[i]),
  };
}
const BUILDING_FILES = ['Castle', 'Barracks', 'Archery', 'Monastery', 'Tower', 'House1', 'House2', 'House3'];

export async function loadAll(onProgress) {
  const jobs = [];
  const add = (p, fn) => jobs.push(p.then(fn));

  // ---- unidades e prédios em todas as cores ----
  for (const [id, c] of Object.entries(COLORS)) {
    A.units[id] = {};
    if (c.recolor) { A.buildings[id] = {}; continue; }   // cor derivada: montada no fim, a partir da azul
    for (const [type, def] of Object.entries(UNIT_SHEETS)) {
      if (def.proc || (def.only && !def.only.includes(id))) continue;
      A.units[id][type] = {};
      for (const [name, [file, n, fps]] of Object.entries(def.anims))
        add(loadImage(def.dir ? encodeURI(def.dir + file) : packUrl(`Units/${def.folder ?? c.folder} Units/${file}`)), img => { A.units[id][type][name] = sheet(img, def.fw, def.fh, n, fps, def.ax, def.ay); });
    }
    A.buildings[id] = {};
    for (const f of BUILDING_FILES)
      add(loadImage(packUrl(`Buildings/${c.folder} Buildings/${f}.png`)), img => { A.buildings[id][f] = img; });
    add(loadImage(packUrl(`Units/${c.folder} Units/Archer/Arrow.png`)), img => { A.fx['arrow_' + id] = img; });
    add(loadImage(packUrl(`Units/${c.folder} Units/Monk/Heal_Effect.png`)), img => { A.fx['heal_' + id] = sheet(img, 192, 192, 11, 16, 96, 120); });
  }

  // ---- monstros (mesma folha para todas as cores) + covil ----
  for (const [type, def] of Object.entries(UNIT_SHEETS)) if (def.proc)
    add(loadImage(encodeURI(def.proc)), img => { const s = procSheets(img, def); for (const id of Object.keys(COLORS)) A.units[id][type] = s; });
  add(loadImage('assets/ui/res/crystal.png'), img => { A.fx.crystal = img; });
  add(loadImage('assets/ui/icons/power.png'), img => { A.fx.power = img; });   // punho com raios: placa de poder dos reinos
  add(loadImage('assets/buildings/masmorra.png'), img => { A.fx.dungeon = img; });
  for (let i = 1; i <= 5; i++) add(loadImage(`assets/units/monsters/den${i}.png`), img => { A.monsters['den' + i] = img; });

  // ---- arte própria de prédio (opcional: sem o arquivo, fica a imagem do pacote) ----
  for (const [type, d] of Object.entries(BUILDINGS)) if (d.file)
    jobs.push(loadImage(encodeURI(d.file)).then(img => { A.art[type] = img; }, () => {}));
  // arte por nível (castelo1..6): A.art.castle1 …
  for (const [type, d] of Object.entries(BUILDINGS)) (d.files ?? []).forEach((f, i) =>
    jobs.push(loadImage(encodeURI(f)).then(img => { A.art[type + (i + 1)] = img; }, () => {})));

  for (const [type, d] of Object.entries(BUILDINGS)) if (d.obra)
    jobs.push(loadImage(encodeURI(d.obra)).then(img => { A.art[type + 'Obra'] = img; }, () => {}));   // castelo em obra (andaime)

  // ---- brasões dos territórios ----
  for (const b of new Set([...Object.values(AREA_BADGE), 'abyss'])) add(loadImage(`assets/ui/badges/${b}.png`), img => { A.badges[b] = img; });

  // ---- terreno e cenário ----
  const env = (key, p, fn) => add(loadImage(packUrl(p)), img => { A.env[key] = fn ? fn(img) : img; });
  env('tiles', 'Terrain/Tileset/Tilemap_color1.png');
  env('tiles2', 'Terrain/Tileset/Tilemap_color2.png');
  env('tiles3', 'Terrain/Tileset/Tilemap_color3.png');
  env('shadow', 'Terrain/Tileset/Shadow.png');
  env('water', 'Terrain/Tileset/Water Background color.png');
  env('foam', 'Terrain/Tileset/Water Foam.png', i => sheet(i, 192, 192, 16, 9, 96, 96));
  for (let i = 1; i <= 4; i++) {
    env('tree' + i, `Terrain/Resources/Wood/Trees/Tree${i}.png`, img => sheet(img, 192, img.height, 8, 7, 96, i <= 2 ? 232 : 166));
    env('stump' + i, `Terrain/Resources/Wood/Trees/Stump ${i}.png`, img => sheet(img, 192, 256, 1, 1, 96, 232));
    env('bush' + i, `Terrain/Decorations/Bushes/Bushe${i}.png`, img => sheet(img, 128, 128, 8, 6, 64, 78));
    env('rock' + i, `Terrain/Decorations/Rocks/Rock${i}.png`, img => sheet(img, 64, 64, 1, 1, 32, 48));
    env('wrock' + i, `Terrain/Decorations/Rocks in the Water/Water Rocks_0${i}.png`, img => sheet(img, 64, 64, 16, 8, 32, 40));
  }
  for (let i = 1; i <= 6; i++) {
    env('gold' + i, `Terrain/Resources/Gold/Gold Stones/Gold Stone ${i}.png`, img => sheet(img, 128, 128, 1, 1, 64, 82));
    env('goldhl' + i, `Terrain/Resources/Gold/Gold Stones/Gold Stone ${i}_Highlight.png`, img => sheet(img, 128, 128, 6, 10, 64, 82));
  }
  for (let i = 1; i <= 8; i++) env('cloud' + i, `Terrain/Decorations/Clouds/Clouds_0${i}.png`);
  env('duck', 'Terrain/Decorations/Rubber Duck/Rubber duck.png', i => sheet(i, 32, 32, 3, 4, 16, 22));
  env('sheep_idle', 'Terrain/Resources/Meat/Sheep/Sheep_Idle.png', i => sheet(i, 128, 128, 6, 8, 64, 84));
  env('sheep_grass', 'Terrain/Resources/Meat/Sheep/Sheep_Grass.png', i => sheet(i, 128, 128, 12, 8, 64, 84));
  env('sheep_move', 'Terrain/Resources/Meat/Sheep/Sheep_Move.png', i => sheet(i, 128, 128, 4, 10, 64, 84));
  env('wood_item', 'Terrain/Resources/Wood/Wood Resource/Wood Resource.png');
  env('meat_item', 'Terrain/Resources/Meat/Meat Resource/Meat Resource.png');
  env('gold_item', 'Terrain/Resources/Gold/Gold Resource/Gold_Resource.png');
  for (const n of [1, 2, 3, 4, 5, 6, 7]) env('icon' + n, `UI Elements/UI Elements/Icons/Icon_0${n}.png`);

  // ---- efeitos ----
  const fx = (key, p, fw, n, fps) => add(loadImage(packUrl(p)), img => { A.fx[key] = sheet(img, fw, fw, n, fps, fw / 2, fw / 2); });
  fx('dust1', 'Particle FX/Dust_01.png', 64, 8, 14);
  fx('dust2', 'Particle FX/Dust_02.png', 64, 10, 14);
  fx('explosion1', 'Particle FX/Explosion_01.png', 192, 8, 14);
  fx('explosion2', 'Particle FX/Explosion_02.png', 192, 10, 14);
  fx('fire1', 'Particle FX/Fire_01.png', 64, 8, 12);
  fx('fire2', 'Particle FX/Fire_02.png', 64, 10, 12);
  fx('fire3', 'Particle FX/Fire_03.png', 64, 12, 12);
  fx('splash', 'Particle FX/Water Splash.png', 192, 9, 16);
  // magia do Mago (arte própria): raio e impacto (carga → estouro → estouro → fumaça)
  add(loadImage('assets/units/wizard/Magic_Bolt.png'), img => { A.fx.magic_bolt = img; });
  add(loadImage('assets/units/elves/Fireball.png'), img => { A.fx.fireball = img; });     // Maga do Fogo
  add(loadImage('assets/units/elves/Elf_Arrow.png'), img => { A.fx.elf_arrow = img; });   // Arqueira Sombria
  add(loadImage('assets/units/wizard/Magic_Hit.png'), img => { A.fx.magic_hit = sheet(img, 64, 64, 4, 12, 32, 32); });

  let done = 0;
  jobs.forEach(j => j.then(() => onProgress?.(++done / jobs.length)));
  await Promise.all(jobs);
  for (const [id, c] of Object.entries(COLORS)) if (c.recolor) await deriveColor(id, c.recolor);
}

/** aberto pelo arquivo: o navegador não deixa ler os pixels das imagens (canvas "contaminado") */
const FILE = location.protocol === 'file:';
/** cor derivada pronta em arquivo (tools/gerar-cores.js): mesmo caminho do pacote dentro de assets/cores/<cor>/ */
function presetColor(img, id) {
  const base = decodeURI(new URL(packUrl(''), location.href).href), src = decodeURI(img.src);
  if (!src.startsWith(base)) return Promise.resolve(img);
  return loadImage(encodeURI(`assets/cores/${id}/${src.slice(base.length)}`)).catch(() => img);   // sem o arquivo: fica a arte azul
}

/** cor nova a partir da arte azul: só os pixels azuis (matiz entre from[0] e from[1], com saturação) mudam de matiz;
   pele, madeira, metal e contorno continuam iguais */
function recolorImg(img, { from: [h0, h1], to }) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, mid = (h0 + h1) / 2;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn;
    if (dl < .08) continue;   // cinza/preto/branco: fica
    let h = mx === r ? ((gg - b) / dl) % 6 : mx === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4; h *= 60; if (h < 0) h += 360;
    if (h < h0 || h > h1) continue;
    const l = (mx + mn) / 2, s = dl / (1 - Math.abs(2 * l - 1));
    const nh = ((to + (h - mid) * .6) % 360 + 360) % 360;   // mantém um pouco da variação de tom
    const C2 = (1 - Math.abs(2 * l - 1)) * s, X = C2 * (1 - Math.abs((nh / 60) % 2 - 1)), m0 = l - C2 / 2;
    const [rr, g2, bb] = nh < 60 ? [C2, X, 0] : nh < 120 ? [X, C2, 0] : nh < 180 ? [0, C2, X] : nh < 240 ? [0, X, C2] : nh < 300 ? [X, 0, C2] : [C2, 0, X];
    p[i] = (rr + m0) * 255; p[i + 1] = (g2 + m0) * 255; p[i + 2] = (bb + m0) * 255;
  }
  g.putImageData(d, 0, 0);
  // o canvas acima é de CPU (willReadFrequently): desenhado na tela ele subiria para a placa a cada quadro
  const out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
  out.getContext('2d').drawImage(c, 0, 0);
  c.width = c.height = 0;
  return out;
}
async function deriveColor(id, rc) {
  // no navegador (http) pinta na hora; pelo arquivo usa a cópia pronta (ler pixels lá é proibido)
  const paint = FILE ? img => presetColor(img, id) : async img => recolorImg(img, rc);
  const jobs = [], put = (p, fn) => jobs.push(p.then(fn));
  const B = A.units.blue;
  for (const [type, anims] of Object.entries(B)) {
    if (A.units[id][type] || UNIT_SHEETS[type]?.only) continue;   // monstros já são de todas as cores; arte só azul cai no azul
    const out = A.units[id][type] = {};
    for (const [k, s] of Object.entries(anims)) put(paint(s.img), img => { out[k] = { ...s, img }; });
  }
  for (const [f, img] of Object.entries(A.buildings.blue)) put(paint(img), c => { A.buildings[id][f] = c; });
  if (A.fx.arrow_blue) put(paint(A.fx.arrow_blue), c => { A.fx['arrow_' + id] = c; });
  if (A.fx.heal_blue) put(paint(A.fx.heal_blue.img), img => { A.fx['heal_' + id] = { ...A.fx.heal_blue, img }; });
  await Promise.all(jobs);
}
