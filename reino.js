/* reino.js — GERADO por tools/bundle-reino.js a partir de src/. Não edite aqui: edite src/ e rode "npm run build:reino". */
(() => {
'use strict';
const __m = {};
/* ===== config.js ===== */
__m['config'] = (() => {
// Configuração central: caminhos do pacote, folhas de sprite, atributos, custos e regras da vila.
const TILE = 64;

const PACK = 'Tiny Swords (Free Pack)(1)/Tiny Swords (Free Pack)/';
const packUrl = p => encodeURI(PACK + p);
const ICON = n => packUrl(`UI Elements/UI Elements/Icons/Icon_${String(n).padStart(2, '0')}.png`);
// número = ícone do pacote (Icon_0N) · texto = arquivo próprio (assets/ui/res)
const RES_ICON = { gold: 3, wood: 2, meat: 4, plank: 'assets/ui/res/plank.png', iron: 'assets/ui/res/iron.png', steel: 'assets/ui/res/steel.png', crystal: 'assets/ui/res/crystal.png', arcane: 'assets/ui/res/arcane.png' };
const RES_NAME = { gold: 'Ouro', wood: 'Madeira', meat: 'Carne', plank: 'Madeira nobre', iron: 'Ferro', steel: 'Aço', crystal: 'Cristal bruto', arcane: 'Gema arcana' };
const RES_COLOR = { gold: '#ffd84a', wood: '#d7f08a', meat: '#ff9f8a', plank: '#f2d39a', iron: '#cfd3da', steel: '#9fd0ff', crystal: '#c9a8ff', arcane: '#e0b3ff' };
// materiais dos covis e drops da masmorra (ícones em assets/ui/res)
Object.assign(RES_NAME, { bone: 'Osso Antigo', hide: 'Couro Goblin', shadow: 'Essência Sombria', shell: 'Casco de Fera', horn: 'Chifre de Chefe', star: 'Fragmento Estelar', abyss: 'Núcleo Abissal', seal: 'Selo de Recrutamento' });
RES_ICON.seal = 'assets/ui/res/seal.png';
Object.assign(RES_COLOR, { bone: '#efe4c8', hide: '#a8d27a', shadow: '#c9a0ff', shell: '#d2a86a', horn: '#f0e2c0', star: '#ffd84a', abyss: '#ff7aa0' });
for (const k of ['bone', 'hide', 'shadow', 'shell', 'horn', 'star', 'abyss']) RES_ICON[k] = `assets/ui/res/${k}.png`;
/* ícones de interface (arte própria, assets/ui/icons — tools/recortar-icones.js): nome → arquivo */
const UIC = n => `assets/ui/icons/${n}.png`;
// recursos com ícone novo no HUD e nos painéis (os outros seguem com o do pacote / assets/ui/res)
const RES_UIC = { gold: 'coins', wood: 'log', meat: 'meat', crystal: 'crystal_purple',
  // materiais da Ferraria com arte pintada (tools/icones-oficina.js)
  plank: 'plank_stack', iron: 'iron_bars', steel: 'steel_bars', arcane: 'arcane_gem' };
const resIcon = k => RES_UIC[k] ? UIC(RES_UIC[k]) : typeof RES_ICON[k] === 'number' ? ICON(RES_ICON[k]) : encodeURI(RES_ICON[k] ?? '');

/* Cores (times). O jogador é sempre o Azul; os acampamentos usam as outras cores. */
const COLORS = {
  blue:   { name: 'Azul',     folder: 'Blue',   color: '#4fb4ff' },
  yellow: { name: 'Amarelo',  folder: 'Yellow', color: '#ffd23f' },
  purple: { name: 'Roxo',     folder: 'Purple', color: '#b07cff' },
  red:    { name: 'Vermelho', folder: 'Red',    color: '#ff5d5d' },
  black:  { name: 'Preto',    folder: 'Black',  color: '#8b8fa3' },
  // 5ª cor de rival: a arte azul com o azul trocado por verde (assets.js) · hue = matiz de destino
  green:  { name: 'Verde',    folder: 'Blue',   color: '#5fd068', recolor: { from: [180, 255], to: 118 } },
};
const PLAYER = 'blue';

/* Folhas de animação. fw/fh = quadro · ax/ay = "pés" dentro do quadro · anims: nome → [arquivo, quadros, fps] */
const UNIT_SHEETS = {
  pawn: {
    fw: 192, fh: 192, ax: 96, ay: 134, only: ['blue'],
    anims: {
      idle:        ['Pawn/Pawn_Idle.png', 8, 10],
      run:         ['Pawn/Pawn_Run.png', 6, 12],
      chop:        ['Pawn/Pawn_Interact Axe.png', 6, 11],
      mine:        ['Pawn/Pawn_Interact Pickaxe.png', 6, 11],
      hammer:      ['Pawn/Pawn_Interact Hammer.png', 3, 8],
      idle_hammer: ['Pawn/Pawn_Idle Hammer.png', 8, 10],
      run_hammer:  ['Pawn/Pawn_Run Hammer.png', 6, 12],
      idle_meat:   ['Pawn/Pawn_Idle Meat.png', 8, 10],
      run_meat:    ['Pawn/Pawn_Run Meat.png', 6, 12],
    },
  },
  warrior: {
    fw: 192, fh: 192, ax: 98, ay: 134,
    anims: {
      idle:    ['Warrior/Warrior_Idle.png', 8, 10],
      run:     ['Warrior/Warrior_Run.png', 6, 12],
      attack:  ['Warrior/Warrior_Attack1.png', 4, 10],
      attack2: ['Warrior/Warrior_Attack2.png', 4, 10],
      guard:   ['Warrior/Warrior_Guard.png', 6, 10],
    },
  },
  // Herói: cavaleiro montado (arte própria em assets/units/hero). idle "respirando" gerado do cavalo parado
  hero: {
    fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/hero/',
    anims: {
      idle:   ['Hero_Idle.png', 4, 5],
      run:    ['Hero_Run.png', 4, 10],
      attack: ['Hero_Attack.png', 4, 9],
    },
  },
  // Machadeiro e Espadachim: arte própria (assets/units/axeman e swordsman — tools/preparar-tropa.js), só azul
  axeman: {
    fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/axeman/',
    anims: {
      idle:   ['Axeman_Idle.png', 4, 5],
      run:    ['Axeman_Run.png', 4, 9],
      attack: ['Axeman_Attack.png', 4, 9],
    },
  },
  swordsman: {
    fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/swordsman/',
    anims: {
      idle:   ['Swordsman_Idle.png', 4, 5],
      run:    ['Swordsman_Run.png', 4, 9],
      attack: ['Swordsman_Attack.png', 4, 9],
    },
  },
  // Herói dourado (Auric): arte própria em assets/units/goldhero
  goldhero: {
    fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/goldhero/',
    anims: {
      idle:   ['GoldHero_Idle.png', 4, 5],
      run:    ['GoldHero_Run.png', 4, 9],
      attack: ['GoldHero_Attack.png', 4, 10],
    },
  },
  // Inimigos do mapa (acampamentos e torres neutras): arte própria em assets/units/map — tools/preparar-tropa.js
  rogue: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Rogue_Idle.png', 4, 5], run: ['Rogue_Run.png', 4, 9], attack: ['Rogue_Attack.png', 4, 9] } },
  assassin: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Assassin_Idle.png', 4, 5], run: ['Assassin_Run.png', 4, 9], attack: ['Assassin_Attack.png', 4, 9] } },
  barbarian: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Barbarian_Idle.png', 4, 5], run: ['Barbarian_Run.png', 4, 9], attack: ['Barbarian_Attack.png', 4, 9] } },
  dwarf: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Dwarf_Idle.png', 4, 5], run: ['Dwarf_Run.png', 4, 9], attack: ['Dwarf_Attack.png', 4, 9] } },
  paladin: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Paladin_Idle.png', 4, 5], run: ['Paladin_Run.png', 4, 9], attack: ['Paladin_Attack.png', 4, 9] } },
  spearman: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Spearman_Idle.png', 4, 5], run: ['Spearman_Run.png', 4, 9], attack: ['Spearman_Attack.png', 3, 9] } },
  elf: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Elf_Idle.png', 4, 5], run: ['Elf_Run.png', 4, 9], attack: ['Elf_Attack.png', 4, 9] } },
  necro: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Necro_Idle.png', 4, 5], run: ['Necro_Run.png', 4, 9], attack: ['Necro_Attack.png', 4, 9] } },
  druid: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Druid_Idle.png', 4, 5], run: ['Druid_Run.png', 4, 9], attack: ['Druid_Attack.png', 3, 9] } },
  priestess: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/map/',
    anims: { idle: ['Priestess_Idle.png', 4, 5], run: ['Priestess_Run.png', 4, 9], attack: ['Priestess_Attack.png', 3, 9] } },
  // Chefe do mapa: quadro maior (320 px)
  darkknight: { fw: 320, fh: 320, ax: 160, ay: 262, only: ['blue'], dir: 'assets/units/boss/', scale: 1.15,
    anims: { idle: ['DarkKnight_Idle.png', 4, 4], run: ['DarkKnight_Run.png', 4, 7], attack: ['DarkKnight_Attack.png', 4, 6] } },
  // Cavaleiro de Aço: o guerreiro de armadura preta do pacote, 20% maior (folder = cor da pasta de origem)
  knight: {
    fw: 192, fh: 192, ax: 98, ay: 134, only: ['blue'], folder: 'Black', scale: 1.2,
    anims: {
      idle:    ['Warrior/Warrior_Idle.png', 8, 10],
      run:     ['Warrior/Warrior_Run.png', 6, 12],
      attack:  ['Warrior/Warrior_Attack1.png', 4, 10],
      attack2: ['Warrior/Warrior_Attack2.png', 4, 10],
      guard:   ['Warrior/Warrior_Guard.png', 6, 10],
    },
  },
  archer: {
    fw: 192, fh: 192, ax: 94, ay: 134,
    anims: {
      idle:   ['Archer/Archer_Idle.png', 6, 9],
      run:    ['Archer/Archer_Run.png', 4, 10],
      attack: ['Archer/Archer_Shoot.png', 8, 12],
    },
  },
  lancer: {
    fw: 320, fh: 320, ax: 160, ay: 196,
    anims: {
      idle:      ['Lancer/Lancer_Idle.png', 12, 12],
      run:       ['Lancer/Lancer_Run.png', 6, 12],
      attack_r:  ['Lancer/Lancer_Right_Attack.png', 3, 8],
      attack_u:  ['Lancer/Lancer_Up_Attack.png', 3, 8],
      attack_d:  ['Lancer/Lancer_Down_Attack.png', 3, 8],
      attack_ur: ['Lancer/Lancer_UpRight_Attack.png', 3, 8],
      attack_dr: ['Lancer/Lancer_DownRight_Attack.png', 3, 8],
      guard:     ['Lancer/Lancer_Right_Defence.png', 6, 10],
    },
  },
  monk: {
    fw: 192, fh: 192, ax: 96, ay: 132,
    anims: {
      idle:   ['Monk/Idle.png', 6, 9],
      run:    ['Monk/Run.png', 4, 10],
      attack: ['Monk/Heal.png', 11, 14],
    },
  },
  // Monstros: arte de UMA imagem só (assets/units/monsters). As animações (respirar, pular ao andar,
  // investida/feitiço) são geradas no carregamento — veja procSheets em assets.js. h = altura na tela (px)
  skeleton: { proc: 'assets/units/monsters/skeleton.png', h: 74, fw: 192, fh: 192, ax: 96, ay: 150 },
  spider:   { proc: 'assets/units/monsters/spider.png',   h: 60, fw: 192, fh: 192, ax: 96, ay: 150 },
  shaman:   { proc: 'assets/units/monsters/shaman.png',   h: 84, fw: 192, fh: 192, ax: 96, ay: 150, cast: [.12, .2] },
  goblin:   { proc: 'assets/units/monsters/goblin.png',   h: 88, fw: 192, fh: 192, ax: 96, ay: 150 },
  goblinT:  { proc: 'assets/units/monsters/goblinT.png',  h: 72, fw: 192, fh: 192, ax: 96, ay: 150, cast: [.18, .3] },
  bat:      { proc: 'assets/units/monsters/bat.png',      h: 54, fw: 192, fh: 192, ax: 96, ay: 150, fly: 26 },
  hyena:    { proc: 'assets/units/monsters/hyena.png',    h: 66, fw: 192, fh: 192, ax: 96, ay: 150 },
  reaper:   { proc: 'assets/units/monsters/reaper.png',   h: 74, fw: 192, fh: 192, ax: 96, ay: 150 },
  bee:      { proc: 'assets/units/monsters/bee.png',      h: 54, fw: 192, fh: 192, ax: 96, ay: 150, fly: 24 },
  bear:     { proc: 'assets/units/monsters/bear.png',     h: 88, fw: 192, fh: 192, ax: 96, ay: 150 },
  panda:    { proc: 'assets/units/monsters/panda.png',    h: 80, fw: 192, fh: 192, ax: 96, ay: 150 },
  turtle:   { proc: 'assets/units/monsters/turtle.png',   h: 84, fw: 192, fh: 192, ax: 96, ay: 150 },
  minotaur: { proc: 'assets/units/monsters/minotaur.png', h: 118, fw: 256, fh: 224, ax: 128, ay: 180 },
  ogre:     { proc: 'assets/units/monsters/ogre.png',     h: 150, fw: 256, fh: 224, ax: 128, ay: 186 },
  // Elfos (Árvore Élfica): arte própria em assets/units/elves — tools/preparar-tropa.js · parado e andar vêm da folha
  elfblade: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/elves/',
    anims: { idle: ['ElfBlade_Idle.png', 4, 6], run: ['ElfBlade_Run.png', 5, 10], attack: ['ElfBlade_Attack.png', 10, 14] } },
  elfmage: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/elves/',
    anims: { idle: ['ElfMage_Idle.png', 4, 6], run: ['ElfMage_Run.png', 6, 10], attack: ['ElfMage_Attack.png', 8, 10] } },
  elfarcher: { fw: 192, fh: 192, ax: 96, ay: 150, only: ['blue'], dir: 'assets/units/elves/',
    anims: { idle: ['ElfArcher_Idle.png', 4, 6], run: ['ElfArcher_Run.png', 5, 10], attack: ['ElfArcher_Attack.png', 8, 12] } },
  // Mago: arte própria (assets/units/wizard), só azul. idle "respirando" gerado a partir da corrida
  wizard: {
    fw: 192, fh: 192, ax: 96, ay: 134, only: ['blue'], dir: 'assets/units/wizard/',
    anims: {
      idle:   ['Wizard_Idle.png', 4, 5],
      run:    ['Wizard_Run.png', 4, 10],
      attack: ['Wizard_Attack.png', 4, 8],
    },
  },
};

/** tempo de treino e tamanho da fila conforme o nível do prédio */
const trainTimeOf = b => BUILDINGS[b.type].trainTime?.[Math.max(1, b.level) - 1] ?? TRAIN_TIME;
const queueMaxOf = b => BUILDINGS[b.type].queueMax?.[Math.max(1, b.level) - 1] ?? 6;

/* ---------------- tempos ---------------- */
const BUILD_TIME = 8;
/** tempo de obra de um prédio (o Castelo tem o próprio) */
const buildTimeOf = type => BUILDINGS[type]?.buildTime ?? BUILD_TIME;
/** tempo para erguer a (n+1)-ésima cópia de um prédio novo (ex.: 2ª fazenda 20s, 3ª 1 min) */
const newBuildTime = (type, n) => { const T = BUILDINGS[type]?.nthTime; return T ? T[Math.min(n, T.length - 1)] : buildTimeOf(type); };
/** seções da página Construir */
const SHOP_GROUPS = [
  ['Recursos e moradia', 'Produzem ouro, madeira e carne e abrigam o exército', ['lumber', 'mine', 'farm', 'house']],
  ['Militar', 'Treinam as tropas', ['barracks', 'archery', 'monastery', 'wizardhouse', 'elfgrove', 'stable']],
  ['Ofícios e especiais', 'Materiais, comércio, heróis e relíquias', ['forge', 'market', 'tavern', 'mythforge']],
];     // construir ou subir nível de prédio (conta só depois que o construtor chega)
const TRAIN_TIME = 3;     // cada unidade
const RESEARCH_TIME = 5;  // melhoria de unidade
const BUILDERS = 2;       // obras simultâneas

/* ---------------- unidades ---------------- */
// house = espaço que ocupa no exército · hit = quadro do golpe · def = dano bloqueado por golpe
const UNITS = {
  pawn:    { label: 'Peão', hp: 60, speed: 96, sight: 200, def: 0 },
  warrior: { label: 'Guerreiro', hp: 160, speed: 86, sight: 400, dmg: 20, def: 4, range: 60,  cd: 0.9, hit: 2, role: 'melee',
             cost: { meat: 20, gold: 10 }, house: 1, building: 'barracks', desc: 'Linha de frente resistente.' },
  axeman:  { label: 'Machadeiro', hp: 150, speed: 86, sight: 400, dmg: 26, def: 3, range: 62,  cd: 1.1, hit: 2, role: 'melee',
             cost: { meat: 25, gold: 15 }, house: 1, building: 'barracks', desc: 'Machado pesado: golpes fortes, mas pouca defesa.' },
  swordsman: { label: 'Espadachim', hp: 185, speed: 84, sight: 400, dmg: 22, def: 5, range: 74,  cd: 1.0, hit: 2, role: 'melee',
             cost: { meat: 25, gold: 20 }, house: 1, building: 'barracks', desc: 'Espada longa: alcança um pouco mais longe e aguenta bem os golpes.' },
  lancer:  { label: 'Lanceiro',  hp: 230, speed: 80, sight: 400, dmg: 30, def: 6, range: 86,  cd: 1.2, hit: 1, role: 'melee',
             cost: { meat: 30, gold: 25 }, house: 2, building: 'barracks', desc: 'Golpe longo, ataca em 5 direções.' },
  archer:  { label: 'Arqueiro',  hp: 95,  speed: 88, sight: 440, dmg: 16, def: 1, range: 320, cd: 1.3, hit: 6, role: 'ranged',
             cost: { meat: 15, wood: 20 }, house: 1, building: 'archery', desc: 'Ataca de longe com flechas.' },
  monk:    { label: 'Monge',     hp: 90,  speed: 82, sight: 400, heal: 26, def: 1, range: 250, cd: 2.0, hit: 6, role: 'healer',
             cost: { meat: 25, gold: 25 }, house: 2, building: 'monastery', desc: 'Cura os aliados feridos.' },
  // splash: raio (px) em volta do alvo que também leva metade do dano
  wizard:  { label: 'Mago',      hp: 80,  speed: 82, sight: 440, dmg: 28, def: 1, range: 300, cd: 1.9, hit: 2, role: 'magic', splash: 80,
             cost: { meat: 25, gold: 30, arcane: 1 }, house: 2, building: 'wizardhouse', desc: 'Raio mágico de longe; atinge também quem está perto do alvo. Cada Mago gasta 1 Gema arcana.' },
  knight:  { label: 'Cavaleiro de Aço', hp: 340, speed: 80, sight: 400, dmg: 36, def: 9, range: 64, cd: 1.0, hit: 2, role: 'melee',
             cost: { steel: 2, plank: 2, meat: 30 }, house: 3, building: 'barracks', needs: 'forge', desc: 'Armadura de aço: muita vida e defesa, golpe pesado. Treinado no Quartel depois que a Ferraria existe.' },
  // Elfos (Árvore Élfica, desde o Castelo Nv 1) · boltImg / arrowImg: projétil próprio (A.fx)
  elfblade:  { label: 'Lâmina Élfica', hp: 170, speed: 94, sight: 400, dmg: 24, def: 4, range: 66, cd: 0.95, hit: 6, role: 'melee',
               cost: { meat: 25, gold: 20, wood: 10 }, house: 1, building: 'elfgrove', desc: 'Espadachim élfico ágil: corre mais que os humanos e corta com golpes giratórios.' },
  elfmage:   { label: 'Maga do Fogo', hp: 85, speed: 84, sight: 440, dmg: 26, def: 1, range: 290, cd: 1.8, hit: 6, role: 'magic', splash: 70, boltImg: 'fireball',
               cost: { meat: 25, gold: 30, wood: 15 }, house: 2, building: 'elfgrove', desc: 'Bola de fogo de longe; queima também quem está perto do alvo. Não gasta Gema arcana.' },
  elfarcher: { label: 'Arqueira Sombria', hp: 100, speed: 90, sight: 460, dmg: 18, def: 1, range: 340, cd: 1.3, hit: 6, role: 'ranged', arrowImg: 'elf_arrow',
               cost: { meat: 15, wood: 25, gold: 5 }, house: 1, building: 'elfgrove', desc: 'Flechas sombrias que vão mais longe que as do Arqueiro humano.' },
  // unique: só pode existir um (na vila, em marcha ou na fila)
  hero:    { label: 'Herói', hp: 380, speed: 112, sight: 460, dmg: 25, def: 5, range: 90, cd: 1.1, hit: 2, role: 'melee', unique: true,
             cost: { gold: 400, meat: 80, steel: 3 }, house: 0, building: 'stable', desc: 'Comandante da marcha. Cada herói da coleção tem atributos, habilidades e traços próprios.' },
};
// monstros: só aparecem nos covis do mundo (não treinam na vila)
Object.assign(UNITS, {
  skeleton: { label: 'Esqueleto',      hp: 150, speed: 84,  sight: 400, dmg: 18, def: 3, range: 58,  cd: 1.0, hit: 2, role: 'melee', monster: true,
              desc: 'Espada e escudo: aguenta bem os golpes.' },
  spider:   { label: 'Aranha Gigante', hp: 115, speed: 122, sight: 420, dmg: 13, def: 1, range: 54,  cd: 0.7, hit: 2, role: 'melee', monster: true,
              desc: 'Rápida: chega primeiro e morde sem parar.' },
  shaman:   { label: 'Xamã Caveira',   hp: 80,  speed: 76,  sight: 440, dmg: 20, def: 1, range: 280, cd: 2.1, hit: 2, role: 'magic', splash: 60, monster: true,
              desc: 'Fogo roxo de longe; queima também quem está perto do alvo.' },
  goblin:   { label: 'Goblin Lanceiro',   hp: 130, speed: 96,  sight: 420, dmg: 17, def: 2,  range: 84,  cd: 1.0, hit: 2, role: 'melee', monster: true,
              desc: 'Lança comprida: ataca de um pouco mais longe.' },
  goblinT:  { label: 'Goblin Incendiário', hp: 90, speed: 90,  sight: 440, dmg: 16, def: 1,  range: 260, cd: 1.8, hit: 2, role: 'magic', splash: 50, monster: true,
              bolt: 'hue-rotate(150deg) saturate(1.8) brightness(1.15)', desc: 'Joga bolas de fogo de longe.' },
  bat:      { label: 'Morcego',           hp: 70,  speed: 145, sight: 440, dmg: 10, def: 0,  range: 50,  cd: 0.55, hit: 2, role: 'melee', monster: true,
              desc: 'Voa rápido e morde várias vezes; pouca vida.' },
  hyena:    { label: 'Hiena',             hp: 140, speed: 132, sight: 440, dmg: 16, def: 2,  range: 54,  cd: 0.7, hit: 2, role: 'melee', monster: true,
              desc: 'Corre muito e ataca em bando.' },
  reaper:   { label: 'Ceifador',          hp: 160, speed: 104, sight: 440, dmg: 34, def: 3,  range: 64,  cd: 1.3, hit: 2, role: 'melee', monster: true,
              desc: 'Encapuzado com punhal: golpes muito fortes.' },
  bee:      { label: 'Abelha Guerreira',  hp: 90,  speed: 138, sight: 440, dmg: 12, def: 1,  range: 50,  cd: 0.5, hit: 2, role: 'melee', monster: true,
              desc: 'Voa e ferroa sem parar.' },
  bear:     { label: 'Urso',              hp: 320, speed: 82,  sight: 400, dmg: 28, def: 6,  range: 62,  cd: 1.2, hit: 2, role: 'melee', monster: true,
              desc: 'Muita vida e patadas pesadas.' },
  panda:    { label: 'Panda Mestre',      hp: 240, speed: 98,  sight: 420, dmg: 22, def: 4,  range: 64,  cd: 0.65, hit: 2, role: 'melee', monster: true,
              desc: 'Mestre do nunchaku: golpes rápidos.' },
  turtle:   { label: 'Tartaruga de Pedra', hp: 520, speed: 55, sight: 380, dmg: 18, def: 12, range: 60,  cd: 1.4, hit: 2, role: 'melee', monster: true,
              desc: 'Casco duríssimo: segura a linha de frente.' },
  minotaur: { label: 'Minotauro',         hp: 720, speed: 84,  sight: 440, dmg: 50, def: 9,  range: 86,  cd: 1.6, hit: 2, role: 'melee', monster: true, boss: true,
              desc: 'Chefe: martelo gigante, golpes devastadores.' },
  ogre:     { label: 'Ogro',              hp: 950, speed: 70,  sight: 420, dmg: 60, def: 8,  range: 90,  cd: 1.8, hit: 2, role: 'melee', monster: true, boss: true,
              desc: 'Chefe: o maior de todos, quase não cai.' },
});
/* inimigos do mapa: só aparecem nos acampamentos e torres neutras do Mundo (não treinam na vila) */
Object.assign(UNITS, {
  rogue:     { label: 'Ladrão das Sombras', hp: 120, speed: 108, sight: 420, dmg: 18, def: 2, range: 56,  cd: 0.8, hit: 3, role: 'melee', map: true, desc: 'Rápido, com adagas: chega primeiro.' },
  assassin:  { label: 'Assassino',          hp: 130, speed: 116, sight: 420, dmg: 24, def: 2, range: 58,  cd: 0.85, hit: 1, role: 'melee', map: true, desc: 'Lâminas rápidas e muito dano.' },
  barbarian: { label: 'Bárbaro',            hp: 200, speed: 90,  sight: 400, dmg: 28, def: 3, range: 66,  cd: 1.1, hit: 3, role: 'melee', map: true, desc: 'Espadão: golpes pesados.' },
  dwarf:     { label: 'Anão Berserker',     hp: 230, speed: 76,  sight: 400, dmg: 24, def: 6, range: 58,  cd: 1.0, hit: 3, role: 'melee', map: true, desc: 'Dois machados e muita resistência.' },
  paladin:   { label: 'Paladino',           hp: 290, speed: 74,  sight: 400, dmg: 22, def: 8, range: 62,  cd: 1.1, hit: 2, role: 'melee', map: true, desc: 'Escudo e martelo sagrado: segura a linha.' },
  spearman:  { label: 'Lanceiro Real',      hp: 200, speed: 80,  sight: 400, dmg: 26, def: 5, range: 84,  cd: 1.2, hit: 1, role: 'melee', map: true, desc: 'Lança comprida: ataca de um pouco mais longe.' },
  elf:       { label: 'Arqueiro Élfico',    hp: 95,  speed: 92,  sight: 440, dmg: 17, def: 1, range: 330, cd: 1.2, hit: 2, role: 'ranged', map: true, desc: 'Flechas certeiras de longe.' },
  necro:     { label: 'Necromante',         hp: 85,  speed: 80,  sight: 440, dmg: 26, def: 1, range: 290, cd: 2.0, hit: 3, role: 'magic', splash: 60, map: true, desc: 'Magia sombria que atinge quem está perto do alvo.' },
  druid:     { label: 'Druida',             hp: 110, speed: 82,  sight: 440, dmg: 22, def: 2, range: 280, cd: 1.9, hit: 2, role: 'magic', splash: 50, map: true,
               bolt: 'hue-rotate(250deg) saturate(1.5)', desc: 'Magia da floresta em área.' },
  priestess: { label: 'Sacerdotisa',        hp: 100, speed: 82,  sight: 420, heal: 24, def: 1, range: 250, cd: 2.0, hit: 1, role: 'healer', map: true, desc: 'Cura os aliados feridos.' },
  // chefe: cleave = raio (px) em volta do alvo que leva 60% do golpe
  darkknight: { label: 'Cavaleiro Sombrio', hp: 3600, speed: 70, sight: 520, dmg: 36, def: 2, range: 96, cd: 1.5, hit: 2, role: 'melee', boss: true, cleave: 60, map: true,
               desc: 'Chefe do mapa: espadão que acerta vários de uma vez e armadura pesada.' },
});
const MILITARY = ['warrior', 'axeman', 'swordsman', 'lancer', 'archer', 'monk', 'wizard', 'knight', 'elfblade', 'elfmage', 'elfarcher', 'hero'];
const LEVEL_MULT = [1, 1.15, 1.3];
const CAMP_LEVEL_MULT = [1, 1.35, 1.8];   // guardas dos acampamentos neutros mantêm a força antiga (o mapa não ficou mais fácil)                     // vida, ataque e defesa por nível (1, 2, 3) · era 1,35/1,8: uma melhoria quase dobrava o ataque
const UNIT_UPGRADE_COST = [null, { gold: 150, wood: 100, meat: 60 }, { gold: 400, wood: 300, meat: 160 }];

/* ---------------- árvore de habilidades (paga com gemas) ----------------
   4 ramos. Cada ramo: raiz → 2 caminhos → 2 especializações → topo (exige os dois caminhos no máximo).
   pos: [linha, coluna] — coluna 0 = centro (raiz/topo), 1 = esquerda, 2 = direita.
   req: lista de [habilidade, nível] — a próxima só abre com a anterior no nível MÁXIMO. eff: bônus por nível.
   stat/val: atributo e valor no nível n (popup mostra atual → próximo) · ex: [tropa, campo, rótulo] para um exemplo real.
   icon: [folha, x, y, w, h] — folha 0 = skill-icons.webp, 1 = skill-icons2.webp (2000×2000 cada). */
const SKILL_SHEETS = ['assets/ui/skill-icons.webp', 'assets/ui/skill-icons2.webp'];
const SKILL_BRANCHES = [
  { id: 'atk', name: 'Ataque', icon: 5, desc: 'Mais dano para todas as tropas: golpes críticos, flechas e magia em área.' },
  { id: 'hp',  name: 'Vida',   icon: 4, desc: 'Mais vida, cura e recuperação para aguentar batalhas longas.' },
  { id: 'def', name: 'Defesa', icon: 6, desc: 'Defesa, esquiva e espinhos: suas tropas apanham menos.' },
  { id: 'rk',  name: 'Reino',  icon: 3, desc: 'Economia do reino: saque, minas, gemas, marcha e Ferraria.' },
];
const pct = k => n => `+${Math.round(k * n * 100)}%`;
// todo nível de qualquer habilidade custa 1 gema
const SKILLS = {
  // ---- Ataque ----
  atk1: { branch: 'atk', pos: [1, 0], icon: [0, 189, 521, 264, 320], name: 'Lâminas Afiadas',  stat: 'Ataque', val: pct(.04), ex: ['warrior', 'dmg', 'dano'], max: 5, eff: { atk: .04 }, txt: n => `+${4 * n}% de ataque em todas as tropas` },
  atk2: { branch: 'atk', pos: [2, 1], icon: [0, 518, 175, 264, 311], name: 'Fúria de Batalha', stat: 'Velocidade de ataque', val: pct(.06), ex: ['warrior', 'cd', 's por golpe'], max: 3, eff: { speed: .06 }, txt: n => `Ataques ${6 * n}% mais rápidos`, req: [['atk1', 5]] },
  atkR: { branch: 'atk', pos: [2, 2], icon: [1, 168, 229, 267, 162], name: 'Olho de Águia',    stat: 'Dano à distância', val: pct(.08), ex: ['archer', 'dmg', 'dano'], max: 3, eff: { atkRanged: .08 }, txt: n => `+${8 * n}% de dano de Arqueiros e Magos`, req: [['atk1', 5]] },
  atk3: { branch: 'atk', pos: [3, 1], icon: [0, 182, 188, 261, 281], name: 'Golpe Devastador', stat: 'Ataque', val: pct(.15), ex: ['warrior', 'dmg', 'dano'], max: 1, eff: { atk: .15 }, txt: () => '+15% de ataque em todas as tropas', req: [['atk2', 3]] },
  atkM: { branch: 'atk', pos: [3, 2], icon: [1, 1218, 508, 266, 274], name: 'Fogo Arcano',      stat: 'Área dos Magos', val: n => `+${20 * n}% raio · ${50 + 10 * n}% dano`, max: 3, eff: { splashR: .2, splashK: .1 }, txt: n => `Raio mágico atinge área ${20 * n}% maior e dá +${10 * n}% de dano em área`, req: [['atkR', 3]] },
  atkC: { branch: 'atk', pos: [4, 0], icon: [1, 1201, 853, 279, 269], name: 'Golpe Crítico',    stat: 'Chance de crítico', val: n => `${5 * n}%`, max: 3, eff: { crit: .05 }, txt: n => `${5 * n}% de chance de um golpe dar dano dobrado`, req: [['atk3', 1], ['atkM', 3]] },
  // ---- Vida ----
  hp1:  { branch: 'hp', pos: [1, 0], icon: [0, 1560, 172, 247, 304], name: 'Vigor',           stat: 'Vida', val: pct(.05), ex: ['warrior', 'hp', 'vida'], max: 5, eff: { hp: .05 }, txt: n => `+${5 * n}% de vida em todas as tropas` },
  hp2:  { branch: 'hp', pos: [2, 1], icon: [0, 866, 191, 298, 287],  name: 'Bênção Sagrada',  stat: 'Cura dos Monges', val: pct(.15), ex: ['monk', 'heal', 'cura'], max: 3, eff: { heal: .15 }, txt: n => `+${15 * n}% de cura dos Monges`, req: [['hp1', 5]] },
  hpH:  { branch: 'hp', pos: [2, 2], icon: [1, 480, 476, 332, 331],  name: 'Coração Valente', stat: 'Vida (tropas pesadas)', val: pct(.1), ex: ['knight', 'hp', 'vida'], max: 3, eff: { hpHeavy: .1 }, txt: n => `+${10 * n}% de vida em Lanceiros, Cavaleiros de Aço e no Herói`, req: [['hp1', 5]] },
  hp3:  { branch: 'hp', pos: [3, 1], icon: [0, 1582, 868, 224, 306], name: 'Regeneração',     stat: 'Regeneração', val: n => `${3 * n} vida/s`, max: 1, eff: { regen: 3 }, txt: () => 'Tropas recuperam 3 de vida por segundo', req: [['hp2', 3]] },
  hpV:  { branch: 'hp', pos: [3, 2], icon: [1, 861, 1550, 286, 288], name: 'Sede de Sangue',  stat: 'Roubo de vida', val: n => `${5 * n}% do dano`, max: 3, eff: { lifesteal: .05 }, txt: n => `Cada golpe cura a tropa em ${5 * n}% do dano causado`, req: [['hpH', 3]] },
  hpC:  { branch: 'hp', pos: [4, 0], icon: [1, 178, 1547, 241, 303], name: 'Elixir da Vida',  stat: 'Vida e regeneração', val: n => `+${10 * n}% · +${2 * n} vida/s`, ex: ['warrior', 'hp', 'vida'], max: 1, eff: { hp: .1, regen: 2 }, txt: () => '+10% de vida e +2 de regeneração por segundo', req: [['hp3', 1], ['hpV', 3]] },
  // ---- Defesa ----
  def1: { branch: 'def', pos: [1, 0], icon: [0, 892, 1263, 215, 187],  name: 'Escudos',            stat: 'Defesa', val: n => `+${n}`, ex: ['warrior', 'def', 'defesa'], max: 5, eff: { def: 1 }, txt: n => `+${n} de defesa em todas as tropas` },
  def2: { branch: 'def', pos: [2, 1], icon: [0, 1581, 1211, 230, 212], name: 'Armadura Pesada',    stat: 'Defesa (corpo a corpo)', val: n => `+${2 * n}`, ex: ['lancer', 'def', 'defesa'], max: 3, eff: { defMelee: 2 }, txt: n => `+${2 * n} de defesa nas tropas de corpo a corpo`, req: [['def1', 5]] },
  defE: { branch: 'def', pos: [2, 2], icon: [0, 1219, 920, 281, 222],  name: 'Passo Fantasma',     stat: 'Esquiva', val: n => `${4 * n}%`, max: 3, eff: { dodge: .04 }, txt: n => `${4 * n}% de chance de desviar de um golpe`, req: [['def1', 5]] },
  def3: { branch: 'def', pos: [3, 1], icon: [0, 1244, 178, 223, 323],  name: 'Muralha de Escudos', stat: 'Dano de flechas recebido', val: n => `−${25 * n}%`, max: 1, eff: { arrowRes: .25 }, txt: () => '−25% de dano recebido de flechas', req: [['def2', 3]] },
  defT: { branch: 'def', pos: [3, 2], icon: [1, 1577, 168, 252, 236],  name: 'Espinhos',           stat: 'Dano refletido', val: n => `${8 * n}%`, max: 3, eff: { thorns: .08 }, txt: n => `Devolve ${8 * n}% do dano corpo a corpo a quem bateu`, req: [['defE', 3]] },
  defC: { branch: 'def', pos: [4, 0], icon: [0, 211, 905, 268, 220],   name: 'Bastião',            stat: 'Torres e guarnição', val: n => `+${50 * n}% vida · +${3 * n} def`, max: 1, eff: { mineHp: .5, garDef: 3 }, txt: () => 'Suas torres com +50% de vida e guarnição com +3 de defesa', req: [['def3', 1], ['defT', 3]] },
  // ---- Reino ----
  rk1:  { branch: 'rk', pos: [1, 0], icon: [1, 1203, 1551, 292, 269], name: 'Saqueador',            stat: 'Saque', val: pct(.08), max: 5, eff: { loot: .08 }, txt: n => `+${8 * n}% de recursos em cada saque` },
  rk2:  { branch: 'rk', pos: [2, 1], icon: [1, 828, 152, 328, 303],   name: 'Veio de Ouro',         stat: 'Renda dos territórios', val: pct(.1), max: 3, eff: { mineGold: .1 }, txt: n => `Territórios dominados rendem ${10 * n}% a mais`, req: [['rk1', 5]] },
  rkG:  { branch: 'rk', pos: [2, 2], icon: [1, 868, 880, 265, 250],   name: 'Lua das Gemas',        stat: 'Gema extra', val: n => `${15 * n}%`, max: 3, eff: { gemChance: .15 }, txt: n => `${15 * n}% de chance de +1 gema por acampamento`, req: [['rk1', 5]] },
  rk3:  { branch: 'rk', pos: [3, 1], icon: [0, 538, 532, 270, 308],   name: 'Botas de Vento',       stat: 'Velocidade da marcha', val: pct(.08), max: 3, eff: { march: .08 }, txt: n => `Tropas marcham ${8 * n}% mais rápido no mundo`, req: [['rk2', 3]] },
  rkA:  { branch: 'rk', pos: [3, 2], icon: [1, 1218, 164, 277, 286],  name: 'Alquimia',             stat: 'Velocidade da Ferraria', val: pct(.15), max: 3, eff: { forge: .15 }, txt: n => `Ferraria refina e forja ${15 * n}% mais rápido`, req: [['rkG', 3]] },
  rkC:  { branch: 'rk', pos: [4, 0], icon: [1, 865, 1223, 257, 264],  name: 'Coroa da Abundância', stat: 'Produção da vila', val: pct(.1), max: 1, eff: { prod: .1 }, txt: () => '+10% de produção em Serrarias, Minas e Fazendas', req: [['rk3', 3], ['rkA', 3]] },
};
for (const s of Object.values(SKILLS)) s.cost = 1;
const GEM_DROP = [0, 1, 2, 3, 4, 6];   // gemas por saque, pelo nível do acampamento
const HEAVY = ['lancer', 'knight', 'hero'];   // "tropas pesadas" (Coração Valente)

/** soma os bônus das habilidades aprendidas: { skillId: nível } → { atk, hp, def, ... } */
function skillBonus(skills = {}) {
  const B = { atk: 0, atkRanged: 0, splashR: 0, splashK: 0, crit: 0, hp: 0, hpHeavy: 0, heal: 0, regen: 0, lifesteal: 0,
    def: 0, defMelee: 0, dodge: 0, arrowRes: 0, thorns: 0, mineHp: 0, garDef: 0, speed: 0,
    loot: 0, mineGold: 0, gemChance: 0, march: 0, forge: 0, prod: 0 };
  for (const [id, n] of Object.entries(skills)) {
    const s = SKILLS[id]; if (!s || !n) continue;
    for (const [k, v] of Object.entries(s.eff)) B[k] += v * n;
  }
  return B;
}

/** atributos de uma unidade já multiplicados pelo nível (e pelos bônus da árvore, se houver) */
function unitStats(type, level = 1, B = null, base = null) {   // base: atributos próprios (heróis do catálogo)
  const b = base ?? UNITS[type], k = LEVEL_MULT[level - 1] ?? 1;
  const heavy = HEAVY.includes(type), far = b.role === 'ranged' || b.role === 'magic';
  const s = { ...b, level, hp: Math.round(b.hp * k * (1 + (B?.hp ?? 0) + (heavy ? B?.hpHeavy ?? 0 : 0))), def: Math.round((b.def ?? 0) * k) };
  // ataque e cura guardam 1 casa decimal (bônus pequenos de % contam); o dano é arredondado só no golpe
  if (b.dmg) s.dmg = Math.round(b.dmg * k * (1 + (B?.atk ?? 0) + (far ? B?.atkRanged ?? 0 : 0)) * 10) / 10;
  if (b.heal) s.heal = Math.round(b.heal * k * (1 + (B?.heal ?? 0)) * 10) / 10;
  if (B) {
    s.def += B.def + (b.role === 'melee' ? B.defMelee : 0);
    if (b.cd) s.cd = b.cd / (1 + B.speed);
    s.regen = B.regen; s.arrowRes = B.arrowRes;
    s.crit = B.crit; s.lifesteal = B.lifesteal; s.dodge = B.dodge; s.thorns = B.thorns;
    if (b.splash) { s.splash = Math.round(b.splash * (1 + B.splashR)); s.splashK = .5 + B.splashK; }
  }
  // bônus do prédio que treina a tropa (Quartel, Mosteiro...): vem pronto em B.perk[tipo]
  const K = B?.perk?.[type];
  if (K) {
    s.hp = Math.round(s.hp * (1 + (K.hp ?? 0))); s.def += K.def ?? 0; s.range += K.range ?? 0;
    if (s.dmg) s.dmg = Math.round(s.dmg * (1 + (K.dmg ?? 0)) * 10) / 10;
    if (s.heal) s.heal = Math.round(s.heal * (1 + (K.heal ?? 0)) * 10) / 10;
    if (s.splash) s.splash += K.splash ?? 0;
    if (K.spd) s.speed = Math.round(s.speed * (1 + K.spd));   // potencial de velocidade do herói
    if (K.cdr) s.cdr = K.cdr;   // talento Comandante Ágil (habilidades recarregam mais rápido)
  }
  return s;
}
/** dano que sobra depois da defesa (a defesa nunca bloqueia mais que 70%) */
const afterDefense = (n, def) => Math.max(Math.ceil(n * .3), n - (def ?? 0));

/* ---------------- prédios da vila ----------------
   img: imagem do pacote · fw/fh: pegada em tiles · baseY: linha da base dentro da imagem
   cost[n]: custo para chegar ao nível n+1 · limit[castelo-1]: quantos podem existir */
const BUILDINGS = {
  // files: arte de cada nível (assets/buildings/castelo1..6.png — tools/preparar-castelo6.js) · maxLv: o castelo vai até o Nv 6
  castle:    { name: 'Castelo', img: 'Castle', fw: 5, fh: 2, baseY: 246, radius: 150, maxLv: 6,
               files: [1, 2, 3, 4, 5, 6].map(n => `assets/buildings/castelo${n}.png`),
               obra: 'assets/buildings/castelo-obra.png',   // andaime: aparece só enquanto o castelo está sendo melhorado
               buildTime: 30,                               // melhorar o castelo demora mais que os outros prédios
               desc: 'Coração da vila: cresce a cada nível. Cada nível libera mais prédios e níveis de prédio e de tropa; o Nv 4 traz um 3º construtor e o Nv 6 um 4º. Os Nv 5 e 6 liberam mais casas e geradores.',
               // custo de melhoria 15% menor (era 400/400/100 e 900/900/300)
               cost: [null, { gold: 340, wood: 340, meat: 85 }, { gold: 765, wood: 765, meat: 255 }, { gold: 1600, wood: 1600, meat: 500, steel: 10 },
                      { gold: 3000, wood: 3000, meat: 900, steel: 25 }, { gold: 5500, wood: 5500, meat: 1600, steel: 50 }], limit: [1, 1, 1, 1, 1, 1] },
  lumber:    { name: 'Serraria', img: 'House1', fw: 3, fh: 2, baseY: 170, produces: 'wood',
               rate: [0.8, 1.4, 2.2], cap: [100, 220, 400], desc: 'Um lenhador corta madeira sem parar.',
               cost: [{ gold: 50 }, { gold: 150, wood: 80 }, { gold: 350, wood: 200 }], limit: [3, 4, 5, 6, 7, 8] },
  mine:      { name: 'Mina de Ouro', img: null, fw: 2, fh: 2, baseY: 0, produces: 'gold',
               rate: [0.6, 1.1, 1.8], cap: [100, 220, 400], desc: 'Um minerador extrai ouro da rocha.',
               cost: [{ wood: 60 }, { wood: 160, gold: 60 }, { wood: 380, gold: 150 }], limit: [3, 4, 5, 6, 7, 8] },
  farm:      { name: 'Fazenda', img: 'House2', fw: 3, fh: 2, baseY: 170, produces: 'meat',
               rate: [0.7, 1.2, 2.0], cap: [100, 220, 400], desc: 'Ovelhas e um pastor garantem a comida das tropas.',
               cost: [{ gold: 40, wood: 40 }, { gold: 120, wood: 120 }, { gold: 280, wood: 280 }], limit: [3, 4, 5, 6, 7, 8],
               nthTime: [8, 20, 60, 120, 180, 240] },   // tempo de obra da 1ª, 2ª, 3ª... fazenda (s)
  house:     { name: 'Casa', img: 'House3', fw: 2, fh: 1, baseY: 170, housing: [10, 20, 32],   // tropas por casa em cada nível (era 6/10/15)
               desc: 'Moradia das tropas: aumenta o tamanho do exército.',
               cost: [{ gold: 60, wood: 80 }, { gold: 150, wood: 180 }, { gold: 350, wood: 400 }], limit: [3, 4, 5, 6, 7, 8] },
  barracks:  { name: 'Quartel', img: 'Barracks', fw: 3, fh: 2, baseY: 242, trains: ['warrior', 'axeman', 'swordsman', 'lancer', 'knight'], trainTime: [3, 2.4, 1.8], queueMax: [6, 8, 10],
               desc: 'Treina Guerreiros, Machadeiros, Espadachins, Lanceiros e (com a Ferraria pronta) o Cavaleiro de Aço. Cada nível dá mais vida e defesa à infantaria, treina mais rápido e libera tropas de nível maior.',
               cost: [{ gold: 100, wood: 120 }, { gold: 250, wood: 250 }, { gold: 500, wood: 500 }], limit: [1, 1, 1] },
  archery:   { name: 'Arquearia', img: 'Archery', fw: 3, fh: 2, baseY: 238, trains: ['archer'], trainTime: [3, 2.4, 1.8], queueMax: [6, 8, 10],
               desc: 'Treina Arqueiros. Cada nível dá mais dano e alcance às flechas, treina mais rápido e libera arqueiros de nível maior.',
               cost: [{ gold: 120, wood: 150 }, { gold: 260, wood: 300 }, { gold: 520, wood: 560 }], limit: [1, 1, 1] },
  monastery: { name: 'Mosteiro', img: 'Monastery', fw: 3, fh: 2, baseY: 306, trains: ['monk'], trainTime: [3, 2.4, 1.8], queueMax: [6, 8, 10],
               desc: 'Treina Monges curandeiros (Castelo Nv 2). Cada nível cura mais, dá mais vida aos monges, treina mais rápido e libera monges de nível maior.',
               cost: [{ gold: 200, wood: 200, meat: 60 }, { gold: 350, wood: 350, meat: 120 }, { gold: 600, wood: 600, meat: 200 }], limit: [0, 1, 1] },
  // Torre Arcana (a Casa do Mago): barata (só madeira) para testar. Arte própria (assets/buildings/torre-arcana.png)
  wizardhouse: { name: 'Torre Arcana', img: 'Tower', file: 'assets/buildings/torre-arcana.png', fw: 2, fh: 1, baseY: 226, trains: ['wizard'], trainTime: [3, 2.4, 1.8], queueMax: [6, 8, 10],
               desc: 'Treina Magos (cada um gasta 1 Gema arcana, lapidada na Ferraria com cristais do Mundo). Cada nível treina mais rápido, fortalece os magos e libera magos de nível maior.',
               cost: [{ wood: 30 }, { wood: 80 }, { wood: 160 }], limit: [1, 1, 1] },
  // Árvore Élfica: treina as tropas élficas. Liberada desde o Castelo Nv 1 (a raça humana também pode, para testar)
  elfgrove:  { name: 'Árvore Élfica', img: 'House1', file: 'assets/buildings/arvore-elfica.png', fw: 3, fh: 2, baseY: 226, trains: ['elfblade', 'elfmage', 'elfarcher'], trainTime: [3, 2.4, 1.8], queueMax: [6, 8, 10],
               desc: 'Casa dos Elfos: treina a Lâmina Élfica, a Maga do Fogo e a Arqueira Sombria. Cada nível treina mais rápido, fortalece os elfos e libera elfos de nível maior.',
               cost: [{ wood: 120, gold: 80 }, { wood: 260, gold: 200 }, { wood: 520, gold: 420 }], limit: [1, 1, 1] },
  // Ferraria: refina madeira, forja aço e treina o Cavaleiro de Aço · color = cor da imagem do pacote
  forge:     { name: 'Ferraria', img: 'House1', color: 'black', fw: 2, fh: 1, baseY: 170, forge: true,
               desc: 'Refina madeira, forja aço e lapida cristais em Gema arcana. Libera o Cavaleiro de Aço no Quartel. Cada nível gasta menos material, produz mais rápido e fortalece os cavaleiros.',
               cost: [{ wood: 150, gold: 100 }, { wood: 300, gold: 250 }, { wood: 600, gold: 500 }], limit: [1, 1, 1] },
  // Estábulo: treina todas as tropas a cavalo (hoje o Herói). file = arte própria (se o arquivo existir; senão usa img do pacote)
  stable:    { name: 'Estábulo', img: 'Barracks', color: 'yellow', file: 'assets/buildings/estabulo.png', fw: 3, fh: 2, baseY: 242,
               desc: 'Cuida das montarias e do treino dos heróis: cada nível dá mais vida, mais ataque e mais XP a todos os heróis.',
               cost: [{ gold: 200, wood: 250, meat: 60 }, { gold: 400, wood: 450, meat: 120 }, { gold: 750, wood: 800, meat: 220 }], limit: [1, 1, 1] },
  // Taverna: recruta heróis colecionáveis com Selos de Recrutamento
  tavern:    { name: 'Taverna', img: 'House3', color: 'yellow', fw: 2, fh: 1, baseY: 170, tavern: true,
               desc: 'Recruta heróis com Selos de Recrutamento. Heróis repetidos viram fragmentos, que formam heróis novos e pagam a Ascensão.',
               cost: [{ gold: 400, wood: 400 }, { gold: 900, wood: 900 }, { gold: 2000, wood: 2000 }], limit: [1, 1, 1] },
  // Forja Mítica: itens míticos do herói, caros, com drops da Masmorra
  mythforge: { name: 'Forja Mítica', img: 'Tower', color: 'red', fw: 2, fh: 1, baseY: 226, mythic: true,
               desc: 'Forja relíquias míticas para o herói com Fragmentos Estelares e Núcleos Abissais da Masmorra, além de muito ouro, aço e gemas arcanas. Cada nível deixa as relíquias mais baratas.',
               cost: [{ gold: 1500, wood: 1500, steel: 20, arcane: 5 }, { gold: 3000, wood: 3000, steel: 40, arcane: 10 }, { gold: 6000, wood: 6000, steel: 80, arcane: 20 }], limit: [1, 1, 1] },
  // Mercado: compra ferro com ouro
  market:    { name: 'Mercado', img: 'House2', color: 'yellow', file: 'assets/buildings/mercado.png', fw: 2, fh: 1, baseY: 170, market: true,
               desc: 'Compre ferro com ouro para a Ferraria. Cada nível baixa o preço.',
               cost: [{ wood: 100, gold: 80 }, { wood: 220, gold: 200 }, { wood: 450, gold: 400 }], limit: [1, 1, 1] },
};
// todas as fontes de recurso produzem 20% a mais
const PROD_BONUS = 1.2;
for (const d of Object.values(BUILDINGS)) if (d.rate) d.rate = d.rate.map(r => r * PROD_BONUS);

/** nível máximo do prédio (todos vão até 3; o Castelo até 6) · construtores (o Castelo Nv 4 dá mais um e o Nv 6 outro) */
const maxLvOf = type => BUILDINGS[type]?.maxLv ?? 3;
const buildersAt = castleLv => BUILDERS + (castleLv >= 4 ? 1 : 0) + (castleLv >= 6 ? 1 : 0);

const SHOP_ORDER = ['lumber', 'mine', 'farm', 'house', 'barracks', 'archery', 'monastery', 'wizardhouse', 'elfgrove', 'forge', 'stable', 'tavern', 'market', 'mythforge'];

/* Ferraria: receitas por nível (quanto de entrada para 1 de saída) · Mercado: preço do ferro em ouro por nível */
// time: segundos por unidade (cada pedido entra na fila da Oficina) · CRAFT_QUEUE: vagas da fila por nível
const RECIPES = {
  plank: { name: 'Tratar madeira', desc: 'Toras secas e fortes: vão no aço e nas armaduras', out: 'plank', time: 5,  in: lv => ({ wood: [3, 2.5, 2][lv - 1] }) },
  steel: { name: 'Forjar aço',      desc: 'Armas, armaduras e o Cavaleiro de Aço', out: 'steel', time: 10, in: lv => ({ iron: [2, 1.75, 1.5][lv - 1], plank: 1 }) },
  // cristal bruto (achado nos campos do mundo) → gema arcana (gasta para treinar Magos)
  arcane: { name: 'Lapidar gema', desc: 'Treina Magos e forja relíquias míticas', out: 'arcane', time: 12, in: lv => ({ crystal: 1, gold: [30, 25, 20][lv - 1] }) },
};
const CRAFT_QUEUE = [10, 15, 20];
const IRON_PRICE = [12, 10, 8];
/** custo de n unidades de uma receita (arredonda para cima) */
const recipeCost = (id, lv, n) => Object.fromEntries(Object.entries(RECIPES[id].in(lv)).map(([k, v]) => [k, Math.ceil(v * n)]));

const START = {
  res: { gold: 500, wood: 500, meat: 200, plank: 0, iron: 0, steel: 0, crystal: 0, arcane: 0,
         bone: 0, hide: 0, shadow: 0, shell: 0, horn: 0, star: 0, abyss: 0, seal: 1 },   // começo normal de jogo (1 selo = 1 recrutamento na Taverna)
  buildings: [
    ['castle', 21, 13], ['lumber', 15, 13], ['mine', 29, 13], ['farm', 15, 18], ['house', 27, 18], ['barracks', 23, 18],
  ],
};
/* a ilha da vila cresceu (36×24 → 48×32): saves antigos têm os prédios deslocados por este valor */
const VILLAGE_MAP = 2;
const VILLAGE_SHIFT = { x: 6, y: 4 };

/* ---------------- mundo externo ---------------- */
// nível do acampamento → cor, prédio, guardas e saque
const CAMPS = [
  null,
  { color: 'yellow', img: 'House1',   fw: 2, fh: 1, baseY: 170, radius: 60, hp: 320,  ulv: 1,
    guards: { barbarian: 1, rogue: 1 },                       loot: { gold: 90,  wood: 90,  meat: 70 } },
  { color: 'purple', img: 'Tower',    fw: 2, fh: 1, baseY: 226, radius: 60, hp: 520,  ulv: 1,
    guards: { dwarf: 1, rogue: 1, elf: 2 },                   loot: { gold: 180, wood: 160, meat: 130 } },
  { color: 'red',    img: 'Archery',  fw: 3, fh: 2, baseY: 238, radius: 90, hp: 800,  ulv: 2,
    guards: { barbarian: 2, spearman: 1, elf: 2, necro: 1 },  loot: { gold: 320, wood: 300, meat: 220 } },
  { color: 'black',  img: 'Barracks', fw: 3, fh: 2, baseY: 242, radius: 90, hp: 1200, ulv: 2,
    guards: { dwarf: 2, assassin: 1, rogue: 1, spearman: 2, elf: 2, priestess: 1 }, loot: { gold: 520, wood: 480, meat: 360 } },
  { color: 'black',  img: 'Castle',   fw: 5, fh: 2, baseY: 246, radius: 150, hp: 2000, ulv: 3,
    guards: { paladin: 1, dwarf: 1, barbarian: 1, rogue: 1, spearman: 3, elf: 2, druid: 1, priestess: 2 }, loot: { gold: 900, wood: 850, meat: 600 } },
];
/* covis de monstros: acampamentos especiais (CAMP_SLOTS com 'monster'). Cada nível terá monstros diferentes */
const MONSTER_CAMPS = [
  null,
  { monster: true, name: 'Covil de Monstros', color: 'black', tint: '#c084ff', img: 'den1', fw: 2, fh: 1, baseY: 172, radius: 70, hp: 420, ulv: 1,
    guards: { skeleton: 2, spider: 1, shaman: 1 },                    loot: { gold: 150, wood: 110, meat: 130, crystal: 1, bone: 3 } },
  { monster: true, name: 'Toca dos Goblins',  color: 'black', tint: '#8fdc5a', img: 'den2', fw: 2, fh: 1, baseY: 181, radius: 75, hp: 650, ulv: 1,
    guards: { goblin: 2, goblinT: 2, bat: 2 },                        loot: { gold: 260, wood: 220, meat: 200, crystal: 1, hide: 3, seal: 1 } },
  { monster: true, name: 'Gruta Sombria',     color: 'black', tint: '#7fd0ff', img: 'den3', fw: 2, fh: 1, baseY: 193, radius: 85, hp: 1000, ulv: 2,
    guards: { hyena: 2, reaper: 2, bee: 2, shaman: 1 },               loot: { gold: 420, wood: 380, meat: 300, crystal: 2, shadow: 3, seal: 1 } },
  { monster: true, name: 'Covil das Feras',   color: 'black', tint: '#ff9a4a', img: 'den4', fw: 2, fh: 1, baseY: 206, radius: 95, hp: 1500, ulv: 2,
    guards: { bear: 2, panda: 2, turtle: 1, goblinT: 2 },             loot: { gold: 650, wood: 600, meat: 450, crystal: 2, shell: 3, seal: 2 } },
  { monster: true, name: 'Antro dos Chefes',  color: 'black', tint: '#ff4a5a', img: 'den5', fw: 2, fh: 1, baseY: 224, radius: 110, hp: 2500, ulv: 3,
    guards: { minotaur: 1, ogre: 1, reaper: 2, panda: 2, shaman: 1 }, loot: { gold: 1100, wood: 1000, meat: 750, crystal: 3, horn: 3, seal: 3 } },
];
/* chefe do mapa: fica no território aberto (borda, Nv 3) mais perto do seu castelo. Muito forte: precisa de uns
   3000 de força (a conta "Sua força" da marcha). Derrotado, volta depois de "respawn" segundos de jogo. */
const BOSS = { areaLevel: 3, power: 3000, respawn: 1800, xp: 4 };
const BOSS_CAMP = { boss: true, name: 'Cavaleiro Sombrio', color: 'black', tint: '#ff4a5a', img: null, fw: 2, fh: 1, baseY: 60, radius: 60, hp: 1, ulv: 1,
  guards: { darkknight: 1 }, loot: { gold: 3000, wood: 3000, meat: 2000 }, gems: 5 };
const campDef = (level, kind) => kind === 'monster' ? MONSTER_CAMPS[level] ?? MONSTER_CAMPS[1]
  : kind === 'tower' ? { tower: true, name: 'Torre de Controle', img: 'Tower', fw: 2, fh: 1, baseY: 226, radius: 60, ...TOWERS[level] ?? TOWERS[1] }
  : CAMPS[level];
/** nome, cor e imagem do acampamento (covil de monstros usa arte própria) */
const campName = c => c.def.monster || c.def.tower || c.def.boss ? c.def.name : 'Acampamento ' + COLORS[c.color].name;
const campTint = c => c.def.tint ?? COLORS[c.color].color;
const campImgUrl = c => c.def.boss ? 'assets/units/boss/DarkKnight_Icon.png' : c.def.monster ? `assets/units/monsters/${c.def.img}.png` : packUrl(`Buildings/${COLORS[c.color].folder} Buildings/${c.def.img}.png`);
const CAMP_RESPAWN = 45;          // segundos para o acampamento/covil reaparecer (em outro lugar da área)
/* ---------------- territórios do mundo ----------------
   O mundo é dividido em ÁREAS. Cada área tem 2–4 TORRES de controle: com "need" delas (a maioria)
   a área é sua e paga uma renda a cada "cycle" segundos. Acampamentos e covis são inimigos que
   aparecem em lugares aleatórios da área (farm de saque, gemas, materiais e XP). */
const WORLD_VERSION = 5;            // 5: mapa de 6 reinos (212×95, grade 7×3) ·            // 4: mapa de 4 jogadores (160×100, um castelo em cada canto) · 3: mapa 15% maior (147×92) ·            // 3: mapa 15% maior (147×92) ·            // mapa novo (128×80 com territórios): saves antigos recomeçam o mundo
/* bandeira de cada território: cor do pano, cor da faixa e emblema (pelo nome da área) */
const AREA_FLAGS = {
  'Planície do Castelo': { c: '#3f7fd6', b: '#ffd84a', e: '🏰' },
  'Campos de Trigo':     { c: '#e0a020', b: '#7a4a10', e: '🌾' },
  'Bosque dos Ecos':     { c: '#2f8a4a', b: '#c9f0a8', e: '🌲' },
  'Vale Dourado':        { c: '#f2c230', b: '#8a5a10', e: '🪙' },
  'Lagoa Prateada':      { c: '#8fb4d6', b: '#ffffff', e: '🌊' },
  'Colinas do Vento':    { c: '#5fc0b0', b: '#ffffff', e: '🌬' },
  'Pântano Sombrio':     { c: '#4a5a2a', b: '#a8c060', e: '🐸' },
  'Desfiladeiro Rubro':  { c: '#c0392b', b: '#ffb08a', e: '🔥' },
  'Terras Altas':        { c: '#7a6a5a', b: '#e8dcc0', e: '⛰' },
  'Floresta Antiga':     { c: '#1f5a3a', b: '#ffd84a', e: '🍃' },
  'Baía dos Corsários':  { c: '#1f3a6a', b: '#ff5d5d', e: '⚓' },
  'Ruínas do Norte':     { c: '#6a5a7a', b: '#d9c6e8', e: '🗿' },
  'Planalto Gelado':     { c: '#cfe8ff', b: '#3f7fd6', e: '❄' },
  'Vale das Cinzas':     { c: '#3a3a3a', b: '#ff7a2a', e: '🌋' },
  'Fortaleza Negra':     { c: '#1b1218', b: '#c8283a', e: '💀' },
  'Campos de Lavanda':   { c: '#8a5ad6', b: '#f3e0ff', e: '💐' },
  'Pedreira Antiga':     { c: '#8a8a8a', b: '#3a3a3a', e: '⛏' },
  'Bosque Encantado':    { c: '#2fa88a', b: '#e0fff4', e: '✨' },
  'Prado das Flores':    { c: '#e06a9a', b: '#fff0a8', e: '🌸' },
  'Penhasco das Águias': { c: '#a8743a', b: '#f6e2b0', e: '🦅' },
  'Costa Esmeralda':     { c: '#1f9a7a', b: '#bff6e4', e: '🐚' },
};
/* brasão de cada território (assets/ui/badges — tools/recortar-brasoes.js) */
const AREA_BADGE = {
  'Planície do Castelo': 'knight', 'Campos de Trigo': 'boar', 'Bosque dos Ecos': 'stag', 'Vale Dourado': 'sun', 'Lagoa Prateada': 'arcane',
  'Colinas do Vento': 'eagle', 'Pântano Sombrio': 'spider', 'Desfiladeiro Rubro': 'phoenix', 'Terras Altas': 'forge', 'Floresta Antiga': 'serpent',
  'Baía dos Corsários': 'kraken', 'Ruínas do Norte': 'skull', 'Planalto Gelado': 'frost', 'Vale das Cinzas': 'shadow', 'Fortaleza Negra': 'demon',
  'Campos de Lavanda': 'arcane', 'Pedreira Antiga': 'forge', 'Bosque Encantado': 'stag', 'Prado das Flores': 'sun', 'Penhasco das Águias': 'eagle', 'Costa Esmeralda': 'serpent',
};
const badgeOf = a => AREA_BADGE[a?.name] ?? 'abyss';
const badgeUrl = a => `assets/ui/badges/${badgeOf(a)}.png`;
const areaFlag = a => AREA_FLAGS[a.name] ?? { c: '#8a5a2a', b: '#ffd84a', e: '⚑' };
const AREA = {
  cycle: 180,                              // segundos entre pagamentos da área dominada
  need: n => Math.floor(n / 2) + 1,        // torres para dominar: 2→2 · 3→2 · 4→3
  /** renda por pagamento: o recurso da área (+ um pouco de ouro) */
  pay: (lv, kind) => {
    const k = { wood: 1, meat: 1, gold: .8, iron: .15, crystal: .03 }[kind] ?? 1;
    return { [kind]: Math.max(1, Math.round((80 + 70 * lv) * k)), ...(kind === 'gold' ? {} : { gold: 30 + 25 * lv }) };
  },
};
// torre inimiga por nível do território: guardas e vida · depois de capturada vira sua (azul)
const TOWERS = [
  null,
  { color: 'yellow', hp: 400,  ulv: 1, guards: { rogue: 1, barbarian: 1, elf: 1 },                 loot: { gold: 60 } },
  { color: 'purple', hp: 650,  ulv: 1, guards: { dwarf: 1, rogue: 1, elf: 1, spearman: 1 },        loot: { gold: 120 } },
  { color: 'red',    hp: 950,  ulv: 2, guards: { barbarian: 2, elf: 2, spearman: 1, priestess: 1 }, loot: { gold: 200 } },
  { color: 'black',  hp: 1350, ulv: 2, guards: { paladin: 1, assassin: 2, elf: 2, necro: 1, priestess: 1 }, loot: { gold: 320 } },
  { color: 'black',  hp: 2000, ulv: 3, guards: { paladin: 2, elf: 2, spearman: 2, druid: 1, priestess: 1 }, loot: { gold: 500 } },
];
const TOWER = {
  rearm: 120,                              // torre perdida: os inimigos reocupam depois disso (segundos)
  ownHp: level => 600 + 200 * level,       // vida da sua torre (contra-ataques)
  // fortificação: quem DEFENDE uma torre de território (a sua guarnição e a dos rivais) luta atrás das muralhas
  fort: { hp: .30, def: 4, dmg: .10 },
};

/* contra-ataques: de tempos em tempos um acampamento manda tropas contra uma torre sua.
   Sem defesa, a torre cai (os inimigos reocupam). Guarnição: tropas paradas na torre, fora do limite do exército. */
const RAID = {
  enabled: false,   // neutros NÃO contra-atacam as torres do jogador (só jogadores poderão, na fase de ataques entre jogadores)
  first: 150, every: [170, 280],          // segundos até o 1º ataque e intervalo entre ataques
  army: level => ({ warrior: 1 + level, archer: Math.max(0, level - 1), lancer: level >= 3 ? 1 : 0 }),
  ulv: level => Math.min(3, Math.ceil(level / 2)),
  gems: level => 1 + Math.floor(level / 2),   // prêmio por repelir
  garrisonMax: 20,
};
/* cristais arcanos nos campos do mundo: um clique coleta, brotam de novo depois de "respawn" segundos */
const CRYSTAL = { respawn: 150, amount: level => level >= 3 ? 2 : 1 };   // pelo nível do território
/* bônus que cada PRÉDIO dá às tropas que treina, por nível acima do 1 (Nv 2 = 1×, Nv 3 = 2×).
   hp/dmg/heal = % · def/range/splash = valor somado. Vale para as tropas que já existem também. */
const BUILD_PERKS = {
  stable:      { units: ['hero'],              hp: .10, dmg: .10 },   // e as próximas tropas a cavalo
  barracks:    { units: ['warrior', 'axeman', 'swordsman', 'lancer'], hp: .10, def: 1 },
  archery:     { units: ['archer'],            dmg: .10, range: 30 },
  monastery:   { units: ['monk'],              heal: .20, hp: .10 },
  wizardhouse: { units: ['wizard'],            dmg: .10, splash: 15 },
  elfgrove:    { units: ['elfblade', 'elfmage', 'elfarcher'], dmg: .08, hp: .06 },
  forge:       { units: ['knight'],            hp: .08, def: 2 },
};
const PERK_LABEL = { hp: 'Vida', dmg: 'Ataque', heal: 'Cura', def: 'Defesa', range: 'Alcance', splash: 'Área da magia' };
/** bônus por tipo de tropa vindo dos prédios (vale o de maior nível) → { warrior: { hp: .1, def: 1 }, ... } */
function buildPerks(buildings) {
  const top = {};
  for (const b of buildings) if (BUILD_PERKS[b.type]) top[b.type] = Math.max(top[b.type] ?? 0, b.level);
  const out = {};
  for (const [type, lv] of Object.entries(top)) {
    const { units, ...eff } = BUILD_PERKS[type], k = Math.max(0, lv - 1);
    if (!k) continue;
    for (const u of units) out[u] = Object.fromEntries(Object.entries(eff).map(([key, v]) => [key, v * k]));
  }
  return out;
}
/* ---------------- Herói comandante (fase 1) ----------------
   O herói lidera a marcha: Liderança = quantas tropas cabem nela (sem herói, um capitão comum leva poucas).
   Talentos fortalecem UM tipo de tropa (efeito cheio com "fullAt" tropas lideradas). Ganha XP vencendo batalhas
   que ele mesmo lidera. Com vida 0 não morre: volta ferido e se recupera (o Mosteiro encurta). */
const HERO = {
  maxLevel: 10,                                  // a Ascensão (fase 3) libera os próximos níveis
  xpNeed: lv => Math.round(120 * lv ** 1.6),    // XP para passar do nível lv
  lead: lv => 11 + lv,                           // Liderança: Nv 1 = 12 · Nv 9 = 20 (itens e traços chegam antes)
  leadNoHero: 10,                                // marcha sem herói
  maxMarch: 20,                                  // nenhuma marcha leva mais que 20 tropas (nem a guarnição de uma torre)
  fullAt: 16,                                    // talentos no máximo com 16+ tropas na marcha
  grow: { hp: .12, dmg: .10, def: .25 },         // por nível acima do 1: +12% vida e +10% ataque do valor-base, +1 defesa a cada 4 níveis
  star: .15,                                     // cada estrela de Ascensão: +15% vida e ataque
  wound: 300,                                    // segundos ferido (sem Mosteiro)
  woundCut: [0, .2, .35, .5],                    // quanto o Mosteiro (Nv 1–3) encurta
  xpKill: lv => 6 * lv,                          // por inimigo derrotado na marcha do herói
  xpCamp: lv => 40 * lv,                         // por acampamento destruído (covil ×1,5)
};
const HERO_TREES = [
  { id: 'inf', name: 'Infantaria', icon: '⚔️', units: ['warrior', 'axeman', 'swordsman', 'lancer', 'knight', 'elfblade'] },
  { id: 'arc', name: 'Arqueria',   icon: '🏹', units: ['archer', 'elfarcher'] },
  { id: 'mag', name: 'Magia',      icon: '✨', units: ['wizard', 'monk', 'elfmage'] },
  { id: 'cav', name: 'Cavalaria',  icon: '🐎', units: ['hero'] },
];
// key: atributo (hp/dmg = %, def/range/splash = valor, cdr = habilidades recarregam mais rápido) · per: por ponto
const HERO_TALENTS = {
  infHp:   { tree: 'inf', name: 'Muralha de Escudos',  key: 'hp',     per: .05, max: 3 },
  infAtk:  { tree: 'inf', name: 'Lâmina Disciplinada', key: 'dmg',    per: .05, max: 3 },
  infDef:  { tree: 'inf', name: 'Contra-carga',        key: 'def',    per: 1,   max: 3 },
  arcAtk:  { tree: 'arc', name: 'Olho Treinado',       key: 'dmg',    per: .06, max: 3 },
  arcRng:  { tree: 'arc', name: 'Flechas Longas',      key: 'range',  per: 20,  max: 3 },
  arcHp:   { tree: 'arc', name: 'Couro Batido',        key: 'hp',     per: .06, max: 3 },
  magAtk:  { tree: 'mag', name: 'Foco Arcano',         key: 'dmg',    per: .06, max: 3 },
  magArea: { tree: 'mag', name: 'Círculo Amplo',       key: 'splash', per: 10,  max: 3 },
  magHp:   { tree: 'mag', name: 'Manto Rúnico',        key: 'hp',     per: .06, max: 3 },
  cavHp:   { tree: 'cav', name: 'Montaria de Guerra',  key: 'hp',     per: .06, max: 3 },
  cavAtk:  { tree: 'cav', name: 'Carga Devastadora',   key: 'dmg',    per: .06, max: 3 },
  cavFury: { tree: 'cav', name: 'Comandante Ágil',     key: 'cdr',    per: .10, max: 3 },
};
/** bônus dos talentos numa marcha liderada pelo herói com "led" tropas → { tipo: { hp, dmg, ... } }.
    Cavalaria vale para o próprio herói e não depende do tamanho da marcha. */
function talentPerks(talents, led) {
  const k = Math.min(1, led / HERO.fullAt), out = {};
  for (const [id, n] of Object.entries(talents ?? {})) {
    const t = HERO_TALENTS[id]; if (!t || !n) continue;
    const v = t.per * n * (t.tree === 'cav' ? 1 : k);
    for (const u of HERO_TREES.find(x => x.id === t.tree).units) {
      const o = out[u] ??= {};
      o[t.key] = (o[t.key] ?? 0) + v;
      if (t.key === 'dmg') o.heal = (o.heal ?? 0) + v;   // Foco Arcano também aumenta a cura dos monges
    }
  }
  return out;
}
/** soma dois mapas de bônus por tropa ({ tipo: { atributo: valor } }) */
function mergePerks(a = {}, b = {}) {
  const o = JSON.parse(JSON.stringify(a));
  for (const [u, e] of Object.entries(b)) { o[u] ??= {}; for (const [k, v] of Object.entries(e)) o[u][k] = (o[u][k] ?? 0) + v; }
  return o;
}
/** texto do efeito de um talento com n pontos */
function talentText(t, n) {
  const what = { hp: 'vida', dmg: t.tree === 'mag' ? 'dano e cura' : 'ataque', def: 'defesa', range: 'alcance', splash: 'área da magia', cdr: 'recarga das habilidades' }[t.key];
  return ['def', 'range', 'splash'].includes(t.key) ? `+${t.per * n} ${what}` : `+${Math.round(t.per * n * 100)}% ${what}`;
}
/* ---------------- Habilidades do herói: só 3, cada uma com IA própria ----------------
   O herói lê a batalha e decide sozinho quando usar (não é só "barra cheia → solta").
   unlock: nível do herói ou estrelas de Ascensão · cada estrela deixa as habilidades 25% mais fortes */
const HERO_SKILLS = {
  rally:  { name: 'Estandarte do Rei',  icon: '🚩', unlock: { lv: 1 },    cd: 18, radius: 260, heal: .3, guard: 3,
            when: '3 ou mais aliados perto dele com menos de 45% de vida',
            txt: 'Finca o estandarte: cura 30% da vida dos aliados em volta e, por 3s, ninguém ali cai (a vida não passa de 1).' },
  charge: { name: 'Carga Perfurante',   icon: '🐎', unlock: { lv: 5 },    cd: 14, range: 560, dmg: 1.2, width: 70, push: 46,
            when: 'existe um arqueiro, mago ou curandeiro inimigo protegido lá atrás',
            txt: 'Atravessa a linha de frente num galope: fere e empurra todos no caminho e cai em cima do inimigo de longe.' },
  duel:   { name: 'Desafio do Campeão', icon: '⚔', unlock: { stars: 1 }, cd: 20, range: 440, time: 6, guard: .4, bonus: .3,
            when: 'o inimigo mais forte (chefe ou muito mais vida) está batendo nas suas tropas',
            txt: 'Desafia o campeão inimigo: por 6s ele só ataca o herói, que leva 40% menos dano e causa 30% a mais nele.' },
  volley: { name: 'Chuva de Golpes',    icon: '🏹', cd: 12, range: 480, radius: 130, dmg: .9,
            when: '4 ou mais inimigos agrupados ao alcance',
            txt: 'Faz chover golpes sobre o grupo de inimigos mais denso: 90% do ataque em todos ali.' },
  warcry: { name: 'Grito de Guerra',    icon: '📯', cd: 20, radius: 320, buff: .25, time: 6,
            when: '8 ou mais aliados lutando por perto contra 4+ inimigos',
            txt: 'Grita para o exército: os aliados em volta causam 25% mais dano por 6s.' },
};
/* Ascensão (estrelas ★): no nível máximo, gasta materiais de covil e drops da masmorra para abrir +10 níveis.
   Cada estrela: +10% vida e ataque do herói e habilidades 25% mais fortes. A 1ª estrela libera o Desafio do Campeão */
const ASCEND = [
  null,
  { need: { bone: 10, star: 1 },              castle: 1 },
  { need: { shadow: 10, star: 3, abyss: 1 },  castle: 2 },
  { need: { horn: 10, star: 5, abyss: 3 },    castle: 3 },
  { need: { horn: 15, star: 8, abyss: 5 },    castle: 3 },
  { need: { horn: 20, star: 12, abyss: 8 },   castle: 3 },
  { need: { horn: 30, star: 16, abyss: 12 },  castle: 3 },
];
/* materiais: os covis de monstros dão os 5 primeiros; a masmorra dá todos (e os 2 raros) */
const MATERIALS = ['bone', 'hide', 'shadow', 'shell', 'horn', 'star', 'abyss'];
/* equipamento do herói: forjado com materiais. at = onde se forja (Ferraria ou Forja Mítica) · eff no herói
   hp/dmg = % · def/lead = valor · relíquias míticas mudam uma habilidade */
const GEAR_SLOTS = { weapon: ['🗡', 'Arma', 'swords'], armor: ['🛡', 'Armadura', 'helmet'], banner: ['🚩', 'Estandarte', 'scroll_blue'], relic: ['✨', 'Relíquia mítica', 'star_gem'] };
const GEAR = {
  boneSword:   { slot: 'weapon', icon: 'dagger', name: 'Espada de Osso',      at: 'forge',  cost: { bone: 6, steel: 4 },                eff: { dmg: .15 } },
  goblinBlade: { slot: 'weapon', icon: 'sword_gem', name: 'Lâmina Goblin',       at: 'forge',  cost: { hide: 8, shadow: 4, steel: 8 },     eff: { dmg: .30 } },
  bossAxe:     { slot: 'weapon', icon: 'axe', name: 'Machado do Chefe',    at: 'forge',  cost: { horn: 6, shell: 6, steel: 15 },     eff: { dmg: .50 } },
  boneMail:    { slot: 'armor', icon: 'shield_wood',  name: 'Couraça de Osso',     at: 'forge',  cost: { bone: 6, plank: 6 },                eff: { hp: .18 } },
  shadowCloak: { slot: 'armor', icon: 'helmet_red',  name: 'Manto Sombrio',       at: 'forge',  cost: { shadow: 8, hide: 6 },               eff: { hp: .30, def: 3 } },
  shellPlate:  { slot: 'armor', icon: 'shield_lion',  name: 'Placas de Casco',     at: 'forge',  cost: { shell: 10, steel: 10 },             eff: { hp: .50, def: 6 } },
  hideBanner:  { slot: 'banner', icon: 'scroll_blue', name: 'Estandarte de Couro', at: 'forge',  cost: { hide: 6, wood: 200 },               eff: { lead: 3, hp: .05 } },
  royalBanner: { slot: 'banner', icon: 'scroll_magic', name: 'Estandarte Real',     at: 'forge',  cost: { horn: 4, shadow: 6, gold: 800 },    eff: { lead: 5, dmg: .10, hp: .10 } },
  moonCrown:   { slot: 'relic', icon: 'crown_jewel',  name: 'Coroa das Mil Luas',  at: 'mythic', cost: { star: 3, abyss: 1, arcane: 20, gold: 3000, steel: 30 }, eff: { sanct: .5, rally: 1 },
                 txt: 'Treino no Santuário com +50% de XP · o Estandarte do Rei cura o dobro' },
  starLance:   { slot: 'relic', icon: 'staff',  name: 'Lança Estelar',       at: 'mythic', cost: { star: 5, horn: 6, steel: 40, gold: 2500 }, eff: { dmg: .10, charge: 1 },
                 txt: '+10% ataque · a Carga Perfurante causa o dobro de dano e recarrega 30% mais rápido' },
  abyssHeart:  { slot: 'relic', icon: 'heart_ruby',  name: 'Coração Abissal',     at: 'mythic', cost: { abyss: 3, shell: 8, arcane: 30, gold: 4000 }, eff: { hp: .25, duel: 1 },
                 txt: '+25% vida · no Desafio do Campeão o herói devolve 30% do dano que recebe' },
};
/* cristais míticos (assets/ui/crystals — tools/recortar-cristais.js). Cada território dominado tem chance de dar
   o seu a cada pagamento; encaixados no equipamento do herói (1 encaixe por peça da Ferraria, 2 nas relíquias míticas) */
const MYTHIC = {
  fire:   { name: 'Cristal Ígneo',         eff: { dmg: .12 },                     txt: '+12% de ataque' },
  frost:  { name: 'Cristal de Geada',      eff: { def: 4 },                       txt: '+4 de defesa' },
  ocean:  { name: 'Cristal das Marés',     eff: { hp: .12 },                      txt: '+12% de vida' },
  nature: { name: 'Cristal da Floresta',   eff: { regen: 4 },                     txt: 'recupera 4 de vida por segundo na marcha' },
  storm:  { name: 'Cristal da Tempestade', eff: { cdr: .12 },                     txt: 'habilidades recarregam 12% mais rápido' },
  moon:   { name: 'Cristal Lunar',         eff: { sanct: .25 },                   txt: '+25% de XP no Santuário' },
  rune:   { name: 'Cristal Rúnico',        eff: { dmg: .06, hp: .06 },            txt: '+6% de ataque e +6% de vida' },
  venom:  { name: 'Cristal Venenoso',      eff: { crit: .08 },                    txt: '+8% de chance de golpe crítico' },
  royal:  { name: 'Cristal Real',          eff: { lead: 5 },                      txt: '+5 de liderança' },
  sun:    { name: 'Cristal Solar',         eff: { rally: .5 },                    txt: 'o Estandarte do Rei cura +50%' },
  spirit: { name: 'Cristal Espectral',     eff: { dodge: .06 },                   txt: '6% de chance de esquivar' },
  blood:  { name: 'Cristal de Sangue',     eff: { lifesteal: .06 },               txt: 'cura 6% do dano que causa' },
  sky:    { name: 'Cristal Celeste',       eff: { spd: .10 },                     txt: '+10% de velocidade' },
  gear:   { name: 'Cristal Mecânico',      eff: { thorns: .10 },                  txt: 'devolve 10% do dano corpo a corpo' },
  fae:    { name: 'Cristal Feérico',       eff: { loot: .12 },                    txt: '+12% de saque nas vitórias' },
  void:   { name: 'Cristal do Vazio',      eff: { dmg: .08, hp: .08, crit: .04 }, txt: '+8% ataque, +8% vida e +4% crítico · só na Masmorra' },
};
// cristal que cada território dá (o tema combina com o brasão)
const AREA_CRYSTAL = {
  'Planície do Castelo': 'royal', 'Campos de Trigo': 'fae', 'Bosque dos Ecos': 'nature', 'Vale Dourado': 'sun', 'Lagoa Prateada': 'moon',
  'Colinas do Vento': 'sky', 'Pântano Sombrio': 'venom', 'Desfiladeiro Rubro': 'fire', 'Terras Altas': 'gear', 'Floresta Antiga': 'rune',
  'Baía dos Corsários': 'ocean', 'Ruínas do Norte': 'spirit', 'Planalto Gelado': 'frost', 'Vale das Cinzas': 'storm', 'Fortaleza Negra': 'blood',
};
const MYTHIC_DROP = .25;                                   // chance por pagamento do território
const mythicUrl = id => `assets/ui/crystals/${id}.png`;
const socketsOf = id => GEAR[id]?.at === 'mythic' ? 2 : 1;   // encaixes de cada peça
/** ícone de um equipamento (cai no ícone do espaço) */
const gearIcon = id => `assets/ui/icons/${GEAR[id]?.icon ?? GEAR_SLOTS[GEAR[id]?.slot]?.[2] ?? 'chest'}.png`;
/** texto curto do efeito de um equipamento */
const gearText = g => g.txt ?? Object.entries(g.eff).map(([k, v]) =>
  k === 'lead' ? `+${v} liderança` : k === 'def' ? `+${v} defesa` : `+${Math.round(v * 100)}% ${k === 'hp' ? 'vida' : 'ataque'}`).join(' · ');
/* Santuário das Mil Luas (mundo): o herói treina sozinho, ganhando XP por segundo, inclusive com o jogo fechado.
   Paga em cristais por bloco de tempo; enquanto treina, ele não lidera marchas. (tempos de teste: ajustar no fim) */
const SANCTUARY = {
  blocks: [{ t: 600, cost: 5 }, { t: 1800, cost: 12 }, { t: 7200, cost: 40 }],
  xpPerSec: lv => 1.2 + lv * .35,
};
/* Masmorra Abissal (mundo): o herói + até 5 tropas descem andares em batalhas automáticas até cair.
   Cada andar dá cristais e materiais; a cada 5 andares um Fragmento Estelar, a cada 10 um Núcleo Abissal.
   Energia limita as descidas. Tropas que caem lá dentro são perdidas; o herói volta ferido. */
const DUNGEON = {
  energyMax: 5, energyEvery: 1200, team: 5, maxFloors: 60,
  pools: [['skeleton', 'spider', 'shaman'], ['goblin', 'goblinT', 'bat'], ['hyena', 'reaper', 'bee'], ['bear', 'panda', 'turtle']],
  bosses: ['minotaur', 'ogre'],
  mats: ['bone', 'hide', 'shadow', 'shell', 'horn'],
};
/* Ficha do herói (pensando em heróis colecionáveis): 6 atributos, cada um com um "potencial" de 1 a 32
   sorteado uma vez (como IV). Potencial 32 = +10% no atributo (defesa até +3, liderança até +4).
   max = referência para as barras (herói Nv 40, ★★★, bem equipado) */
const HERO_STATS = [
  { k: 'hp',   name: 'Vida',       short: 'VIDA', max: 3200 },
  { k: 'atk',  name: 'Ataque',     short: 'ATQ',  max: 260 },
  { k: 'def',  name: 'Defesa',     short: 'DEF',  max: 40 },
  { k: 'lead', name: 'Liderança',  short: 'LID',  max: 20 },
  { k: 'spd',  name: 'Velocidade', short: 'VEL',  max: 140 },
  { k: 'agi',  name: 'Agilidade',  short: 'AGI',  max: 150 },
];
/* nota de 0 a 10 do herói (nível, estrelas, potencial, equipamento e raridade) → ranque de poder (não confundir com a raridade) */
const HERO_TIERS = [
  { min: 0,    name: 'Bronze',    color: '#a8a8a8' },
  { min: 1.25, name: 'Ferro',  color: '#e05a5a' },
  { min: 2.5,  name: 'Prata',     color: '#f0913a' },
  { min: 3.75, name: 'Ouro',    color: '#3fa85a' },
  { min: 5,    name: 'Platina',  color: '#7ad08a' },
  { min: 6.25, name: 'Esmeralda', color: '#4fd8b0' },
  { min: 7.5,  name: 'Diamante',   color: '#c9a8ff' },
  { min: 8.75, name: 'Grão-Mestre',   color: '#ffd84a' },
];
/* =====================================================================
   Heróis colecionáveis: raridade, catálogo, traços e Taverna
   ===================================================================== */
/* raridade: faixa do potencial sorteado, quantas habilidades, teto de Ascensão, quantos traços e chance na Taverna (peso) */
const RARITY = {
  common:    { name: 'Comum',    color: '#a8a8a8', iv: [1, 16],  stars: 2, traits: 1, weight: 55 },
  rare:      { name: 'Raro',     color: '#4fa8ff', iv: [6, 22],  stars: 3, traits: 1, weight: 30 },
  epic:      { name: 'Épico',    color: '#b07cff', iv: [10, 26], stars: 4, traits: 2, weight: 11 },
  legendary: { name: 'Lendário', color: '#ffb02e', iv: [14, 30], stars: 5, traits: 2, weight: 3.5 },
  mythic:    { name: 'Mítico',   color: '#ff4fa0', iv: [18, 32], stars: 6, traits: 3, weight: .5 },
};
const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic'];
/* catálogo de heróis. look = arte usada (tropa ou monstro já existente, numa cor e tamanho) · hit = quadro do golpe
   base = atributos de partida · skills = habilidades na ordem em que liberam (Nv 1, Nv 5, 1ª ★) · aura = assinatura (Lendário+) */
const HEROES = {
  aldren:  { name: 'Sir Aldren',             title: 'Cavaleiro Montado',  rarity: 'rare',      cls: 'Cavalaria',  role: 'melee',
             look: { type: 'hero', color: 'blue', scale: 1, hit: 2 },        base: { hp: 380, dmg: 25, def: 5, range: 90, cd: 1.1, speed: 112 }, skills: ['rally', 'charge', 'duel'] },
  auric:   { name: 'Auric, o Dourado',       title: 'Paladino Dourado',   rarity: 'legendary', cls: 'Infantaria', role: 'melee',
             look: { type: 'goldhero', color: 'blue', scale: 1.25, hit: 2 }, base: { hp: 460, dmg: 30, def: 7, range: 66, cd: 1.0, speed: 100 }, skills: ['rally', 'duel', 'charge'],
             aura: { name: 'Glória Dourada', txt: '+10% de ataque e +10% de vida para toda a marcha', eff: { dmg: .1, hp: .1 } } },
};
/* traços: sorteados quando o herói nasce (quantidade pela raridade) */
const HERO_TRAITS = {
  bloodthirst: { name: 'Sanguinário',     icon: '🩸', txt: '+25% de dano quando está com menos de 40% de vida' },
  wall:        { name: 'Muralha',         icon: '🧱', txt: '+4 de defesa' },
  swift:       { name: 'Veloz',           icon: '💨', txt: '+12% de velocidade' },
  born:        { name: 'Líder Nato',      icon: '👑', txt: '+5 de liderança' },
  beloved:     { name: 'Amado pelo Povo', icon: '💛', txt: '+5% de produção da vila enquanto ele está em casa' },
  scholar:     { name: 'Estudioso',       icon: '📜', txt: '+25% de XP' },
  lucky:       { name: 'Sortudo',         icon: '🍀', txt: '+15% de saque nas marchas que lidera' },
  vampire:     { name: 'Vampírico',       icon: '🦇', txt: 'Recupera 8% do dano que causa' },
  cautious:    { name: 'Cauteloso',       icon: '🛡', txt: 'Leva 12% menos dano, mas causa 8% menos' },
};
/* Taverna: recruta heróis com Selos. Repetido vira fragmentos daquele herói; fragmentos formam heróis e pagam a Ascensão.
   pity = a cada N recrutamentos sem Lendário, o próximo é Lendário ou melhor (por nível da Taverna) */
const TAVERN = {
  pity: [50, 45, 40], freeEvery: [600, 480, 360],
  dupFrags:  { common: 10, rare: 15, epic: 20, legendary: 30, mythic: 40 },
  formFrags: { common: 30, rare: 50, epic: 80, legendary: 120, mythic: 160 },
  ascFrags: [0, 10, 20, 40, 60, 80, 100],
};
/* controle RTS das tropas no mundo (selecionar com o mouse e dar ordens): desligado por enquanto */
const RTS_ENABLED = false;
/* o jeito de jogar de cada herói (popup ao passar o mouse) */
const HERO_TIPS = {
  aldren:  'Cavaleiro equilibrado: rápido, cura a tropa com o estandarte e caça quem ataca de longe com a carga.',
  auric:   'Lendário de linha de frente: armadura dourada, muita vida e defesa, e uma aura que dá +10% de ataque e de vida a toda a marcha.',
};
const ARROW_TOWER = { range: 420, dmg: 12, cd: 1.3 };

/* ---------------- conta e multijogador (DESLIGADO por enquanto) ----------------
   Para ligar: siga server/LIGAR-ONLINE.md e preencha os 3 campos abaixo. A chave "anon" do Supabase
   pode ficar no jogo (as regras do banco protegem os dados); a chave "service_role" NUNCA entra aqui. */
const ONLINE = {
  enabled: true,
  supabaseUrl: 'https://qmcdwojpnsyawrofnmws.supabase.co',   // Project Settings → Data API → Project URL (ex.: 'https://abcdefgh.supabase.co')
  supabaseAnonKey: 'sb_publishable_2TkVgKZo0gOkIOO9sRGWWw_l--p1NcT',   // chave PUBLICÁVEL (pode ficar no jogo). A sb_secret NUNCA entra aqui.
};
/* brasões que o jogador escolhe junto com o nome */
const PLAYER_CRESTS = ['🦁', '🐺', '🦅', '🐉', '🦉', '🐻', '🦊', '🐗', '🦄', '🐍', '🦂', '👑'];

/* vantagens de nível que não estavam escritas: Estábulo dá XP extra aos heróis · Forja Mítica barateia as relíquias */
const STABLE_XP = [0, .10, .20];
const MYTH_DISCOUNT = [0, .15, .30];
/* mostrar as tropas passeando dentro da vila (desligado: a vila fica só com prédios e trabalhadores) */
const SHOW_TROOPS_IN_VILLAGE = false;

/* ---------------- missões diárias ----------------
   5 por dia, sorteadas pela data (todo mundo do mesmo canto tem as mesmas). goal = [castelo Nv 1, Nv 2+]
   recompensa cresce 50% por nível do Castelo (gemas e selos não) · baú do dia quando todas forem resgatadas */
const QIC = n => `assets/ui/quest/${n}.png`;
const MISSIONS = {
  collect:  { icon: 'loot_bag',       name: 'Coletor do reino',    txt: n => `Colete os recursos dos prédios ${n} vezes`,          goal: [5, 8], reward: { gold: 250, wood: 200 } },
  train:    { icon: 'target',         name: 'Recrutamento',        txt: n => `Treine ${n} tropas`,                                goal: [6, 10], reward: { meat: 250, gold: 150 } },
  win:      { icon: 'swords_shield',  name: 'Campanha',            txt: n => `Vença ${n} batalhas no Mundo`,                       goal: [2, 4], reward: { gold: 350, gems: 1 } },
  monster:  { icon: 'skull_horns',    name: 'Caça aos monstros',   txt: n => `Destrua ${n} covil${n > 1 ? 's' : ''} de monstros`, goal: [1, 2], reward: { gold: 200, bone: 2, hide: 2 } },
  tower:    { icon: 'flag_x',         name: 'Bandeira no mapa',    txt: n => `Capture ${n} torre${n > 1 ? 's' : ''}`,             goal: [1, 1], reward: { gold: 450, gems: 1 } },
  build:    { icon: 'pick_hammer',    name: 'Mestre de obras',     txt: n => `Termine ${n} obra${n > 1 ? 's' : ''} (construir ou melhorar)`, goal: [1, 2], reward: { wood: 350, gold: 100 } },
  craft:    { icon: 'anvil',          name: 'Bigorna quente',      txt: n => `Produza ${n} itens na Ferraria`,                     goal: [3, 6], reward: { iron: 6, gold: 150 }, needs: 'forge' },
  crystal:  { icon: 'orb',            name: 'Caçador de cristais', txt: n => `Colete ${n} cristal${n > 1 ? 'is' : ''} no Mundo`,   goal: [1, 3], reward: { gold: 200, arcane: 1 } },
  research: { icon: 'book_wings',     name: 'Estudos de guerra',   txt: n => `Termine ${n} melhoria de tropa`,                     goal: [1, 1], reward: { gold: 300 } },
  learn:    { icon: 'star_shield',    name: 'Sabedoria',           txt: n => `Aprenda ${n} nível na árvore de habilidades`,         goal: [1, 2], reward: { meat: 250, gold: 150 } },
  hero:     { icon: 'helmet_wings',   name: 'À frente das tropas', txt: n => `Mande um herói liderar ${n} ataque${n > 1 ? 's' : ''}`, goal: [1, 2], reward: { gold: 250, seal: 1 } },
  guard:    { icon: 'lion_shield',    name: 'Sentinelas',          txt: n => `Mande ${n} tropas de guarda para suas torres`,        goal: [3, 5], reward: { meat: 200, wood: 200 }, castle: 2 },
  income:   { icon: 'chest_treasure', name: 'Senhor das terras',   txt: n => `Receba a renda de um território ${n} vez${n > 1 ? 'es' : ''}`, goal: [1, 2], reward: { gold: 300 }, castle: 2 },
  expedition: { icon: 'compass_wings', name: 'Desbravadores',   txt: n => `Mande ${n} expedi${n > 1 ? 'ções' : 'ção'} de herói`, goal: [1, 2], reward: { gold: 200, meat: 150 }, heroes: true },
  dungeon:  { icon: 'portal',         name: 'Masmorra',            txt: n => `Faça ${n} expedição na Masmorra`,                    goal: [1, 1], reward: { gold: 300, gems: 1 }, castle: 2 },
};
/* ---------------- expedições de herói ----------------
   Herói parado na vila sai em missão (tempo real: continua com o jogo fechado) e volta com recursos, materiais e XP.
   O prêmio cresce com a duração, a raridade (EXP_RARITY) e o nível do herói (+4% por nível). rare = chance de cada item raro */
const EXPEDITIONS = {
  short: { name: 'Patrulha',         icon: 'compass_gold',  hours: 1, xp: 120, res: { gold: 160, wood: 120, meat: 80 },  mats: 2,  crystal: 0, rare: { seal: .05 },
           txt: 'Ronda curta pelas estradas do reino.' },
  mid:   { name: 'Caçada nos Covis', icon: 'map_alert',     hours: 4, xp: 420, res: { gold: 520, wood: 380, meat: 260 }, mats: 7,  crystal: 1, rare: { seal: .15, star: .12 },
           txt: 'Limpa covis de monstros e traz os materiais.' },
  long:  { name: 'Grande Expedição', icon: 'compass_wings', hours: 8, xp: 900, res: { gold: 1000, wood: 700, meat: 500 }, mats: 15, crystal: 3, rare: { seal: .30, star: .35, abyss: .10 },
           txt: 'Viagem longa a terras distantes: chance de itens raros.' },
};
const EXP_RARITY = { common: 1, rare: 1.15, epic: 1.3, legendary: 1.5, mythic: 1.75 };
const EXP_MATS = ['bone', 'hide', 'shadow', 'shell', 'horn'];
const DAILY = { count: 5, chest: { gold: 600, meat: 300, gems: 2, seal: 1 }, chestIcon: 'crown_pillow' };
return { TILE, packUrl, ICON, RES_ICON, RES_NAME, RES_COLOR, UIC, RES_UIC, resIcon, COLORS, PLAYER, UNIT_SHEETS, trainTimeOf, queueMaxOf, BUILD_TIME, buildTimeOf, newBuildTime, SHOP_GROUPS, TRAIN_TIME, RESEARCH_TIME, BUILDERS, UNITS, MILITARY, LEVEL_MULT, CAMP_LEVEL_MULT, UNIT_UPGRADE_COST, SKILL_SHEETS, SKILL_BRANCHES, SKILLS, GEM_DROP, HEAVY, skillBonus, unitStats, afterDefense, BUILDINGS, PROD_BONUS, maxLvOf, buildersAt, SHOP_ORDER, RECIPES, CRAFT_QUEUE, IRON_PRICE, recipeCost, START, VILLAGE_MAP, VILLAGE_SHIFT, CAMPS, MONSTER_CAMPS, BOSS, BOSS_CAMP, campDef, campName, campTint, campImgUrl, CAMP_RESPAWN, WORLD_VERSION, AREA_FLAGS, AREA_BADGE, badgeOf, badgeUrl, areaFlag, AREA, TOWERS, TOWER, RAID, CRYSTAL, BUILD_PERKS, PERK_LABEL, buildPerks, HERO, HERO_TREES, HERO_TALENTS, talentPerks, mergePerks, talentText, HERO_SKILLS, ASCEND, MATERIALS, GEAR_SLOTS, GEAR, MYTHIC, AREA_CRYSTAL, MYTHIC_DROP, mythicUrl, socketsOf, gearIcon, gearText, SANCTUARY, DUNGEON, HERO_STATS, HERO_TIERS, RARITY, RARITY_ORDER, HEROES, HERO_TRAITS, TAVERN, RTS_ENABLED, HERO_TIPS, ARROW_TOWER, ONLINE, PLAYER_CRESTS, STABLE_XP, MYTH_DISCOUNT, SHOW_TROOPS_IN_VILLAGE, QIC, MISSIONS, EXPEDITIONS, EXP_RARITY, EXP_MATS, DAILY };
})();

/* ===== assets.js ===== */
__m['assets'] = (() => {
// Carregamento de imagens e criação das "folhas" de animação.
const { packUrl, UNIT_SHEETS, COLORS, BUILDINGS, AREA_BADGE } = __m['config'];

const cache = new Map();

function loadImage(url) {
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
function sheet(img, fw, fh, frames, fps, ax = fw / 2, ay = fh) {
  return { img, fw, fh, n: frames ?? Math.floor(img.width / fw), fps, ax, ay };
}

const A = { units: {}, buildings: {}, env: {}, fx: {}, monsters: {}, art: {}, badges: {} };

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

async function loadAll(onProgress) {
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
return { loadImage, sheet, A, loadAll };
})();

/* ===== gpu.js ===== */
__m['gpu'] = (() => {
// Camada da GPU (WebGL): água animada com espuma na costa, partículas e chuva (o shader de noite existe, mas fica desligado: night = 0). Tudo aqui é GERADO POR CÓDIGO: nenhuma imagem do jogo vai para a GPU, então
// funciona com o jogo aberto pelo arquivo (file://).
// Segurança: qualquer erro, contexto perdido ou GPU fraca (render por software) → a camada desliga sozinha
// e o Canvas volta a desenhar tudo como antes. Opções → "Efeitos da GPU" liga/desliga. ?gpu=0 desliga, ?gpu=1 força.
const { TILE } = __m['config'];

const KEY = 'reino.gpu';
const FORCE = /[?&]gpu=1/.test(location.search), BLOCK = /[?&]gpu=0/.test(location.search);
const MAXP = 4096, PF = 12;   // partículas no anel · floats por partícula

/* ---------------- shaders ---------------- */
const VS_QUAD = `attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0., 1.); }`;
const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }`;
const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform vec3 uCam; uniform float uT;
vec2 worldPos(){ vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); return uCam.xy + s * uCam.z; }`;

// água: cor do pacote (71,171,169), ondulação suave em degraus (pixel art), brilhos e espuma na costa
const FS_WATER = `${HEAD}
uniform sampler2D uDist; uniform vec2 uWorld;
${NOISE}
void main(){
  vec2 w = floor(worldPos() / 4.) * 4. + 2.;
  vec3 c = vec3(71., 171., 169.) / 255.;
  float n = noise(w / 150. + vec2(uT * .05, uT * .03)) * .6 + noise(w / 55. - vec2(uT * .07, -uT * .04)) * .4;
  c *= .955 + floor(n * 4.) / 4. * .075;
  // brilhos que piscam
  vec2 cell = floor(w / 28.); float h = hash(cell);
  vec2 f = fract(w / 28.);
  if (h > .965 && f.x < .16 && f.y < .16) c += vec3(.32, .36, .34) * max(0., sin(uT * 2.2 + h * 50.));
  // espuma: borda clara grudada na terra + ondas finas saindo da costa
  float d = texture2D(uDist, w / uWorld).r * 96.;   // distância até a terra (px do mundo)
  if (d < 40.) {
    float wob = noise(w / 26. + uT * .3) * 5.;
    if (d < 7. + wob * .6) c = mix(c, vec3(198., 238., 221.) / 255., .9);
    for (int k = 0; k < 2; k++) {
      float ph = fract(uT * .28 + float(k) * .5 + noise(w / 140.) * .35);
      float r = 8. + ph * 30. + wob;
      float line = 1. - smoothstep(1.2, 2.6, abs(d - r));
      float dash = step(.38, noise(w / 14. + float(k) * 7.3));
      c = mix(c, vec3(61., 138., 153.) / 255., line * dash * (1. - ph) * .85);
    }
  }
  gl_FragColor = vec4(c, 1.);
}`;

// noite (luzes quentes nos castelos, torres e fogueiras) + chuva
const FS_SKY = `${HEAD}
uniform float uNight, uRain; uniform vec3 uL[24]; uniform int uNL;
${NOISE}
void main(){
  vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 w = uCam.xy + s * uCam.z;
  vec4 o = vec4(0.);
  if (uNight > .001) {
    float lit = 0.;
    for (int i = 0; i < 24; i++) { if (i >= uNL) break; vec3 L = uL[i]; float fl = .92 + .08 * sin(uT * 7. + L.x * .01);
      lit += smoothstep(L.z * fl, 0., length(w - L.xy)); }
    lit = min(lit, 1.);
    float dark = uNight * .46 * (1. - lit * .85);
    vec3 tint = vec3(.05, .08, .22);
    vec3 warm = vec3(1., .62, .25) * lit * uNight * .16;
    o = vec4(tint * dark + warm, dark);
  }
  if (uRain > .001) {
    o = o + vec4(vec3(.06, .08, .12) * uRain * .12, uRain * .12) * (1. - o.a);
    for (int k = 0; k < 2; k++) {
      float sc = k == 0 ? 1. : 1.6, sp = k == 0 ? 900. : 1300.;
      vec2 q = vec2(s.x + s.y * .22, s.y) / sc;
      vec2 g = vec2(floor(q.x / 14.), 0.);
      float off = hash(g + float(k) * 9.) * 400.;
      float y = mod(q.y - uT * sp / sc + off, 400.);
      float on = step(hash(g + float(k) * 3.1 + floor((q.y - uT * sp / sc + off) / 400.)), .55);
      float a = on * (1. - smoothstep(0., 1.2, abs(fract(q.x / 14.) * 14. - 7.))) * (1. - smoothstep(0., 26., y)) * smoothstep(0., 3., y);
      float ra = a * uRain * (k == 0 ? .35 : .5);
      o = vec4(vec3(.78, .86, 1.) * ra, ra) + o * (1. - ra);
    }
  }
  gl_FragColor = o;
}`;

// partículas: cada uma calcula a própria posição pela idade (a CPU só escreve quando nasce)
const VS_PART = `attribute vec4 aA; attribute vec4 aB; attribute vec4 aC;
uniform vec3 uCam; uniform vec2 uRes; uniform float uT;
varying vec4 vC; varying float vAge;
void main(){
  float t = uT - aB.x, age = t / aB.y;
  if (age < 0. || age > 1.) { gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 0.; return; }
  vec2 p = aA.xy + aA.zw * t + vec2(0., .5 * aB.w * t * t);
  vec2 s = (p - uCam.xy) / uCam.z;
  gl_Position = vec4(s.x / uRes.x * 2. - 1., 1. - s.y / uRes.y * 2., 0., 1.);
  gl_PointSize = max(1., aB.z / uCam.z * (1. - age * .45));
  vC = aC; vAge = age;
}`;
const FS_PART = `precision mediump float; varying vec4 vC; varying float vAge;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = (1. - smoothstep(.22, .5, d)) * (1. - vAge) * vC.a;
  gl_FragColor = vec4(vC.rgb * a, a);
}`;

/* ---------------- tipos de partícula ---------------- */
const KINDS = {
  //       cor                 qtd  vel   vida  tam  grav  subida
  hit:   { c: [1, .78, .32], n: 7,  v: 230, l: .38, s: 7,  g: 700, up: 140 },
  crit:  { c: [1, .55, .18], n: 16, v: 330, l: .5,  s: 10, g: 650, up: 180 },
  build: { c: [.85, .74, .55], n: 6, v: 160, l: .55, s: 9, g: 600, up: 120 },
  death: { c: [.82, .8, .78], n: 12, v: 70,  l: .9,  s: 18, g: -40, up: 30 },
  magic: { c: [.78, .55, 1],  n: 22, v: 220, l: .8,  s: 11, g: -60, up: 40 },
  gold:  { c: [1, .88, .35],  n: 14, v: 120, l: 1,   s: 8,  g: -90, up: 60 },
  dust:  { c: [.86, .78, .62], n: 2, v: 30,  l: .6,  s: 13, g: -20, up: 10 },
  leaf:  { c: [.45, .7, .28], n: 4,  v: 90,  l: .9,  s: 7,  g: 160, up: 80 },
  chip:  { c: [.66, .66, .7], n: 4,  v: 150, l: .5,  s: 6,  g: 700, up: 140 },
  ember: { c: [1, .55, .15],  n: 1,  v: 25,  l: 1.6, s: 6,  g: -70, up: 30 },
};

class Gpu {
  constructor() {
    this.on = false; this.failed = false;
    try { this.want = localStorage.getItem(KEY) !== '0'; } catch { this.want = true; }
    if (BLOCK) this.want = false;
    this.staged = []; this.head = 0;
    this.distCache = new WeakMap();
    if (this.want) this.start();
  }
  /** liga a camada (cria o WebGL na primeira vez) · false se não deu */
  start() {
    if (this.on) return true;
    if (this.failed) return false;
    try { if (!this.gl) this.init(); this.on = true; } catch (e) { this.fail(e); }
    return this.on;
  }
  setWant(v) {
    this.want = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {}
    if (v) { this.failed = false; this.start(); } else this.on = false;
  }
  fail(e) { console.warn('[GPU] desligada, voltando ao Canvas:', e?.message ?? e); this.on = false; this.failed = true; }

  init() {
    const c = this.canvas = document.createElement('canvas');
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
      preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: !FORCE });
    if (!gl) throw new Error('WebGL indisponível ou só por software');
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.fail(new Error('contexto da GPU perdido')); });
    const prog = (vs, fs) => {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    this.pWater = prog(VS_QUAD, FS_WATER); this.pSky = prog(VS_QUAD, FS_SKY); this.pPart = prog(VS_PART, FS_PART);
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.pbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    gl.bufferData(gl.ARRAY_BUFFER, MAXP * PF * 4, gl.DYNAMIC_DRAW);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.disable(gl.DEPTH_TEST);
  }
  tex() {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  get now() { return performance.now() / 1000; }

  /** prepara a tela da GPU do tamanho do canvas e a câmera */
  frame(cam, W, H) {
    const c = this.canvas, gl = this.gl;
    if (gl.isContextLost()) throw new Error('contexto perdido');
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H);
    this.cam = [cam.x - cam.vw / 2 / cam.zoom, cam.y - cam.vh / 2 / cam.zoom, 1 / cam.zoom];
    this.res = [W, H];
  }
  quadDraw(P) {
    const gl = this.gl; gl.useProgram(P.p);
    gl.uniform2fv(P.u.uRes, this.res); gl.uniform3fv(P.u.uCam, this.cam); if (P.u.uT) gl.uniform1f(P.u.uT, this.now % 3600);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    const a = gl.getAttribLocation(P.p, 'aP'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(a);
  }
  /** distância de cada ponto da água até a terra (4 amostras por tile), feita uma vez por mapa */
  distTex(map) {
    let e = this.distCache.get(map);
    if (e) return e;
    const S = 4, W = map.W * S, H = map.H * S, INF = 1e9, d = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = map.isLand(Math.floor(x / S), Math.floor(y / S)) ? 0 : INF;
    const cell = TILE / S, D = cell, D2 = cell * Math.SQRT2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // varredura para frente
      const i = y * W + x; let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + D);
      if (y > 0) { v = Math.min(v, d[i - W] + D); if (x > 0) v = Math.min(v, d[i - W - 1] + D2); if (x < W - 1) v = Math.min(v, d[i - W + 1] + D2); }
      d[i] = v;
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {   // e para trás
      const i = y * W + x; let v = d[i];
      if (x < W - 1) v = Math.min(v, d[i + 1] + D);
      if (y < H - 1) { v = Math.min(v, d[i + W] + D); if (x < W - 1) v = Math.min(v, d[i + W + 1] + D2); if (x > 0) v = Math.min(v, d[i + W - 1] + D2); }
      d[i] = v;
    }
    const px = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) px[i] = Math.min(255, Math.max(0, (d[i] - cell / 2) / 96 * 255));
    const gl = this.gl, t = this.tex();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, W, H, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, px);
    e = { t }; this.distCache.set(map, e);
    return e;
  }

  /** água da cena inteira na tela da GPU · depois o renderer copia para o canvas */
  water(scene, cam, W, H) {
    this.frame(cam, W, H);
    const gl = this.gl, P = this.pWater, m = scene.map, D = this.distTex(m);
    gl.disable(gl.BLEND);
    gl.useProgram(P.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, D.t); gl.uniform1i(P.u.uDist, 0);
    gl.uniform2f(P.u.uWorld, m.W * TILE, m.H * TILE);
    this.quadDraw(P);
  }

  /** por cima das unidades: partículas e chuva (as nuvens do mundo continuam no Canvas, com as imagens do pacote) · false se não há nada para desenhar */
  overlay(scene, cam, W, H) {
    const sky = this.sky();
    this.flush();
    const parts = this.alive > this.now;
    if (!parts && sky.night < .001 && sky.rain < .001) return false;
    this.frame(cam, W, H);
    const gl = this.gl;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (sky.night > .001 || sky.rain > .001) {
      const P = this.pSky; gl.useProgram(P.p);
      gl.uniform1f(P.u.uNight, sky.night); gl.uniform1f(P.u.uRain, sky.rain);
      const L = sky.night > .001 ? (scene.lights?.(cam) ?? []).slice(0, 24) : [], arr = new Float32Array(72);
      L.forEach((l, i) => { arr[i * 3] = l.x; arr[i * 3 + 1] = l.y; arr[i * 3 + 2] = l.r; });
      gl.uniform3fv(P.u.uL, arr); gl.uniform1i(P.u.uNL, L.length);
      this.quadDraw(P);
    }
    if (parts) {
      const P = this.pPart; gl.useProgram(P.p);
      gl.uniform2fv(P.u.uRes, this.res); gl.uniform3fv(P.u.uCam, this.cam); gl.uniform1f(P.u.uT, this.now % 3600);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
      const at = ['aA', 'aB', 'aC'].map(n => gl.getAttribLocation(P.p, n));
      at.forEach((a, i) => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, PF * 4, i * 16); });
      gl.drawArrays(gl.POINTS, 0, MAXP);
      at.forEach(a => gl.disableVertexAttribArray(a));
    }
    return true;
  }

  /* ---------------- partículas ---------------- */
  /** solta partículas de um tipo num ponto do mundo (só guarda; sobe para a GPU uma vez por quadro) */
  burst(kind, x, y, mul = 1) {
    if (!this.on) return;
    const K = KINDS[kind]; if (!K) return;
    const t = this.now % 3600, n = Math.max(1, Math.round(K.n * mul));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = K.v * (.4 + Math.random() * .6), l = K.l * (.7 + Math.random() * .6);
      const sh = .85 + Math.random() * .3;
      this.staged.push(x + (Math.random() - .5) * 10, y + (Math.random() - .5) * 10, Math.cos(a) * v, Math.sin(a) * v * .6 - K.up * (.5 + Math.random()),
        t, l, K.s * (.7 + Math.random() * .6) * Math.max(1, mul * .8), K.g,
        Math.min(1, K.c[0] * sh), Math.min(1, K.c[1] * sh), Math.min(1, K.c[2] * sh), 1);
      this.alive = Math.max(this.alive ?? 0, this.now + l);
    }
    if (this.staged.length > MAXP * PF) this.staged.splice(0, this.staged.length - MAXP * PF);
  }
  flush() {
    if (!this.staged.length) return;
    const gl = this.gl, data = new Float32Array(this.staged), n = data.length / PF;
    this.staged.length = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    let o = 0;
    while (o < n) {   // anel: escreve até o fim e volta para o começo
      const k = Math.min(n - o, MAXP - this.head);
      gl.bufferSubData(gl.ARRAY_BUFFER, this.head * PF * 4, data.subarray(o * PF, (o + k) * PF));
      this.head = (this.head + k) % MAXP; o += k;
    }
  }

  /* ---------------- dia/noite e chuva (só visual) ---------------- */
  /** chuva em ~1 de cada 4 blocos de 6 min (entra e sai em 20 s) · sem noite: o jogo fica sempre de dia */
  sky() {
    const s = Date.now() / 1000;
    const blk = Math.floor(s / 360), x = Math.sin(blk * 12.9898) * 43758.5453, rainy = x - Math.floor(x) < .25;
    const inB = s % 360, ramp = Math.min(1, inB / 20, (360 - inB) / 20);
    return { night: 0, rain: rainy ? ramp : 0 };
  }
}

const gpu = new Gpu();
/** atalho para os outros módulos soltarem partículas sem se preocupar se a GPU está ligada */
const fx = (kind, x, y, mul) => { try { gpu.burst(kind, x, y, mul); } catch (e) { gpu.fail(e); } };
return { gpu, fx };
})();

/* ===== online.js ===== */
__m['online'] = (() => {
// Camada online (contas e multijogador) — por enquanto DESLIGADA.
// Desligada (padrão): o botão "Entrar com Google" abre um MODO DEMONSTRAÇÃO (conta de mentira, só neste
// navegador) para ver todo o fluxo; "Jogar offline" joga sem conta. Nada sai do computador.
// Para LIGAR: siga server/LIGAR-ONLINE.md (Supabase + Google) e preencha ONLINE em config.js.
// Com ela ligada: login de verdade pelo Google (Supabase Auth), perfil com nome único e o save da vila na nuvem.
const { ONLINE } = __m['config'];

const LS = 'reino.conta.v1';
const RESERVED = ['admin', 'administrador', 'moderador', 'mod', 'reino', 'sistema', 'suporte', 'null', 'undefined', 'teste'];
/** aberto pelo arquivo (dois cliques no index.html): modo local — joga offline e nunca fala com o servidor */
const LOCAL = location.protocol === 'file:' || new URLSearchParams(location.search).has('local');   // ?local força o modo local (teste)
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';

const loadScript = src => new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.async = true;
  s.onload = res; s.onerror = () => rej(new Error('Não deu para carregar o serviço de login (sem internet?)'));
  document.head.appendChild(s);
});

class Online {
  constructor() {
    this.mode = 'none';      // none (ainda não escolheu) · offline (sem conta) · demo (servidor desligado) · online
    this.user = null;        // { id, email, name }
    this.profile = null;     // { username, kingdom, crest }
    this.client = null;      // cliente do Supabase (só ligado)
  }
  /** a configuração está completa e ligada? */
  get enabled() { return !LOCAL && !!(ONLINE.enabled && ONLINE.supabaseUrl && ONLINE.supabaseAnonKey); }
  get local() { return LOCAL; }
  /** o login do Google exige o jogo publicado num endereço http(s): aberto pelo arquivo não volta do Google */
  get canRedirect() { return location.protocol === 'https:' || location.protocol === 'http:'; }

  async init() {
    // modo local: sem tela de entrar, sem carregar o Supabase (sem cliente, nenhuma chamada consegue sair)
    if (LOCAL) { this.mode = 'offline'; this.user = null; this.profile = null; return this; }
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LS) || 'null'); } catch { saved = null; }
    if (this.enabled) {
      try {
        await loadScript(SUPABASE_JS);
        this.client = window.supabase.createClient(ONLINE.supabaseUrl, ONLINE.supabaseAnonKey);
        const { data } = await this.client.auth.getSession();   // volta do Google: a sessão vem no endereço
        if (data.session) {
          const u = data.session.user;
          this.mode = 'online';
          this.user = { id: u.id, email: u.email, name: u.user_metadata?.full_name ?? u.email };
          await this.fetchProfile();
          return this;
        }
      } catch (err) { console.warn(err); this.initError = err.message; }
      if (saved?.mode === 'offline') this.mode = 'offline';   // quem escolheu jogar sem conta continua assim
      return this;
    }
    if (saved && (saved.mode === 'offline' || saved.mode === 'demo')) Object.assign(this, { mode: saved.mode, user: saved.user ?? null, profile: saved.profile ?? null });
    return this;
  }
  needsLogin() { return this.mode === 'none'; }
  needsName() { return (this.mode === 'demo' || this.mode === 'online') && !this.profile?.username; }

  /** botão "Entrar com Google" */
  async signInGoogle() {
    if (this.enabled) {
      if (!this.canRedirect) throw new Error('Para entrar com o Google, abra o jogo pelo endereço publicado (https), não pelo arquivo.');
      const { error } = await this.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) throw error;
      return 'redirect';   // a página vai para o Google e volta logada
    }
    // servidor desligado: conta de demonstração (só neste navegador)
    this.mode = 'demo';
    this.user = { id: 'demo-' + Math.random().toString(36).slice(2, 10), email: 'demonstracao@reino.local', name: 'Conta de demonstração' };
    this.persist();
    return 'demo';
  }
  playOffline() { this.mode = 'offline'; this.user = null; this.profile = null; this.persist(); }

  /** regras do nome: 3 a 16 letras (sem acento), números ou _ */
  static nameRule(n) {
    if (!n) return 'Escolha um nome';
    if (n.length < 3) return 'Mínimo de 3 caracteres';
    if (n.length > 16) return 'Máximo de 16 caracteres';
    if (!/^[A-Za-z0-9_]+$/.test(n)) return 'Use só letras sem acento, números ou _';
    if (RESERVED.includes(n.toLowerCase())) return 'Esse nome é reservado';
    return '';
  }
  /** '' se o nome pode ser usado; senão, o motivo */
  async checkName(n) {
    const why = Online.nameRule(n); if (why) return why;
    if (this.mode === 'online') {
      const { data, error } = await this.client.from('profiles').select('id').ilike('username', n).limit(1);
      if (error) return 'Não deu para conferir o nome agora';
      if (data.length && data[0].id !== this.user.id) return 'Esse nome já está em uso';
      return '';
    }
    await new Promise(r => setTimeout(r, 250));   // demonstração: só as regras (sem servidor para conferir)
    return '';
  }
  async setProfile({ username, kingdom, crest }) {
    const why = await this.checkName(username); if (why) throw new Error(why);
    const p = { username, kingdom: (kingdom || '').trim() || `Reino de ${username}`, crest: crest || '🦁' };
    if (this.mode === 'online') {
      const { error } = await this.client.from('profiles').upsert({ id: this.user.id, ...p, updated_at: new Date().toISOString() });
      if (error) throw new Error(error.code === '23505' ? 'Esse nome já está em uso' : 'Não deu para salvar o perfil');
    }
    this.profile = p; this.persist();
  }
  async fetchProfile() {
    const { data } = await this.client.from('profiles').select('username, kingdom, crest').eq('id', this.user.id).maybeSingle();
    this.profile = data ?? null;
  }
  async signOut() {
    if (LOCAL) return;   // modo local: sempre offline
    if (this.mode === 'online') { try { await this.client.auth.signOut(); } catch {} }
    this.mode = 'none'; this.user = null; this.profile = null;
    try { localStorage.removeItem(LS); } catch {}
  }
  persist() { try { localStorage.setItem(LS, JSON.stringify({ mode: this.mode, user: this.user, profile: this.profile })); } catch {} }

  /* ---------- mapa de 4 jogadores ---------- */
  /** entra num mapa (o servidor escolhe um canto livre; quem já tem canto volta para o mesmo) · sem servidor: null */
  async joinWorld() {
    this.world = null; this.rivals = [];
    if (this.mode !== 'online') return null;
    const { data, error } = await this.client.rpc('join_world');
    if (error) { console.warn('join_world', error); this.worldError = error.message; return null; }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    this.world = { id: row.world, seat: row.seat };
    await this.fetchRivals();
    return this.world;
  }
  /** grava o poder do seu reino no perfil (os rivais leem a cada minuto) · só quando muda mais de 1% */
  async publishPower(p) {
    if (this.mode !== 'online' || !this.user || this.noPower) return;
    if (this.sentPower && Math.abs(p - this.sentPower) <= this.sentPower * .01) return;
    const { error } = await this.client.from('profiles').update({ power: p }).eq('id', this.user.id);
    if (error) { if (/power/.test(error.message)) this.noPower = true; return; }   // coluna ainda não existe no banco
    this.sentPower = p;
  }
  /** os outros jogadores do mesmo mapa: [{ slot, username, crest, kingdom, power }] */
  async fetchRivals() {
    if (this.mode !== 'online' || !this.world) return null;
    let { data, error } = await this.client.from('world_players').select('slot, user_id, profiles(username, crest, kingdom, power)').eq('world_id', this.world.id);
    if (error) ({ data, error } = await this.client.from('world_players').select('slot, user_id, profiles(username, crest, kingdom)').eq('world_id', this.world.id));   // sem o poder-do-reino.sql
    if (error) return null;
    this.rivals = data.filter(r => r.user_id !== this.user.id).map(r => ({ slot: r.slot, ...(r.profiles ?? {}) }));
    return this.rivals;
  }

  /** estado compartilhado do mapa: { seed, towers: {slot: canto}, camps: {slot: {gen, until(ms)}} } · null sem servidor */
  async fetchWorldState() {
    if (this.mode !== 'online' || !this.world) return null;
    const w = this.world.id;
    const [t, c, l] = await Promise.all([
      this.client.from('world_towers').select('slot, seat, owner, garrison, loss').eq('world_id', w)
        .then(r => r.error ? this.client.from('world_towers').select('slot, seat, owner').eq('world_id', w) : r),   // sem o torre-pvp.sql: só os donos
      this.client.from('world_camps').select('slot, gen, dead_until').eq('world_id', w),
      this.client.from('world_targets').select('slot, seat, until').eq('world_id', w),
    ]);
    const locks = {};
    for (const r of l.data ?? []) locks[r.slot] = { seat: r.seat, until: Date.parse(r.until) };
    if (t.error || c.error) { console.warn('mundo compartilhado indisponível', t.error ?? c.error); this.sharedError = (t.error ?? c.error).message; return { seed: w, towers: {}, camps: {} }; }
    const towers = {}, camps = {}, garrisons = {}, losses = {};
    for (const r of t.data) if (r.owner) { towers[r.slot] = r.seat; if (r.garrison) garrisons[r.slot] = r.garrison; if (r.loss && Object.keys(r.loss).length) losses[r.slot] = r.loss; }
    for (const r of c.data) camps[r.slot] = { gen: r.gen, until: r.dead_until ? Date.parse(r.dead_until) : 0 };
    return { seed: w, towers, camps, locks, garrisons, losses };
  }
  /** canal ao vivo do mapa (Realtime broadcast): marchas, torres e acampamentos dos outros jogadores */
  joinChannel(handlers) {
    if (this.mode !== 'online' || !this.world) return null;
    const ch = this.client.channel('mundo-' + this.world.id, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'squads' }, ({ payload }) => handlers.squads?.(payload.seat, payload.s ?? []))
      .on('broadcast', { event: 'tower' }, ({ payload }) => handlers.tower?.(payload.slot, payload.seat))
      .on('broadcast', { event: 'camp' }, ({ payload }) => handlers.camp?.(payload.slot, payload.gen, payload.until))
      .on('broadcast', { event: 'lock' }, ({ payload }) => handlers.lock?.(payload.slot, payload.seat, payload.until))
      .on('broadcast', { event: 'unlock' }, ({ payload }) => handlers.unlock?.(payload.slot))
      .on('broadcast', { event: 'garrison' }, ({ payload }) => handlers.garrison?.(payload.slot, payload.seat, payload.g))
      .on('broadcast', { event: 'hit' }, ({ payload }) => handlers.hit?.(payload.slot, payload.d))
      .on('broadcast', { event: 'hello' }, () => handlers.hello?.())
      .subscribe(st => { this.live = st === 'SUBSCRIBED'; if (this.live) ch.send({ type: 'broadcast', event: 'hello', payload: { seat: this.world.seat } }).catch(() => {}); });
    this.channel = ch;
    const seat = this.world.seat, send = (event, payload) => { if (this.live) ch.send({ type: 'broadcast', event, payload }).catch(() => {}); };
    return {
      sendSquads: s => send('squads', { seat, s }),
      /** true = alvo é seu · false = outro jogador chegou primeiro · null = sem servidor (deixa atacar) */
      lockTarget: async slot => {
        const { data, error } = await this.client.rpc('lock_target', { w: this.world.id, s: slot });
        if (error) return null;
        if (data) send('lock', { slot, seat, until: Date.now() + 15 * 60 * 1000 });
        return !!data;
      },
      unlockTarget: async slot => {
        await this.client.rpc('unlock_target', { w: this.world.id, s: slot });
        send('unlock', { slot });
      },
      /** sua guarnição numa torre (os outros veem e lutam contra ela) */
      setGarrison: async (slot, g) => {
        send('garrison', { slot, seat, g });
        const { error } = await this.client.rpc('set_garrison', { w: this.world.id, s: slot, g });
        if (error) console.warn('set_garrison', error.message);
      },
      /** guarnição de uma torre direto do banco */
      fetchGarrison: async slot => {
        const { data, error } = await this.client.from('world_towers').select('garrison').eq('world_id', this.world.id).eq('slot', slot).maybeSingle();
        if (error) { console.warn('fetchGarrison', error.message); return null; }
        return data?.garrison ?? null;
      },
      /** baixas que você causou na guarnição de outro jogador */
      hitGarrison: async (slot, d) => {
        send('hit', { slot, d });
        const { error } = await this.client.rpc('hit_garrison', { w: this.world.id, s: slot, d });
        if (error) console.warn('hit_garrison', error.message);
      },
      /** tomar a torre de outro jogador (o servidor confere que o alvo está travado para você) */
      conquerTower: async slot => {
        const { data, error } = await this.client.rpc('conquer_tower', { w: this.world.id, s: slot });
        if (error) console.warn('conquer_tower', error.message);
        if (!error && data) send('tower', { slot, seat });
        return !error && !!data;
      },
      claimTower: async slot => {
        const { data, error } = await this.client.rpc('claim_tower', { w: this.world.id, s: slot });
        if (!error && data) send('tower', { slot, seat });
      },
      killCamp: async (slot, secs) => {
        const { data, error } = await this.client.rpc('kill_camp', { w: this.world.id, s: slot, secs });
        if (!error && data) send('camp', { slot, gen: data, until: Date.now() + secs * 1000 });
      },
    };
  }

  /* ---------- save da vila na nuvem (só com o servidor ligado) ---------- */
  /** envia o save local para a nuvem */
  async pushSave(json) {
    if (this.mode !== 'online' || !json) return false;
    const { error } = await this.client.from('villages').upsert({ user_id: this.user.id, data: JSON.parse(json), updated_at: new Date().toISOString() });
    this.lastPush = error ? null : Date.now();
    return !error;
  }
  /** ao entrar: se a nuvem tem um save mais novo que o deste navegador, ele passa a valer */
  async syncDown(key) {
    if (this.mode !== 'online') return false;
    const { data } = await this.client.from('villages').select('data').eq('user_id', this.user.id).maybeSingle();
    if (!data?.data) return false;
    let local = null; try { local = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
    if ((data.data.savedAt ?? 0) > (local?.savedAt ?? 0)) { localStorage.setItem(key, JSON.stringify(data.data)); return true; }
    return false;
  }
  /** texto curto da situação (tela de Opções) */
  statusText() {
    if (LOCAL) return '📁 Modo local (aberto pelo arquivo): nada é enviado ao servidor';
    return { online: '☁ Online: seu reino é salvo na nuvem', demo: '🧪 Demonstração: servidor ainda desligado (nada sai deste computador)',
      offline: '💾 Offline: o reino fica salvo só neste navegador', none: 'Sem conta' }[this.mode];
  }
}
return { LOCAL, Online };
})();

/* ===== state.js ===== */
__m['state'] = (() => {
// Estado persistente do jogador e todas as regras de economia:
// obras com tempo, produção dos geradores, fila de treino, melhorias de unidade e salvamento.
const { MISSIONS, DAILY, EXPEDITIONS, EXP_RARITY, EXP_MATS } = __m['config'];
const { BUILDINGS, UNITS, MILITARY, START, AREA, WORLD_VERSION, RECIPES, recipeCost, IRON_PRICE, BUILD_TIME, buildTimeOf, newBuildTime, TRAIN_TIME, RESEARCH_TIME, BUILDERS, UNIT_UPGRADE_COST, SKILLS, skillBonus, MYTHIC, MYTHIC_DROP, socketsOf, buildPerks, trainTimeOf, queueMaxOf, CRAFT_QUEUE, RAID, HERO, HERO_TALENTS, talentPerks, mergePerks, unitStats, afterDefense, HERO_STATS, GEAR, ASCEND, HERO_SKILLS, SANCTUARY, DUNGEON, HEROES, RARITY, RARITY_ORDER, HERO_TRAITS, TAVERN, STABLE_XP, MYTH_DISCOUNT, VILLAGE_MAP, VILLAGE_SHIFT, maxLvOf, buildersAt } = __m['config'];

const { LOCAL } = __m['online'];

const SAVE_KEY = 'reino.vila.v1';
/** modo local (aberto pelo arquivo) é de teste: começa com isto de cada recurso e de gemas */
const LOCAL_START = 10000, LOCAL_BOOST_KEY = 'reino.local.10k';
/** "herói nenhum": só para as telas não quebrarem antes do primeiro recrutamento */
const NO_HERO = Object.freeze({ id: 0, def: 'aldren', lv: 1, xp: 0, talents: {}, woundUntil: 0, stars: 0, gear: {}, iv: { hp: 16, atk: 16, def: 16, lead: 16, spd: 16, agi: 16 }, traits: [], where: 'none' });
const OFFLINE_CAP = 4 * 3600;   // no máximo 4h de produção offline

class GameState {
  constructor(events = () => {}) {
    this.emit = () => {};
    this.reset();
    this.load();
    this.localBoost();
    this.emit = (t, p) => { this.missionEvent(t, p); events(t, p); };
  }

  /** modo local: garante 10 mil de cada recurso e de gemas (jogo novo, ou uma vez no save local que já existia) */
  localBoost(force = false) {
    if (!LOCAL) return;
    try { if (!force && localStorage.getItem(LOCAL_BOOST_KEY)) return; localStorage.setItem(LOCAL_BOOST_KEY, '1'); } catch {}
    for (const k of Object.keys(START.res)) this.res[k] = Math.max(this.res[k] ?? 0, LOCAL_START);
    this.gems = Math.max(this.gems ?? 0, LOCAL_START);
    this.save();   // já fica gravado (a marca acima não deixa repetir)
  }

  reset() {
    this.slot = 0;   // reino no mapa de 6 (0 noroeste · 1 nordeste · 2 sudoeste · 3 sudeste · 4 norte · 5 sul)
    this.now = 0;
    this.nextId = 1;
    this.res = { ...START.res };
    this.buildings = START.buildings.map(([type, tx, ty]) => this.makeBuilding(type, tx, ty, 1));
    this.army = Object.fromEntries(MILITARY.map(t => [t, 0]));
    this.army.warrior = 3; this.army.archer = 0;
    this.unitLevel = Object.fromEntries(MILITARY.map(t => [t, 1]));
    this.research = null;           // { type, end, to }
    this.camps = {};                // slot → { level, deadUntil }
    this.bossDead = {};             // chefe do mapa: slot → quando volta (tempo do jogo)
    this.away = {};                 // tropas fora da vila (marchas)
    this.stats = { victories: 0, defeats: 0 };
    this.gems = 0;                  // moeda da árvore de habilidades (vem dos saques)
    this.skills = {};               // habilidade → nível
    this.towers = {};               // torres de controle suas: slot → true
    this.areaCtl = {};              // territórios dominados: área → { next (quando paga), pay, name }
    this.garrison = {};             // tropas vigiando cada torre: slot → { tipo: n } (não ocupam vaga no exército)
    this.heroes = []; this.heroSel = null; this.nextHeroId = 1;   // heróis colecionáveis (o reino começa com Sir Aldren)
    this.items = [];                // equipamentos forjados (cada um vestido por no máximo um herói)
    this.mythic = {};               // cristais míticos guardados: tipo → quantidade
    this.sockets = {};              // cristais encaixados: item → [tipo | null, ...]
    this.frags = {};                // fragmentos de alma por herói do catálogo
    this.tavern = { pity: 0, pulls: 0, freeAt: 0 };
    this.sanct = null;              // Santuário: { start, end, last, acc } enquanto o herói treina
    this.dungeon = { energy: DUNGEON.energyMax, acc: 0, best: 0 };   // herói comandante: nível, XP, talentos, ferido até
    this.crystals = {};             // cristais do mundo já coletados: índice → quando brota de novo (tempo do jogo)
    this.daily = null;              // missões do dia: { day, list: [{ id, goal, n, done, claimed, reward }], chest }
    this.notes = []; this.notesSeen = 0;   // notificações (mais nova primeiro) e até quando o jogador já viu
    this.nextRaid = null;           // quando pode vir o próximo contra-ataque às minas (tempo do jogo)
    this._bonus = null;
    this.addHero('aldren');
  }

  /* ---------------- heróis (colecionáveis) ----------------
     Cada herói: { id, def (do catálogo HEROES), lv, xp, talents, woundUntil, stars, gear, iv, traits, where }
     where: 'home' (na vila) · 'march' · 'sanct' (treinando). "hero" (getter) = o herói aberto nas janelas */
  get hero() { return this.heroes.find(h => h.id === this.heroSel) ?? this.heroes[0] ?? NO_HERO; }
  heroById(id) { return this.heroes.find(h => h.id === id) ?? null; }
  heroDef(h = this.hero) { return HEROES[h.def] ?? HEROES.aldren; }
  /** cria um herói do catálogo: sorteia o potencial (pela raridade) e os traços */
  addHero(def) {
    const D = HEROES[def], R = RARITY[D.rarity], [lo, hi] = R.iv;
    const iv = Object.fromEntries(HERO_STATS.map(x => [x.k, lo + Math.floor(Math.random() * (hi - lo + 1))]));
    const pool = Object.keys(HERO_TRAITS).sort(() => Math.random() - .5);
    const h = { id: this.nextHeroId++, def, lv: 1, xp: 0, talents: {}, woundUntil: 0, stars: 0, gear: {}, iv, traits: pool.slice(0, R.traits), where: 'home' };
    this.heroes.push(h);
    if (!this.heroSel) this.heroSel = h.id;
    this.syncHeroes();
    return h;
  }
  hasTrait(h, t) { return !!h?.traits?.includes(t); }
  /** army.hero / away.hero = quantos heróis estão em casa / em marcha (o resto do jogo conta assim) */
  syncHeroes() {
    this.army.hero = this.heroes.filter(h => h.where === 'home').length;
    this.away.hero = this.heroes.filter(h => h.where === 'march').length;
    const beloved = this.heroes.filter(h => h.where === 'home' && this.hasTrait(h, 'beloved')).length;
    if (beloved !== this._beloved) { this._beloved = beloved; this._bonus = null; }
  }
  heroReady(h) { return !!h && h.where === 'home' && !this.heroWounded(h); }
  readyHeroes() { return this.heroes.filter(h => this.heroReady(h)); }
  /** crescimento do herói: nível, estrelas, equipamento, potencial e traços → bônus por cima dos atributos-base */
  heroGrowth(h = this.hero) {
    const k = h.lv - 1, s = h.stars ?? 0, g = this.gearEff(h), iv = this.heroIV(h), q = k2 => (iv[k2] ?? 0) / 32;
    const hp = HERO.grow.hp * k + HERO.star * s + (g.hp ?? 0) + .1 * q('hp'), dmg = HERO.grow.dmg * k + HERO.star * s + (g.dmg ?? 0) + .1 * q('atk');
    const def = Math.floor(HERO.grow.def * k) + (g.def ?? 0) + Math.round(3 * q('def')) + (this.hasTrait(h, 'wall') ? 4 : 0);
    const spd = .1 * q('spd') + (this.hasTrait(h, 'swift') ? .12 : 0) + (g.spd ?? 0), cdr = .1 * q('agi') + (g.cdr ?? 0);
    return { hp, dmg, def, spd, cdr };
  }
  /** bônus para os atributos do herói h (árvore + prédios + o crescimento dele) */
  heroBonus(h = this.hero, B = this.bonus()) { return { ...B, perk: mergePerks(B.perk, { hero: this.heroGrowth(h) }) }; }
  /** atributos do herói h: base do catálogo + bônus (B pode vir com talentos da marcha) */
  /** poder do reino (placa no Mundo): tropas pesam mais; recursos e tecnologia contam um pouco mesmo sem exército */
  power() {
    const f = u => u.hp * (1 + (u.def ?? 0) / 20) + (u.dmg ?? u.heal ?? 0) * 6;   // mesma régua do "Sua força" da marcha
    const n = {}, add = o => { for (const [t, k] of Object.entries(o ?? {})) if (t !== 'hero' && UNITS[t] && k > 0) n[t] = (n[t] ?? 0) + k; };
    add(this.army); add(this.away); for (const g of Object.values(this.garrison)) add(g);
    let troops = 0;
    for (const [t, k] of Object.entries(n)) troops += k * f(unitStats(t, this.unitLevel[t] ?? 1));
    for (const h of this.heroes) { try { troops += f(this.heroStats(h)); } catch {} }
    const r = this.res, res = ((r.gold ?? 0) + (r.wood ?? 0) + (r.meat ?? 0)) / 25 + ((r.plank ?? 0) + (r.iron ?? 0)) * 2 + (r.steel ?? 0) * 6 + (r.crystal ?? 0) * 3 + (r.arcane ?? 0) * 8;
    const tech = Object.values(this.unitLevel).reduce((s, l) => s + (l - 1) * 150, 0)              // melhorias de tropa
      + Object.values(this.skills).reduce((s, l) => s + l * 60, 0)                                   // árvore de habilidades
      + this.buildings.reduce((s, b) => s + b.level * (b.type === 'castle' ? 250 : 40), 0);         // prédios (castelo vale mais)
    return Math.round(troops + res + tech);
  }
  heroStats(h = this.hero, B = this.heroBonus(h)) {
    const D = this.heroDef(h);
    const s = unitStats('hero', 1, B, { ...UNITS.hero, ...D.base, role: D.role, hit: D.look.hit, heal: D.base.heal, dmg: D.base.dmg || undefined });
    if (this.hasTrait(h, 'vampire')) s.lifesteal = (s.lifesteal ?? 0) + .08;
    const G = this.gearEff(h);
    for (const k of ['crit', 'dodge', 'lifesteal', 'thorns', 'regen']) if (G[k]) s[k] = (s[k] ?? 0) + G[k];
    return s;
  }
  heroLead(h = this.hero) { return Math.min(HERO.maxMarch, this.heroLeadRaw(h)); }
  /** liderança sem o teto de 20 (para mostrar quanto sobra) */
  heroLeadRaw(h = this.hero) { return HERO.lead(h.lv) + (this.gearEff(h).lead ?? 0) + Math.floor(4 * (this.heroIV(h).lead ?? 0) / 32) + (this.hasTrait(h, 'born') ? 5 : 0); }
  /** potencial (1–32 por atributo), sorteado uma vez pela raridade */
  heroIV(h = this.hero) {
    if (!h.iv) { const [lo, hi] = RARITY[this.heroDef(h).rarity].iv; h.iv = Object.fromEntries(HERO_STATS.map(x => [x.k, lo + Math.floor(Math.random() * (hi - lo + 1))])); }
    return h.iv;
  }
  heroWounded(h = this.hero) { return h.woundUntil > this.now; }
  /* ---------- expedições (tempo real, Date.now: continuam com o jogo fechado) ---------- */
  expCheck(h, kind) {
    if (!h || h === NO_HERO) return 'Recrute um herói na Taverna';
    if (!EXPEDITIONS[kind]) return 'Expedição desconhecida';
    if (h.where === 'expedition') return 'Este herói já está numa expedição';
    if (h.where === 'march') return 'Este herói está numa marcha';
    if (h.where === 'sanct') return 'Este herói está treinando no Santuário';
    if (this.heroWounded(h)) return 'Herói ferido: espere ele se recuperar';
    return '';
  }
  sendExpedition(h, kind) {
    const why = this.expCheck(h, kind); if (why) return why;
    const now = Date.now();
    h.exp = { kind, start: now, end: now + EXPEDITIONS[kind].hours * 3600e3 };
    h.where = 'expedition'; this.syncHeroes();
    this.mission('expedition', 1);
    return '';
  }
  /** segundos até voltar · já voltou? · quantos esperando a coleta */
  expLeft(h) { return h?.exp ? Math.max(0, (h.exp.end - Date.now()) / 1000) : 0; }
  expDone(h) { return h?.where === 'expedition' && !!h.exp && Date.now() >= h.exp.end; }
  expReady() { return this.heroes.filter(h => this.expDone(h)).length; }
  /** multiplicador do prêmio: raridade e nível do herói */
  expMult(h) { return (EXP_RARITY[this.heroDef(h).rarity] ?? 1) * (1 + .04 * (h.lv - 1)); }
  /** prêmio garantido (para mostrar antes de mandar) */
  expPreview(h, kind) {
    const E = EXPEDITIONS[kind], k = this.expMult(h), o = {};
    for (const [r, v] of Object.entries(E.res)) o[r] = Math.round(v * k);
    if (E.crystal) o.crystal = Math.round(E.crystal * k);
    return { res: o, mats: Math.round(E.mats * k), xp: Math.round(E.xp * (1 + .04 * (h.lv - 1))) };
  }
  claimExpedition(h) {
    if (!this.expDone(h)) return null;
    const E = EXPEDITIONS[h.exp.kind], P = this.expPreview(h, h.exp.kind), k = this.expMult(h), loot = {};
    for (const [r, v] of Object.entries(P.res)) loot[r] = Math.round(v * (.85 + Math.random() * .3));
    for (let i = 0; i < P.mats; i++) { const m = EXP_MATS[Math.floor(Math.random() * EXP_MATS.length)]; loot[m] = (loot[m] ?? 0) + 1; }
    for (const [r, p] of Object.entries(E.rare)) if (Math.random() < Math.min(.95, p * k)) loot[r] = (loot[r] ?? 0) + 1;
    for (const [r, v] of Object.entries(loot)) this.res[r] = (this.res[r] ?? 0) + v;
    h.where = 'home'; h.exp = null; this.syncHeroes();
    this.addHeroXp(P.xp, h);
    this.emit('expClaim', { h, loot, xp: P.xp });
    return { loot, xp: P.xp };
  }
  /** chama de volta antes da hora: volta sem prêmio */
  recallExpedition(h) { if (h?.where !== 'expedition') return; h.where = 'home'; h.exp = null; this.syncHeroes(); }
  /** tempo ferido: o Mosteiro de maior nível encurta */
  woundTime() { const m = Math.max(0, ...this.buildings.filter(b => b.type === 'monastery').map(b => b.level)); return Math.round(HERO.wound * (1 - HERO.woundCut[m])); }
  woundHero(h = this.hero) { h.woundUntil = this.now + this.woundTime(); h.where = 'home'; this.syncHeroes(); this.emit('heroWounded', { until: h.woundUntil, h }); }
  addHeroXp(n, h = this.hero) {
    if (!h || h === NO_HERO || h.lv >= this.heroCap(h)) return;
    const stb = Math.max(0, ...this.buildings.filter(b => b.type === 'stable').map(b => b.level));   // Estábulo: +XP por nível
    h.xp += Math.round(n * (this.hasTrait(h, 'scholar') ? 1.25 : 1) * (1 + (STABLE_XP[stb - 1] ?? 0)));
    while (h.lv < this.heroCap(h) && h.xp >= HERO.xpNeed(h.lv)) {
      h.xp -= HERO.xpNeed(h.lv); h.lv++;
      this.emit('heroLevel', { lv: h.lv, lead: this.heroLead(h), name: this.heroDef(h).name });
    }
    if (h.lv >= this.heroCap(h)) h.xp = 0;
  }
  heroPointsFree(h = this.hero) { return h.lv - Object.values(h.talents).reduce((a, b) => a + b, 0); }
  talentCheck(id, h = this.hero) {
    const t = HERO_TALENTS[id], n = h.talents[id] ?? 0;
    if (n >= t.max) return 'Talento no máximo';
    if (this.heroPointsFree(h) < 1) return 'Sem pontos: o herói ganha 1 ponto por nível';
    return '';
  }
  learnTalent(id, h = this.hero) { const why = this.talentCheck(id, h); if (why) return why; h.talents[id] = (h.talents[id] ?? 0) + 1; return ''; }
  resetTalents(h = this.hero) { h.talents = {}; }
  /** tropas na marcha sem contar o herói */
  marchTroops(counts) { return Object.entries(counts).reduce((s, [t, n]) => s + (t === 'hero' ? 0 : n), 0); }
  /** quantas tropas a marcha pode levar: Liderança do herói (se ele for junto) ou a de um capitão comum */
  marchCap(counts, h = this.hero) { return Math.min(HERO.maxMarch, counts.hero ? this.heroLead(h) : HERO.leadNoHero); }
  /** bônus da marcha: árvore + prédios + talentos e aura do herói que lidera + crescimento dele */
  marchBonus(counts, h = this.hero) {
    const B = this.bonus();
    if (!counts.hero) return B;
    let perk = mergePerks(B.perk, talentPerks(h.talents, this.marchTroops(counts)));
    const aura = this.heroDef(h).aura;   // assinatura do Lendário/Mítico: vale para toda a marcha
    if (aura) perk = mergePerks(perk, Object.fromEntries(MILITARY.filter(t => t !== 'hero').map(t => [t, { ...aura.eff, ...(aura.eff.dmg ? { heal: aura.eff.dmg } : {}) }])));
    return { ...B, perk: mergePerks(perk, { hero: this.heroGrowth(h) }) };
  }
  /* ---------- herói: teto de nível, equipamento, Ascensão, habilidades ---------- */
  heroCap(h = this.hero) { return HERO.maxLevel + 10 * (h.stars ?? 0); }
  heroMaxStars(h = this.hero) { return RARITY[this.heroDef(h).rarity].stars; }
  /** soma dos efeitos do equipamento vestido: { hp, dmg, def, lead, sanct, rally, charge, duel } */
  gearEff(h = this.hero) {
    const o = {};
    for (const id of Object.values(h.gear ?? {})) {
      const g = GEAR[id]; if (g) for (const [k, v] of Object.entries(g.eff)) o[k] = (o[k] ?? 0) + v;
      for (const c of this.socketsOfItem(id)) if (c && MYTHIC[c]) for (const [k, v] of Object.entries(MYTHIC[c].eff)) o[k] = (o[k] ?? 0) + v;
    }
    return o;
  }
  /* ---------- cristais míticos nos encaixes ---------- */
  socketsOfItem(id) { const n = socketsOf(id), a = this.sockets[id] ?? []; return Array.from({ length: n }, (_, i) => a[i] ?? null); }
  /** encaixa um cristal guardado (o que estava ali volta para o estoque) */
  socketGem(id, i, gem) {
    if (!this.items.includes(id)) return 'Item não encontrado';
    if (!((this.mythic[gem] ?? 0) > 0)) return 'Você não tem este cristal';
    const a = this.socketsOfItem(id); if (i < 0 || i >= a.length) return 'Encaixe inválido';
    if (a[i]) this.mythic[a[i]] = (this.mythic[a[i]] ?? 0) + 1;
    a[i] = gem; this.mythic[gem]--; this.sockets[id] = a;
    this.emit('socketed', { id, gem });
    return '';
  }
  unsocket(id, i) { const a = this.socketsOfItem(id); if (!a[i]) return; this.mythic[a[i]] = (this.mythic[a[i]] ?? 0) + 1; a[i] = null; this.sockets[id] = a; }
  /** habilidades liberam por posição: 1ª no Nv 1, 2ª no Nv 5, 3ª na 1ª Ascensão (★) */
  heroSkillOn(id, h = this.hero) {
    const i = this.heroDef(h).skills.indexOf(id);
    return i === 0 || (i === 1 && h.lv >= 5) || (i === 2 && (h.stars ?? 0) >= 1);
  }
  heroSkillPower(h = this.hero) { return 1 + .25 * (h.stars ?? 0); }
  /** custo de um equipamento (relíquias míticas ficam mais baratas com a Forja Mítica melhorada) */
  gearCost(id) {
    const g = GEAR[id]; if (g.at !== 'mythic') return g.cost;
    const lv = Math.max(0, ...this.buildings.filter(b => b.type === 'mythforge').map(b => b.level)), k = 1 - (MYTH_DISCOUNT[lv - 1] ?? 0);
    return Object.fromEntries(Object.entries(g.cost).map(([r, v]) => [r, Math.ceil(v * k)]));
  }
  forgeCheck(id, at) {
    const g = GEAR[id];
    if (!g || g.at !== at) return 'Não se forja aqui';
    if (this.items.includes(id)) return 'Você já tem este item';
    return this.canAfford(this.gearCost(id)) ? '' : 'Materiais insuficientes';
  }
  /** forja (o item é do reino) e já veste no herói aberto se o espaço dele estiver vazio */
  forgeGear(id, at) {
    const why = this.forgeCheck(id, at); if (why) return why;
    this.pay(this.gearCost(id)); this.items.push(id);
    if (this.heroes.length && !this.hero.gear[GEAR[id].slot]) this.equip(id);
    this.emit('gearForged', { id });
    return '';
  }
  /** veste no herói h (tira de quem estiver usando) ou tira, se ele já estiver usando */
  equip(id, h = this.hero) {
    const g = GEAR[id]; if (!g || !this.items.includes(id) || h === NO_HERO) return;
    if (h.gear[g.slot] === id) { delete h.gear[g.slot]; return; }
    for (const o of this.heroes) if (o.gear[g.slot] === id) delete o.gear[g.slot];
    h.gear[g.slot] = id;
  }
  ascendCost(h = this.hero) { const s = h.stars ?? 0, A = ASCEND[s + 1]; return A ? { ...A, frags: TAVERN.ascFrags[s + 1] } : null; }
  ascendCheck(h = this.hero) {
    const A = this.ascendCost(h);
    if (!A || h.stars >= this.heroMaxStars(h)) return `Ascensão máxima para ${RARITY[this.heroDef(h).rarity].name}`;
    if (h.lv < this.heroCap(h)) return `Chegue ao nível ${this.heroCap(h)} primeiro`;
    if (this.castleLevel < A.castle) return `Exige Castelo nível ${A.castle}`;
    if ((this.frags[h.def] ?? 0) < A.frags) return `Faltam fragmentos de ${this.heroDef(h).name} (${this.frags[h.def] ?? 0}/${A.frags})`;
    return this.canAfford(A.need) ? '' : 'Materiais insuficientes';
  }
  ascend(h = this.hero) {
    const why = this.ascendCheck(h); if (why) return why;
    const A = this.ascendCost(h);
    this.pay(A.need); this.frags[h.def] -= A.frags;
    h.stars++; h.xp = 0;
    this.emit('heroAscend', { stars: h.stars, h });
    return '';
  }

  /* ---------- Taverna: recrutar heróis com Selos ---------- */
  tavernLevel() { return Math.max(0, ...this.buildings.filter(b => b.type === 'tavern').map(b => b.level)); }
  tavernPity() { return TAVERN.pity[Math.max(1, this.tavernLevel()) - 1]; }
  freeReady() { return this.now >= (this.tavern.freeAt ?? 0); }
  recruitCheck(n, free = false) {
    if (this.tavernLevel() < 1) return 'Construa a Taverna';
    if (free) return this.freeReady() ? '' : 'O recrutamento grátis ainda não voltou';
    return this.res.seal >= n ? '' : `Faltam Selos de Recrutamento (${this.res.seal ?? 0}/${n})`;
  }
  /** recruta n heróis: raridade pelo peso, com garantia de Lendário a cada "pity" e de Raro+ no pacote de 10 */
  recruit(n, free = false) {
    const why = this.recruitCheck(n, free); if (why) return { why };
    if (free) this.tavern.freeAt = this.now + TAVERN.freeEvery[Math.max(1, this.tavernLevel()) - 1]; else this.res.seal -= n;
    const has = RARITY_ORDER.filter(r => Object.values(HEROES).some(D => D.rarity === r)), out = [];
    const total = has.reduce((s, r) => s + RARITY[r].weight, 0), best = has[has.length - 1];
    for (let i = 0; i < n; i++) {
      this.tavern.pity++; this.tavern.pulls++;
      let rar;
      if (this.tavern.pity >= this.tavernPity()) rar = has.includes('mythic') && Math.random() < .12 ? 'mythic' : has.includes('legendary') ? 'legendary' : best;
      else { let x = Math.random() * total; rar = has.find(r => (x -= RARITY[r].weight) < 0) ?? has[0]; }
      if (n >= 10 && i === n - 1 && out.every(o => o.rarity === 'common') && rar === 'common') rar = has.find(r => r !== 'common') ?? rar;   // pacote de 10: pelo menos um Raro
      if (rar === 'legendary' || rar === 'mythic') this.tavern.pity = 0;
      out.push(this.grantHero(rar));
    }
    this.emit('recruit', out);
    return { out };
  }
  /** entrega um herói da raridade: novo entra na coleção; repetido vira fragmentos dele */
  grantHero(rar, def = null) {
    const pool = Object.keys(HEROES).filter(k => HEROES[k].rarity === rar);
    def ??= pool[Math.floor(Math.random() * pool.length)];
    if (this.heroes.some(h => h.def === def)) {
      const n = TAVERN.dupFrags[rar];
      this.frags[def] = (this.frags[def] ?? 0) + n;
      return { def, rarity: rar, dup: true, frags: n };
    }
    const h = this.addHero(def);
    return { def, rarity: rar, dup: false, id: h.id };
  }
  /** forma um herói que você ainda não tem juntando fragmentos dele */
  formCheck(def) {
    if (this.heroes.some(h => h.def === def)) return 'Você já tem este herói';
    const need = TAVERN.formFrags[HEROES[def].rarity];
    return (this.frags[def] ?? 0) >= need ? '' : `Faltam fragmentos (${this.frags[def] ?? 0}/${need})`;
  }
  formHero(def) {
    const why = this.formCheck(def); if (why) return why;
    this.frags[def] -= TAVERN.formFrags[HEROES[def].rarity];
    this.addHero(def);
    return '';
  }

  /* ---------- Santuário das Mil Luas: treino ocioso de um herói (pago em cristais) ---------- */
  sanctHero() { return this.sanct ? this.heroById(this.sanct.heroId) : null; }
  sanctCheck(i, h = this.hero) {
    const b = SANCTUARY.blocks[i];
    if (this.sanct) return `${this.heroDef(this.sanctHero() ?? h).name} já está treinando`;
    if (h === NO_HERO) return 'Recrute um herói na Taverna';
    if (this.heroWounded(h)) return 'Este herói está ferido';
    if (h.where !== 'home') return 'Este herói está numa marcha';
    if (h.lv >= this.heroCap(h)) return 'Nível máximo: faça a Ascensão';
    return this.res.crystal >= b.cost ? '' : `Faltam cristais (precisa de ${b.cost})`;
  }
  sanctStart(i, h = this.hero) {
    const why = this.sanctCheck(i, h); if (why) return why;
    const b = SANCTUARY.blocks[i];
    this.res.crystal -= b.cost; h.where = 'sanct'; this.syncHeroes();
    this.sanct = { heroId: h.id, start: this.now, end: this.now + b.t, last: this.now, acc: 0 };
    this.emit('sanctStart', {});
    return '';
  }
  sanctStop() {
    if (!this.sanct) return;
    const h = this.sanctHero(); if (h) h.where = 'home';
    this.sanct = null; this.syncHeroes(); this.emit('sanctEnd', {});
  }
  sanctRate(h = this.sanctHero() ?? this.hero) { return SANCTUARY.xpPerSec(h.lv) * (1 + (this.gearEff(h).sanct ?? 0)); }   // Estudioso já conta em addHeroXp

  /* ---------- Masmorra Abissal: expedição automática por andares ---------- */
  dungeonCheck(counts, h = this.hero) {
    if (this.dungeon.energy < 1) return 'Sem energia: ela volta com o tempo';
    if (!counts.hero || h === NO_HERO) return 'A masmorra exige um herói';
    if (this.heroWounded(h)) return 'Este herói está ferido';
    if (h.where !== 'home') return h.where === 'sanct' ? 'Este herói está treinando no Santuário' : 'Este herói está numa marcha';
    if (this.marchTroops(counts) > DUNGEON.team) return `No máximo ${DUNGEON.team} tropas`;
    for (const [t, k] of Object.entries(counts)) if (t !== 'hero' && k > this.army[t]) return 'Tropas insuficientes';
    return '';
  }
  /** desce a masmorra (resultado sai na hora; a tela só reproduz andar por andar) */
  runDungeon(counts, h = this.hero) {
    const why = this.dungeonCheck(counts, h); if (why) return { why };
    this.dungeon.energy--;
    const B = this.marchBonus(counts, h), team = [];
    for (const [t, k] of Object.entries(counts)) for (let i = 0; i < k; i++) {
      const s = t === 'hero' ? this.heroStats(h, B) : unitStats(t, this.unitLevel[t], B);
      team.push({ type: t, hero: t === 'hero', hp: s.hp, maxHp: s.hp, dmg: s.dmg ?? 0, heal: s.heal ?? 0, def: s.def, cd: s.cd, role: s.role, splash: s.splash ?? 0, t: Math.random() * s.cd });
    }
    const r = simDungeon(team, this.heroSkillOn('rally', h) ? this.heroSkillPower(h) : 0, this.gearEff(h));
    for (const u of team) if (u.hp <= 0) { if (u.hero) this.woundHero(h); else this.army[u.type] = Math.max(0, this.army[u.type] - 1); }
    for (const [k, v] of Object.entries(r.loot)) {
      if (k.startsWith('frag:')) { const d = k.slice(5); this.frags[d] = (this.frags[d] ?? 0) + v; }
      else this.res[k] = (this.res[k] ?? 0) + v;
    }
    if (r.xp) this.addHeroXp(r.xp, h);
    this.dungeon.best = Math.max(this.dungeon.best ?? 0, r.reached);
    this.emit('dungeon', r);
    return r;
  }
  makeBuilding(type, tx, ty, level = 0) {
    return { id: this.nextId++, type, tx, ty, level, build: null, stored: 0, queue: [], train: null, craftQ: [], craft: null };
  }

  /* ---------------- consultas ---------------- */
  get castle() { return this.buildings.find(b => b.type === 'castle'); }
  get castleLevel() { return this.castle.level; }

  /* ---------------- missões diárias ---------------- */
  dayKey(d = new Date()) { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  /** missões de hoje (sorteia na virada do dia) */
  ensureDaily() {
    const day = this.dayKey();
    if (this.daily?.day === day) return this.daily;
    let seed = [...day].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) ^ ((this.slot ?? 0) * 977);
    const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
    const lv = this.castleLevel, tier = lv >= 2 ? 1 : 0, k = 1 + .5 * (lv - 1);
    const pool = Object.keys(MISSIONS).filter(id => { const m = MISSIONS[id]; return (!m.castle || lv >= m.castle) && (!m.heroes || this.heroes.length) && (!m.needs || this.buildings.some(b => b.type === m.needs && b.level > 0)); });
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    this.daily = { day, chest: false, list: pool.slice(0, DAILY.count).map(id => ({ id, goal: MISSIONS[id].goal[tier], n: 0, done: false, claimed: false,
      reward: Object.fromEntries(Object.entries(MISSIONS[id].reward).map(([r, v]) => [r, r === 'gems' || r === 'seal' ? v : Math.round(v * k)])) })) };
    return this.daily;
  }
  /** avança as missões do tipo kind */
  mission(kind, n = 1) {
    const D = this.ensureDaily();
    for (const m of D.list) if (m.id === kind && !m.done) {
      m.n = Math.min(m.goal, m.n + n);
      if (m.n >= m.goal) { m.done = true; this.emit('missionDone', m); }
    }
  }
  /** eventos do jogo que contam para missões */
  missionEvent(t, p) {
    if (t === 'collect') this.mission('collect');
    else if (t === 'trained') this.mission('train');
    else if (t === 'built') this.mission('build');
    else if (t === 'crafted' && p?.id !== 'iron') this.mission('craft', p?.n ?? 1);
    else if (t === 'researched') this.mission('research');
    else if (t === 'learned') this.mission('learn');
    else if (t === 'areaPay') this.mission('income');
    else if (t === 'dungeon') this.mission('dungeon');
    else if (t === 'heroWounded') this.notify('heart_wings', 'Seu herói foi ferido e voltou para a vila', 'red');
    else if (t === 'missionDone') this.notify(MISSIONS[p.id].icon, `Missão concluída: ${MISSIONS[p.id].name}. Resgate a recompensa em Missões`, 'gold');
  }
  payReward(rw) { for (const [r, v] of Object.entries(rw)) { if (r === 'gems') this.gems += v; else this.res[r] = (this.res[r] ?? 0) + v; } }
  claimMission(i) {
    const m = this.ensureDaily().list[i];
    if (!m) return 'Missão não encontrada';
    if (m.claimed) return 'Recompensa já resgatada';
    if (!m.done) return `Falta pouco: ${m.n}/${m.goal}`;
    m.claimed = true; this.payReward(m.reward); this.save?.();
    return '';
  }
  claimChest() {
    const D = this.ensureDaily();
    if (D.chest) return 'O baú de hoje já foi aberto';
    if (!D.list.every(m => m.claimed)) return 'Resgate todas as missões de hoje para abrir o baú';
    D.chest = true; this.payReward(DAILY.chest); this.save?.();
    return '';
  }
  get questReady() { const D = this.ensureDaily(); return D.list.filter(m => m.done && !m.claimed).length + (!D.chest && D.list.every(m => m.claimed) ? 1 : 0); }

  /* ---------------- notificações ---------------- */
  notify(icon, text, kind = 'info') {
    this.notes.unshift({ t: Date.now(), icon, text, kind });
    if (this.notes.length > 40) this.notes.length = 40;
    this.emit('note', this.notes[0]);
  }
  get notesUnread() { return this.notes.filter(n => n.t > this.notesSeen).length; }
  count(type) { return this.buildings.filter(b => b.type === type).length; }
  limit(type) { const L = BUILDINGS[type].limit; return L[Math.min(this.castleLevel, L.length) - 1] ?? 0; }   // castelo acima da tabela: vale o último
  busyBuilders() { return this.buildings.filter(b => b.build).length; }
  get builders() { return buildersAt(this.castleLevel); }
  freeBuilders() { return this.builders - this.busyBuilders(); }
  capacity() {
    return this.buildings.reduce((s, b) => s + (b.type === 'house' && b.level > 0 ? BUILDINGS.house.housing[b.level - 1] : 0), 0);
  }
  armyUsed({ queued = true, away = true } = {}) {
    let n = 0;
    for (const t of MILITARY) n += (this.army[t] + (away ? this.away[t] ?? 0 : 0)) * UNITS[t].house;
    if (queued) for (const b of this.buildings) for (const t of [...b.queue, ...(b.train ? [b.train.type] : [])]) n += UNITS[t].house;
    return n;
  }
  armyHome() { return MILITARY.reduce((s, t) => s + this.army[t], 0); }
  canAfford(cost) { return Object.entries(cost ?? {}).every(([k, v]) => this.res[k] >= v); }
  pay(cost) { for (const [k, v] of Object.entries(cost ?? {})) this.res[k] -= v; }
  refund(cost, k = 1) { for (const [r, v] of Object.entries(cost ?? {})) this.res[r] += Math.floor(v * k); }
  /** nível máximo que uma unidade pode alcançar agora (castelo e prédio que a treina) */
  unitMaxLevel(type) {
    const bl = Math.max(0, ...this.buildings.filter(b => b.type === UNITS[type].building).map(b => b.level));
    return Math.min(3, this.castleLevel, bl);
  }
  /** bônus somados da árvore de habilidades */
  bonus() {
    if (!this._bonus) { const B = skillBonus(this.skills); B.prod += .05 * (this._beloved ?? 0); this._bonus = { ...B, perk: buildPerks(this.buildings) }; }   // Amado pelo Povo
    return this._bonus;
  }   // recalculado ao aprender/subir prédio   // recalculado quando aprende algo
  /** conquistas que liberam regiões do mundo: acampamentos-objetivo + jazidas tomadas */
  conquests() { return Object.keys(this.towers).length; }   // torres de controle suas
  garrisonOf(slot) { return Object.values(this.garrison[slot] ?? {}).reduce((s, n) => s + n, 0); }
  garrisonTotal(type) { return Object.values(this.garrison).reduce((s, g) => s + (g[type] ?? 0), 0); }
  hasTrainer(type) { return this.buildings.some(b => b.type === UNITS[type].building && b.level > 0); }

  /* ---------------- ações ---------------- */
  /** posicionar um prédio novo; devolve '' (ok) ou o motivo do erro */
  place(type, tx, ty) {
    const def = BUILDINGS[type];
    if (this.count(type) >= this.limit(type)) return this.limit(type) ? 'Limite deste prédio no nível atual do castelo' : 'Exige Castelo nível 2';
    if (this.freeBuilders() <= 0) return 'Todos os construtores estão ocupados';
    if (!this.canAfford(def.cost[0])) return 'Recursos insuficientes';
    this.pay(def.cost[0]);
    const n = this.count(type);   // quantas já existem: a próxima pode demorar mais (fazendas)
    const b = this.makeBuilding(type, tx, ty, 0);
    b.build = { wait: true, to: 1, nth: n };   // o tempo só começa quando o construtor chegar (startBuild)
    this.buildings.push(b);
    this.emit('build', b);
    return '';
  }
  upgradeCheck(b) {
    const def = BUILDINGS[b.type], to = b.level + 1;
    if (b.build) return 'Já está em obra';
    if (to > maxLvOf(b.type)) return 'Nível máximo';
    if (b.type !== 'castle' && to > this.castleLevel + 1) return `Exige Castelo nível ${to - 1}`;
    if (this.freeBuilders() <= 0) return 'Todos os construtores estão ocupados';
    if (!this.canAfford(def.cost[to - 1])) return 'Recursos insuficientes';
    return '';
  }
  upgrade(b) {
    const why = this.upgradeCheck(b);
    if (why) return why;
    this.pay(BUILDINGS[b.type].cost[b.level]);
    b.build = { wait: true, to: b.level + 1 };
    this.emit('build', b);
    return '';
  }
  /** o construtor chegou na obra: começa a contar o tempo */
  startBuild(b) {
    if (!b.build?.wait) return;
    const t = b.build.to === 1 && b.build.nth != null ? newBuildTime(b.type, b.build.nth) : buildTimeOf(b.type);
    b.build = { start: this.now, end: this.now + t, to: b.build.to };
    this.emit('buildStart', b);
  }
  /** recolhe o que o gerador acumulou */
  collect(b) {
    const n = Math.floor(b.stored);
    if (n <= 0) return 0;
    const res = BUILDINGS[b.type].produces;
    this.res[res] += n; b.stored -= n;
    this.emit('collect', { b, res, n });
    return n;
  }
  trainCheck(b, type) {
    if (b.level < 1) return 'Prédio em construção';
    const need = UNITS[type].needs;   // ex.: Cavaleiro de Aço só depois que a Ferraria existe
    if (need && !this.buildings.some(x => x.type === need && x.level > 0)) return `Construa a ${BUILDINGS[need].name} para liberar`;
    if (UNITS[type].unique) {   // Herói: só um no reino (vila + marcha + fila)
      const has = this.army[type] + (this.away[type] ?? 0) + this.garrisonTotal(type) + (type === 'hero' && this.sanct ? 1 : 0) + this.buildings.reduce((n, x) => n + x.queue.filter(t => t === type).length + (x.train?.type === type ? 1 : 0), 0);
      if (has > 0) return 'Você já tem um Herói';
    }
    if (b.queue.length + (b.train ? 1 : 0) >= queueMaxOf(b)) return `Fila cheia (${queueMaxOf(b)}): melhore o prédio para aumentar`;
    if (this.armyUsed() + UNITS[type].house > this.capacity()) return 'Sem espaço: construa ou melhore Casas';
    if (!this.canAfford(UNITS[type].cost)) return 'Recursos insuficientes';
    return '';
  }
  train(b, type) {
    const why = this.trainCheck(b, type);
    if (why) return why;
    this.pay(UNITS[type].cost);
    b.queue.push(type);
    this.emit('queue', { b, type });
    return '';
  }
  cancelTrain(b, i) {
    const t = b.queue[i];
    if (t === undefined) return;
    b.queue.splice(i, 1);
    this.refund(UNITS[t].cost);
  }
  researchCheck(type) {
    const to = this.unitLevel[type] + 1;
    if (this.research) return 'Já existe uma melhoria em andamento';
    if (to > 3) return 'Nível máximo';
    if (to > this.unitMaxLevel(type)) {
      const bname = BUILDINGS[UNITS[type].building].name;
      return this.castleLevel < to ? `Exige Castelo nível ${to}` : `Exige ${bname} nível ${to}`;
    }
    if (!this.canAfford(UNIT_UPGRADE_COST[to - 1])) return 'Recursos insuficientes';
    return '';
  }
  startResearch(type) {
    const why = this.researchCheck(type);
    if (why) return why;
    const to = this.unitLevel[type] + 1;
    this.pay(UNIT_UPGRADE_COST[to - 1]);
    this.research = { type, to, start: this.now, end: this.now + RESEARCH_TIME };
    this.emit('research', this.research);
    return '';
  }

  /* ---------------- árvore de habilidades ---------------- */
  skillLevel(id) { return this.skills[id] ?? 0; }
  learnCheck(id) {
    const s = SKILLS[id], n = this.skillLevel(id);
    if (n >= s.max) return 'Nível máximo';
    for (const [r, lv] of s.req ?? []) if (this.skillLevel(r) < lv) return `Exige ${SKILLS[r].name} nível ${lv}`;
    if (this.gems < s.cost) return 'Gemas insuficientes: ataque acampamentos para saquear';
    return '';
  }
  learn(id) {
    const why = this.learnCheck(id);
    if (why) return why;
    this.gems -= SKILLS[id].cost;
    this.skills[id] = this.skillLevel(id) + 1;
    this._bonus = null;
    this.emit('learned', { id, level: this.skills[id] });
    return '';
  }

  /* ---------------- Ferraria e Mercado ---------------- */
  craftQueueMax(b) { return CRAFT_QUEUE[Math.max(1, b.level) - 1]; }
  craftTime(id) { return RECIPES[id].time / (1 + this.bonus().forge); }
  craftCheck(b, id, n) {
    if (b.level < 1) return 'Prédio em construção';
    const used = b.craftQ.length + (b.craft ? 1 : 0), max = this.craftQueueMax(b);
    if (used + n > max) return used >= max ? `Fila da oficina cheia (${max})` : `Só cabem mais ${max - used} na fila`;
    return this.canAfford(recipeCost(id, b.level, n)) ? '' : 'Material insuficiente';
  }
  /** paga o material e põe n pedidos na fila da Oficina (cada um leva RECIPES[id].time segundos) */
  craft(b, id, n) {
    const why = this.craftCheck(b, id, n);
    if (why) return why;
    this.pay(recipeCost(id, b.level, n));
    for (let i = 0; i < n; i++) b.craftQ.push(id);
    this.emit('craftQueued', { b, id, n });
    return '';
  }
  /** tira um pedido da fila (devolve o material, arredondado para baixo) */
  cancelCraft(b, i) {
    const id = b.craftQ[i];
    if (id === undefined) return;
    b.craftQ.splice(i, 1);
    this.refund(RECIPES[id].in(b.level));
  }
  ironCost(b, n) { return { gold: IRON_PRICE[Math.max(1, b.level) - 1] * n }; }
  buyCheck(b, n) {
    if (b.level < 1) return 'Prédio em construção';
    return this.canAfford(this.ironCost(b, n)) ? '' : 'Ouro insuficiente';
  }
  buyIron(b, n) {
    const why = this.buyCheck(b, n);
    if (why) return why;
    this.pay(this.ironCost(b, n));
    this.res.iron += n;
    this.emit('crafted', { b, id: 'iron', n, res: 'iron' });
    return '';
  }

  /* ---------------- relógio ---------------- */
  tick(dt) {
    this.now += dt;
    this.syncHeroes();
    for (const h of this.heroes) if (h.exp && !h.exp.noted && Date.now() >= h.exp.end) {
      h.exp.noted = true;
      this.notify('🧭', `${this.heroDef(h).name} voltou da ${EXPEDITIONS[h.exp.kind].name} — colete o prêmio em Heróis › Expedições`, 'gold');
    }
    const now = this.now;
    for (const b of this.buildings) {
      const def = BUILDINGS[b.type];
      // obra concluída
      if (b.build && !b.build.wait && now >= b.build.end) {
        b.level = b.build.to; b.build = null; this._bonus = null;
        this.emit('built', b);
      }
      // produção (continua durante a melhoria)
      if (def.produces && b.level > 0) b.stored = Math.min(def.cap[b.level - 1], b.stored + def.rate[b.level - 1] * (1 + this.bonus().prod) * dt);
      // Oficina da Ferraria: um pedido por vez, encadeando (também offline)
      if (def.forge && b.level > 0) {
        let guard = 200;
        while (guard--) {
          if (!b.craft && b.craftQ.length) {
            const start = Math.max(b.craftEnd || 0, now - dt), id = b.craftQ.shift();
            b.craft = { id, start, end: start + this.craftTime(id) };
          }
          if (b.craft && now >= b.craft.end) {
            const out = RECIPES[b.craft.id].out;
            this.res[out] += 1; b.craftEnd = b.craft.end;
            this.emit('crafted', { b, id: b.craft.id, n: 1, res: out });
            b.craft = null;
            continue;
          }
          break;
        }
      }
      // fila de treino: 3s por unidade, encadeando mesmo com dt grande (offline)
      if (def.trains && b.level > 0) {
        let guard = 50;
        while (guard--) {
          if (!b.train && b.queue.length) {
            const start = Math.max(b.lastEnd || 0, now - dt);
            b.train = { type: b.queue.shift(), start, end: start + trainTimeOf(b) };
          }
          if (b.train && now >= b.train.end) {
            this.army[b.train.type]++;
            b.lastEnd = b.train.end;
            this.emit('trained', { b, type: b.train.type });
            b.train = null;
            continue;
          }
          break;
        }
      }
    }
    // Santuário: XP do herói por segundo (também offline) · Masmorra: energia volta com o tempo
    if (this.sanct) {
      const S = this.sanct, to = Math.min(now, S.end), d = to - S.last;
      if (d > 0) {
        S.acc += d * this.sanctRate(); S.last = to;
        const n = Math.floor(S.acc); if (n > 0) { S.acc -= n; this.addHeroXp(n, this.sanctHero()); }
      }
      const sh = this.sanctHero();
      if (!sh || now >= S.end || sh.lv >= this.heroCap(sh)) this.sanctStop();
    }
    const D = this.dungeon;
    if (D.energy < DUNGEON.energyMax) {
      D.acc = (D.acc ?? 0) + dt;
      while (D.acc >= DUNGEON.energyEvery && D.energy < DUNGEON.energyMax) { D.acc -= DUNGEON.energyEvery; D.energy++; }
    } else D.acc = 0;
    // territórios dominados: renda a cada AREA.cycle segundos (também com o jogo fechado)
    for (const e of Object.values(this.areaCtl)) {
      let paid = null;
      let gems = 0;
      while (now >= e.next) {
        e.next += AREA.cycle;
        for (const [r, v] of Object.entries(e.pay)) { this.res[r] = (this.res[r] ?? 0) + v; (paid ??= {})[r] = (paid[r] ?? 0) + v; }
        if (e.gem && Math.random() < MYTHIC_DROP) { this.mythic[e.gem] = (this.mythic[e.gem] ?? 0) + 1; gems++; }
      }
      if (paid) this.emit('areaPay', { name: e.name, paid, gem: gems ? e.gem : null, gems });
    }
    if (this.research && now >= this.research.end) {
      const r = this.research; this.research = null;
      this.unitLevel[r.type] = r.to;
      this.emit('researched', r);
    }
  }

  /** o servidor pôs o jogador em outro canto: o progresso do mundo recomeça (tropas das torres voltam para a vila) */
  changeSlot(s) {
    if (s == null || this.slot === s) return;
    for (const g of Object.values(this.garrison)) for (const [t, n] of Object.entries(g)) if (t !== 'hero') this.army[t] = (this.army[t] ?? 0) + n;
    Object.assign(this, { camps: {}, towers: {}, areaCtl: {}, garrison: {}, crystals: {}, nextRaid: null, slot: s });
    this.worldReset = true;
    this.save();
  }

  /* ---------------- salvar / carregar ---------------- */
  save() {
    try {
      const data = {
        v: 1, map: VILLAGE_MAP, savedAt: Date.now(), now: this.now, nextId: this.nextId, res: this.res, army: this.army, away: this.away,
        unitLevel: this.unitLevel, research: this.research, camps: this.camps, bossDead: this.bossDead, stats: this.stats, gems: this.gems, skills: this.skills, towers: this.towers, areaCtl: this.areaCtl, world: WORLD_VERSION, slot: this.slot,
        garrison: this.garrison, nextRaid: this.nextRaid, crystals: this.crystals, heroes: this.heroes, heroSel: this.heroSel, nextHeroId: this.nextHeroId, items: this.items, mythic: this.mythic, sockets: this.sockets, frags: this.frags, tavern: this.tavern, sanct: this.sanct, dungeon: this.dungeon,
        daily: this.daily, notes: this.notes, notesSeen: this.notesSeen,
        buildings: this.buildings.map(({ id, type, tx, ty, level, build, stored, queue, train, craftQ, craft }) => ({ id, type, tx, ty, level, build, stored, queue, train, craftQ, craft })),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch { /* armazenamento indisponível: o jogo segue sem salvar */ }
  }
  load() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { data = null; }
    if (!data || data.v !== 1) return false;
    Object.assign(this, {
      now: data.now, nextId: data.nextId, res: { ...this.res, ...data.res }, unitLevel: { ...this.unitLevel, ...data.unitLevel }, research: data.research,
      camps: data.camps ?? {}, bossDead: data.bossDead ?? {}, stats: data.stats ?? this.stats, gems: data.gems ?? 0, skills: data.skills ?? {}, towers: data.towers ?? {}, areaCtl: data.areaCtl ?? {},
      garrison: data.garrison ?? {}, nextRaid: data.nextRaid ?? null, crystals: data.crystals ?? {}, sanct: data.sanct ?? null, dungeon: { ...this.dungeon, ...data.dungeon },
      slot: data.slot ?? 0, daily: data.daily ?? null, notes: data.notes ?? [], notesSeen: data.notesSeen ?? 0,
    });
    this._bonus = null;
    // mundo novo (territórios): o progresso do mundo antigo recomeça · a vila, tropas e heróis continuam
    if (data.world !== WORLD_VERSION) {
      for (const g of Object.values(this.garrison)) for (const [t, n] of Object.entries(g)) if (t !== 'hero') data.army[t] = (data.army?.[t] ?? 0) + n;
      Object.assign(this, { camps: {}, towers: {}, areaCtl: {}, garrison: {}, crystals: {}, nextRaid: null, bossDead: {} });
      this.worldReset = true;
    }
    // contra-ataque não chega logo ao abrir o jogo
    if (this.nextRaid !== null) this.nextRaid = Math.max(this.nextRaid, this.now + 60);
    this.army = { ...this.army, ...data.army };
    // tropas que estavam em marcha voltam para casa
    for (const [t, n] of Object.entries(data.away ?? {})) this.army[t] = (this.army[t] ?? 0) + n;
    this.away = {};
    // heróis: save novo (coleção) ou antigo (um herói só, que vira o Sir Aldren com tudo o que tinha)
    if (data.heroes?.length) {
      Object.assign(this, { heroes: data.heroes, heroSel: data.heroSel, items: data.items ?? [], mythic: data.mythic ?? {}, sockets: data.sockets ?? {}, frags: data.frags ?? {}, tavern: { ...this.tavern, ...data.tavern },
        nextHeroId: data.nextHeroId ?? Math.max(0, ...data.heroes.map(h => h.id)) + 1 });
      for (const h of this.heroes) { h.gear ??= {}; h.talents ??= {}; h.traits ??= []; h.stars ??= 0; if (h.where === 'march' || (h.where === 'sanct' && this.sanct?.heroId !== h.id)) h.where = 'home'; }
    } else if (data.hero) {
      const old = data.hero, h = this.heroes[0];
      Object.assign(h, { lv: old.lv ?? 1, xp: old.xp ?? 0, talents: old.talents ?? {}, woundUntil: old.woundUntil ?? 0, stars: old.stars ?? 0, gear: old.gear ?? {}, ...(old.iv ? { iv: old.iv } : {}) });
      this.items = old.items ?? [];
      if (this.sanct) { this.sanct.heroId = h.id; h.where = 'sanct'; }
    }
    {
      const gone = this.heroes.filter(h => !HEROES[h.def]);
      if (gone.length) {
        if (gone.some(h => this.sanct?.heroId === h.id)) this.sanct = null;
        this.heroes = this.heroes.filter(h => HEROES[h.def]);
        this.res.seal = (this.res.seal ?? 0) + 2 * gone.length;
        this.notify('🛡', `${gone.length} herói${gone.length > 1 ? 's saíram' : ' saiu'} do jogo e vir${gone.length > 1 ? 'aram' : 'ou'} ${2 * gone.length} Selos de Recrutamento`, 'gold');
      }
      for (const k of Object.keys(this.frags)) if (!HEROES[k]) delete this.frags[k];
      if (!this.heroes.some(h => h.def === 'aldren')) this.addHero('aldren');
      if (!this.heroById(this.heroSel)) this.heroSel = this.heroes[0]?.id ?? null;
    }
    for (const g of Object.values(this.garrison)) delete g.hero;   // heróis não ficam de guarda
    this.syncHeroes();
    // ilha da vila maior: prédios de saves antigos vão para a mesma posição relativa
    const sh = data.map === VILLAGE_MAP ? { x: 0, y: 0 } : VILLAGE_SHIFT;
    this.buildings = data.buildings.map(b => ({ ...b, tx: b.tx + sh.x, ty: b.ty + sh.y, queue: b.queue ?? [], craftQ: b.craftQ ?? [], craft: b.craft ?? null, lastEnd: 0, craftEnd: 0 }));
    // tropa na fila de um prédio que não a treina mais (Herói saiu do Castelo, Cavaleiro saiu da Ferraria):
    // vai para o prédio que treina agora, ou o custo volta
    for (const b of this.buildings) {
      const can = BUILDINGS[b.type].trains ?? [], list = [...(b.train ? [b.train.type] : []), ...b.queue];
      if (list.every(t => can.includes(t))) continue;
      const keep = [];
      for (const t of list) {
        if (can.includes(t)) { keep.push(t); continue; }
        const to = this.buildings.find(x => x.level > 0 && BUILDINGS[x.type].trains?.includes(t));
        if (to) to.queue.push(t); else this.refund(UNITS[t].cost);
      }
      b.train = null; b.queue = keep;
    }
    // progresso enquanto a página esteve fechada
    const off = Math.min(OFFLINE_CAP, Math.max(0, (Date.now() - data.savedAt) / 1000));
    this.offline = off;
    if (off > 1) this.tick(off);
    return true;
  }
  wipe() { try { localStorage.removeItem(SAVE_KEY); } catch {} this.reset(); this.localBoost(true); }
}

/* ---------------- Masmorra: simulação andar por andar ----------------
   Batalha simples por tempo: cada um bate no seu ritmo (corpo a corpo na frente, à distância em qualquer um),
   magia acerta mais um, monge cura o mais ferido. O herói usa o Estandarte do Rei uma vez por andar.
   Entre andares o time recupera 20% da vida. Termina quando o herói ou o time inteiro cai. */
function simDungeon(team, power, gear) {
  const floors = [], loot = {}, add = (k, n) => { loot[k] = (loot[k] ?? 0) + n; };
  const alive = l => l.filter(u => u.hp > 0);
  const hit = (u, n) => { u.hp -= afterDefense(Math.round(n * (.9 + Math.random() * .2)), u.def); };
  let xp = 0, reached = 0;
  for (let f = 1; f <= DUNGEON.maxFloors; f++) {
    const tier = Math.min(3, Math.floor((f - 1) / 5)), pool = DUNGEON.pools[tier], k = 1 + .14 * (f - 1);
    const types = Array.from({ length: 2 + Math.floor(((f - 1) % 5) / 2) }, (_, i) => pool[(f + i) % pool.length]);
    if (f % 10 === 0) types.push(DUNGEON.bosses[(f / 10 - 1) % 2]);
    const foes = types.map(t => { const s = unitStats(t, 1); return { type: t, hp: s.hp * k, maxHp: s.hp * k, dmg: (s.dmg ?? 0) * k, heal: 0, def: s.def + Math.floor(f / 4), cd: s.cd, role: s.role, splash: s.splash ?? 0, t: Math.random() * s.cd }; });
    const before = new Set(alive(team));
    let rallied = false, time = 0;
    for (; time < 90; time += .1) {
      const a = alive(team), e = alive(foes);
      if (!a.length || !e.length || !a.some(u => u.hero)) break;
      for (const [side, other] of [[a, foes], [e, team]]) for (const u of side) {
        if (u.hp <= 0 || (u.t -= .1) > 0) continue;
        u.t = u.cd;
        if (u.heal) { const m = alive(side).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (m) m.hp = Math.min(m.maxHp, m.hp + u.heal); continue; }
        const fl = alive(other); if (!fl.length) break;
        const tg = u.role === 'melee' ? fl[0] : fl[Math.floor(Math.random() * fl.length)];
        hit(tg, u.dmg);
        if (u.splash && fl.length > 1) hit(fl.find(o => o !== tg), u.dmg * .5);
      }
      const h = a.find(u => u.hero);   // Estandarte do Rei
      if (h && h.hp > 0 && !rallied && a.filter(u => u.hp / u.maxHp < .45).length >= 2) {
        rallied = true;
        for (const u of alive(team)) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * HERO_SKILLS.rally.heal * power * (1 + (gear.rally ?? 0)));
      }
    }
    const win = !alive(foes).length && alive(team).some(u => u.hero);
    const lost = [...before].filter(u => u.hp <= 0).map(u => u.type);
    const got = {};
    if (win) {
      reached = f;
      const gain = (k2, n) => { add(k2, n); got[k2] = (got[k2] ?? 0) + n; };
      gain('crystal', 1 + Math.floor(f / 3));
      gain(DUNGEON.mats[Math.min(4, tier + (f % 10 === 0 ? 1 : 0))], f % 5 === 0 ? 2 : 1);
      if (f % 5 === 0) gain('star', 1);
      if (f % 10 === 0) gain('abyss', 1);
      if (f % 15 === 0) this.mythic.void = (this.mythic.void ?? 0) + 1;   // Cristal do Vazio (mítico)
      if (f % 3 === 0) gain('seal', 1);
      if (f % 4 === 0) { const ks = Object.keys(HEROES); gain('frag:' + ks[Math.floor(Math.random() * ks.length)], 3); }
      xp += 20 * f;
      for (const u of alive(team)) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * .2);
    }
    floors.push({ f, foes: types, win, lost, got, life: alive(team).reduce((s, u) => s + u.hp, 0) / team.reduce((s, u) => s + u.maxHp, 0), secs: Math.round(time) });
    if (!win) break;
  }
  return { floors, loot, xp, reached, lost: team.filter(u => u.hp <= 0).map(u => u.type), heroDown: team.some(u => u.hero && u.hp <= 0) };
}
return { GameState };
})();

/* ===== anim.js ===== */
__m['anim'] = (() => {
// Animador de folha de sprites: controla quadro, loop e eventos de quadro.
class Animator {
  constructor(sheet, { loop = true, offset = 0 } = {}) {
    this.sheet = null;
    this.play(sheet, { loop, offset });
  }

  /** Troca a animação. Não reinicia se já estiver tocando a mesma (a menos que restart). */
  play(sheet, { loop = true, restart = false, offset = 0, speed = 1 } = {}) {
    if (!sheet) return this;
    if (this.sheet === sheet && !restart && !this.done) { this.loop = loop; return this; }
    this.sheet = sheet;
    this.loop = loop;
    this.speed = speed;
    this.t = offset;
    this.frame = 0;
    this.prevFrame = -1;
    this.done = false;
    return this;
  }

  update(dt) {
    if (!this.sheet || this.done) return;
    this.prevFrame = this.frame;
    this.t += dt * this.speed;
    const f = Math.floor(this.t * this.sheet.fps);
    if (this.loop) this.frame = f % this.sheet.n;
    else if (f >= this.sheet.n) { this.frame = this.sheet.n - 1; this.done = true; }
    else this.frame = f;
  }

  /** true no exato tick em que o quadro `n` começou. */
  entered(n) { return this.frame === n && this.prevFrame !== n; }

  get duration() { return this.sheet ? this.sheet.n / this.sheet.fps : 0; }

  draw(ctx, x, y, { flip = false, alpha = 1, scale = 1 } = {}) {
    drawFrame(ctx, this.sheet, this.frame, x, y, { flip, alpha, scale });
  }
}

function drawFrame(ctx, s, frame, x, y, { flip = false, alpha = 1, scale = 1 } = {}) {
  if (!s) return;
  const prevA = ctx.globalAlpha;
  if (alpha !== 1) ctx.globalAlpha = prevA * alpha;
  const sx = (frame % s.n) * s.fw;
  if (flip || scale !== 1) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(flip ? -scale : scale, scale);
    ctx.drawImage(s.img, sx, 0, s.fw, s.fh, -s.ax, -s.ay, s.fw, s.fh);
    ctx.restore();
  } else {
    ctx.drawImage(s.img, sx, 0, s.fw, s.fh, Math.round(x - s.ax), Math.round(y - s.ay), s.fw, s.fh);
  }
  ctx.globalAlpha = prevA;
}
return { Animator, drawFrame };
})();

/* ===== tilemap.js ===== */
__m['tilemap'] = (() => {
// Mapa em tiles genérico (terra, planalto, penhasco, bloqueio) + auto-tile do Tilemap do Tiny Swords
// e os dois geradores: a ilha da vila e o mundo externo.
const { TILE } = __m['config'];
const { A } = __m['assets'];

/* ---------- ruído determinístico ---------- */
function hash(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

class TileMap {
  constructor(W, H) {
    this.W = W; this.H = H;
    const N = W * H;
    this.land = new Uint8Array(N);
    this.high = new Uint8Array(N);
    this.cliff = new Uint8Array(N);
    this.block = new Uint8Array(N);     // prédios, árvores, rochas de ouro
    this.reserved = new Uint8Array(N);  // sem decoração aleatória
    this.layout = { trees: [], gold: [], bushes: [], rocks: [], wrocks: [], sheep: [], ponds: [] };
  }
  idx(x, y) { return y * this.W + x; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
  isLand(x, y) { return this.in(x, y) && this.land[this.idx(x, y)] === 1; }
  isHigh(x, y) { return this.in(x, y) && this.high[this.idx(x, y)] === 1; }
  isCliff(x, y) { return this.in(x, y) && this.cliff[this.idx(x, y)] === 1; }
  walkable(x, y) {
    if (!this.in(x, y)) return false;
    const i = this.idx(x, y);
    return this.land[i] === 1 && !this.high[i] && !this.cliff[i] && !this.block[i];
  }
  /** chão firme, longe da água (para construir) */
  solid(x, y) {
    if (!this.walkable(x, y) || this.reserved[this.idx(x, y)] === 2) return false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!this.isLand(x + dx, y + dy)) return false;
    return true;
  }
  rect(x0, y0, x1, y1, fn) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.in(x, y)) fn(x, y, this.idx(x, y)); }

  cleanup(keep = () => false) {
    for (let pass = 0; pass < 4; pass++)
      for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
        const n = N4.reduce((s, [dx, dy]) => s + (this.isLand(x + dx, y + dy) ? 1 : 0), 0);
        const i = this.idx(x, y);
        if (this.land[i] && n <= 1 && !keep(x, y)) this.land[i] = 0;
        else if (!this.land[i] && n >= 3) this.land[i] = 1;
      }
    for (let x = 0; x < this.W; x++) { this.land[x] = 0; this.land[this.idx(x, this.H - 1)] = 0; }
    for (let y = 0; y < this.H; y++) { this.land[this.idx(0, y)] = 0; this.land[this.idx(this.W - 1, y)] = 0; }
  }
  computeCliffs() {
    this.cliff.fill(0);
    for (let y = 0; y < this.H - 1; y++) for (let x = 0; x < this.W; x++)
      if (this.isHigh(x, y) && !this.isHigh(x, y + 1)) this.cliff[this.idx(x, y + 1)] = 1;
  }
  computeCoast() {
    this.coast = [];
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      if (!this.isLand(x, y)) continue;
      let wet = false;
      for (let dy = -1; dy <= 1 && !wet; dy++) for (let dx = -1; dx <= 1; dx++) if (!this.isLand(x + dx, y + dy)) { wet = true; break; }
      if (wet) this.coast.push([x, y, Math.floor(hash(x, y, 41) * 16)]);
    }
  }
  /** decoração: arbustos, pedras e pedras na água */
  decorate(seed, bushP = .06, rockP = .04) {
    for (let y = 1; y < this.H - 1; y++) for (let x = 1; x < this.W - 1; x++) {
      const i = this.idx(x, y);
      if (!this.land[i] || this.block[i] || this.cliff[i] || this.reserved[i]) continue;
      const r = hash(x, y, seed);
      const near = N4.some(([dx, dy]) => this.block[this.idx(x + dx, y + dy)]);
      if (r < bushP || (near && r < bushP * 2.4)) this.layout.bushes.push({ x, y, kind: 1 + Math.floor(hash(x, y, seed + 1) * 4), ox: (hash(x, y, seed + 2) - .5) * 30, oy: (hash(x, y, seed + 3) - .5) * 16 });
      else if (r > 1 - rockP) this.layout.rocks.push({ x, y, kind: 1 + Math.floor(hash(x, y, seed + 4) * 4), ox: (hash(x, y, seed + 5) - .5) * 30, oy: (hash(x, y, seed + 6) - .5) * 20 });
    }
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      if (this.isLand(x, y)) continue;
      const d1 = N4.some(([dx, dy]) => this.isLand(x + dx, y + dy));
      const d2 = N4.some(([dx, dy]) => this.isLand(x + dx * 2, y + dy * 2));
      if (!d1 && d2 && hash(x, y, seed + 7) > .86) this.layout.wrocks.push({ x, y, kind: 1 + Math.floor(hash(x, y, seed + 8) * 4) });
    }
  }
  plantTree(x, y, kind, deco = true) { this.layout.trees.push({ x, y, kind, deco }); this.block[this.idx(x, y)] = 1; }

  /* ---------- auto-tile ---------- */
  autotile(has, x, y, colBase) {
    const l = has(x - 1, y), r = has(x + 1, y), u = has(x, y - 1), d = has(x, y + 1);
    const col = l && r ? 1 : (!l && r ? 0 : (l && !r ? 2 : 3));
    const row = u && d ? 1 : (!u && d ? 0 : (u && !d ? 2 : 3));
    return [colBase + col, row];
  }

  /** chão, sombras, planaltos e penhascos num canvas estático */
  renderStatic(groundSheet = 'tiles', highSheet = 'tiles2') {
    const c = document.createElement('canvas');
    c.width = this.W * TILE; c.height = this.H * TILE;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    this.paintStatic(g, 0, 0, this.W - 1, this.H - 1, groundSheet, highSheet);
    return c;
  }
  /** terreno em pedaços de CH px: canvas maiores que ~8192 px passam do limite de textura da GPU e ficam lentos */
  renderChunks(groundSheet = 'tiles', highSheet = 'tiles2', CH = 2048) {
    const out = [], n = CH / TILE, PW = this.W * TILE, PH = this.H * TILE;
    for (let cy = 0; cy < PH; cy += CH) for (let cx = 0; cx < PW; cx += CH) {
      const c = document.createElement('canvas');
      c.width = Math.min(CH, PW - cx); c.height = Math.min(CH, PH - cy);
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.translate(-cx, -cy);
      const tx = cx / TILE, ty = cy / TILE;
      this.paintStatic(g, tx - 2, ty - 2, tx + n + 1, ty + n + 1, groundSheet, highSheet);   // margem: sombras passam para o vizinho
      out.push({ x: cx, y: cy, c });
    }
    return out;
  }
  /** desenha chão, sombras, planaltos e penhascos dos tiles [x0..x1]×[y0..y1] */
  paintStatic(g, x0, y0, x1, y1, groundSheet, highSheet) {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(this.W - 1, x1); y1 = Math.min(this.H - 1, y1);
    const T = A.env[groundSheet], T2 = A.env[highSheet];
    const tile = (img, col, row, x, y) => g.drawImage(img, col * TILE, row * TILE, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isLand(x, y)) { const [cc, rr] = this.autotile((a, b) => this.isLand(a, b), x, y, 0); tile(T, cc, rr, x, y); }
    g.globalAlpha = .55;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isHigh(x, y)) g.drawImage(A.env.shadow, x * TILE - TILE, y * TILE);
    g.globalAlpha = 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isHigh(x, y)) { const [cc, rr] = this.autotile((a, b) => this.isHigh(a, b), x, y, 5); tile(T2, cc, rr, x, y); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      if (this.isCliff(x, y)) {
        const l = this.isCliff(x - 1, y), r = this.isCliff(x + 1, y);
        const col = 5 + (l && r ? 1 : (!l && r ? 0 : (l && !r ? 2 : 3)));
        tile(T2, col, this.isLand(x, y + 1) ? 4 : 5, x, y);
      }
  }

  renderMini(scale = 4) {
    const c = document.createElement('canvas');
    c.width = this.W * scale; c.height = this.H * scale;
    const g = c.getContext('2d');
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      const i = this.idx(x, y);
      g.fillStyle = !this.land[i] ? '#47a9b0' : this.high[i] ? '#86b35a' : this.cliff[i] ? '#4f7f7e' : '#a7c25a';
      g.fillRect(x * scale, y * scale, scale, scale);
    }
    g.fillStyle = '#3f6b33';
    for (const t of this.layout.trees) g.fillRect(t.x * scale, t.y * scale, scale, scale);
    return c;
  }

  /** busca em largura a partir de um tile: quais tiles são alcançáveis a pé */
  reach(sx, sy) {
    const seen = new Uint8Array(this.W * this.H), q = [[sx, sy]];
    seen[this.idx(sx, sy)] = 1;
    while (q.length) {
      const [x, y] = q.pop();
      for (const [dx, dy] of N4) {
        const nx = x + dx, ny = y + dy;
        if (!this.walkable(nx, ny) || seen[this.idx(nx, ny)]) continue;
        seen[this.idx(nx, ny)] = 1; q.push([nx, ny]);
      }
    }
    return seen;
  }
}

/* =====================================================================
   VILA — ilha média, floresta na borda, planalto decorativo e um lago
   ===================================================================== */
const VILLAGE_W = 48, VILLAGE_H = 32;   // era 36×24 (ilha maior: mais espaço para construir)
const VX = 6, VY = 4;                         // deslocamento das peças fixas (planalto, lago) em relação à ilha antiga
function genVillage() {
  const m = new TileMap(VILLAGE_W, VILLAGE_H), { W, H } = m;
  const cx = W / 2, cy = H / 2 + .3, rx = W / 2 - 1.2, ry = H / 2 - 1.1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2;
    const n = vnoise(x / 3.6, y / 3.6, 71) * .7 + vnoise(x / 1.7, y / 1.7, 72) * .3;
    if (e + (n - .45) * .5 < 1) m.land[m.idx(x, y)] = 1;
  }
  m.rect(5, 5, W - 6, H - 5, (x, y, i) => { m.land[i] = 1; });
  m.cleanup();

  // planalto decorativo no norte
  for (const [y, x0, x1] of [[2, 20, 27], [3, 19, 28], [4, 19, 28]]) m.rect(x0, y, x1, y, (x, yy, i) => { if (m.land[i]) m.high[i] = 1; });
  m.computeCliffs();
  m.rect(0, 0, W - 1, H - 1, (x, y, i) => { if (m.high[i] || m.cliff[i] || m.isCliff(x, y - 1)) m.reserved[i] = 2; });

  // lago com o patinho
  const pond = [[29 + VX, 16 + VY], [30 + VX, 16 + VY], [29 + VX, 17 + VY], [30 + VX, 17 + VY]];
  for (const [x, y] of pond) m.land[m.idx(x, y)] = 0;
  m.rect(28 + VX, 15 + VY, 31 + VX, 18 + VY, (x, y, i) => { m.reserved[i] = 2; });
  m.layout.ponds.push({ x0: 29.2 + VX, x1: 30.8 + VX, y: 17 + VY });

  // floresta na borda (decorativa; não bloqueia a área de construção)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = m.idx(x, y);
    if (!m.land[i] || m.reserved[i] || !m.isLand(x, y + 1) || !m.isLand(x, y - 1)) continue;
    const e = ((x + .5 - cx) / (rx - 1)) ** 2 + ((y + .5 - cy) / (ry - 1)) ** 2;
    if (e > .78 && hash(x, y, 73) > .35) { m.plantTree(x, y, 1 + Math.floor(hash(x, y, 74) * 4)); m.reserved[i] = 2; }
  }
  for (const [x, y] of [[20, 3], [27, 3], [22, 2], [25, 2]]) if (m.isHigh(x, y)) m.layout.trees.push({ x, y, kind: 3 + (x & 1), deco: true });
  m.layout.gold.push({ x: 23, y: 3, kind: 6 }, { x: 24, y: 3, kind: 3 });
  m.decorate(80, .025, .02);
  m.computeCoast();
  return m;
}

/* =====================================================================
   MUNDO — ilha grande dividida em TERRITÓRIOS (áreas). Cada área tem 2–4 torres de controle,
   lugares onde acampamentos e covis aparecem (aleatórios) e um cristal arcano.
   ===================================================================== */
/* mapa de 6 reinos: grade 7×3 de territórios, cada um ~10% menor que no mapa de 4 (160×100, grade 5×3) */
const WORLD_W = 212, WORLD_H = 95;
/** castelos dos 6 jogadores (pegada 5×2): 0 noroeste · 1 nordeste · 2 sudoeste · 3 sudeste · 4 norte · 5 sul
   (0–3 ficam nos mesmos cantos do mapa de 4, para quem já tinha assento) */
const HOMES = [{ x: 14, y: 14 }, { x: WORLD_W - 19, y: 14 }, { x: 14, y: WORLD_H - 16 }, { x: WORLD_W - 19, y: WORLD_H - 16 },
  { x: Math.round(WORLD_W / 2) - 3, y: 14 }, { x: Math.round(WORLD_W / 2) - 3, y: WORLD_H - 16 }];
const HOME = { ...HOMES[0] };          // castelo DESTE jogador (muda com setHomeSlot)
/** Santuário e Masmorra de um canto (espelhados para ficarem dentro do mapa) */
const sitesFor = h => {
  const left = h.x < WORLD_W / 2, top = h.y < WORLD_H / 2;
  return [
    { id: 'sanctuary', x: h.x + 1, y: top ? h.y + 9 : h.y - 8, fw: 3, fh: 2 },
    { id: 'dungeon', x: left ? h.x + 15 : h.x - 12, y: top ? h.y + 10 : h.y - 9, fw: 2, fh: 1 },
  ];
};
/* construções especiais do mundo DESTE jogador (perto do castelo dele) */
const WORLD_SITES = sitesFor(HOME);
/** escolhe o canto do jogador · chame antes de genWorld (o terreno é o mesmo para os 4) */
function setHomeSlot(slot) {
  const h = HOMES[slot] ?? HOMES[0];
  Object.assign(HOME, h);
  WORLD_SITES.splice(0, WORLD_SITES.length, ...sitesFor(h));
}
// nome de cada território, na ordem da grade 7×3 (linha de cima, meio, de baixo)
const AREA_NAMES = [
  'Planície do Castelo', 'Lagoa Prateada', 'Colinas do Vento', 'Campos de Lavanda', 'Pântano Sombrio', 'Desfiladeiro Rubro', 'Campos de Trigo',
  'Ruínas do Norte', 'Terras Altas', 'Planalto Gelado', 'Fortaleza Negra', 'Vale das Cinzas', 'Floresta Antiga', 'Baía dos Corsários',
  'Bosque dos Ecos', 'Pedreira Antiga', 'Bosque Encantado', 'Prado das Flores', 'Penhasco das Águias', 'Costa Esmeralda', 'Vale Dourado'];
const GC = 7, GR = 3;   // colunas × linhas da grade
const AREA_KINDS = ['wood', 'meat', 'gold', 'iron', 'crystal'];   // o que cada área rende (varia por área)

function genWorld() {
  const m = new TileMap(WORLD_W, WORLD_H), { W, H } = m, N = W * H;
  const cx = W / 2, cy = H / 2, rx = W / 2 - 1.5, ry = H / 2 - 1.5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = Math.abs((x + .5 - cx) / rx) ** 4 + Math.abs((y + .5 - cy) / ry) ** 4;   // retângulo arredondado: os cantos têm terra
    const n = vnoise(x / 7, y / 7, 11) * .6 + vnoise(x / 3, y / 3, 12) * .4;
    if (e + (n - .45) * .6 < 1) m.land[m.idx(x, y)] = 1;
  }

  /* ---- territórios: grade 7×3 SIMÉTRICA (justa para os 6 reinos); cada tile vai para a semente mais perto (bordas onduladas)
     4 cantos + meio de cima e de baixo = terra natal de cada jogador (Nv 1) · faixa da borda = Nv 2–3, sem névoa
     miolo = Nv 4 e a Fortaleza Negra (Nv 5) no centro */
  const seeds = [], grid = [];
  for (let j = 0; j < GR; j++) for (let i = 0; i < GC; i++) {
    const mi = Math.min(i, GC - 1 - i), mj = Math.min(j, GR - 1 - j), sx = Math.sign((GC - 1) / 2 - i), sy = Math.sign((GR - 1) / 2 - j);
    seeds.push({ x: (i + .5) * W / GC + (hash(mi, mj, 201) - .5) * W / GC * .4 * sx, y: (j + .5) * H / GR + (hash(mi, mj, 202) - .5) * H / GR * .4 * sy });
    grid.push({ i, j });
  }
  const CORNER = [0, 6, 14, 20, 3, 17];   // sementes das terras natais, na ordem de HOMES
  const hcs = HOMES.map(h => { const mid = Math.abs(h.x + 2.5 - W / 2) < 8; return { x: h.x + 2.5 + (mid ? 0 : h.x < W / 2 ? 6 : -6), y: h.y + (h.y < H / 2 ? 5 : -3) }; });
  CORNER.forEach((s, k) => { seeds[s] = hcs[k]; });
  m.area = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = x + (vnoise(x / 6, y / 6, 211) - .5) * 12, wy = y + (vnoise(x / 6, y / 6, 212) - .5) * 12;
    let best = 0, bd = Infinity;
    seeds.forEach((s, i) => { const d = (s.x - wx) ** 2 + (s.y - wy) ** 2; if (d < bd) { bd = d; best = i; } });
    m.area[m.idx(x, y)] = best;
  }
  // nível pela posição: terras natais fáceis, centro forte (igual para os 6 jogadores)
  const LV = [1, 2, 2, 1, 2, 2, 1,
              3, 4, 4, 5, 4, 4, 3,
              1, 2, 2, 1, 2, 2, 1];
  const areas = seeds.map((s, i) => {
    const slot = CORNER.indexOf(i), { i: gi, j: gj } = grid[i];
    return { id: i, gi, gj, name: AREA_NAMES[i], level: LV[i], homeSlot: slot >= 0 ? slot : null, home: false, rank: i,
      edge: !(gj === 1 && gi >= 1 && gi <= GC - 2),   // faixa da borda: sempre visível para todos
      neutral: slot >= 0 ? 'camp' : (gi + gj) % 2 ? 'monster' : 'camp',   // 1 inimigo neutro por território: acampamento OU covil
      kind: slot >= 0 ? 'wood' : AREA_KINDS[Math.floor(hash(i, 5, 221) * AREA_KINDS.length)], cx: 0, cy: 0, n: 0, near: new Set(), towers: [], spots: [] };
  });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = areas[m.area[m.idx(x, y)]];
    a.cx += x; a.cy += y; a.n++;
    if (x + 1 < W && m.area[m.idx(x + 1, y)] !== a.id) { a.near.add(m.area[m.idx(x + 1, y)]); areas[m.area[m.idx(x + 1, y)]].near.add(a.id); }
    if (y + 1 < H && m.area[m.idx(x, y + 1)] !== a.id) { a.near.add(m.area[m.idx(x, y + 1)]); areas[m.area[m.idx(x, y + 1)]].near.add(a.id); }
  }
  for (const a of areas) { a.cx /= a.n; a.cy /= a.n; a.r = Math.sqrt(a.n / Math.PI); }
  CORNER.forEach((s, k) => { areas[s].cx = hcs[k].x; areas[s].cy = hcs[k].y; });

  /* ---- lugares: torres, acampamentos (aleatórios entre os lugares da área) e cristal ---- */
  const allSites = HOMES.flatMap(sitesFor);   // as 6 terras natais têm Santuário e Masmorra reservados (o mapa é igual para todos)
  const taken = [...HOMES.map(h => ({ x: h.x + 2, y: h.y + 1, d: 9 })), ...allSites.map(w => ({ x: w.x + 1, y: w.y, d: 6 }))];
  const free = (x, y, d) => taken.every(t => Math.hypot(t.x - x, t.y - y) >= (d + t.d) / 2);
  const inArea = (a, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!m.in(x, y) || m.area[m.idx(x, y)] !== a.id) return false; return true; };
  /** sorteia (com semente fixa) um lugar dentro da área: ângulo perto de 'ang' (± jit) e raio entre rMin e rMax do tamanho da área */
  const place = (a, fw, d, { ang = 0, jit = 6.283, rMin = .1, rMax = .85, salt = 0 } = {}) => {
    for (let k = 0; k < 220; k++) {
      const an = ang + (hash(a.id, k, 301 + salt) - .5) * jit, rr = a.r * (rMin + (rMax - rMin) * hash(a.id, k, 302 + salt));
      const x = Math.round(a.cx + Math.cos(an) * rr * 1.2 - fw / 2), y = Math.round(a.cy + Math.sin(an) * rr * .9);
      if (x < 5 || y < 5 || x + fw > W - 6 || y > H - 7) continue;
      if (!inArea(a, x - 1, y - 1, x + fw, y + 2) || !free(x + fw / 2, y, d)) continue;
      taken.push({ x: x + fw / 2, y, d }); return { x, y };
    }
    return null;
  };
  const towers = [], campSpots = [], crystals = [];
  for (const a of areas) {
    const nt = a.homeSlot != null ? 1 : a.level >= 5 ? 3 : 2 + Math.floor(hash(Math.min(a.gi, GC - 1 - a.gi), Math.min(a.gj, GR - 1 - a.gj), 221) * 2), rot = hash(a.id, 8, 221) * 6.28;   // 1 em casa · 2–3 fora
    for (let k = 0; k < nt; k++) {   // torres espalhadas pela área (um setor para cada)
      const p = place(a, 2, 8, { ang: rot + k * 6.283 / nt, jit: 6.283 / nt, rMin: .4, rMax: .85, salt: k * 10 }) ?? place(a, 2, 7, { rMin: .15, rMax: .95, salt: 50 + k * 10 });
      if (p) { towers.push({ ...p, area: a.id }); a.towers.push(towers.length - 1); }
    }
    const fw = a.level >= 5 ? 5 : 3, ns = 2;   // 2 lugares: o inimigo neutro renasce no outro
    for (let k = 0; k < ns; k++) {   // lugares onde acampamento e covil podem aparecer
      const p = place(a, fw, 8, { rMin: 0, rMax: .75, salt: 100 + k * 10 }) ?? place(a, fw, 6, { rMin: 0, rMax: .95, salt: 150 + k * 10 });
      if (p) { campSpots.push({ ...p, area: a.id }); a.spots.push(campSpots.length - 1); }
    }
    const c = place(a, 1, 3, { rMin: 0, rMax: .8, salt: 200 });
    if (c) crystals.push({ ...c, area: a.id });
  }
  // lugar do 2º chefe: território do centro (Fortaleza Negra), perto da borda de baixo · sorteado DEPOIS de tudo (não mexe nas torres)
  const mid = areas.find(a => a.gi === Math.floor(GC / 2) && a.gj === 1);
  if (mid) mid.bossSpot = place(mid, 2, 7, { ang: Math.PI / 2, jit: .8, rMin: .6, rMax: .9, salt: 400 }) ?? place(mid, 2, 6, { ang: Math.PI / 2, jit: 1.6, rMin: .35, rMax: .95, salt: 450 });
  if (mid?.bossSpot) { const s = mid.bossSpot; m.rect(s.x - 3, s.y - 2, s.x + 5, s.y + 4, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; }); }
  // terra garantida (sem decoração) em volta do castelo, das construções, torres, acampamentos e cristais
  for (const h of HOMES) m.rect(h.x - 3, h.y - 4, h.x + 8, h.y + 5, (x, y, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const w of allSites) m.rect(w.x - 2, w.y - 2, w.x + w.fw + 1, w.y + w.fh + 2, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const t of towers) m.rect(t.x - 2, t.y - 2, t.x + 3, t.y + 3, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const s of campSpots) m.rect(s.x - 3, s.y - 2, s.x + 7, s.y + 4, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  for (const c of crystals) m.rect(c.x - 1, c.y - 1, c.x + 1, c.y + 1, (xx, yy, i) => { m.land[i] = 1; m.reserved[i] = 1; });
  // lagos: um pequeno em parte das áreas
  for (const a of areas) {
    if (a.homeSlot != null || hash(a.id, 9, 231) < .35) continue;
    const lx = a.cx + (hash(a.id, 10, 231) - .5) * a.r, ly = a.cy + (hash(a.id, 11, 231) - .5) * a.r * .7, r = 1.6 + hash(a.id, 12, 231) * 1.2;
    m.rect(Math.floor(lx - r), Math.floor(ly - r), Math.ceil(lx + r), Math.ceil(ly + r), (x, y, i) => {
      if (!m.reserved[i] && (x + .5 - lx) ** 2 + (y + .5 - ly) ** 2 < r * r) m.land[i] = 0;
    });
  }
  m.cleanup((x, y) => m.reserved[m.idx(x, y)]);

  // planaltos: manchas de ruído longe das áreas reservadas
  for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 2; x++) {
    let ok = true;
    for (let dy = -2; dy <= 3 && ok; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (!m.isLand(xx, yy) || m.reserved[m.idx(xx, yy)]) { ok = false; break; }
    }
    if (ok && vnoise(x / 5, y / 5, 31) > .67) m.high[m.idx(x, y)] = 1;
  }
  for (let pass = 0; pass < 3; pass++)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!m.isHigh(x, y)) continue;
      if ((!m.isHigh(x - 1, y) && !m.isHigh(x + 1, y)) || (!m.isHigh(x, y - 1) && !m.isHigh(x, y + 1))) m.high[m.idx(x, y)] = 0;
    }
  m.computeCliffs();
  m.rect(0, 0, W - 1, H - 1, (x, y, i) => { if (m.high[i] || m.cliff[i] || m.isCliff(x, y - 1)) m.reserved[i] = 1; });

  // florestas
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = m.idx(x, y);
    if (!m.land[i] || m.reserved[i] || m.block[i] || !m.isLand(x, y + 1) || !m.isLand(x, y - 1)) continue;
    const f = vnoise(x / 4, y / 4, 41);
    if ((f > .6 && hash(x, y, 42) > .3) || hash(x, y, 43) > .97) m.plantTree(x, y, 1 + Math.floor(hash(x, y, 44) * 4));
  }
  // caminho do castelo até cada torre e lugar de acampamento (abre trilhas se preciso)
  const start = { x: HOMES[0].x + 2, y: HOMES[0].y + 3 };   // tudo ligado ao 1º canto = tudo ligado entre si
  for (const p of [...HOMES.slice(1).map(h => ({ x: h.x + 2, y: h.y + 3 })), ...allSites.map(w => ({ x: w.x + 1, y: w.y + w.fh + 1 })), ...towers.map(t => ({ x: t.x, y: t.y + 2 })), ...campSpots.map(s => ({ x: s.x + 1, y: s.y + 3 })), ...crystals.map(c => ({ x: c.x, y: c.y + 1 }))]) {
    for (let tries = 0; tries < 3; tries++) {
      const seen = m.reach(start.x, start.y);
      if (seen[m.idx(p.x, p.y)]) break;
      carve(m, start.x, start.y, p.x, p.y);
    }
  }
  // decoração: ouro e ovelhas espalhados
  for (let k = 0; k < 60; k++) {
    const x = 3 + Math.floor(hash(k, 1, 51) * (W - 6)), y = 3 + Math.floor(hash(k, 2, 51) * (H - 6));
    if (m.walkable(x, y) && !m.reserved[m.idx(x, y)]) { m.layout.gold.push({ x, y, kind: 1 + Math.floor(hash(k, 3, 51) * 6) }); m.block[m.idx(x, y)] = 1; }
  }
  for (let k = 0; k < 64; k++) {
    const x = 3 + Math.floor(hash(k, 1, 61) * (W - 6)), y = 3 + Math.floor(hash(k, 2, 61) * (H - 6));
    if (m.walkable(x, y)) m.layout.sheep.push({ x, y });
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++)
    if (m.isHigh(x, y) && m.isHigh(x, y + 1) && hash(x, y, 71) > .8) m.layout.trees.push({ x, y, kind: 3 + Math.floor(hash(x, y, 72) * 2), deco: true });
  m.decorate(90, .05, .03);
  m.computeCoast();
  for (const a of areas) a.near = [...a.near];
  m.world = { areas, towers, campSpots, crystals, homes: CORNER };
  return m;
}

/** abre uma trilha de 2 tiles de largura entre dois pontos (remove árvores, planaltos e água) */
function carve(m, x0, y0, x1, y1) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  for (let k = 0; k <= steps; k++) {
    const x = Math.round(x0 + (x1 - x0) * k / steps), y = Math.round(y0 + (y1 - y0) * k / steps);
    m.rect(x - 1, y - 1, x + 1, y + 1, (xx, yy, i) => {
      m.land[i] = 1; m.high[i] = 0; m.block[i] = 0;
      if (m.in(xx, yy - 1)) m.high[m.idx(xx, yy - 1)] = 0;
    });
  }
  m.layout.trees = m.layout.trees.filter(t => m.block[m.idx(t.x, t.y)] || t.deco && m.isHigh(t.x, t.y));
  for (const t of m.layout.trees) if (!m.isHigh(t.x, t.y)) m.block[m.idx(t.x, t.y)] = 1;
  m.computeCliffs();
}
return { hash, vnoise, TileMap, VILLAGE_W, genVillage, WORLD_W, WORLD_H, HOMES, HOME, WORLD_SITES, setHomeSlot, genWorld };
})();

/* ===== pathfinding.js ===== */
__m['pathfinding'] = (() => {
// A* em grade com 8 direções (sem cortar quinas) + suavização por linha de visão.
class Heap {
  constructor(score) { this.a = []; this.s = score; }
  get size() { return this.a.length; }
  push(v) { const a = this.a; a.push(v); let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (this.s(a[p]) <= this.s(a[i])) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop();
    if (a.length) { a[0] = last; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.s(a[l]) < this.s(a[m])) m = l;
        if (r < a.length && this.s(a[r]) < this.s(a[m])) m = r;
        if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
    return top; }
}

const DIRS = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];

class Pathfinder {
  /** @param grid objeto com W, H e walkable(x,y) */
  constructor(grid) { this.g = grid; }

  find(sx, sy, tx, ty) {
    const { W, H } = this.g, ok = (x, y) => this.g.walkable(x, y);
    if (!ok(tx, ty)) [tx, ty] = this.nearestWalkable(tx, ty) ?? [tx, ty];
    if (!ok(sx, sy)) [sx, sy] = this.nearestWalkable(sx, sy) ?? [sx, sy];
    if (sx === tx && sy === ty) return [[tx, ty]];
    const N = W * H, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    const f = new Float32Array(N);
    const open = new Heap(i => f[i]);
    const s = sy * W + sx; g[s] = 0; f[s] = h(sx, sy); open.push(s);
    while (open.size) {
      const cur = open.pop(); if (closed[cur]) continue; closed[cur] = 1;
      const cx = cur % W, cy = (cur / W) | 0;
      if (cx === tx && cy === ty) break;
      for (const [dx, dy, c] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (!ok(nx, ny)) continue;
        if (dx && dy && (!ok(cx + dx, cy) || !ok(cx, cy + dy))) continue; // não corta quina
        const ni = ny * W + nx; if (closed[ni]) continue;
        const ng = g[cur] + c;
        if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; f[ni] = ng + h(nx, ny); open.push(ni); }
      }
    }
    const end = ty * W + tx;
    if (from[end] < 0) return null;
    const path = []; for (let i = end; i !== s; i = from[i]) path.push([i % W, (i / W) | 0]);
    path.reverse();
    return this.smooth([[sx, sy], ...path]).slice(1);
  }

  /** remove pontos intermediários quando há linha de visão livre */
  smooth(p) {
    if (p.length < 3) return p;
    const out = [p[0]]; let i = 0;
    while (i < p.length - 1) {
      let j = p.length - 1;
      while (j > i + 1 && !this.lineClear(p[i], p[j])) j--;
      out.push(p[j]); i = j;
    }
    return out;
  }

  lineClear([x0, y0], [x1, y1]) {
    // amostra a linha em passos de 1/4 de tile, checando uma "largura" de unidade
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, x = x0 + (x1 - x0) * t + 0.5, y = y0 + (y1 - y0) * t + 0.5;
      for (const [ox, oy] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]])
        if (!this.g.walkable(Math.floor(x + ox), Math.floor(y + oy))) return false;
    }
    return true;
  }

  nearestWalkable(x, y, maxR = 8) {
    for (let r = 0; r <= maxR; r++) {
      let best = null, bd = Infinity;   // no mesmo anel, o mais perto de verdade (não o primeiro de cima)
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const d = dx * dx + dy * dy;
        if (d < bd && this.g.walkable(x + dx, y + dy)) { bd = d; best = [x + dx, y + dy]; }
      }
      if (best) return best;
    }
    return null;
  }
}
return { Pathfinder };
})();

/* ===== entities.js ===== */
__m['entities'] = (() => {
// Entidades: cenário animado, prédios com vida, unidades com IA de combate, projéteis e efeitos.
const { TILE, unitStats, UNIT_SHEETS } = __m['config'];
const { A } = __m['assets'];
const { Animator, drawFrame } = __m['anim'];
const { hash } = __m['tilemap'];

/** cópia de uma imagem com um filtro aplicado, feita uma vez e guardada (ctx.filter em cada desenho é caro) */
const TINT = new WeakMap();
function tinted(img, filter) {
  if (!img?.width) return img;
  let m = TINT.get(img); if (!m) TINT.set(img, m = {});
  if (!m[filter]) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.filter = filter; g.drawImage(img, 0, 0);
    m[filter] = c;
  }
  return m[filter];
}
const FLASH = new WeakMap();
/** a mesma folha de animação, só que clareada (tropa levando dano) */
function flashSheet(s) {
  if (!s?.img?.width) return s;
  let b = FLASH.get(s);
  if (!b) FLASH.set(s, b = { ...s, img: tinted(s.img, 'brightness(2.2) saturate(.4)') });
  return b;
}

let NEXT_ID = 1;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const tileCenter = (tx, ty) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 + 10 });

class Entity {
  constructor(x, y) { this.id = NEXT_ID++; this.x = x; this.y = y; this.alive = true; this.sortBias = 0; }
  get sortY() { return this.y + this.sortBias; }
  update() {}
  draw() {}
}

/* ---------------- cenário ---------------- */
class Prop extends Entity {
  constructor(sheet, x, y, { offset = 0, flip = false, sortBias = 0 } = {}) {
    super(x, y);
    this.anim = new Animator(sheet, { offset });
    this.flip = flip; this.sortBias = sortBias;
  }
  update(dt) { this.anim.update(dt); }
  draw(ctx) { this.anim.draw(ctx, this.x, this.y, { flip: this.flip }); }
}

class Tree extends Entity {
  constructor(t) {
    const c = tileCenter(t.x, t.y);
    super(c.x, t.y * TILE + 58);
    Object.assign(this, { tx: t.x, ty: t.y, kind: t.kind });
    this.anim = new Animator(A.env['tree' + t.kind], { offset: hash(t.x, t.y, 3) * 2 });
    this.shake = 0; this.flip = hash(t.x, t.y, 4) > .5;
  }
  hit() { this.shake = .25; }
  update(dt) { this.anim.update(dt); this.shake = Math.max(0, this.shake - dt); }
  draw(ctx) {
    const sx = this.shake > 0 ? Math.sin(this.shake * 60) * 3 : 0;
    this.anim.draw(ctx, this.x + sx, this.y, { flip: this.flip });
  }
}

class GoldRock extends Entity {
  constructor(x, y, kind) {
    super(x, y);
    this.kind = kind;
    this.shine = new Animator(A.env['goldhl' + kind], { loop: false });
    this.shine.done = true;
    this.next = 1 + Math.random() * 6;
  }
  hit() { this.shine.play(A.env['goldhl' + this.kind], { loop: false, restart: true }); }
  update(dt) { this.shine.update(dt); if ((this.next -= dt) <= 0) { this.hit(); this.next = 4 + Math.random() * 7; } }
  draw(ctx) {
    if (!this.shine.done) this.shine.draw(ctx, this.x, this.y);
    else drawFrame(ctx, A.env['gold' + this.kind], 0, this.x, this.y);
  }
}

class Sheep extends Entity {
  /** area opcional {x0,y0,x1,y1}: a ovelha não sai dela (cercado da fazenda) */
  constructor(x, y, area = null) {
    super(x, y);
    this.anim = new Animator(A.env.sheep_idle, { offset: Math.random() });
    this.state = 'idle'; this.timer = 1 + Math.random() * 3; this.flip = Math.random() < .5; this.target = null; this.area = area;
  }
  update(dt, world) {
    this.anim.update(dt);
    this.timer -= dt;
    if (this.state === 'move') {
      const dx = this.target.x - this.x, dy = this.target.y - this.y, d = Math.hypot(dx, dy);
      if (d < 4 || this.timer <= 0) { this.state = 'idle'; this.timer = 1.5 + Math.random() * 3; }
      else { this.x += dx / d * 30 * dt; this.y += dy / d * 30 * dt; this.flip = dx < 0; }
    } else if (this.timer <= 0) {
      const r = Math.random();
      if (r < .45) {
        const a = Math.random() * Math.PI * 2, R = this.area ? 40 : 90;
        const t = { x: this.x + Math.cos(a) * R, y: this.y + Math.sin(a) * R * .6 };
        const inside = this.area ? t.x > this.area.x0 && t.x < this.area.x1 && t.y > this.area.y0 && t.y < this.area.y1 : world.walkableAt(t.x, t.y);
        if (inside) { this.state = 'move'; this.target = t; this.timer = 3; }
      } else if (r < .8) { this.state = 'grass'; this.timer = 3; }
      else { this.state = 'idle'; this.timer = 1 + Math.random() * 2; }
    }
    this.anim.play({ idle: A.env.sheep_idle, grass: A.env.sheep_grass, move: A.env.sheep_move }[this.state]);
  }
  draw(ctx) { this.anim.draw(ctx, this.x, this.y, { flip: this.flip }); }
}

/* ---------------- prédios ---------------- */
class Building extends Entity {
  /** def: { x, y (tile), fw, fh, baseY, img, team } */
  constructor(def) {
    super((def.x + def.fw / 2) * TILE, (def.y + def.fh) * TILE);
    Object.assign(this, { team: def.team, tx: def.x, ty: def.y, fw: def.fw, fh: def.fh, img: def.img, baseY: def.baseY });
  }
  get front() { return { x: this.x, y: this.y + TILE * .55 }; }
  drawImg(ctx, img = this.img, alpha = 1, x = this.x) {
    if (!img) return;
    const a = ctx.globalAlpha; ctx.globalAlpha = a * alpha;
    ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(this.y - this.baseY + 6));
    ctx.globalAlpha = a;
  }
  draw(ctx) { this.drawImg(ctx); }
}

/** Prédio com vida (acampamento inimigo). Pega fogo conforme apanha. */
class Castle extends Building {
  constructor(def, hp, radius = 150) {
    super(def);
    this.maxHp = this.hp = hp;
    this.radius = radius;
    const k = radius / 150;
    this.fireSpots = [[-90, -120], [70, -150], [-20, -70], [110, -60], [-120, -40], [20, -190], [-60, -170], [90, -100]]
      .map(([ox, oy], i) => ({ ox: ox * k, oy: oy * Math.max(.6, k), anim: new Animator(A.fx['fire' + (1 + i % 3)], { offset: i * .17 }) }));
    this.hitFlash = 0;
  }
  damage(n) { this.hp = Math.max(0, this.hp - n); this.hitFlash = .1; }
  update(dt) { for (const f of this.fireSpots) f.anim.update(dt); this.hitFlash = Math.max(0, this.hitFlash - dt); }
  draw(ctx) {
    this.drawImg(ctx, this.hitFlash > 0 ? tinted(this.img, 'brightness(1.6)') : this.img);
    const lost = 1 - this.hp / this.maxHp;
    const n = Math.min(this.fireSpots.length, Math.floor(lost * this.fireSpots.length * 1.15));
    for (let i = 0; i < n; i++) { const f = this.fireSpots[i]; f.anim.draw(ctx, this.x + f.ox, this.y + f.oy, { scale: 1.1 }); }
  }
}

/* ---------------- efeitos ---------------- */
class Effect extends Entity {
  constructor(sheet, x, y, { scale = 1, sortBias = 40, alpha = 1 } = {}) {
    super(x, y);
    this.anim = new Animator(sheet, { loop: false });
    this.scale = scale; this.sortBias = sortBias; this.alpha = alpha;
  }
  update(dt) { this.anim.update(dt); if (this.anim.done) this.alive = false; }
  draw(ctx) { this.anim.draw(ctx, this.x, this.y, { scale: this.scale, alpha: this.alpha }); }
}

class FloatText extends Entity {
  constructor(text, x, y, color = '#ffe27a', size = 22) { super(x, y); Object.assign(this, { text, color, size }); this.t = 0; this.sortBias = 600; }
  update(dt) { this.t += dt; this.y -= 28 * dt; if (this.t > 1.3) this.alive = false; }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, 2.6 - this.t * 2);
    ctx.font = `700 ${this.size}px "Fredoka", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d13'; ctx.strokeText(this.text, this.x, this.y);
    ctx.fillStyle = this.color; ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}

class Arrow extends Entity {
  constructor(from, target, team, dmg, src = null) {
    super(from.x, from.y - 56);
    Object.assign(this, { team, dmg, target, src });
    this.sx = this.x; this.sy = this.y;
    this.tx = target.x; this.ty = target.y - 40;
    const d = Math.hypot(this.tx - this.sx, this.ty - this.sy);
    this.dur = Math.max(.35, d / 620); this.t = 0;
    this.arc = Math.min(120, d * .28);
    this.angle = 0; this.sortBias = 300; this.stuck = 0;
  }
  update(dt, world) {
    if (this.stuck) { if ((this.stuck -= dt) <= 0) this.alive = false; return; }
    if (this.target.alive && this.t < this.dur * .7) { this.tx = this.target.x; this.ty = this.target.y - 40; }
    this.t += dt;
    const k = Math.min(1, this.t / this.dur);
    const px = this.x, py = this.y;
    this.x = this.sx + (this.tx - this.sx) * k;
    this.y = this.sy + (this.ty - this.sy) * k - Math.sin(k * Math.PI) * this.arc;
    this.angle = Math.atan2(this.y - py, this.x - px);
    if (k >= 1) {
      const near = this.target instanceof Castle ? Math.abs(this.target.x - this.tx) < this.target.radius : dist(this.target, { x: this.tx, y: this.ty + 40 }) < 40;
      if (this.target.alive && near) { world.damage(this.target, this.dmg, this.src, 'arrow'); this.alive = false; }
      else if (!world.landAt(this.x, this.y + 40)) { world.effect('splash', this.x, this.y + 40, { scale: .6 }); this.alive = false; }
      else { this.stuck = 1.2; this.y += 36; }
    }
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y); ctx.rotate(this.angle);
    if (this.stuck) ctx.globalAlpha = Math.min(1, this.stuck * 2);
    const own = this.src?.stats?.arrowImg && A.fx[this.src.stats.arrowImg];   // flecha própria (Arqueira Sombria)
    if (own) ctx.drawImage(own, -own.width / 2, -own.height / 2); else ctx.drawImage(A.fx['arrow_' + this.team], -32, -32);
    ctx.restore();
  }
}

/* ---------------- raio mágico do Mago ----------------
   Voa reto até o alvo; no impacto dá o dano, faz o efeito e atinge (50%) os inimigos a "splash" px. */
class MagicBolt extends Entity {
  constructor(from, target, dmg, splash) {
    super(from.x + (from.flip ? -34 : 34), from.y - 52);
    Object.assign(this, { target, dmg, splash, src: from });
    this.sortBias = 300; this.speed = 520; this.angle = 0; this.t = 0;
  }
  update(dt, world) {
    const t = this.target; this.t += dt;
    const ty = t instanceof Castle ? t.y - 70 : t.y - 40;
    const dx = t.x - this.x, dy = ty - this.y, d = Math.hypot(dx, dy);
    this.angle = Math.atan2(dy, dx);
    if (!t.alive || this.t > 3) { world.effect('magic_hit', this.x, this.y, { scale: .8, sortBias: 300 }); this.alive = false; return; }
    if (d < 20) { this.hit(world, t); this.alive = false; return; }
    const step = Math.min(d, this.speed * dt);
    this.x += dx / d * step; this.y += dy / d * step;
  }
  hit(world, t) {
    world.damage(t, this.dmg, this.src, 'magic');
    world.effect('magic_hit', this.x, this.y, { scale: 1.6, sortBias: 300 });
    if (this.splash) for (const o of world.units) {   // área: 50% do dano (+ Fogo Arcano)
      if (o === t || !o.alive || !world.isEnemy(this.src, o)) continue;
      if (Math.hypot(o.x - t.x, o.y - t.y) <= this.splash) world.damage(o, Math.round(this.dmg * (this.src.stats?.splashK ?? .5)), this.src, 'magic');
    }
  }
  draw(ctx) {
    const img = A.fx[this.src.stats?.boltImg] ?? A.fx.magic_bolt; if (!img) return;   // boltImg: projétil próprio (bola de fogo da Maga)
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.angle);
    if (this.src.stats?.bolt) ctx.filter = this.src.stats.bolt;   // ex.: fogo do Goblin Incendiário
    ctx.drawImage(img, -img.width / 2 - 10, -img.height / 2);
    ctx.restore();
  }
}

/** anel colorido no pé: mostra de qual jogador é a tropa */
function teamRing(ctx, x, y, color, s = 1) {
  ctx.save(); ctx.globalAlpha = .6; ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 2, 24 * s, 8 * s, 0, 0, 7); ctx.stroke(); ctx.restore();
}
/* ---------------- unidades ----------------
   O "mundo" que a unidade recebe precisa ter: pf, toTile, walkableAt, landAt,
   nearestEnemy, mostInjuredAlly, siegeTarget, rallyPoint, damage, heal, effect, add */
class Unit extends Entity {
  constructor(team, type, x, y, level = 1, bonus = null) {
    super(x, y);
    this.team = team; this.type = type; this.level = level;
    this.stats = unitStats(type, level, bonus);   // bonus = árvore de habilidades (só tropas do jogador)
    this.scale = UNIT_SHEETS[type]?.scale ?? 1;   // ex.: Cavaleiro de Aço é 20% maior
    this.hp = this.maxHp = this.stats.hp;
    this.sheets = A.units[team]?.[type] ?? A.units.blue[type];   // Cavaleiro/Mago/Herói só têm arte azul
    this.anim = new Animator(this.sheets.idle, { offset: Math.random() });
    this.flip = team !== 'blue';
    this.path = []; this.goal = null; this.repath = 0;
    this.state = 'idle'; this.target = null; this.cool = Math.random() * .5; this.think = Math.random() * .3;
    this.flash = 0; this.attackSwap = false;
  }

  get isMilitary() { return this.type !== 'pawn'; }
  get radius() { return this.stats.boss ? 36 : this.type === 'hero' ? 26 : this.type === 'lancer' ? 22 : 18; }

  /* ---- movimento ---- */
  moveTo(world, x, y) {
    const st = world.toTile(this.x, this.y), gt = world.toTile(x, y);
    const p = world.pf.find(st.x, st.y, gt.x, gt.y);
    if (!p) { this.path = []; this.goal = null; return false; }
    this.path = p.map(([tx, ty]) => tileCenter(tx, ty));
    if (world.walkableAt(x, y) && this.path.length) this.path[this.path.length - 1] = { x, y };
    this.goal = { x, y };
    return true;
  }
  stop() { this.path = []; this.goal = null; }
  get moving() { return this.path.length > 0; }

  steer(dt, speed = this.stats.speed) {
    if (!this.path.length) { this.stuckT = 0; return false; }
    this.stuckT = (this.stuckT ?? 0) + dt;
    if (this.stuckT > 1.2) {
      const moved = Math.hypot(this.x - (this.lx ?? 0), this.y - (this.ly ?? 0));
      this.lx = this.x; this.ly = this.y; this.stuckT = 0;
      if (moved < 10) { this.path.shift(); if (!this.path.length) return false; }
    }
    const wp = this.path[0];
    const dx = wp.x - this.x, dy = wp.y - this.y, d = Math.hypot(dx, dy);
    const step = speed * dt;
    if (d <= Math.max(6, step)) { this.x = wp.x; this.y = wp.y; this.path.shift(); return this.path.length > 0; }
    this.x += dx / d * step; this.y += dy / d * step;
    if (Math.abs(dx) > 2) this.flip = dx < 0;
    return true;
  }
  face(t) { if (Math.abs(t.x - this.x) > 4) this.flip = t.x < this.x; }

  update(dt, world) {
    this.anim.update(dt);
    this.flash = Math.max(0, this.flash - dt);
    this.cool -= dt; this.think -= dt; this.repath -= dt;
    if (this.dash) { this.anim.play(this.sheets.run); return; }   // Carga Perfurante: o mundo move o herói
    if (this.isMilitary) this.updateMilitary(dt, world);
  }

  /* ---- IA de combate ---- */
  updateMilitary(dt, world) {
    const S = this.sheets, st = this.stats;
    const attacking = this.state === 'attack' && !this.anim.done;

    // ordem do jogador (RTS) de mover: vai até o ponto sem parar para brigar e depois segura a posição
    if (this.order?.kind === 'move' && !attacking) {
      const o = this.order;
      if (Math.hypot(o.x - this.x, o.y - this.y) < 24 || (o.t = (o.t ?? 0) + dt) > 40) { this.order = null; this.hold = { x: o.x, y: o.y }; this.stop(); }
      else {
        if (!this.moving || this.repath <= 0) { this.repath = 1; this.moveTo(world, o.x, o.y); }
        this.state = 'march'; this.target = null; this.anim.play(S.run);
        if (!this.steer(dt, st.speed * (this.speedMul ?? 1))) { this.order = null; this.hold = { x: this.x, y: this.y }; }
        return;
      }
    }
    if (this.think <= 0 && !attacking) {
      this.think = .35 + Math.random() * .15;
      const now = world.state?.now ?? 0;
      if (this.taunt?.by.alive && this.taunt.until > now) this.target = this.taunt.by;                     // Desafio do Campeão
      else if (this.order?.kind === 'attack' && this.order.target.alive) this.target = this.order.target;  // ordem de ataque (RTS)
      else {
        if (this.order?.kind === 'attack') { this.order = null; this.hold = { x: this.x, y: this.y }; }
        if (st.role === 'healer') this.target = world.mostInjuredAlly(this, st.sight) ?? null;
        else this.target = world.nearestEnemy(this, st.sight) ?? world.siegeTarget(this);
      }
    }
    if (this.target && !this.target.alive) this.target = null;
    if (this.target instanceof Unit && this.target.team === this.team && this.target.hp >= this.target.maxHp) this.target = null;

    if (this.state === 'attack') {
      const hitF = this.type === 'lancer' ? 1 : st.hit;
      if (this.anim.entered(hitF) && this.target) this.strike(world);
      if (this.anim.done) { this.state = 'idle'; this.anim.play(S.idle); }
      return;
    }

    if (this.target) {
      this.state = 'fight';
      const reach = st.range + (this.target.radius ?? 18);
      if (dist(this, this.target) > reach) {
        if (this.repath <= 0 || !this.moving) {
          this.repath = .6;
          const tgt = this.target instanceof Castle ? this.target.front : this.target;
          this.moveTo(world, tgt.x, tgt.y);
        }
        this.anim.play(S.run);
        this.steer(dt);
        if (dist(this, this.target) <= reach) this.stop();
      } else {
        this.stop(); this.face(this.target);
        if (this.cool <= 0) this.startAttack();
        else this.anim.play(S.idle);
      }
      return;
    }

    // sem alvo: vai para o ponto de reunião que o mundo indicar
    this.state = 'march';
    const dest = world.rallyPoint(this);
    if (dest && Math.hypot(dest.x - this.x, dest.y - this.y) > 30) {
      if (this.repath <= 0 || !this.moving) { this.repath = 1.2; this.moveTo(world, dest.x, dest.y); }
      this.anim.play(S.run);
      if (!this.steer(dt, this.stats.speed * (this.speedMul ?? 1))) this.anim.play(S.idle);   // speedMul: marcha longa
    } else {
      this.state = 'idle';
      this.stop();
      this.anim.play(this.guardPose && S.guard ? S.guard : S.idle);
    }
  }

  startAttack() {
    const S = this.sheets;
    this.state = 'attack'; this.cool = this.stats.cd;
    let sheet = S.attack;
    if (this.type === 'warrior') { this.attackSwap = !this.attackSwap; sheet = this.attackSwap ? S.attack : S.attack2; }
    if (this.type === 'lancer') {
      const dx = this.target.x - this.x, dy = this.target.y - this.y;
      const a = Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI;
      sheet = a < -60 ? S.attack_u : a < -20 ? S.attack_ur : a < 20 ? S.attack_r : a < 60 ? S.attack_dr : S.attack_d;
    }
    this.anim.play(sheet, { loop: false, restart: true });
  }

  strike(world) {
    const t = this.target, st = this.stats;
    if (st.role === 'healer') {
      if (t.alive) { world.heal(t, st.heal); world.effect('heal_' + this.team, t.x, t.y, { sortBias: 30 }); }
    } else if (st.role === 'ranged') {
      world.add(new Arrow(this, t, this.team, st.dmg, this));
    } else if (st.role === 'magic') {
      world.add(new MagicBolt(this, t, st.dmg, st.splash ?? 0));
    } else if (dist(this, t) <= st.range + (t.radius ?? 18) + 24) {
      world.damage(t, st.dmg + Math.round((Math.random() - .5) * 6), this);
      if (st.cleave) for (const o of world.units)   // espadão do chefe: quem está perto do alvo leva 60%
        if (o !== t && o.alive && world.isEnemy(this, o) && Math.hypot(o.x - t.x, o.y - t.y) <= st.cleave) world.damage(o, Math.round(st.dmg * .6), this);
    }
  }

  draw(ctx) {
    if (this.hidden) return;
    if (this.ring) teamRing(ctx, this.x, this.y, this.ring, this.scale);
    drawFrame(ctx, this.flash > 0 ? flashSheet(this.anim.sheet) : this.anim.sheet, this.anim.frame, this.x, this.y, { flip: this.flip, alpha: this.fade ?? 1, scale: this.scale });
  }
}
return { tinted, dist, tileCenter, Entity, Prop, Tree, GoldRock, Sheep, Building, Castle, Effect, FloatText, Arrow, MagicBolt, teamRing, Unit };
})();

/* ===== render.js ===== */
__m['render'] = (() => {
// Câmera e desenho em camadas, comum às duas cenas (vila e mundo):
// água → pedras/pato → espuma → terreno → camada "abaixo" da cena → entidades por Y → camada "acima" → nuvens.
const { TILE } = __m['config'];
const { A } = __m['assets'];
const { drawFrame } = __m['anim'];
const { gpu } = __m['gpu'];

/** quanto a câmera pode passar da borda do mapa, em fração de meia tela (0,6 = 30% da largura visível) */
const OVERSCROLL = { x: .6, y: .5 };

class Camera {
  constructor(scene) {
    this.scene = scene;
    this.x = scene.width / 2; this.y = scene.height / 2;
    this.zoom = 0.8; this.vw = 1; this.vh = 1;
    this.fly = null;
  }
  resize(w, h) {
    this.vw = w; this.vh = h;
    // o mundo afasta até caber inteiro na tela (vista estratégica); a vila fica no limite de sempre
    this.minZoom = this.scene.isStrategic ? Math.min(w / this.scene.width, h / this.scene.height) * .92 : Math.max(w / this.scene.width, h / this.scene.height, .35);
    this.setZoom(this.zoom);
  }
  setZoom(z, ax = this.vw / 2, ay = this.vh / 2) {
    const before = this.toWorld(ax, ay);
    this.zoom = Math.min(2.2, Math.max(this.minZoom ?? .35, z));
    const after = this.toWorld(ax, ay);
    this.x += before.x - after.x; this.y += before.y - after.y;
    this.clamp();
  }
  clamp() {
    const hw = this.vw / 2 / this.zoom, hh = this.vh / 2 / this.zoom;
    // folga além da borda (mostra mar): dá para tirar das beiradas o que fica atrás dos painéis
    // zoom afastado (vista estratégica): mais folga, e dá para arrastar um pouco mesmo quando o mapa inteiro cabe na tela
    const far = this.scene.isStrategic?.(this), mx = hw * (OVERSCROLL.x + (far ? .15 : 0)), my = hh * (OVERSCROLL.y + (far ? .25 : 0));
    const fit = (c, h, m, size) => { let lo = h - m, hi = size - h + m; if (lo > hi) { lo = size / 2 - h * .3; hi = size / 2 + h * .3; } return Math.min(hi, Math.max(lo, c)); };
    this.x = fit(this.x, hw, mx, this.scene.width);
    this.y = fit(this.y, hh, my, this.scene.height);
  }
  /** desliza suavemente até um ponto */
  flyTo(x, y, dur = .6) { this.fly = { x0: this.x, y0: this.y, x1: x, y1: y, t: 0, dur }; }
  update(dt) {
    if (!this.fly) return;
    const f = this.fly; f.t += dt;
    const k = Math.min(1, f.t / f.dur), e = 1 - (1 - k) ** 3;
    this.x = f.x0 + (f.x1 - f.x0) * e; this.y = f.y0 + (f.y1 - f.y0) * e;
    this.clamp();
    if (k >= 1) this.fly = null;
  }
  toWorld(sx, sy) { return { x: (sx - this.vw / 2) / this.zoom + this.x, y: (sy - this.vh / 2) / this.zoom + this.y }; }
  toScreen(wx, wy) { return { x: (wx - this.x) * this.zoom + this.vw / 2, y: (wy - this.y) * this.zoom + this.vh / 2 }; }
  get view() { const hw = this.vw / 2 / this.zoom, hh = this.vh / 2 / this.zoom; return { x0: this.x - hw, y0: this.y - hh, x1: this.x + hw, y1: this.y + hh }; }
}

class Renderer {
  constructor(canvas) {
    // opaco: cada quadro pinta a tela toda, então o navegador não precisa misturar o canvas com a página (mais leve na GPU)
    this.c = canvas; this.ctx = canvas.getContext('2d', { alpha: false });
    this.waterPattern = null;
    this.dpr = 1;
  }

  resize(cams) {
    // telas de alta densidade (2x, 3x) desenhavam 4–9x mais pixels: a arte é pixelada, então 1 basta e fica bem mais leve
    const dpr = 1;
    const w = this.c.clientWidth, h = this.c.clientHeight;
    this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr);
    this.dpr = dpr;
    for (const cam of cams) cam.resize(w, h);
  }

  /** nuvens próprias de cada cena */
  cloudsFor(scene) {
    const n = Math.round(scene.width / 700);
    return scene._clouds ??= Array.from({ length: n }, (_, i) => ({
      img: A.env['cloud' + (1 + i % 8)], x: Math.random() * scene.width, y: 40 + (i / n) * scene.height + Math.random() * 100,
      v: 6 + Math.random() * 8, a: .45 + Math.random() * .25,
    }));
  }

  draw(scene, cam, dt, t) {
    const { ctx } = this;
    const z = cam.zoom * this.dpr;
    this.waterPattern ??= ctx.createPattern(A.env.water, 'repeat');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#47a9b0'; ctx.fillRect(0, 0, this.c.width, this.c.height);
    ctx.setTransform(z, 0, 0, z, (cam.vw / 2 - cam.x * cam.zoom) * this.dpr, (cam.vh / 2 - cam.y * cam.zoom) * this.dpr);
    ctx.imageSmoothingEnabled = false;
    const v = cam.view, strat = scene.isStrategic?.(cam);
    // água: na GPU (animada, com espuma) ou a textura de sempre se a GPU estiver desligada/falhar
    let gw = false;
    if (!strat && gpu.on) try { gpu.water(scene, cam, this.c.width, this.c.height); this.blitGpu(); gw = true; } catch (e) { gpu.fail(e); }
    if (!gw) { ctx.fillStyle = this.waterPattern; ctx.fillRect(v.x0 - 64, v.y0 - 64, v.x1 - v.x0 + 128, v.y1 - v.y0 + 128); }
    if (strat) {   // mapa político: só o terreno + territórios, torres e rótulos (sem desenhar milhares de entidades)
      if (scene.stratBase) {   // fundo pronto: só refaz quando a câmera mexe ou um território muda de dono
        const bg = this.stratBg(scene, cam), sx = Math.round(bg.m + (cam.x - bg.cx) * cam.zoom * this.dpr), sy = Math.round(bg.m2 + (cam.y - bg.cy) * cam.zoom * this.dpr);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg.c, sx, sy, this.c.width, this.c.height, 0, 0, this.c.width, this.c.height);
        ctx.setTransform(z, 0, 0, z, (cam.vw / 2 - cam.x * cam.zoom) * this.dpr, (cam.vh / 2 - cam.y * cam.zoom) * this.dpr);
      } else {
        ctx.imageSmoothingEnabled = true;
        if (scene.overview) ctx.drawImage(scene.overview, 0, 0, scene.width, scene.height); else this.drawGround(scene, v);
      }
      scene.drawStrategic(ctx, cam, t);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      scene.drawScreen?.(ctx, cam);
      return;
    }

    for (const r of scene.water) if (this.visible(cam, r, 64)) r.draw(ctx);
    scene.duck?.draw(ctx);

    const foam = A.env.foam;
    if (!gw) for (const [x, y, off] of scene.map.coast) {
      const px = x * TILE + 32, py = y * TILE + 32;
      if (px < v.x0 - 128 || px > v.x1 + 128 || py < v.y0 - 128 || py > v.y1 + 128) continue;
      drawFrame(ctx, foam, Math.floor(t * foam.fps) + off, px, py);
    }
    this.drawGround(scene, v, z);

    scene.drawUnder?.(ctx, t, dt, cam);

    const list = scene.entities.filter(e => this.visible(cam, e, 280)).sort((a, b) => a.sortY - b.sortY);
    for (const e of list) e.draw(ctx, t);

    // barras de vida e nível das unidades
    for (const u of scene.units) {
      if (!u.alive || u.hidden || !this.visible(cam, u, 120) || u.type === 'pawn' || (u.fade ?? 1) < 1) continue;
      const y = u.y - (u.type === 'lancer' ? 112 : 92);
      if (!u.hideBar && (u.hp < u.maxHp || scene.alwaysBars)) this.hpBar(ctx, u.x, y, 44, u.hp / u.maxHp, u.team);
      if (u.level > 1) this.levelPips(ctx, u.x, u.hideBar ? y + 6 : y - 9, u.level);
    }

    // por cima das unidades: partículas e chuva (GPU)
    if (gpu.on) try { if (gpu.overlay(scene, cam, this.c.width, this.c.height)) this.blitGpu(); } catch (e) { gpu.fail(e); }

    scene.drawOver?.(ctx, t, dt, cam);

    for (const cl of this.cloudsFor(scene)) {
      cl.x += cl.v * dt;
      if (cl.x > scene.width + 300) cl.x = -600;
      if (cl.x > v.x1 || cl.y > v.y1 || cl.x + cl.img.width < v.x0 || cl.y + cl.img.height < v.y0) continue;
      ctx.globalAlpha = cl.a; ctx.drawImage(cl.img, cl.x, cl.y); ctx.globalAlpha = 1;
    }
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    scene.drawScreen?.(ctx, cam);
  }

  /** fundo da vista estratégica (água + terreno + territórios) do tamanho da tela, refeito só quando muda */
  stratBg(scene, cam) {
    // imagem com meia tela de margem em volta: arrastar só desloca o recorte · refaz ao sair da margem, no zoom ou se um território muda
    const base = scene.stratBase(), o = this._sbg ??= { c: document.createElement('canvas') }, c = o.c;
    const W = this.c.width, H = this.c.height, m = Math.round(W / 2), m2 = Math.round(H / 2), z = cam.zoom * this.dpr;
    const dx = (cam.x - o.cx) * z, dy = (cam.y - o.cy) * z;
    if (o.key === `${cam.zoom}|${W}|${H}|${scene.stratKey}` && Math.abs(dx) < m - 2 && Math.abs(dy) < m2 - 2) return o;
    o.key = `${cam.zoom}|${W}|${H}|${scene.stratKey}`; o.cx = cam.x; o.cy = cam.y; o.m = m; o.m2 = m2;
    if (c.width !== W + 2 * m || c.height !== H + 2 * m2) { c.width = W + 2 * m; c.height = H + 2 * m2; }
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#47a9b0'; g.fillRect(0, 0, c.width, c.height);
    g.setTransform(z, 0, 0, z, c.width / 2 - cam.x * z, c.height / 2 - cam.y * z);
    const hw = c.width / 2 / z, hh = c.height / 2 / z;
    g.imageSmoothingEnabled = false;
    this.sbgWater ??= g.createPattern(A.env.water, 'repeat');
    g.fillStyle = this.sbgWater; g.fillRect(cam.x - hw - 64, cam.y - hh - 64, hw * 2 + 128, hh * 2 + 128);
    g.imageSmoothingEnabled = true; g.drawImage(base, 0, 0, scene.width, scene.height);
    return o;
  }
  /** copia o que a GPU desenhou para o canvas do jogo (cópia de GPU para GPU) */
  blitGpu() {
    const ctx = this.ctx;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(gpu.canvas, 0, 0);
    ctx.restore();
  }
  /** terreno: imagem única (vila) ou só os pedaços visíveis (mundo grande) */
  drawGround(scene, v, z = 1) {
    const ctx = this.ctx;
    if (!scene.groundChunks) { ctx.drawImage(scene.ground, 0, 0); return; }
    const low = z < .62;   // afastado: cópia com metade do tamanho (a tela mostra menos de 1 pixel por pixel da arte mesmo)
    if (low) ctx.imageSmoothingEnabled = true;
    for (const k of scene.groundChunks) {
      const w = k.w ??= k.c.width, h = k.h ??= k.c.height;
      if (!(k.x < v.x1 && k.x + w > v.x0 && k.y < v.y1 && k.y + h > v.y0)) continue;
      if (low) ctx.drawImage(k.low ??= half(k.c), k.x, k.y, w, h); else ctx.drawImage(k.c, k.x, k.y);
    }
    if (low) ctx.imageSmoothingEnabled = false;
  }
  visible(cam, e, pad) { const v = cam.view; return e.x > v.x0 - pad && e.x < v.x1 + pad && e.y > v.y0 - pad && e.y < v.y1 + pad * 1.6; }

  hpBar(ctx, x, y, w, k, team, h = 7) {
    x = Math.round(x - w / 2); y = Math.round(y);
    ctx.fillStyle = '#2b1d13'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = k > .5 ? (team === 'blue' ? '#5ec8ff' : '#ff6b6b') : k > .25 ? '#ffc24a' : '#ff4a3a';
    ctx.fillRect(x, y, Math.max(0, w * k), h);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, y, Math.max(0, w * k), 2);
  }
  /** losangos dourados indicando o nível 2/3 da tropa */
  levelPips(ctx, x, y, n) {
    for (let i = 0; i < n; i++) {
      const px = Math.round(x + (i - (n - 1) / 2) * 9);
      ctx.fillStyle = '#2b1d13';
      ctx.beginPath(); ctx.moveTo(px, y - 5); ctx.lineTo(px + 5, y); ctx.lineTo(px, y + 5); ctx.lineTo(px - 5, y); ctx.fill();
      ctx.fillStyle = '#ffd84a';
      ctx.beginPath(); ctx.moveTo(px, y - 3); ctx.lineTo(px + 3, y); ctx.lineTo(px, y + 3); ctx.lineTo(px - 3, y); ctx.fill();
    }
  }
}

/** cópia com metade do tamanho de um pedaço do chão (feita uma vez, na primeira vez que aparece afastado) */
function half(src) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(src.width / 2); c.height = Math.ceil(src.height / 2);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

/** pílula de texto no mundo (rótulos, cronômetros) · cada texto vira uma imagem pronta (texto é o desenho mais caro do canvas) */
const PILLS = new Map();
function pill(ctx, text, x, y, { bg = 'rgba(43,29,19,.88)', fg = '#fff3dc', size = 15, pad = 7, border = null } = {}) {
  const tr = ctx.getTransform(), S = Math.hypot(tr.a, tr.b) > 1.15 ? 2 : 1;   // perto: guarda em 2x para não borrar
  const key = `${text}|${bg}|${fg}|${size}|${pad}|${border}|${S}|${document.fonts?.status}`;
  let e = PILLS.get(key);
  if (!e) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = `700 ${size}px "Fredoka", system-ui, sans-serif`;
    const w = Math.ceil(g.measureText(text).width) + pad * 2, h = size + 8, m = 2;
    c.width = (w + m * 2) * S; c.height = (h + m * 2) * S;
    g.scale(S, S); g.font = `700 ${size}px "Fredoka", system-ui, sans-serif`;
    g.fillStyle = bg; g.beginPath(); g.roundRect(m, m, w, h, 6); g.fill();
    if (border) { g.strokeStyle = border; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, m + w / 2, m + h / 2 + 1);
    e = { c, w, h, m };
    if (PILLS.size > 400) PILLS.delete(PILLS.keys().next().value);   // cronômetros geram textos novos: guarda só os recentes
  } else PILLS.delete(key);
  PILLS.set(key, e);
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(e.c, Math.round(x - e.w / 2) - e.m, Math.round(y - e.h / 2) - e.m, e.w + e.m * 2, e.h + e.m * 2);
  ctx.imageSmoothingEnabled = sm;
  return e.w;
}
return { Camera, Renderer, pill };
})();

/* ===== village.js ===== */
__m['village'] = (() => {
// Cena da VILA: prédios do jogador (com obra animada), geradores com trabalhadores,
// construtores, tropas na praça, bolhas de coleta e o modo de posicionar prédios.
const { TILE, BUILDINGS, RES_ICON, RES_COLOR, RES_NAME, RECIPES, PLAYER, HEROES, SHOW_TROOPS_IN_VILLAGE } = __m['config'];
const { A } = __m['assets'];
const { Animator, drawFrame } = __m['anim'];
const { genVillage } = __m['tilemap'];
const { Pathfinder } = __m['pathfinding'];
const { Entity, Prop, Tree, GoldRock, Sheep, Unit, Effect, FloatText, Building, tileCenter } = __m['entities'];
const { pill } = __m['render'];
const { fx } = __m['gpu'];

/* =====================================================================
   Prédio da vila — desenho composto + obra (andaime, revelação de baixo p/ cima)
   ===================================================================== */
class VBuilding extends Building {
  constructor(rec, scene) {
    const def = BUILDINGS[rec.type];
    const art = (def.files && A.art[rec.type + Math.max(1, rec.level)]) || A.art[rec.type];   // arte própria (ou a do nível): a base fica a 6% do fundo da imagem
    super({ x: rec.tx, y: rec.ty, fw: def.fw, fh: def.fh, baseY: art ? Math.round(art.height * .94) : def.baseY, team: PLAYER,
      img: art ?? (def.img ? A.buildings[def.color ?? PLAYER][def.img] : null) });
    this.rec = rec; this.def = def; this.scene = scene; this.artLv = Math.max(1, rec.level);
    this.dustT = 0; this.bump = 0;
    this.fx = []; this.smokeT = 0; this.sparkT = 0;   // Ferraria: fumaça e faíscas quando está trabalhando
    this.parts();
  }
  /** monta trabalhadores/cenário próprios de cada tipo */
  parts() {
    const { tx, ty } = this, P = A.units[PLAYER].pawn, T = this.rec.type;
    this.extra = [];
    if (T === 'lumber') {
      this.tree = new Tree({ x: tx + 2, y: ty, kind: 3 });
      this.tree.x = (tx + 2.55) * TILE; this.tree.y = ty * TILE + 74;
      this.worker = { anim: new Animator(P.chop), x: this.tree.x - 50, y: this.tree.y + 16, flip: false };
      this.houseX = (tx + 1) * TILE;
    } else if (T === 'mine') {
      this.rock = new GoldRock((tx + 1) * TILE - 6, (ty + 1) * TILE + 44, 6);
      this.rock2 = new GoldRock((tx + .45) * TILE, (ty + 1.6) * TILE + 30, 2);
      this.worker = { anim: new Animator(P.mine), x: this.rock.x + 58, y: this.rock.y + 18, flip: true };
    } else if (T === 'farm') {
      this.houseX = (tx + 1) * TILE;
      this.pen = { x0: (tx + 2.15) * TILE, x1: (tx + 2.95) * TILE, y0: ty * TILE + 58, y1: (ty + 2) * TILE - 8 };
      this.sheep = [0, 1, 2].map(i => new Sheep(this.pen.x0 + 10 + i * 18, this.pen.y0 + 30 + i * 26, this.pen));
      this.worker = { anim: new Animator(P.idle_meat), x: (tx + 1.95) * TILE, y: (ty + 2) * TILE + 4, flip: true, t: 0 };
    }
  }
  get k() { const b = this.rec.build; return !b ? 1 : b.wait ? 0 : Math.min(1, (this.scene.state.now - b.start) / (b.end - b.start)); }
  get top() { return this.y - (this.baseY || this.def.baseY || 150) + 10; }
  /** prédio com arte por nível (Castelo): troca a imagem quando o nível muda */
  syncArt() {
    const lv = Math.max(1, this.rec.level), art = this.def.files && A.art[this.rec.type + lv];
    if (!art || this.artLv === lv) return;
    this.artLv = lv; this.img = art; this.baseY = Math.round(art.height * .94);
  }
  get bubblePos() { return { x: this.x, y: this.top - 26 }; }

  update(dt, scene) {
    this.bump = Math.max(0, this.bump - dt);
    this.syncArt();
    const working = this.rec.level > 0;
    if (this.worker && working) {
      const w = this.worker;
      w.anim.update(dt);
      if (this.rec.type === 'lumber' && w.anim.entered(3)) { this.tree.hit(); fx('leaf', this.tree.x, this.tree.y - 90); }
      if (this.rec.type === 'mine' && w.anim.entered(3)) { fx('chip', this.rock.x, this.rock.y - 30, .6); if (Math.random() < .35) this.rock.hit(); }
      if (this.rec.type === 'farm') { // pastor vai e volta entre a casa e o cercado
        w.t += dt;
        const ph = (w.t % 8) / 8, P = A.units[PLAYER].pawn;
        const a = (this.tx + 1.95) * TILE, b = (this.tx + 1.35) * TILE;
        if (ph < .35) { w.anim.play(P.idle_meat); w.x = a; w.flip = true; }
        else if (ph < .5) { w.anim.play(P.run_meat); w.x = a + (b - a) * (ph - .35) / .15; w.flip = true; }
        else if (ph < .8) { w.anim.play(P.idle); w.x = b; w.flip = false; }
        else { w.anim.play(P.run); w.x = b + (a - b) * (ph - .8) / .2; w.flip = false; }
      }
    }
    this.tree?.update(dt);
    this.rock?.update(dt); this.rock2?.update(dt);
    if (this.sheep) {
      const n = 1 + Math.max(1, this.rec.level);
      for (const s of this.sheep.slice(0, n)) s.update(dt, scene);
    }
    if (this.def.forge) this.updateForge(dt);
    // poeira da obra
    if (this.rec.build && (this.dustT -= dt) <= 0) {
      this.dustT = .35 + Math.random() * .35;
      scene.effect('dust1', this.tx * TILE + Math.random() * this.fw * TILE, this.y - Math.random() * 30, { scale: .9 + Math.random() * .5, sortBias: 10 });
    }
  }

  /** Ferraria trabalhando (oficina ou treino): fumaça da chaminé e faíscas na porta */
  get forging() { const r = this.rec; return r.level > 0 && !r.build && (!!r.craft || !!r.train); }
  updateForge(dt) {
    const ox = this.x - 64, oy = this.y - this.baseY + 6;   // canto da imagem House1 (128×192)
    if (this.forging) {
      if ((this.smokeT -= dt) <= 0) {
        this.smokeT = .14 + Math.random() * .12;
        this.fx.push({ k: 'smoke', x: ox + 95 + (Math.random() - .5) * 4, y: oy + 22, vx: 8 + Math.random() * 8, vy: -26 - Math.random() * 10, t: 0, life: 2.2 + Math.random() * .8, r: 4 + Math.random() * 2 });
      }
      if ((this.sparkT -= dt) <= 0) {
        this.sparkT = .08 + Math.random() * .25;
        const n = 1 + (Math.random() * 3 | 0);
        for (let i = 0; i < n; i++) this.fx.push({ k: 'spark', x: ox + 64 + (Math.random() - .5) * 16, y: oy + 150, vx: (Math.random() - .5) * 90, vy: -70 - Math.random() * 70, t: 0, life: .45 + Math.random() * .35 });
      }
    }
    for (const p of this.fx) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 'spark') p.vy += 260 * dt; else { p.vx *= 1 - .3 * dt; p.r += 9 * dt; }
    }
    this.fx = this.fx.filter(p => p.t < p.life);
  }
  /** chaminé de pedra (sempre) + brilho da forja na porta e partículas (só trabalhando) */
  drawForge(ctx, t) {
    const ox = Math.round(this.x - 64), oy = Math.round(this.y - this.baseY + 6);
    ctx.fillStyle = '#1b2130'; ctx.fillRect(ox + 88, oy + 20, 15, 30);
    ctx.fillStyle = '#5d6577'; ctx.fillRect(ox + 90, oy + 26, 11, 22);
    ctx.fillStyle = '#7b8496'; ctx.fillRect(ox + 90, oy + 26, 11, 3); ctx.fillRect(ox + 90, oy + 35, 5, 2); ctx.fillRect(ox + 96, oy + 41, 5, 2);
    ctx.fillStyle = '#2a3142'; ctx.fillRect(ox + 86, oy + 18, 19, 6);
    if (!this.forging) return;
    const fl = .55 + Math.sin(t * 11) * .15 + Math.sin(t * 23) * .1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // porta acesa (forno lá dentro) + clarão no chão
    ctx.fillStyle = `rgba(255,120,30,${.75 * fl})`;
    ctx.beginPath(); ctx.moveTo(ox + 53, oy + 160); ctx.lineTo(ox + 53, oy + 138); ctx.quadraticCurveTo(ox + 64, oy + 122, ox + 75, oy + 138); ctx.lineTo(ox + 75, oy + 160); ctx.fill();
    const g = ctx.createRadialGradient(ox + 64, oy + 158, 4, ox + 64, oy + 158, 70);
    g.addColorStop(0, `rgba(255,150,60,${.6 * fl})`); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g; ctx.fillRect(ox - 10, oy + 100, 148, 110);
    // chaminé com brasa
    ctx.fillStyle = `rgba(255,110,30,${.6 * fl})`; ctx.fillRect(ox + 89, oy + 20, 13, 3);
    for (const p of this.fx) if (p.k === 'spark') {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = `rgba(255,${180 + (a * 60 | 0)},80,${a})`; ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
    }
    ctx.restore();
    for (const p of this.fx) if (p.k === 'smoke') {
      const k = p.t / p.life, a = Math.min(1, p.t * 4) * (1 - k) * .8;
      ctx.fillStyle = `rgba(${70 + k * 60 | 0},${72 + k * 60 | 0},${82 + k * 60 | 0},${a})`;
      ctx.beginPath(); ctx.arc(Math.round(p.x), Math.round(p.y), p.r, 0, 7); ctx.fill();
    }
  }

  /** desenho do prédio "pronto" (usado também pela obra e pelo fantasma) */
  drawBody(ctx, alpha = 1) {
    const T = this.rec.type, lv = Math.max(1, this.rec.level);
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alpha;
    const shakeX = this.bump > 0 ? Math.sin(this.bump * 70) * 2 : 0;
    if (T === 'lumber') {
      this.tree.draw(ctx);
      this.drawImg(ctx, this.img, 1, this.houseX + shakeX);
      this.drawPile(ctx, 'wood_item', this.houseX + 50, this.y - 6);
      this.drawWorker(ctx);
    } else if (T === 'mine') {
      this.rock.draw(ctx); this.rock2.draw(ctx);
      this.drawPile(ctx, 'gold_item', this.x - 40, this.y + 2, .4);
      this.drawWorker(ctx);
    } else if (T === 'farm') {
      this.drawFence(ctx);
      const n = 1 + Math.max(1, this.rec.level);
      const list = [...this.sheep.slice(0, n), { y: this.y - 1, draw: c => this.drawImg(c, this.img, 1, this.houseX + shakeX) }]
        .sort((a, b) => a.y - b.y);
      for (const s of list) s.draw(ctx);
      this.drawPile(ctx, 'meat_item', this.houseX - 52, this.y - 4);
      this.drawWorker(ctx);
    } else {
      this.drawImg(ctx, this.img, 1, this.x + shakeX);
      if (this.def.forge) this.drawForge(ctx, performance.now() / 1000);
    }
    // bandeirinhas de nível (2 e 3) presas no telhado
    if (lv > 1 && this.rec.level > 0 && !this.def.files) this.drawLevelFlags(ctx, lv);
    ctx.globalAlpha = a0;
  }
  drawWorker(ctx) {
    const w = this.worker;
    if (!w) return;
    if (this.rec.level < 1) return;
    w.anim.draw(ctx, w.x, w.y, { flip: w.flip });
  }
  /** pilha do recurso acumulado, cresce conforme enche */
  drawPile(ctx, key, x, y, scale = .7) {
    const def = this.def, b = this.rec;
    if (!def.produces || b.level < 1) return;
    const k = b.stored / def.cap[b.level - 1];
    const n = k > .66 ? 3 : k > .33 ? 2 : k > .08 ? 1 : 0;
    const img = A.env[key], s = img.width * scale * (key === 'gold_item' ? .55 : 1);
    for (let i = 0; i < n; i++) ctx.drawImage(img, Math.round(x - s / 2 + (i % 2) * 14 - 7), Math.round(y - s + 6 - i * 9), s, s);
  }
  drawFence(ctx) {
    const p = this.pen;
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x0 - 6, p.y0 + 10); ctx.lineTo(p.x1 + 8, p.y0 + 10); ctx.lineTo(p.x1 + 8, p.y1 + 6); ctx.lineTo(p.x0 - 6, p.y1 + 6);
    ctx.stroke();
    ctx.fillStyle = '#8a6239';
    for (const [x, y] of [[p.x0 - 6, p.y0 + 10], [p.x1 + 8, p.y0 + 10], [p.x1 + 8, p.y1 + 6], [p.x0 - 6, p.y1 + 6], [(p.x0 + p.x1) / 2, p.y0 + 10], [p.x1 + 8, (p.y0 + p.y1) / 2]])
      ctx.fillRect(Math.round(x - 3), Math.round(y - 14), 6, 16);
  }
  drawLevelFlags(ctx, lv) {
    const x = this.tx * TILE + 14, y = this.top + 26;
    for (let i = 0; i < lv - 1; i++) {
      const fx = x + i * 14;
      ctx.fillStyle = '#5a3a24'; ctx.fillRect(fx, y - 4, 3, 26);
      ctx.fillStyle = lv === 3 ? '#ffd84a' : '#4fb4ff';
      ctx.beginPath(); ctx.moveTo(fx + 3, y - 4); ctx.lineTo(fx + 15, y + 1); ctx.lineTo(fx + 3, y + 6); ctx.fill();
    }
  }
  drawScaffold(ctx, k) {
    const x0 = this.tx * TILE + 8, x1 = (this.tx + this.fw) * TILE - 8;
    const h = (this.y - this.top) * Math.max(.25, k) + 12, yb = this.y + 2, yt = yb - h;
    ctx.strokeStyle = '#7a5232'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (const x of [x0, (x0 + x1) / 2, x1]) { ctx.moveTo(x, yb); ctx.lineTo(x, yt); }
    for (let y = yb - 26; y > yt; y -= 34) { ctx.moveTo(x0 - 4, y); ctx.lineTo(x1 + 4, y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,58,36,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, yb - 26); ctx.lineTo((x0 + x1) / 2, yt + 4); ctx.moveTo(x1, yb - 26); ctx.lineTo((x0 + x1) / 2, yt + 4); ctx.stroke();
  }

  draw(ctx) {
    const b = this.rec.build;
    if (!b) { this.drawBody(ctx); return; }
    const k = this.k;
    if (this.rec.level === 0) {
      // fantasma do prédio + parte construída revelada de baixo para cima
      ctx.save(); ctx.filter = 'grayscale(1) brightness(1.6)'; this.drawBody(ctx, .22); ctx.restore();
      const top = this.top - 20, h = this.y + 20 - top;
      ctx.save();
      ctx.beginPath(); ctx.rect(this.tx * TILE - 80, this.y + 20 - h * k, this.fw * TILE + 160, h * k + 4); ctx.clip();
      this.drawBody(ctx);
      ctx.restore();
      this.drawScaffold(ctx, k);
    } else if (this.def.obra && A.art[this.rec.type + 'Obra']) {
      // castelo sendo melhorado: no lugar dele, a arte do andaime (base alinhada com a do castelo)
      const img = A.art[this.rec.type + 'Obra'], b0 = this.baseY;
      this.baseY = Math.round(img.height * .94); this.drawImg(ctx, img); this.baseY = b0;
    } else {
      this.drawBody(ctx);
      this.drawScaffold(ctx, 1 - k * .3);
    }
  }
}

/* =====================================================================
   Moradores: tropas na praça e construtores
   ===================================================================== */
class Villager extends Unit {
  constructor(type, x, y, level) {
    super(PLAYER, type, x, y, level);
    this.home = { x, y }; this.idleT = 2 + Math.random() * 6; this.mode = 'go';
    this.hideBar = true;
  }
  update(dt, scene) {
    this.anim.update(dt);
    const S = this.sheets;
    if (this.leaving) { // sai da vila rumo ao mundo
      this.fade = Math.max(0, (this.fade ?? 1) - dt * 1.4);
      this.anim.play(S.run); this.steer(dt, 140);
      if (this.fade <= 0) this.alive = false;
      return;
    }
    if (this.type === 'pawn') return this.updateBuilder(dt, scene);
    if (this.moving) { this.anim.play(S.run); this.steer(dt); return; }
    if (Math.hypot(this.home.x - this.x, this.home.y - this.y) > 12) { this.moveTo(scene, this.home.x, this.home.y); return; }
    // ocioso na praça: às vezes guarda, às vezes dá uma voltinha
    if ((this.idleT -= dt) <= 0) {
      this.idleT = 5 + Math.random() * 9;
      const r = Math.random();
      if (r < .3) { const a = Math.random() * 6.28; this.moveTo(scene, this.home.x + Math.cos(a) * 50, this.home.y + Math.sin(a) * 30); this.back = true; }
      else this.pose = r < .55 && S.guard ? S.guard : null;
    }
    this.anim.play(this.pose ?? S.idle);
    if (this.back) { this.back = false; }
    this.flip = this.home.faceLeft ?? false;
  }
  updateBuilder(dt, scene) {
    const S = this.sheets;
    if (this.moving) { this.anim.play(this.job ? S.run_hammer : S.run); this.steer(dt, this.job ? 230 : 110); return; }
    if (this.job) {
      if (!this.job.rec.build) { this.job = null; this.moveTo(scene, this.home.x, this.home.y); return; }
      if (this.job.rec.build.wait) scene.state.startBuild(this.job.rec);   // chegou: a obra começa agora
      this.face(this.job); this.flip = this.job.x < this.x;
      this.anim.play(S.hammer);
      if (this.anim.entered(2)) { this.job.bump = .12; }
    } else {
      if (Math.hypot(this.home.x - this.x, this.home.y - this.y) > 12) { this.moveTo(scene, this.home.x, this.home.y); return; }
      this.anim.play(S.idle_hammer);
    }
  }
}

/* =====================================================================
   A cena
   ===================================================================== */
class VillageScene {
  constructor(state, hooks) {
    this.state = state; this.hooks = hooks;
    this.map = genVillage();
    this.width = this.map.W * TILE; this.height = this.map.H * TILE;
    this.occ = new Uint8Array(this.map.W * this.map.H);         // pegadas dos prédios
    const m = this.map, occ = this.occ;
    this.grid = { W: m.W, H: m.H, walkable: (x, y) => m.walkable(x, y) && !occ[m.idx(x, y)] };
    this.pf = new Pathfinder(this.grid);
    this.ground = m.renderStatic('tiles', 'tiles3');
    this.entities = []; this.units = [];
    this.vb = new Map();
    this.selected = null; this.placing = null; this.hover = null;

    const L = m.layout;
    for (const t of L.trees) this.add(new Tree(t));
    for (const g of L.gold) this.add(new GoldRock((g.x + .5) * TILE, g.y * TILE + 52, g.kind));
    for (const b of L.bushes) this.add(new Prop(A.env['bush' + b.kind], (b.x + .5) * TILE + b.ox, (b.y + .5) * TILE + 20 + b.oy, { offset: Math.random() * 2, sortBias: -8 }));
    for (const r of L.rocks) this.add(new Prop(A.env['rock' + r.kind], (r.x + .5) * TILE + r.ox, (r.y + .5) * TILE + 14 + r.oy, { sortBias: -20 }));
    this.water = L.wrocks.map(r => new Prop(A.env['wrock' + r.kind], (r.x + .5) * TILE, (r.y + .5) * TILE + 8, { offset: Math.random() * 2 }));
    const p = L.ponds[0];
    this.duck = new Prop(A.env.duck, p.x0 * TILE, p.y * TILE); this.duck.vx = 8; this.pond = p;

    this.sync();
    // construtores
    const c = this.castleEnt;
    this.builders = [0, 1].map(i => {
      const u = this.add(new Villager('pawn', c.x - 150 - i * 40, c.y + 50 + i * 16, 1));
      u.home = { x: u.x, y: u.y }; return u;
    });
    this.fixHomes();
    this.layoutTroops();
    // obras que já estavam em andamento ao carregar
    for (const rec of state.buildings) if (rec.build) this.assignBuilder(this.vb.get(rec.id), true);
  }

  add(e) { this.entities.push(e); if (e instanceof Unit) this.units.push(e); return e; }
  get castleEnt() { return this.vb.get(this.state.castle.id); }
  toTile(x, y) { return { x: Math.floor(x / TILE), y: Math.floor(y / TILE) }; }
  walkableAt(x, y) { const t = this.toTile(x, y); return this.grid.walkable(t.x, t.y); }
  landAt(x, y) { const t = this.toTile(x, y); return this.map.isLand(t.x, t.y); }
  effect(key, x, y, opts) { const s = A.fx[key]; if (s) this.add(new Effect(s, x, y, opts)); }
  float(text, x, y, color, size) { this.add(new FloatText(text, x, y, color, size)); }

  /* ---------- prédios ⇄ estado ---------- */
  sync() {
    for (const rec of this.state.buildings) {
      if (this.vb.has(rec.id)) continue;
      const e = this.add(new VBuilding(rec, this));
      this.vb.set(rec.id, e);
      this.markOcc(rec, 1);
    }
  }
  markOcc(rec, v) {
    const d = BUILDINGS[rec.type];
    this.map.rect(rec.tx, rec.ty, rec.tx + d.fw - 1, rec.ty + d.fh - 1, (x, y, i) => { this.occ[i] = v; });
  }
  canPlace(type, tx, ty) {
    const d = BUILDINGS[type];
    for (let y = ty; y < ty + d.fh; y++) for (let x = tx; x < tx + d.fw; x++)
      if (!this.map.solid(x, y) || this.occ[this.map.idx(x, y)]) return false;
    // deixa a calçada da frente livre
    for (let x = tx; x < tx + d.fw; x++) if (!this.map.isLand(x, ty + d.fh)) return false;
    return true;
  }

  /* ---------- eventos vindos do estado ---------- */
  onEvent(type, p) {
    if (type === 'build') { this.sync(); this.fixHomes(); const e = this.vb.get(p.id); this.assignBuilder(e); this.effect('dust2', e.x, e.y - 10, { scale: 1.6 }); }
    if (type === 'built') {
      const e = this.vb.get(p.id);
      for (let i = 0; i < 5; i++) this.effect(i % 2 ? 'dust1' : 'dust2', e.tx * TILE + Math.random() * e.fw * TILE, e.y - Math.random() * 60, { scale: 1.2 + Math.random(), sortBias: 50 });
      this.float(p.level === 1 ? 'Concluído!' : `Nível ${p.level}!`, e.x, e.top - 10, '#ffe27a', 26);
      if (p.type === 'house' || p.type === 'castle') this.layoutTroops();
    }
    if (type === 'collect') {
      const e = this.vb.get(p.b.id), bp = e.bubblePos;
      this.float(`+${p.n}`, bp.x, bp.y - 20, RES_COLOR[p.res], 26);
      this.hooks.flyRes?.(p.res, p.n, bp.x, bp.y);
    }
    if (type === 'trained') { this.spawnFrom = this.vb.get(p.b.id); }
    if (type === 'crafted') { const e = this.vb.get(p.b.id); if (e) this.float(`+1 ${RES_NAME[p.res].toLowerCase()}`, e.x, e.top - 40, RES_COLOR[p.res], 20); }
  }
  /** melhor lugar para martelar: mede a distância REAL andando (Dijkstra na grade) a partir do construtor
      e escolhe o tile alcançável mais perto do prédio — de preferência colado nele e na frente.
      (antes era sempre o canto esquerdo da frente; com a vila cheia ficava bloqueado e ele dava a volta) */
  workSpot(e, u) {
    const d = BUILDINGS[e.rec.type], { tx, ty } = e.rec, G = this.grid, W = G.W, N = W * G.H;
    let s = this.toTile(u.x, u.y);
    if (!G.walkable(s.x, s.y)) { const n = this.pf.nearestWalkable(s.x, s.y); if (n) s = { x: n[0], y: n[1] }; }
    const dist = new Float32Array(N).fill(Infinity), done = new Uint8Array(N), open = [s.y * W + s.x];
    dist[open[0]] = 0;
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
      const cur = open[bi]; open[bi] = open[open.length - 1]; open.pop();
      if (done[cur]) continue; done[cur] = 1;
      const cx = cur % W, cy = (cur / W) | 0;
      for (const [dx, dy, c] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]]) {
        const nx = cx + dx, ny = cy + dy;
        if (!G.walkable(nx, ny) || (dx && dy && (!G.walkable(cx + dx, cy) || !G.walkable(cx, cy + dy)))) continue;
        const ni = ny * W + nx, nd = dist[cur] + c;
        if (nd < dist[ni]) { dist[ni] = nd; open.push(ni); }
      }
    }
    let best = null, bestScore = Infinity;
    for (let i = 0; i < N; i++) {
      if (!done[i]) continue;
      const x = i % W, y = (i / W) | 0;
      const gx = Math.max(tx - x, 0, x - (tx + d.fw - 1)), gy = Math.max(ty - y, 0, y - (ty + d.fh - 1));
      const gap = Math.max(gx, gy);                     // 1 = colado no prédio
      const score = dist[i] + (gap - 1) * 6 - (gap === 1 && y === ty + d.fh ? .5 : 0);
      if (gap >= 1 && score < bestScore) { bestScore = score; best = { x, y }; }
    }
    return best ? { x: (best.x + .5) * TILE, y: (best.y + .5) * TILE } : { x: e.tx * TILE - 18, y: e.y + 18 };
  }
  /** se um prédio novo cobriu o lugar de descanso de um construtor, muda para o tile livre mais perto */
  fixHomes() {
    for (const u of this.builders ?? []) {
      const t = this.toTile(u.home.x, u.home.y);
      if (this.grid.walkable(t.x, t.y)) continue;
      const n = this.pf.nearestWalkable(t.x, t.y, 12);
      if (n) u.home = { x: (n[0] + .5) * TILE, y: (n[1] + .5) * TILE + 10 };
    }
  }
  assignBuilder(e, instant = false) {
    const free = this.builders.find(u => !u.job) ?? this.builders[0];
    free.job = e;
    const spot = this.workSpot(e, free);
    if (instant) {
      this.effect('dust1', free.x, free.y - 10); free.x = spot.x; free.y = spot.y; free.stop();
      this.effect('dust1', free.x, free.y - 10);
    } else free.moveTo(this, spot.x, spot.y);
  }

  /* ---------- tropas na praça ---------- */
  layoutTroops() {
    // procura tiles livres em espiral a partir da frente do castelo
    const c = this.castleEnt, start = this.toTile(c.front.x, c.front.y + 40);
    this.slots = [];
    const seen = new Set();
    for (let r = 0; r < 12 && this.slots.length < 80; r++)
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = start.x + dx, y = start.y + dy, key = x + ',' + y;
        if (seen.has(key) || !this.grid.walkable(x, y) || !this.map.solid(x, y)) continue;
        seen.add(key);
        for (const ox of [-14, 16]) this.slots.push({ x: x * TILE + 32 + ox, y: y * TILE + 38 + (ox > 0 ? 8 : 0), faceLeft: x > start.x });
      }
    this.troops?.forEach((u, i) => { u.home = this.slots[i % this.slots.length]; });
  }
  syncTroops() {
    this.troops ??= [];
    const want = SHOW_TROOPS_IN_VILLAGE ? this.state.army : {};   // tropas não passeiam na vila
    // heróis em casa passeiam pela vila, cada um com a sua aparência
    this.heroWalk ??= new Map();
    const home = new Set(SHOW_TROOPS_IN_VILLAGE ? this.state.heroes.filter(h => h.where === 'home').map(h => h.id) : []);
    for (const h of this.state.heroes) if (home.has(h.id) && !this.heroWalk.get(h.id)?.alive) {
      const f = this.castleEnt.front, L = HEROES[h.def].look;
      const u = this.add(new Villager('hero', f.x + (Math.random() - .5) * 60, f.y + 6, 1));
      u.sheets = A.units[L.color]?.[L.type] ?? u.sheets; u.scale = L.scale; u.anim.play(u.sheets.idle, { restart: true });
      this.heroWalk.set(h.id, u);
    }
    for (const [id, u] of this.heroWalk) if (!home.has(id)) { if (u.alive) { u.leaving = true; u.moveTo(this, this.width - 3 * TILE, u.y); } this.heroWalk.delete(id); }
    for (const type of Object.keys(want)) {
      if (type === 'hero') continue;
      const mine = this.troops.filter(u => u.type === type && !u.leaving);
      for (let i = mine.length; i < want[type]; i++) {
        const from = this.spawnFrom?.rec && BUILDINGS[this.spawnFrom.rec.type].trains?.includes(type) ? this.spawnFrom : this.castleEnt;
        const f = from.front;
        const u = this.add(new Villager(type, f.x + (Math.random() - .5) * 40, f.y + 6, this.state.unitLevel[type]));
        this.effect('dust1', u.x, u.y - 10, { scale: 1.3 });
        this.troops.push(u);
      }
      for (let i = want[type]; i < mine.length; i++) {
        const u = mine[mine.length - 1 - (i - want[type])];
        u.leaving = true; u.moveTo(this, this.width - 3 * TILE, u.y);
      }
    }
    this.spawnFrom = null;
    this.troops = this.troops.filter(u => u.alive);
    // nível atualizado após melhoria
    for (const u of this.troops) if (!u.leaving && u.level !== this.state.unitLevel[u.type]) {
      u.level = this.state.unitLevel[u.type];
      this.effect('heal_blue', u.x, u.y, { sortBias: 30 });
    }
    this.troops.filter(u => !u.leaving).forEach((u, i) => { u.home = this.slots[i % this.slots.length]; });
  }

  /* ---------- ciclo ---------- */
  update(dt) {
    this.syncTroops();
    for (const e of this.entities) if (e.alive) e.update(dt, this);
    for (const w of this.water) w.update(dt);
    const d = this.duck, p = this.pond; d.update(dt);
    d.x += d.vx * dt;
    if (d.x > p.x1 * TILE || d.x < p.x0 * TILE) { d.vx *= -1; d.flip = d.vx < 0; }
    d.y = p.y * TILE + 4 + Math.sin(performance.now() / 500) * 2;
    if (this.entities.some(e => !e.alive)) {
      this.entities = this.entities.filter(e => e.alive);
      this.units = this.units.filter(u => u.alive);
    }
  }

  /* ---------- interação ---------- */
  pickBuilding(wx, wy) {
    let best = null;
    for (const e of this.vb.values()) {
      const x0 = e.tx * TILE, x1 = (e.tx + e.fw) * TILE;
      if (wx >= x0 && wx <= x1 && wy <= e.y + 6 && wy >= e.top + 10 && (!best || e.y > best.y)) best = e;
    }
    return best;
  }
  pickBubble(wx, wy) {
    for (const e of this.vb.values()) {
      if (!this.showBubble(e)) continue;
      const p = e.bubblePos;
      if (Math.hypot(wx - p.x, wy - p.y) < 34) return e;
    }
    return null;
  }
  showBubble(e) {
    const d = e.def, r = e.rec;
    return d.produces && r.level > 0 && r.stored >= Math.max(10, d.cap[r.level - 1] * .1);
  }
  startPlacing(type) {
    const ghost = new VBuilding({ id: -1, type, tx: 0, ty: 0, level: 1, build: null, stored: 0, queue: [] }, this);
    this.placing = { type, ghost, tx: 0, ty: 0, valid: false, touched: false };
    this.selected = null;
  }
  movePlacing(wx, wy) {
    const P = this.placing; if (!P) return;
    const d = BUILDINGS[P.type];
    const tx = Math.floor(wx / TILE - d.fw / 2 + .5), ty = Math.floor(wy / TILE - d.fh / 2 + .5);
    if (tx === P.tx && ty === P.ty && P.touched) return;
    P.tx = tx; P.ty = ty; P.touched = true;
    P.valid = this.canPlace(P.type, tx, ty);
    // reposiciona o fantasma
    const rec = P.ghost.rec; rec.tx = tx; rec.ty = ty;
    P.ghost = new VBuilding(rec, this);
  }
  /** centro de tela → posição inicial do fantasma (procura o tile livre mais perto) */
  placeNear(wx, wy) {
    const P = this.placing, d = BUILDINGS[P.type];
    const cx = Math.floor(wx / TILE), cy = Math.floor(wy / TILE);
    for (let r = 0; r < 14; r++)
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (this.canPlace(P.type, cx + dx - (d.fw >> 1), cy + dy - (d.fh >> 1))) {
          this.movePlacing((cx + dx + .5) * TILE, (cy + dy + .5) * TILE);
          return true;
        }
      }
    this.movePlacing(wx, wy);
    return false;
  }

  /* ---------- camadas de desenho ---------- */
  drawUnder(ctx, t) {
    const P = this.placing;
    if (P) {
      const d = BUILDINGS[P.type];
      // grade leve em volta para orientar
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
      for (let y = P.ty - 3; y <= P.ty + d.fh + 3; y++) for (let x = P.tx - 3; x <= P.tx + d.fw + 3; x++)
        if (this.map.solid(x, y)) ctx.strokeRect(x * TILE + .5, y * TILE + .5, TILE - 1, TILE - 1);
      for (let y = P.ty; y < P.ty + d.fh; y++) for (let x = P.tx; x < P.tx + d.fw; x++) {
        const ok = this.map.solid(x, y) && !this.occ[this.map.idx(x, y)];
        ctx.fillStyle = ok && P.valid ? 'rgba(120,255,140,.35)' : 'rgba(255,80,80,.42)';
        ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
      }
    }
    const s = this.selected;
    if (s) {
      const pulse = .6 + Math.sin(t * 5) * .25;
      ctx.strokeStyle = `rgba(255,226,122,${pulse})`; ctx.lineWidth = 3; ctx.setLineDash([10, 6]);
      ctx.strokeRect(s.tx * TILE + 3, s.ty * TILE + 3, s.fw * TILE - 6, s.fh * TILE - 6);
      ctx.setLineDash([]);
    }
  }
  drawOver(ctx, t) {
    const now = this.state.now;
    for (const e of this.vb.values()) {
      const r = e.rec;
      if (r.build) { // barra da obra + tempo
        const k = e.k, left = r.build.wait ? null : Math.max(0, Math.ceil(r.build.end - now));
        const y = e.top - 8;
        this.bar(ctx, e.x, y, 110, k, '#ffd84a');
        ctx.drawImage(A.env.icon1, Math.round(e.x - 55 - 30), Math.round(y - 14), 30, 30);
        pill(ctx, left === null ? 'a caminho' : `${left}s`, e.x + (left === null ? 100 : 74), y + 4, { size: 14 });
        continue;
      }
      let up = 0;
      if (r.train) {
        const k = Math.min(1, (now - r.train.start) / (r.train.end - r.train.start));
        this.bar(ctx, e.x, e.top - 4, 90, k, '#8dd7ff');
        pill(ctx, `${r.queue.length + 1} na fila`, e.x, e.top - 26, { size: 13 });
        up = 44;
      }
      if (r.craft) {   // oficina da Ferraria
        const k = Math.min(1, (now - r.craft.start) / (r.craft.end - r.craft.start));
        this.bar(ctx, e.x, e.top - 4 - up, 90, k, '#ffb36b');
        pill(ctx, `🔨 ${RES_NAME[RECIPES[r.craft.id].out]} · ${r.craftQ.length + 1}`, e.x, e.top - 26 - up, { size: 13 });
      }
      if (this.showBubble(e)) {
        const p = e.bubblePos, bob = Math.sin(t * 3 + e.id) * 4, full = r.stored >= e.def.cap[r.level - 1];
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 30, 18, 6, 0, 0, 7); ctx.fill();
        if (full) { ctx.strokeStyle = `rgba(255,90,70,${.5 + Math.sin(t * 8) * .4})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y + bob, 30, 0, 7); ctx.stroke(); }
        ctx.fillStyle = '#fff6df'; ctx.strokeStyle = '#2b1d13'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y + bob, 24, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x - 6, p.y + bob + 22); ctx.lineTo(p.x, p.y + bob + 32); ctx.lineTo(p.x + 6, p.y + bob + 22); ctx.fill();
        const ic = A.env['icon' + RES_ICON[e.def.produces]];
        ctx.drawImage(ic, Math.round(p.x - 20), Math.round(p.y + bob - 21), 40, 40);
      }
    }
    if (this.selected) {
      const e = this.selected;
      pill(ctx, `${e.def.name} · Nv ${Math.max(1, e.rec.level)}`, e.x, e.y + 30, { size: 15, border: '#ffd84a' });
    }
    if (this.placing) {
      const P = this.placing;
      ctx.save();
      if (!P.valid) ctx.filter = 'sepia(1) saturate(4) hue-rotate(-40deg)';
      P.ghost.drawBody(ctx, .78);
      ctx.restore();
    }
  }
  bar(ctx, x, y, w, k, color) {
    x = Math.round(x - w / 2); y = Math.round(y);
    ctx.fillStyle = '#2b1d13'; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, 14, 5); ctx.fill();
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = color; ctx.fillRect(x, y, w * k, 8);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x, y, w * k, 2);
  }
}
return { VillageScene };
})();

/* ===== worldmap.js ===== */
__m['worldmap'] = (() => {
// Cena do MUNDO: mapa externo com o castelo do jogador e acampamentos inimigos.
// As tropas marcham pelo mapa (A*) e o combate é automático. Saque entregue ao voltar.
const { CAMP_LEVEL_MULT, LEVEL_MULT, TILE, areaFlag, badgeOf, AREA_CRYSTAL, campDef, campName, campTint, CAMP_RESPAWN, AREA, TOWER, CRYSTAL, HERO, HERO_SKILLS, HEROES, DUNGEON, ARROW_TOWER, COLORS, UNITS, UNIT_SHEETS, MILITARY, PLAYER, RES_COLOR, GEM_DROP, afterDefense, RAID, BOSS, BOSS_CAMP } = __m['config'];
const { A } = __m['assets'];
const { genWorld, HOME, HOMES, WORLD_SITES, setHomeSlot, hash } = __m['tilemap'];
/** 12.345 → "12,3 mil" · 1.250.000 → "1,25 mi" */
const fmtPower = n => n >= 1e6 ? `${(n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} mi` : n >= 1e4 ? `${(n / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : Math.round(n).toLocaleString('pt-BR');
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const { Pathfinder } = __m['pathfinding'];
const { Entity, Prop, Tree, GoldRock, Sheep, Building, Castle, Unit, tinted, Effect, FloatText, Arrow, dist, teamRing } = __m['entities'];
const { Animator } = __m['anim'];

const { pill } = __m['render'];
const { fx } = __m['gpu'];

// aceleração das marchas longas: +max quando faltam 'far' px ou mais; nada a menos de 'near' px; muda 'rate' por segundo
const MARCH_BOOST = { max: .5, near: 500, far: 1800, rate: .2 };
const RANGE_LEASH = 520;   // guardas não perseguem além disso do posto
const STRAT_ZOOM = .3;     // abaixo deste zoom o mundo vira o mapa político dos territórios

/** cores dos OUTROS jogadores (o seu é sempre azul), na ordem dos assentos sem o seu · verde = azul recolorido (assets.js) */
const RIVAL_PALETTE = ['red', 'yellow', 'purple', 'black', 'green'];
/** castelo de outro jogador: meio apagado enquanto o canto está vago */
class RivalCastle extends Building { draw(ctx) { this.drawImg(ctx, this.img, this.who ? 1 : .55); } }

/** tropa de OUTRO jogador: só aparência (não luta, não é alvo); desliza até a última posição recebida */
class GhostUnit extends Entity {
  constructor(color, type, x, y, hd = '') {
    super(x, y);
    const S = A.units[color] ?? A.units.red, L = hd && HEROES[hd]?.look;
    this.sheets = L ? (A.units[L.color]?.[L.type] ?? A.units.blue[L.type] ?? S.warrior) : (S[type] ?? A.units.blue[type] ?? S.warrior);
    this.scale = L ? L.scale : UNIT_SHEETS[type]?.scale ?? 1;
    this.ring = COLORS[color]?.color ?? '#ff5d5d'; this.hd = hd;
    this.anim = new Animator(this.sheets.idle, { offset: Math.random() });
    this.tx = x; this.ty = y; this.flip = false; this.atk = false;
    this.vx = 0; this.vy = 0; this.at = performance.now();   // último pacote: posição, velocidade estimada e hora
  }
  /** novo pacote: estima a velocidade pelo pacote anterior (a marcha anda em linha entre um e outro) */
  fix(x, y, atk) {
    const now = performance.now(), gap = (now - this.at) / 1000;
    if (atk) { this.vx = this.vy = 0; }
    else if (gap > .05 && gap < 2) {
      let vx = (x - this.tx) / gap, vy = (y - this.ty) / gap; const s = Math.hypot(vx, vy);
      if (s > 400) { vx *= 400 / s; vy *= 400 / s; }
      this.vx = this.vx * .3 + vx * .7; this.vy = this.vy * .3 + vy * .7;
    } else { this.vx = this.vy = 0; }
    this.tx = x; this.ty = y; this.atk = atk; this.at = now;
  }
  update(dt) {
    // onde ele deve estar agora: último ponto + velocidade × tempo desde o pacote (até 0,8 s de previsão)
    const age = Math.min(.8, (performance.now() - this.at) / 1000);
    const px = this.tx + this.vx * age, py = this.ty + this.vy * age;
    const dx = px - this.x, dy = py - this.y, d = Math.hypot(dx, dy);
    if (d > 500) { this.x = px; this.y = py; } else { const k = Math.min(1, dt * 12); this.x += dx * k; this.y += dy * k; }
    const moving = Math.hypot(this.vx, this.vy) > 15 || d > 12;
    const want = moving && !this.atk ? this.sheets.run : this.atk ? (this.sheets.attack1 ?? this.sheets.idle) : this.sheets.idle;
    this.anim.play(want ?? this.sheets.idle); this.anim.update(dt);
    const fx = Math.abs(this.vx) > 10 ? this.vx : dx;
    if (Math.abs(fx) > 3) this.flip = fx < 0;
  }
  draw(ctx) {
    teamRing(ctx, this.x, this.y, this.ring, this.scale); this.anim.draw(ctx, this.x, this.y, { flip: this.flip, scale: this.scale });
    if (this.hpk != null && this.hpk < 1) {
      const w = 40, y = this.y - 92 * this.scale;
      ctx.fillStyle = 'rgba(20,12,8,.75)'; ctx.fillRect(this.x - w / 2 - 1, y - 1, w + 2, 7);
      ctx.fillStyle = this.hpk > .5 ? '#7bd85a' : this.hpk > .25 ? '#f0c040' : '#e2533f'; ctx.fillRect(this.x - w / 2, y, w * Math.max(0, this.hpk), 5);
    }
  }
}
/** cópia com metade do tamanho (chão no zoom afastado) */
function halfCanvas(src) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(src.width / 2); c.height = Math.ceil(src.height / 2);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
/** número estável de um acampamento ('C3', 'D3', 'T12') para o sorteio igual em todos os jogadores */
const slotCode = s => (s.charCodeAt(0) * 1000) + (parseInt(s.slice(1), 10) || 0);

class WorldScene {
  constructor(state, hooks) {
    this.state = state; this.hooks = hooks;
    this.slot = state.slot ?? 0;
    setHomeSlot(this.slot);   // reino deste jogador (o terreno é o mesmo para os 6)
    this.map = genWorld();
    this.width = this.map.W * TILE; this.height = this.map.H * TILE;
    this.pf = new Pathfinder(this.map);
    // terreno em pedaços (o mundo passou do limite de textura da GPU numa imagem só) + miniatura 1/8 para a vista estratégica
    this.groundChunks = this.map.renderChunks('tiles', 'tiles2');
    this.overview = document.createElement('canvas');
    this.overview.width = Math.ceil(this.width / 8); this.overview.height = Math.ceil(this.height / 8);
    { const og = this.overview.getContext('2d'); og.imageSmoothingEnabled = true; for (const k of this.groundChunks) og.drawImage(k.c, k.x / 8, k.y / 8, k.c.width / 8, k.c.height / 8); }
    this.entities = []; this.units = []; this.water = [];
    this.marches = []; this.selected = null; this.alwaysBars = true;

    const m = this.map, L = m.layout;
    // castelo do jogador + casinhas
    const homeArt = A.art['castle' + (this.state?.castleLevel ?? 1)];
    this.home = this.add(new Building({ x: HOME.x, y: HOME.y, fw: 5, fh: 2, baseY: homeArt ? Math.round(homeArt.height * .94) : 246, team: PLAYER, img: homeArt ?? A.buildings[PLAYER].Castle }));
    for (const [img, x, y] of [['House1', HOME.x - 1, HOME.y - 1], ['House2', HOME.x + 5, HOME.y - 1], ['House3', HOME.x + 5, HOME.y + 2]]) {
      this.add(new Building({ x, y, fw: 2, fh: 1, baseY: 170, team: PLAYER, img: A.buildings[PLAYER][img] }));
      m.rect(x, y, x + 1, y, (xx, yy, i) => { m.block[i] = 1; });
    }
    m.rect(HOME.x, HOME.y, HOME.x + 4, HOME.y + 1, (x, y, i) => { m.block[i] = 1; });
    // castelos dos outros 5 reinos (vagos até um jogador entrar)
    this.rivals = HOMES.map((h, k) => ({ slot: k, h })).filter(r => r.slot !== this.slot);
    for (const [i, r] of this.rivals.entries()) {
      r.color = RIVAL_PALETTE[i % RIVAL_PALETTE.length];
      r.b = this.add(new RivalCastle({ x: r.h.x, y: r.h.y, fw: 5, fh: 2, baseY: 246, team: r.color, img: A.buildings[r.color].Castle }));
      r.b.who = null;
      m.rect(r.h.x, r.h.y, r.h.x + 4, r.h.y + 1, (x, y, i) => { m.block[i] = 1; });
    }

    for (const t of L.trees) this.add(new Tree(t));
    for (const g of L.gold) this.add(new GoldRock((g.x + .5) * TILE, g.y * TILE + 52, g.kind));
    for (const b of L.bushes) this.add(new Prop(A.env['bush' + b.kind], (b.x + .5) * TILE + b.ox, (b.y + .5) * TILE + 20 + b.oy, { offset: Math.random() * 2, sortBias: -8 }));
    for (const r of L.rocks) this.add(new Prop(A.env['rock' + r.kind], (r.x + .5) * TILE + r.ox, (r.y + .5) * TILE + 14 + r.oy, { sortBias: -20 }));
    for (const s of L.sheep) this.add(new Sheep((s.x + .5) * TILE, (s.y + .5) * TILE + 10));
    this.water = L.wrocks.map(r => new Prop(A.env['wrock' + r.kind], (r.x + .5) * TILE, (r.y + .5) * TILE + 8, { offset: Math.random() * 2 }));

    // territórios: torres de controle (fixas) e inimigos que aparecem em lugares aleatórios de cada área
    const Wd = m.world;
    this.areas = Wd.areas;
    for (const a of this.areas) { a.home = a.homeSlot === this.slot; a.rival = a.homeSlot != null && !a.home; }
    this.bakeBorders();   // fronteiras gravadas no chão uma vez só
    this.raids = [];
    this.camps = [];
    Wd.towers.forEach((t, i) => {   // torres primeiro: camps[i] é a torre i
      const a = this.areas[t.area]; if (a.rival) return;   // terra natal de outro jogador: protegida
      const def = campDef(a.level, 'tower');
      m.rect(t.x, t.y, t.x + def.fw - 1, t.y + def.fh - 1, (xx, yy, k) => { m.block[k] = 1; });
      this.camps.push({ slot: 'T' + i, kind: 'tower', x: t.x, y: t.y, spot: -1, level: a.level, def, color: def.color, building: null, guards: [], deadUntil: 0, cool: 0, region: a.id });
    });
    for (const a of this.areas) for (const kind of a.rival ? [] : [a.neutral]) {   // 1 por território: acampamento ou covil
      const def = campDef(a.level, kind);
      this.camps.push({ slot: (kind === 'camp' ? 'C' : 'D') + a.id, kind, x: 0, y: 0, spot: -1, level: a.level, def, color: def.color, building: null, guards: [], deadUntil: 0, cool: 0, region: a.id });
    }
    // chefe do mapa: no território aberto (borda, Nv 3) mais perto do seu castelo
    {
      const d = a => Math.hypot(a.cx * TILE - this.home.x, a.cy * TILE - this.home.y);
      const a = this.areas.filter(a => a.edge && !a.home && !a.rival && a.level === BOSS.areaLevel).sort((p, q) => d(p) - d(q))[0];
      if (a) this.camps.push({ slot: 'B' + a.id, kind: 'boss', x: 0, y: 0, spot: -1, level: a.level, def: BOSS_CAMP, color: BOSS_CAMP.color, building: null, guards: [], deadUntil: 0, cool: 0, region: a.id });
      // 2º chefe: centro do mapa, na borda de baixo da Fortaleza Negra (lugar fixo, igual para todos)
      const mid = this.areas.find(a => a.bossSpot);
      if (mid) this.camps.push({ slot: 'B' + mid.id, kind: 'boss', x: mid.bossSpot.x, y: mid.bossSpot.y, fixed: true, spot: -1, level: mid.level, def: BOSS_CAMP, color: BOSS_CAMP.color, building: null, guards: [], deadUntil: 0, cool: 0, region: mid.id });
    }
    // mundo compartilhado: o banco manda em quem é dono de cada torre e em quais acampamentos estão caídos
    const sh = state.shared;
    this.seed = sh?.seed ?? 0;
    this.towerSeat = {};   // torre → canto do OUTRO jogador que é dono dela
    this.locks = { ...(sh?.locks ?? {}) };   // alvo → { seat, until(ms) } de quem está atacando
    this.myLocks = new Set();                 // alvos que EU travei
    this.rivalGar = {};      // torre de outro jogador → { n: {tipo: qtd}, lv: {tipo: nível} }
    this.pendingHits = {};   // baixas que você causou na guarnição de outro jogador (vão para o servidor)
    this.garSent = {};       // última guarnição sua publicada por torre
    this.lostAway = [];      // torres suas tomadas enquanto você estava fora
    this.pvp = {};           // torres suas sendo atacadas por outro jogador agora: slot → { seen, by }
    this.garT = 20;          // republica as guarnições de tempos em tempos (quem entrou depois também vê)
    if (sh) {
      for (const k of Object.keys(state.towers)) if (sh.towers[k] !== this.slot) delete state.towers[k];
      for (const [k, seat] of Object.entries(sh.towers)) { if (seat === this.slot) state.towers[k] = true; else { this.towerSeat[k] = seat; this.rivalGar[k] = sh.garrisons?.[k] ?? {}; } }
      state.camps = {};
      for (const [k, v] of Object.entries(sh.camps)) if (v.until > Date.now()) state.camps[k] = { deadUntil: this.wallToNow(v.until) };
    }
    for (const c of this.camps) {
      c.gen = sh?.camps[c.slot]?.gen ?? 0;
      const saved = c.kind === 'boss' ? { deadUntil: state.bossDead[c.slot] ?? 0 } : state.camps[c.slot];
      if (c.kind === 'tower' && this.towerSeat[c.slot] != null) this.makeRivalTower(c);
      else if (c.kind === 'tower' && state.towers[c.slot]) this.syncTower(c);
      else if (saved?.deadUntil > state.now) c.deadUntil = saved.deadUntil;
      else this.spawnCamp(c);
    }
    // guarnições salvas: já aparecem nas torres (torre perdida ou de outro mapa: as tropas voltam para a vila)
    for (const [slot, g] of Object.entries(state.garrison)) {
      const c = this.camps.find(k => k.slot === slot);
      if (!c || !state.towers[slot]) {
        const lost = sh && sh.towers[slot] != null && sh.towers[slot] !== this.slot;   // outro jogador tomou: a guarnição caiu lutando
        if (lost) this.lostAway.push({ slot, by: sh.towers[slot] }); else for (const [t, n] of Object.entries(g)) state.army[t] = (state.army[t] ?? 0) + n;
        delete state.garrison[slot]; continue;
      }
      for (const [t, n] of Object.entries(sh?.losses?.[slot] ?? {})) { if (g[t]) g[t] = Math.max(0, g[t] - n); if (!g[t]) delete g[t]; }   // baixas enquanto estava fora
      if (!Object.keys(g).length) { delete state.garrison[slot]; continue; }
      for (const [t, n] of Object.entries(g)) for (let k = 0; k < n; k++) { const u = this.spawnGuard(c, t, null); u.x = u.post.x; u.y = u.post.y; }
    }
    this.syncAreas(true);
    // nuvens por área: 1 = coberta, 0 = revelada (anima ao abrir)
    this.fog = this.areas.map(a => this.areaVisible(a) ? 0 : 1);
    this.openN = this.areas.filter(a => this.areaVisible(a)).length;
    this.fogMask = document.createElement('canvas'); this.fogMask.width = m.W; this.fogMask.height = m.H;
    // cristais arcanos espalhados pelos campos (um por área)
    this.crystals = Wd.crystals.map((c, i) => {
      if (this.areas[c.area].rival) return null;
      m.block[m.idx(c.x, c.y)] = 1;
      return this.add(new CrystalNode(this, i, (c.x + .5) * TILE, (c.y + .5) * TILE + 18));
    }).filter(Boolean);
    // Santuário das Mil Luas e Masmorra Abissal (construções do mundo)
    this.sites = WORLD_SITES.map(w => {
      m.rect(w.x, w.y, w.x + w.fw - 1, w.y + w.fh - 1, (xx, yy, i) => { m.block[i] = 1; });
      const img = w.id === 'sanctuary' ? A.buildings.purple.Monastery : A.fx.dungeon;
      const baseY = w.id === 'sanctuary' ? 306 : Math.round(img.height * .92);
      const b = this.add(new Building({ x: w.x, y: w.y, fw: w.fw, fh: w.fh, baseY, team: PLAYER, img }));
      return { ...w, b, region: this.areaAt(b.x, b.y - 10).id };
    });
    this.ghosts = new Map();   // marchas de outros jogadores: chave → { seat, units: [GhostUnit], seen }
    this.netT = 0;
    this.sel = new Set();   // tropas selecionadas (controle RTS)
    this.marker = null;     // marcador da última ordem
  }

  /* ---------- territórios ---------- */
  areaAt(wx, wy) { const t = this.toTile(wx, wy); return this.map.in(t.x, t.y) ? this.areas[this.map.area[this.map.idx(t.x, t.y)]] : null; }
  /** a posição está debaixo das nuvens? */
  fogged(wx, wy) { const a = this.areaAt(wx, wy); return !a || this.fog[a.id] > .5; }
  areaOwned(a) { return a.towers.filter(i => this.state.towers['T' + i]).length; }
  areaNeed(a) { return AREA.need(a.towers.length); }
  /** assento do rival que domina a área (tem torres suficientes nela) ou null */
  areaRival(a) {
    if (!a.towers.length) return null;
    const n = {};
    for (const i of a.towers) { const s = this.towerSeat['T' + i]; if (s != null) n[s] = (n[s] ?? 0) + 1; }
    for (const [s, k] of Object.entries(n)) if (k >= this.areaNeed(a)) return +s;
    return null;
  }
  /** cor do reino que domina a área: a sua vila (azul) ou a do rival · null = ninguém */
  areaOwnerColor(a) {
    if (this.areaControlled(a)) return COLORS[PLAYER]?.color ?? '#4fb4ff';
    const s = this.areaRival(a); return s == null ? null : COLORS[this.seatColor(s)]?.color ?? null;
  }
  areaControlled(a) { return a.towers.length > 0 && this.areaOwned(a) >= this.areaNeed(a); }
  /** renda de um pagamento da área (Veio de Ouro aumenta) */
  areaPay(a) { const k = 1 + this.state.bonus().mineGold; return Object.fromEntries(Object.entries(AREA.pay(a.level, a.kind)).map(([r, v]) => [r, Math.round(v * k)])); }
  /** conhecida: a do castelo e as que têm torre sua · visível: conhecidas e vizinhas delas */
  areaKnown(a) { return a.home || this.areaOwned(a) > 0; }
  areaVisible(a) { return a.edge || this.areaKnown(a) || a.near.some(i => this.areaOwned(this.areas[i]) > 0); }   // a faixa da borda é aberta para todos; névoa só no miolo
  /** jogadores do mesmo mapa: [{ slot, username, crest, kingdom }] (os cantos sem ninguém ficam vagos) */
  /** cor de um assento (castelo, torres e tropas daquele jogador) */
  seatColor(seat) { return this.rivals.find(r => r.slot === seat)?.color; }
  setRivals(list = []) { for (const r of this.rivals) r.b.who = list.find(p => p.slot === r.slot) ?? null; }
  pickRival(wx, wy) { return this.rivals.find(r => Math.abs(wx - r.b.x) < 170 && wy < r.b.y + 40 && wy > r.b.y - 240) ?? null; }
  /** poder do seu reino (recalcula 1x por segundo) */
  get myPower() { const now = performance.now(); if (!this.powAt || now - this.powAt > 1000) { this.powAt = now; this._pow = this.state.power(); } return this._pow; }
  /** placa de poder sobre um castelo: punho dourado + número em letras douradas · k = escala (vista estratégica) */
  powerTag(ctx, x, y, p, border, k = 1) {
    const txt = fmtPower(p), fs = 22 * k, ic = 48 * k, h = 34 * k;
    ctx.font = `800 ${fs}px "Fredoka", system-ui, sans-serif`;
    const tw = ctx.measureText(txt).width, w = ic * .45 + 10 * k + tw + 16 * k, x0 = x - w / 2 + ic * .2, y0 = y - h / 2;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + h); bg.addColorStop(0, '#6a3c18'); bg.addColorStop(1, '#2a1408');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 6 * k; ctx.shadowOffsetY = 3 * k;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, h / 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3 * k; ctx.strokeStyle = '#1e0f06'; ctx.stroke();
    ctx.lineWidth = 2 * k; ctx.strokeStyle = border; ctx.beginPath(); ctx.roundRect(x0 + 2.5 * k, y0 + 2.5 * k, w - 5 * k, h - 5 * k, h / 2 - 2.5 * k); ctx.stroke();
    // rótulo "PODER" na borda de cima
    ctx.font = `800 ${10 * k}px "Fredoka", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lx = x, lw = ctx.measureText('PODER').width + 10 * k;
    ctx.fillStyle = '#1e0f06'; ctx.beginPath(); ctx.roundRect(lx - lw / 2, y0 - 7 * k, lw, 13 * k, 6 * k); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.fillText('PODER', lx, y0 - .5 * k);
    // punho saindo pela esquerda
    if (A.fx.power) ctx.drawImage(A.fx.power, x0 - ic * .42, y - ic / 2 - 1 * k, ic, ic);
    // número dourado com contorno
    ctx.font = `800 ${fs}px "Fredoka", system-ui, sans-serif`;
    const tx = x0 + ic * .45 + 6 * k + tw / 2, ty = y + 2 * k;
    const tg = ctx.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2); tg.addColorStop(0, '#fffbe0'); tg.addColorStop(.5, '#ffd24a'); tg.addColorStop(1, '#e8861a');
    ctx.lineJoin = 'round'; ctx.lineWidth = 5 * k; ctx.strokeStyle = '#2b1206'; ctx.strokeText(txt, tx, ty);
    ctx.fillStyle = tg; ctx.fillText(txt, tx, ty);
    ctx.restore(); ctx.textBaseline = 'alphabetic';
  }
  rivalName(r) { return r.b.who ? `${r.b.who.crest ?? '👤'} ${r.b.who.username}` : 'Reino vago'; }
  /** direção do centro do mapa a partir do castelo (para a câmera abrir olhando para o mapa) */
  get toCenter() { return { x: this.home.x < this.width / 2 ? 1 : -1, y: this.home.y < this.height / 2 ? 1 : -1 }; }
  /** atualiza quem domina cada área: começa ou para a renda (state.areaCtl) */
  syncAreas(first = false) {
    const st = this.state;
    for (const a of this.areas) {
      const on = this.areaControlled(a), had = !!st.areaCtl[a.id];
      if (on && !had) {
        st.areaCtl[a.id] = { next: st.now + AREA.cycle, pay: this.areaPay(a), name: a.name, gem: AREA_CRYSTAL[a.name] };
        if (!first) this.hooks.notice(`🏳 ${a.name} é sua! Renda a cada ${Math.round(AREA.cycle / 60)} min`, 'gold', 6000);
      } else if (!on && had) {
        delete st.areaCtl[a.id];
        if (!first) this.hooks.notice(`${a.name} não é mais sua: recupere as torres para voltar a receber`, 'red', 6000);
      } else if (on) { st.areaCtl[a.id].pay = this.areaPay(a); st.areaCtl[a.id].gem = AREA_CRYSTAL[a.name]; }
    }
  }

  add(e) { this.entities.push(e); if (e instanceof Unit) this.units.push(e); return e; }
  toTile(x, y) { return { x: Math.floor(x / TILE), y: Math.floor(y / TILE) }; }
  walkableAt(x, y) { const t = this.toTile(x, y); return this.map.walkable(t.x, t.y); }
  landAt(x, y) { const t = this.toTile(x, y); return this.map.isLand(t.x, t.y); }
  effect(key, x, y, opts) { const s = A.fx[key]; if (s) this.add(new Effect(s, x, y, opts)); }
  float(text, x, y, color, size) { this.add(new FloatText(text, x, y, color, size)); }
  get homeFront() { return { x: this.home.x, y: this.home.y + 50 }; }

  /* ---------- acampamentos, covis e torres inimigas ---------- */
  /** acampamento/covil: escolhe um lugar livre da área, ao acaso (por isso eles "andam" pelo território) */
  pickSpot(c) {
    if (c.fixed) return true;   // chefe do centro: sempre no mesmo lugar
    const a = this.areas[c.region], used = new Set(this.camps.filter(o => o !== c && o.building && o.spot >= 0).map(o => o.spot));
    const opts = a.spots.filter(s => !used.has(s));
    if (!opts.length) return false;
    const s = opts.length > 1 ? opts.filter(o => o !== c.spot) : opts;   // de preferência, um lugar diferente do anterior
    c.spot = s[Math.floor(hash(this.seed % 9973, slotCode(c.slot), 700 + (c.gen ?? 0)) * s.length) % s.length];   // mesmo lugar para os 4 jogadores
    const p = this.map.world.campSpots[c.spot]; c.x = p.x; c.y = p.y;
    return true;
  }
  spawnCamp(c) {
    const d = c.def, m = this.map;
    if (c.kind !== 'tower') {
      if (!this.pickSpot(c)) { c.deadUntil = this.state.now + 10; return; }
      m.rect(c.x, c.y, c.x + d.fw - 1, c.y + d.fh - 1, (xx, yy, i) => { m.block[i] = 1; });
    }
    const img = d.boss ? null : d.monster ? A.monsters[d.img] : A.buildings[c.color][d.img];
    c.building = this.add(new Castle({ x: c.x, y: c.y, fw: d.fw, fh: d.fh, baseY: d.baseY, team: c.color, img }, d.hp, d.radius));
    c.building.camp = c;
    c.guards = []; c.awake = false;   // os defensores só aparecem quando uma marcha chega perto (mundo mais leve)
    c.roster = Object.entries(d.guards).flatMap(([t, n]) => Array(n).fill(t));
    c.deadUntil = 0;
    delete this.state.camps[c.slot];
    if (c.kind === 'boss') { delete this.state.bossDead[c.slot]; this.wakeCamp(c); }   // o chefe fica sempre à vista
    if (this.ready) this.effect('dust2', c.building.x, c.building.y - 20, { scale: 2 });
  }
  /** uma marcha chegou perto: os defensores aparecem */
  wakeCamp(c) {
    if (c.awake || !c.building) return;
    c.awake = true;
    if (c.rivalTower && c.building === c.rivalTower) { this.syncRivalGuards(c); return; }
    const d = c.def, f = c.building.front;
    c.guards = [];
    (c.roster ?? []).forEach((type, i) => {
      const a = Math.PI * (.15 + .7 * ((i * .618) % 1)), r = 70 + (i % 3) * 34 + (UNITS[type].role !== 'melee' ? -30 : 20);
      const post = { x: f.x + Math.cos(a) * r * (i % 2 ? 1 : -1) * 1.3, y: f.y + Math.sin(a) * r * .55 + 10 };
      if (!this.walkableAt(post.x, post.y)) { post.x = f.x + (Math.random() - .5) * 60; post.y = f.y + 10; }
      const u = this.add(new Unit(c.color, type, post.x, post.y, d.ulv));
      if (d.ulv > 1) { const k = CAMP_LEVEL_MULT[d.ulv - 1] / LEVEL_MULT[d.ulv - 1], s = u.stats; s.hp = Math.round(s.hp * k); s.def = Math.round((s.def ?? 0) * k); if (s.dmg) s.dmg = Math.round(s.dmg * k * 10) / 10; if (s.heal) s.heal = Math.round(s.heal * k * 10) / 10; u.hp = u.maxHp = s.hp; }
      u.side = 'enemy'; u.camp = c; u.post = post; u.guardPose = type !== 'archer' && !UNITS[type].monster && Math.random() < .5;
      u.flip = post.x > f.x ? false : true;
      if (c.kind === 'boss') { u.post = { x: f.x, y: f.y + 30 }; u.x = u.post.x; u.y = u.post.y; u.hideBar = true; u.guardPose = false; u.flip = true; }
      c.guards.push(u);
      if (this.ready) this.effect('dust1', u.x, u.y - 10, { scale: 1.1 });
    });
  }
  /** ninguém mais por perto: os defensores voltam a ser só uma lista (quem morreu continua morto) */
  sleepCamp(c) {
    if (!c.awake) return;
    c.awake = false;
    if (!(c.rivalTower && c.building === c.rivalTower)) c.roster = c.guards.filter(u => u.alive).map(u => u.type);
    for (const u of c.guards) u.alive = false;
    c.guards = [];
  }
  /** quantos defensores de cada tipo (acordados ou não) */
  campGuardCounts(c) {
    const o = {};
    if (!c.building) return o;
    if (c.awake) { for (const u of c.guards) if (u.alive) o[u.type] = (o[u.type] ?? 0) + 1; return o; }
    if (c.rivalTower && c.building === c.rivalTower) { for (const [t, n] of Object.entries(this.rivalGar[c.slot]?.n ?? {})) if (n > 0 && UNITS[t]) o[t] = n; return o; }
    for (const t of c.roster ?? []) o[t] = (o[t] ?? 0) + 1;
    return o;
  }
  /** cor das tropas que defendem c */
  campColor(c) { return c.rivalTower && c.building === c.rivalTower ? this.seatColor(this.towerSeat[c.slot]) ?? 'red' : c.color; }
  /** recompensas de vitória: saque (entregue na volta), gemas na hora e XP do herói */
  winRewards(c, march, b) {
    if (march?.hero) {   // XP do herói (covil de monstros vale mais)
      const xp = Math.round(HERO.xpCamp(c.level) * (c.def.boss ? BOSS.xp : c.def.monster ? 1.5 : 1));
      this.state.addHeroXp(xp, this.state.heroById(march.hero.heroId));
      this.float(`+${xp} XP do herói`, b.x, b.y - 300, '#ffe27a', 26);
    }
    if (!march) return;
    const B = this.state.bonus();
    const mh = march.hero && this.state.heroById(march.hero.heroId);
    const luck = (mh && this.state.hasTrait(mh, 'lucky') ? .15 : 0) + (mh ? this.state.gearEff(mh).loot ?? 0 : 0);   // traço Sortudo + Cristal Feérico
    march.loot = Object.fromEntries(Object.entries(c.def.loot).map(([k, v]) => [k, Math.round(v * (1 + B.loot + luck))]));
    const gems = (c.def.gems ?? GEM_DROP[c.level] ?? 1) + (Math.random() < B.gemChance ? 1 : 0);   // Lua das Gemas: chance de +1
    this.state.gems += gems;
    this.float(`+${gems} gema${gems > 1 ? 's' : ''}`, b.x, b.y - 250, '#d9a8ff', 30); fx('gold', b.x, b.y - 160, 1.6);
    this.hooks.gems?.(gems);
    march.phase = 'return';
    for (const u of march.units) u.target = null;
  }
  destroyCamp(c, march) {
    if (c.kind === 'tower') return this.captureTower(c, march);
    const b = c.building, m = this.map;
    for (let i = 0; i < 6; i++) setTimeout(() => this.effect(i % 2 ? 'explosion1' : 'explosion2', b.x + (Math.random() - .5) * b.radius * 1.6, b.y - Math.random() * 120, { scale: 1.1, sortBias: 200 }), i * 200);
    setTimeout(() => { b.alive = false; }, 700);
    for (const g of c.guards) if (g.alive) { g.alive = false; this.effect('dust2', g.x, g.y - 20, { scale: 1.5 }); }
    m.rect(c.x, c.y, c.x + c.def.fw - 1, c.y + c.def.fh - 1, (xx, yy, i) => { m.block[i] = 0; });
    c.building = null; c.guards = [];
    const boss = c.kind === 'boss', secs = boss ? BOSS.respawn : CAMP_RESPAWN * (.8 + Math.random() * .6);
    c.deadUntil = this.state.now + secs;   // volta em outro lugar da área
    c.gen = (c.gen ?? 0) + 1;
    if (boss) this.state.bossDead[c.slot] = c.deadUntil;   // o chefe é de cada jogador (não vai para o servidor)
    else { this.state.camps[c.slot] = { deadUntil: c.deadUntil }; this.net?.killCamp(c.slot, Math.round(secs), c.gen); }
    this.state.stats.victories++;
    if (march) { this.state.mission('win'); if (c.def.monster) this.state.mission('monster'); }
    this.hooks.battleEnd?.();
    this.winRewards(c, march, b);
    if (march) this.float('VITÓRIA!', b.x, b.y - 200, '#ffe27a', 34);
    const g = c.def.gems ?? GEM_DROP[c.level] ?? 1;
    if (boss) { this.hooks.notice(`👑 ${c.def.name} derrotado! +${g} gemas · as tropas voltam com o tesouro. Ele volta em ${Math.round(secs / 60)} min`, 'gold', 6000); return; }
    this.hooks.notice(`${campName(c)} destruído! +${g} gema${g > 1 ? 's' : ''} · tropas voltando com o saque. Ele reaparece em outro lugar de ${this.areas[c.region].name}`, 'gold', 3200);
  }
  /** torre inimiga derrotada: vira sua (azul) e conta para o controle da área */
  captureTower(c, march) {
    const b = c.building, st = this.state, a = this.areas[c.region];
    for (let i = 0; i < 4; i++) setTimeout(() => this.effect(i % 2 ? 'explosion1' : 'explosion2', b.x + (Math.random() - .5) * 80, b.y - Math.random() * 120, { scale: 1, sortBias: 200 }), i * 150);
    setTimeout(() => { b.alive = false; }, 450);
    for (const g of c.guards) if (g.alive) { g.alive = false; this.effect('dust2', g.x, g.y - 20, { scale: 1.5 }); }
    c.building = null; c.guards = [];
    st.towers[c.slot] = true; delete st.camps[c.slot];
    const from = this.towerSeat[c.slot];
    if (from != null) {   // era de outro jogador
      delete this.towerSeat[c.slot]; delete this.rivalGar[c.slot]; c.rivalTower = null;
      this.net?.conquerTower(c.slot);
      setTimeout(() => this.hooks.notice(`⚔ Torre tomada de ${this.seatName(from)}!`, 'gold', 4500), 600);
      st.notify('crown_laurel', `Você tomou a torre de ${this.seatName(from)} em ${a.name}`, 'gold');
    } else this.net?.claimTower(c.slot);
    st.nextRaid = Math.max(st.nextRaid ?? 0, st.now + RAID.first);   // os vizinhos reagem
    setTimeout(() => { this.syncTower(c); this.float('Torre capturada!', b.x, b.y - 140, '#8fd0ff', 30); }, 480);
    st.stats.victories++;
    if (march) { st.mission('win'); st.mission('tower'); }
    this.hooks.battleEnd?.();
    this.winRewards(c, march, b);
    this.syncAreas();
    const own = this.areaOwned(a), need = this.areaNeed(a);
    if (!this.areaControlled(a)) this.hooks.notice(`Torre capturada! ${a.name}: ${own}/${a.towers.length} torres — domine ${need} para receber a renda`, 'gold', 5000);
  }
  /** sua torre: prédio azul com vida (pode ser atacada por contra-ataques) */
  syncTower(c) {
    if (c.tower?.alive) return;
    const hp = TOWER.ownHp(c.level) * (1 + this.state.bonus().mineHp);
    c.tower = this.add(new Castle({ x: c.x, y: c.y, fw: c.def.fw, fh: c.def.fh, baseY: 226, team: PLAYER, img: A.buildings[PLAYER].Tower }, hp, 60));
    c.tower.towerOf = c;
    if (this.ready) for (let i = 0; i < 4; i++) this.effect('dust2', c.tower.x + (Math.random() - .5) * 90, c.tower.y - 20, { scale: 1.4 });
  }
  isOwnedTower(c) { return c.kind === 'tower' && !!this.state.towers[c.slot]; }
  /** situação da torre de controle: sua, de outro jogador, inimiga (livre para capturar) ou em ruínas */
  towerLook(c) {
    if (this.isOwnedTower(c)) return { st: 'mine', color: '#4fb4ff', dark: 'rgba(29,79,143,.92)', who: 'Você' };
    const seat = this.towerSeat[c.slot];
    if (seat != null && c.rivalTower) return { st: 'rival', color: COLORS[this.seatColor(seat)]?.color ?? '#e2533f', dark: 'rgba(90,24,20,.92)', who: this.seatName(seat) };
    if (c.building) return { st: 'enemy', color: '#ffd84a', dark: 'rgba(43,29,19,.9)' };
    return { st: 'ruin', color: '#b9a58a', dark: 'rgba(43,29,19,.75)' };
  }
  /** bandeira na cor do dono no alto da torre (tremula) */
  towerFlag(ctx, x, y, color, t, seed) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2716'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 86); ctx.stroke();
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y - 88, 5, 0, 7); ctx.fill();
    const L = 58, H = 36, top = y - 84;
    ctx.beginPath(); ctx.moveTo(x + 2, top);
    for (let i = 1; i <= 8; i++) { const u = i / 8; ctx.lineTo(x + 2 + L * u, top + Math.sin(t * 5 + u * 4 + seed) * 5 * u); }
    ctx.lineTo(x + 2 + L * .82, top + H / 2 + Math.sin(t * 5 + 3.3 + seed) * 4);
    for (let i = 8; i >= 0; i--) { const u = i / 8; ctx.lineTo(x + 2 + L * u, top + H + Math.sin(t * 5 + u * 4 + seed) * 5 * u); }
    ctx.closePath();
    ctx.fillStyle = color; ctx.strokeStyle = 'rgba(30,18,10,.85)'; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x + 4, top + 4, L * .5, 5);
    ctx.restore();
  }
  /** canto do OUTRO jogador que está atacando c agora (ou null) */
  lockedBy(c) { const L = this.locks[c.slot]; return L && L.seat !== this.slot && L.until > Date.now() ? L.seat : null; }
  remoteLock(slot, seat, until) { this.locks[slot] = { seat, until }; }
  remoteUnlock(slot) { delete this.locks[slot]; }
  /** cheguei depois: outro jogador travou o alvo primeiro */
  lostLock(slot) {
    this.myLocks.delete(slot);
    const c = this.camps.find(k => k.slot === slot);
    if (c) this.abortMarchesTo(c, 'Outro jogador já está atacando este alvo: suas tropas estão voltando');
  }
  /** trava os alvos das suas marchas e libera os que acabaram (chamado 2x por segundo) */
  syncLocks() {
    const want = new Set(this.marches.filter(m => m.phase === 'go' && m.camp && m.units.some(u => u.alive)).map(m => m.camp.slot));
    for (const s of want) if (!this.myLocks.has(s)) { this.myLocks.add(s); this.net.lockTarget(s).then(ok => { if (ok === false) this.lostLock(s); }); }
    for (const s of [...this.myLocks]) if (!want.has(s)) { this.myLocks.delete(s); this.net.unlockTarget(s); }
  }
  /** publica a guarnição das suas torres quando muda e manda as baixas causadas nas dos outros */
  syncGarrisons() {
    const st = this.state;
    for (const slot of Object.keys(st.towers)) {
      const n = { ...(st.garrison[slot] ?? {}) }; delete n.hero;
      const key = JSON.stringify(n);
      if (this.garSent[slot] === key) continue;
      this.garSent[slot] = key;
      this.net.setGarrison(slot, { n, lv: Object.fromEntries(Object.keys(n).map(t => [t, st.unitLevel[t] ?? 1])) });
    }
    for (const [slot, d] of Object.entries(this.pendingHits)) this.net.hitGarrison(slot, d);
    this.pendingHits = {};
    if (this.lostAway.length) {
      for (const L of this.lostAway) { const c = this.camps.find(k => k.slot === L.slot); const tx = `Enquanto você estava fora, ${this.seatName(L.by)} tomou sua torre em ${c ? this.areas[c.region].name : 'um território'}. A guarda caiu.`; this.hooks.notice('⚔ ' + tx, 'red', 7000); this.state.notify('flag_x', tx, 'red'); }
      this.lostAway = [];
    }
  }
  /** hora real (ms) → relógio do jogo */
  wallToNow(ms) { return this.state.now + (ms - Date.now()) / 1000; }
  /** tira um acampamento do mapa sem recompensa (outro jogador destruiu) */
  removeCamp(c) {
    const b = c.building, m = this.map;
    if (b) { b.alive = false; this.effect('explosion1', b.x, b.y - 60, { scale: 1.1, sortBias: 200 }); }
    for (const g of c.guards) if (g.alive) { g.alive = false; this.effect('dust2', g.x, g.y - 20, { scale: 1.2 }); }
    if (c.kind !== 'tower') m.rect(c.x, c.y, c.x + c.def.fw - 1, c.y + c.def.fh - 1, (xx, yy, i) => { m.block[i] = 0; });
    c.building = null; c.guards = [];
  }
  /** suas marchas indo para c voltam para casa */
  abortMarchesTo(c, why) {
    let n = 0;
    for (const m of this.marches) if (m.camp === c && m.phase === 'go') { this.recall(m); n++; }
    if (n) this.hooks.notice(why, 'red', 4500);
  }
  /** torre de outro jogador: prédio na cor dele com a guarnição que ele mandou · dá para atacar e tomar */
  makeRivalTower(c) {
    if (c.rivalTower?.alive) return this.syncRivalGuards(c);
    const color = this.seatColor(this.towerSeat[c.slot]) ?? 'red', d = c.def;
    const b = this.add(new Castle({ x: c.x, y: c.y, fw: d.fw, fh: d.fh, baseY: 226, team: color, img: A.buildings[color].Tower }, TOWER.ownHp(c.level), 60));
    b.camp = c; c.building = c.rivalTower = b; c.guards = []; c.awake = false;
    this.syncRivalGuards(c);
  }
  /** deixa os guardas da torre do rival iguais à guarnição publicada por ele */
  syncRivalGuards(c) {
    const b = c.rivalTower; if (!b?.alive) return;
    if (!c.awake) { c.guards = []; return; }
    const G = this.rivalGar[c.slot] ?? {}, want = G.n ?? {}, color = this.seatColor(this.towerSeat[c.slot]) ?? 'red', f = b.front;
    c.guards = c.guards.filter(u => u.alive);
    const have = {}; for (const u of c.guards) have[u.type] = (have[u.type] ?? 0) + 1;
    for (const t of new Set([...Object.keys(have), ...Object.keys(want)])) {
      if (t === 'hero' || !UNITS[t]) continue;
      for (let k = have[t] ?? 0; k > (want[t] ?? 0); k--) { const u = c.guards.find(x => x.type === t && x.alive); if (u) { u.alive = false; if (this.ready) this.effect('dust2', u.x, u.y - 20, { scale: 1.4 }); } }
      for (let k = have[t] ?? 0; k < (want[t] ?? 0); k++) {
        const i = c.guards.length, post = { x: f.x - 110 + (i % 5) * 52, y: f.y + 30 + Math.floor(i / 5) * 40 };
        if (!this.walkableAt(post.x, post.y)) { post.x = f.x + (Math.random() - .5) * 60; post.y = f.y + 30; }
        const u = this.add(new Unit(color, t, post.x, post.y, G.lv?.[t] ?? 1));
        u.side = 'enemy'; u.camp = c; u.post = post; u.rivalOf = c; u.ring = COLORS[color]?.color;
        this.fortify(u);
        u.guardPose = t !== 'archer' && Math.random() < .5; u.flip = Math.random() < .5;
        c.guards.push(u);
      }
    }
    c.guards = c.guards.filter(u => u.alive);
  }
  /** dono da torre mudou a guarnição */
  remoteGarrison(slot, seat, g) {
    if (this.towerSeat[slot] !== seat) return;
    const c = this.camps.find(k => k.slot === slot);
    // no meio do seu ataque, a notícia do dono pode chegar atrasada: só aceita baixas (não ressuscita quem você já derrubou)
    if (c && this.marches.some(m => m.camp === c && m.phase === 'go')) {
      const cur = this.rivalGar[slot]?.n ?? {}, n = {};
      for (const [t, v] of Object.entries(g?.n ?? {})) n[t] = Math.min(v, cur[t] ?? v);
      g = { ...g, n };
    }
    this.rivalGar[slot] = g ?? {};
    if (c) this.syncRivalGuards(c);
  }
  /** lê a guarnição da torre do rival direto do banco (ao clicar e ao atacar) */
  refreshRival(c) {
    const seat = this.towerSeat[c.slot];
    if (seat == null || !this.net?.fetchGarrison) return;
    this.net.fetchGarrison(c.slot).then(g => { if (g && this.towerSeat[c.slot] === seat) this.remoteGarrison(c.slot, seat, g); });
  }
  /** alguém entrou no mapa: republica suas guarnições para ele ver */
  remoteHello() { this.garSent = {}; }
  /** outro jogador matou tropas de uma guarnição (sua ou de um terceiro) */
  remoteHit(slot, d) {
    const c = this.camps.find(k => k.slot === slot); if (!c) return;
    for (const [t, n] of Object.entries(d ?? {})) {
      if (this.state.towers[slot]) {   // sua torre: suas tropas de guarda caem
        for (let k = 0; k < n; k++) { const u = this.guardsOf(c).find(x => x.type === t); if (u) this.kill(u); else { const g = this.state.garrison[slot]; if (g?.[t]) { g[t]--; if (!g[t]) delete g[t]; } } }
        if (this.state.garrison[slot] && !this.state.garrisonOf(slot)) delete this.state.garrison[slot];
      } else {
        const G = this.rivalGar[slot]; if (G?.n?.[t]) G.n[t] = Math.max(0, G.n[t] - n);
        this.syncRivalGuards(c);
      }
    }
  }
  /** sua torre foi tomada por outro jogador (ao vivo) */
  loseTowerTo(c, seat) {
    const st = this.state, h = c.tower, a = this.areas[c.region];
    delete st.towers[c.slot];
    if (h) { for (let i = 0; i < 5; i++) this.effect(i % 2 ? 'explosion1' : 'explosion2', h.x + (Math.random() - .5) * 100, h.y - Math.random() * 90, { scale: .9, sortBias: 200 }); h.alive = false; c.tower = null; }
    this.recallGarrison(c, true);   // quem sobrou da guarda volta para a vila
    delete this.garSent[c.slot];
    this.hooks.battleEnd?.();
    this.hooks.notice(`⚔ Sua torre em ${a.name} foi tomada por ${this.seatName(seat)}! Mande tropas para retomar`, 'red', 7000);
    st.notify('flag_x', `${this.seatName(seat)} tomou sua torre em ${a.name}`, 'red');
  }
  seatName(seat) { const r = this.rivals.find(x => x.slot === seat); return r?.b.who ? `${r.b.who.crest ?? '👤'} ${r.b.who.username}` : 'outro jogador'; }
  /** outro jogador destruiu um acampamento */
  remoteCamp(slot, gen, untilMs) {
    const c = this.camps.find(k => k.slot === slot);
    if (!c || c.kind === 'tower' || (c.gen ?? 0) >= gen) return;
    c.gen = gen;
    if (c.building) this.removeCamp(c);
    c.deadUntil = this.wallToNow(untilMs);
    this.state.camps[slot] = { deadUntil: c.deadUntil };
    this.abortMarchesTo(c, `${campName(c)} foi destruído por outro jogador: suas tropas estão voltando`);
  }
  /** outro jogador conquistou uma torre */
  remoteTower(slot, seat) {
    const c = this.camps.find(k => k.slot === slot);
    if (!c || c.kind !== 'tower' || seat === this.slot || this.towerSeat[slot] === seat) return;
    if (this.state.towers[slot]) this.loseTowerTo(c, seat);
    if (c.building) this.removeCamp(c);
    this.towerSeat[slot] = seat; this.rivalGar[slot] = {};   // dono novo, guarnição vazia
    c.rivalTower = null;
    this.makeRivalTower(c);
    this.abortMarchesTo(c, `A torre foi conquistada por ${this.seatName(seat)}: suas tropas estão voltando`);
    this.syncAreas();
  }
  /** posições das marchas de outro jogador (chegam ~2x por segundo) */
  remoteSquads(seat, list) {
    const color = this.seatColor(seat) ?? 'red', now = performance.now();
    for (const s of list) {
      const key = seat + ':' + s.id;
      let g = this.ghosts.get(key);
      if (!g) { g = { seat, units: [] }; this.ghosts.set(key, g); }
      g.seen = now;
      while (g.units.length > s.u.length) g.units.pop().alive = false;
      s.u.forEach(([type, x, y, atk, hd = '', hp], i) => {
        let u = g.units[i];
        if (!u || u.type !== type || u.hd !== hd) { if (u) u.alive = false; u = g.units[i] = this.add(new GhostUnit(color, type, x, y, hd)); u.type = type; }
        u.fix(x, y, !!atk); u.hpk = hp == null ? null : hp / 100;
      });
    }
    // ataque a uma torre SUA: esconde seus guardas e mostra os que o atacante está simulando (mesma batalha nas duas telas)
    for (const s of list) {
      if (!s.t || !s.d || !this.state.towers[s.t]) continue;
      const c = this.camps.find(k => k.slot === s.t); if (!c) continue;
      if (!this.pvp[s.t]) { this.hooks.notice(`⚔ ${this.seatName(seat)} está atacando sua torre em ${this.areas[c.region].name}!`, 'red', 6000); this.state.notify('swords_shield', `${this.seatName(seat)} atacou sua torre em ${this.areas[c.region].name}`, 'red'); }
      this.pvp[s.t] = { seen: now, by: seat };
      for (const u of this.guardsOf(c)) u.hidden = true;
      if (c.tower && s.h != null) c.tower.hp = Math.max(1, c.tower.maxHp * s.h / 100);
      const key = seat + ':def:' + s.t;
      let g = this.ghosts.get(key);
      if (!g) { g = { seat, units: [] }; this.ghosts.set(key, g); }
      g.seen = now;
      while (g.units.length > s.d.length) g.units.pop().alive = false;
      s.d.forEach(([type, x, y, atk, , hp], i) => {
        let u = g.units[i];
        if (!u || u.type !== type) { if (u) u.alive = false; u = g.units[i] = this.add(new GhostUnit(PLAYER, type, x, y)); u.type = type; u.ring = COLORS[PLAYER].color; }
        u.fix(x, y, !!atk); u.hpk = hp == null ? null : hp / 100;
      });
    }
    // marchas que esse jogador não mandou mais: acabaram
    const ids = new Set(list.flatMap(s => s.t && s.d && this.state.towers[s.t] ? [seat + ':' + s.id, seat + ':def:' + s.t] : [seat + ':' + s.id]));
    for (const [k, g] of this.ghosts) if (g.seat === seat && !ids.has(k)) { for (const u of g.units) u.alive = false; this.ghosts.delete(k); }
  }
  /** pacote das suas marchas para os outros jogadores */
  squadPacket() {
    const r = v => Math.round(v);
    const hd = u => (u.heroId && this.state.heroById(u.heroId)?.def) || '';
    return this.marches.map(m => ({ id: Math.round(m.id % 1e9), u: m.units.filter(u => u.alive).map(u => {
      const e = [u.type, r(u.x), r(u.y), u.state === 'attack' ? 1 : 0, u.type === 'hero' ? hd(u) : ''];
      if (u.hp < u.maxHp) e.push(Math.round(u.hp / u.maxHp * 100));
      return e;
    }), ...this.pvpPart(m) })).filter(s => s.u.length);
  }
  /** atacando a torre de outro jogador: manda os guardas dele (como você os vê) e a vida da torre, para ele ver a mesma batalha */
  pvpPart(m) {
    const c = m.camp;
    if (!c || m.phase !== 'go' || !c.rivalTower || c.building !== c.rivalTower || !c.awake) return {};
    const r = v => Math.round(v), b = c.building;
    return { t: c.slot, h: Math.round(b.hp / b.maxHp * 100),
      d: c.guards.filter(u => u.alive).map(u => [u.type, r(u.x), r(u.y), u.state === 'attack' ? 1 : 0, '', Math.round(u.hp / u.maxHp * 100)]) };
  }
  /* ---------- guarnição das torres ---------- */
  /** posto de vigia da i-ésima tropa (em fileiras na frente da torre) */
  guardPost(c, i) {
    const p = this.campCenter(c), x = p.x - 110 + (i % 5) * 52, y = p.y + 30 + Math.floor(i / 5) * 40;
    return this.walkableAt(x, y) ? { x, y } : { x: p.x + (Math.random() - .5) * 60, y: p.y + 30 };
  }
  guardsOf(c) { return this.units.filter(u => u.alive && u.station === c); }
  /** fortificação: tropa defendendo uma torre de território (sua guarnição ou a de um rival) ganha vida, defesa e ataque */
  fortify(u) {
    const F = TOWER.fort; u.fort = true;
    u.stats.def += F.def;
    u.stats.hp = Math.round(u.stats.hp * (1 + F.hp)); u.hp = u.maxHp = u.stats.hp;
    if (u.stats.dmg) u.stats.dmg = Math.round(u.stats.dmg * (1 + F.dmg) * 10) / 10;
    return u;
  }
  spawnGuard(c, type, from) {
    const B = this.state.bonus(), f = from ?? this.homeFront;
    const i = this.guardsOf(c).length;
    const u = this.add(new Unit(PLAYER, type, f.x + (Math.random() - .5) * 60, f.y + Math.random() * 30, this.state.unitLevel[type], B));
    u.side = 'player'; u.station = c; u.stats.def += B.garDef;
    this.fortify(u);
    u.post = this.guardPost(c, i);
    u.guardPose = Math.random() < .5;
    return u;
  }
  /** veste a unidade "hero" com a arte, os atributos, as habilidades e os traços do herói h */
  dressHero(u, h, B) {
    const D = HEROES[h.def], L = D.look;
    u.heroId = h.id; u.stats = this.state.heroStats(h, B); u.hp = u.maxHp = u.stats.hp;
    u.sheets = A.units[L.color]?.[L.type] ?? A.units[PLAYER][L.type] ?? u.sheets; u.scale = L.scale;
    u.anim.play(u.sheets.idle, { restart: true });
    u.bloodthirst = this.state.hasTrait(h, 'bloodthirst'); u.cautious = this.state.hasTrait(h, 'cautious');
  }
  /** manda tropas da vila para vigiar a torre (saem do exército: não ocupam vaga) */
  sendGarrison(c, counts) {
    const st = this.state, total = Object.values(counts).reduce((s, n) => s + n, 0);
    if (!this.isOwnedTower(c)) return 'Capture a torre primeiro';
    if (!total) return 'Escolha pelo menos uma tropa';
    if (counts.hero) return 'Heróis não ficam de guarda nas torres';
    if (st.garrisonOf(c.slot) + total > RAID.garrisonMax) return `A torre comporta no máximo ${RAID.garrisonMax} tropas`;
    for (const [t, n] of Object.entries(counts)) if (n > st.army[t]) return 'Tropas insuficientes';
    const g = st.garrison[c.slot] ??= {};
    for (const [t, n] of Object.entries(counts)) for (let k = 0; k < n; k++) {
      st.army[t]--; g[t] = (g[t] ?? 0) + 1;
      const u = this.spawnGuard(c, t);
      this.effect('dust1', u.x, u.y - 10, { scale: 1.2 });
    }
    st.mission('guard', total);
    return '';
  }
  /** a guarnição volta para a vila (precisa de vaga no exército, a não ser que a torre tenha caído) */
  recallGarrison(c, force = false) {
    const st = this.state, g = st.garrison[c.slot];
    if (!g || !st.garrisonOf(c.slot)) return 'Nenhuma tropa vigiando esta torre';
    if (!force && (this.raidOn(c) || this.pvp[c.slot])) return 'A torre está sob ataque: a guarnição não pode sair agora';
    const house = Object.entries(g).reduce((s, [t, n]) => s + n * UNITS[t].house, 0);
    if (!force && st.armyUsed() + house > st.capacity()) return 'Sem vaga no exército: construa ou melhore Casas';
    for (const u of this.guardsOf(c)) { u.station = null; u.homeward = true; u.target = null; }
    for (const [t, n] of Object.entries(g)) st.away[t] = (st.away[t] ?? 0) + n;
    delete st.garrison[c.slot];
    return '';
  }

  /* ---------- contra-ataques às suas torres ---------- */
  raidOn(c) { return this.raids.find(r => r.c === c); }
  updateRaids(dt) {
    const st = this.state;
    const mine = this.camps.filter(c => this.isOwnedTower(c) && c.tower);
    if (RAID.enabled && mine.length && st.nextRaid !== null && st.now >= st.nextRaid && !this.raids.length) {
      const [a, b] = RAID.every;
      st.nextRaid = st.now + a + Math.random() * (b - a);
      this.startRaid(mine[Math.floor(Math.random() * mine.length)]);
    }
    for (const r of this.raids) {
      r.units = r.units.filter(u => u.alive);
      const h = r.c.tower;
      if (!h || !h.alive) { r.done = true; continue; }
      if (!r.units.length) {          // todos os atacantes caíram: vitória da guarnição
        r.done = true;
        const gems = RAID.gems(r.c.level);
        st.gems += gems; this.hooks.gems?.(gems);
        this.float(`Ataque repelido! +${gems} gema${gems > 1 ? 's' : ''}`, h.x, h.y - 200, '#d9a8ff', 28);
        this.hooks.battleEnd?.();
        this.hooks.notice(`Ataque à torre repelido! +${gems} gema${gems > 1 ? 's' : ''}`, 'gold', 4000);
      }
    }
    this.raids = this.raids.filter(r => !r.done);
    // torre e guarnição se recuperam quando não há ataque
    for (const c of mine) if (!this.raidOn(c)) {
      c.tower.hp = Math.min(c.tower.maxHp, c.tower.hp + 15 * dt);
      for (const u of this.guardsOf(c)) u.hp = Math.min(u.maxHp, u.hp + 10 * dt);
    }
  }
  /** um acampamento vizinho manda tropas contra a sua torre */
  startRaid(c) {
    const p = this.campCenter(c);
    const from = this.camps.filter(o => o.building && o.kind === 'camp').sort((a, b) =>
      (this.fogged(a.building.x, a.building.y) - this.fogged(b.building.x, b.building.y)) || (dist(a.building, p) - dist(b.building, p)))[0];
    let f = from?.building.front;
    if (!f) for (let k = 0; k < 20 && !f; k++) { const a = Math.random() * 6.28, q = { x: p.x + Math.cos(a) * 900, y: p.y + Math.sin(a) * 600 }; if (this.walkableAt(q.x, q.y)) f = q; }
    if (!f) return;
    const color = from?.color ?? 'red', lv = RAID.ulv(c.level), r = { c, units: [], from }, h = c.tower;
    let i = 0;
    for (const [type, n] of Object.entries(RAID.army(c.level))) for (let k = 0; k < n; k++, i++) {
      const u = this.add(new Unit(color, type, f.x + (Math.random() - .5) * 80, f.y + Math.random() * 40, lv));
      u.side = 'enemy'; u.raid = r; u.think = i * .1;
      u.post = { x: h.front.x + (Math.random() - .5) * 120, y: h.front.y + 20 + Math.random() * 40 };
      r.units.push(u);
      this.effect('dust1', u.x, u.y - 10, { scale: 1.2 });
    }
    this.raids.push(r);
    const g = this.state.garrisonOf(c.slot), a = this.areas[c.region];
    this.hooks.notice(`⚠ Inimigos atacando sua torre em ${a.name}! ${g ? `${g} tropa${g > 1 ? 's' : ''} de guarda` : 'Sem guarnição: mande tropas para defender'}`, 'red', 6000);
  }
  /** sua torre caiu: os inimigos reocupam depois de um tempo e a área pode deixar de ser sua */
  loseTower(c) {
    const st = this.state, h = c.tower, a = this.areas[c.region];
    delete st.towers[c.slot];
    for (let i = 0; i < 5; i++) this.effect(i % 2 ? 'explosion1' : 'explosion2', h.x + (Math.random() - .5) * 100, h.y - Math.random() * 90, { scale: .9, sortBias: 200 });
    h.alive = false; c.tower = null;
    this.recallGarrison(c, true);   // quem sobrou da guarnição volta para a vila
    const r = this.raidOn(c);
    if (r) for (const u of r.units) if (u.alive) { u.alive = false; this.effect('dust2', u.x, u.y - 20, { scale: 1.4 }); }
    c.deadUntil = st.now + TOWER.rearm;
    st.camps[c.slot] = { deadUntil: c.deadUntil };
    this.hooks.battleEnd?.();
    this.hooks.notice(`Sua torre em ${a.name} caiu! Os inimigos reocupam em ${Math.round(TOWER.rearm / 60)} min`, 'red', 6000);
    this.syncAreas();
  }

  campInfo(c) {
    const alive = {};
    Object.assign(alive, this.campGuardCounts(c));
    return {
      level: c.level, colorName: COLORS[c.color].name, name: campName(c), guards: c.building ? alive : {}, loot: c.def.loot,
      dead: !c.building, respawn: Math.max(0, Math.ceil(c.deadUntil - this.state.now)),
      hp: c.building ? c.building.hp / c.building.maxHp : 0, ulv: c.def.ulv, ...this.bossInfo(c),
      attacking: this.marches.some(m => m.camp === c && m.phase === 'go'),
      power: c.rivalTower && c.building === c.rivalTower ? Object.entries(this.campGuardCounts(c)).reduce((s, [t, n]) => s + n * UNITS[t].hp, 0) + c.building.maxHp / 2
        : Object.entries(c.def.guards).reduce((s, [t, n]) => s + n * UNITS[t].hp * (c.def.ulv > 1 ? 1.4 : 1), 0),
      rival: c.rivalTower && c.building === c.rivalTower ? this.seatName(this.towerSeat[c.slot]) : null,
    };
  }

  /** chefe: vida atual/máxima e força (cai junto com a vida) */
  bossInfo(c) {
    if (c.kind !== 'boss') return {};
    const u = c.guards.find(g => g.alive), max = u?.maxHp ?? UNITS.darkknight.hp, hp = c.building ? u?.hp ?? max : 0;
    return { bossHp: Math.ceil(hp), bossMax: max, hp: hp / max, bossPower: Math.round(BOSS.power * hp / max) };
  }
  /** barra grande de vida do chefe, com os números */
  bossBar(ctx, x, y, hp, max) {
    const w = 200, h = 15, k = Math.max(0, hp / max), txt = `${Math.ceil(hp).toLocaleString('pt-BR')} / ${max.toLocaleString('pt-BR')}`;
    ctx.fillStyle = 'rgba(20,8,10,.9)'; ctx.fillRect(x - w / 2 - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = '#4a1218'; ctx.fillRect(x - w / 2, y, w, h);
    ctx.fillStyle = k > .5 ? '#e2333f' : k > .25 ? '#f0803a' : '#ffd24a'; ctx.fillRect(x - w / 2, y, w * k, h);
    ctx.font = '700 13px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = '#1a0a0c'; ctx.strokeText(txt, x, y + h / 2 + 1);
    ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y + h / 2 + 1);
  }
  /* ---------- marchas ---------- */
  startMarch(camp, counts, heroId = this.state.hero.id) {
    const H = counts.hero ? this.state.heroById(heroId) : null;
    if (counts.hero && !this.state.heroReady(H)) return H && this.state.heroWounded(H) ? 'Este herói está ferido: espere ele se recuperar' : 'Este herói não está na vila';
    const total = Object.values(counts).reduce((s, n) => s + n, 0);
    if (!total) return 'Escolha pelo menos uma tropa';
    if (!camp.building) return 'Acampamento em ruínas';
    const ls = this.lockedBy(camp);
    if (ls != null) return `${this.seatName(ls)} já está atacando este alvo: espere a batalha acabar`;
    for (const [t, n] of Object.entries(counts)) if (t !== 'hero' && n > this.state.army[t]) return 'Tropas insuficientes';
    const cap = this.state.marchCap(counts, H);
    if (this.state.marchTroops(counts) > cap) return counts.hero ? `Liderança do herói: no máximo ${cap} tropas` : `Sem herói, um capitão leva no máximo ${cap} tropas`;
    const march = { id: Date.now() + Math.random(), camp, units: [], phase: 'go', loot: null, start: this.state.now };
    const f = this.homeFront, bonus = this.state.marchBonus(counts, H);
    let i = 0;
    for (const t of MILITARY) for (let k = 0; k < (counts[t] ?? 0); k++, i++) {
      if (t !== 'hero') { this.state.army[t]--; this.state.away[t] = (this.state.away[t] ?? 0) + 1; }
      const u = this.add(new Unit(PLAYER, t, f.x + (Math.random() - .5) * 80, f.y + Math.random() * 30, this.state.unitLevel[t], bonus));
      u.side = 'player'; u.march = march; u.slotI = i; u.think = i * .08;
      if (t === 'hero') { this.dressHero(u, H, bonus); u.commander = true; march.hero = u; H.where = 'march'; this.state.syncHeroes(); }
      march.units.push(u);
      this.effect('dust1', u.x, u.y - 10, { scale: 1.2 });
    }
    this.marches.push(march);
    this.netT = 0;
    if (march.hero) this.state.mission('hero');
    if (camp.rivalTower) this.refreshRival(camp);
    return '';
  }
  recall(march) {
    if (march.phase === 'return') return;
    march.phase = 'return';
    for (const u of march.units) u.target = null;
    this.hooks.battleEnd?.();
  }
  /** alguma tropa está andando (indo para a batalha ou voltando)? — som da marcha */
  /** suas tropas (indo atacar o chefe) já estão no território dele, e ele ainda está de pé */
  get bossBattle() { return !!this.bossFight; }
  /** o chefe que está lutando com as suas tropas agora (elas já pisaram no território dele) */
  get bossFight() {
    return this.marches.find(m => m.phase === 'go' && m.camp?.kind === 'boss' && m.camp.building
      && m.units.some(u => u.alive && this.areaAt(u.x, u.y)?.id === m.camp.region))?.camp ?? null;
  }
  /** barra do chefe fixa na tela durante a luta (em cima do chefe ela cobria as tropas) */
  drawScreen(ctx, cam) {
    const c = this.bossFight, u = c?.guards.find(g => g.alive);
    if (!u || this.isStrategic(cam)) return;
    const w = Math.min(460, cam.vw - 40), x = cam.vw / 2, y = cam.vh - (cam.vw < 900 ? 200 : 214), h = 22, k = Math.max(0, u.hp / u.maxHp);
    ctx.save();
    // placa
    const bg = ctx.createLinearGradient(0, y - 34, 0, y + h + 10);
    bg.addColorStop(0, 'rgba(70,14,22,.95)'); bg.addColorStop(1, 'rgba(30,6,10,.95)');
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2 - 14, y - 36, w + 28, h + 48, 14); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd24a'; ctx.stroke();
    // nome
    ctx.font = '800 18px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = '#1a0a0c'; ctx.strokeText(`👑 ${c.def.name}`, x, y - 17);
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(`👑 ${c.def.name}`, x, y - 17);
    // barra
    ctx.fillStyle = '#1a0a0c'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
    ctx.fillStyle = '#4a1218'; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, 6); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (k > .5) { g.addColorStop(0, '#ff6a6a'); g.addColorStop(1, '#b81e2c'); } else if (k > .25) { g.addColorStop(0, '#ffb060'); g.addColorStop(1, '#c8561a'); } else { g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#d49a1a'); }
    if (k > 0) { ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - w / 2, y, Math.max(6, w * k), h, 6); ctx.fill(); }
    const txt = `${Math.ceil(u.hp).toLocaleString('pt-BR')} / ${u.maxHp.toLocaleString('pt-BR')}`;
    ctx.font = '800 15px "Fredoka", system-ui, sans-serif';
    ctx.lineWidth = 3; ctx.strokeStyle = '#1a0a0c'; ctx.strokeText(txt, x, y + h / 2 + 1);
    ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y + h / 2 + 1);
    ctx.restore(); ctx.textBaseline = 'alphabetic';
  }
  get marching() { return this.marches.some(m => m.units.some(u => u.alive && u.moving)); }
  /** alguma tropa andando dentro deste retângulo (vista da câmera) */
  marchingIn(v, pad = 120) { return this.marches.some(m => m.units.some(u => u.alive && u.moving && u.x > v.x0 - pad && u.x < v.x1 + pad && u.y > v.y0 - pad && u.y < v.y1 + pad)); }
  marchCenter(m) {
    const us = m.units.filter(u => u.alive);
    if (!us.length) return null;
    return { x: us.reduce((s, u) => s + u.x, 0) / us.length, y: us.reduce((s, u) => s + u.y, 0) / us.length };
  }

  /* ---------- interface que as unidades usam ---------- */
  isEnemy(a, b) { return (a.side === 'player') !== (b.side === 'player'); }
  nearestEnemy(u, range) {
    if (u.commander && !u.rts) range = Math.min(range, 300);   // o herói deixa a linha de frente entrar primeiro
    if (u.side === 'player' && (u.march?.phase === 'return' || u.homeward)) return null;
    if (u.side === 'enemy' && dist(u, u.post) > RANGE_LEASH) return null;
    let best = null, bd = range;
    for (const o of (u.side === 'player' ? this.foeList : this.allyList) ?? this.units) {
      if (!o.alive || !this.isEnemy(u, o)) continue;
      // cada marcha só briga com o acampamento que foi atacar (quem passa ao lado não é incomodado)
      // guarnição só briga com quem ataca a sua mina; atacantes da mina só com a guarnição dela
      if (u.side === 'player') { if (u.station ? o.raid?.c !== u.station || dist(o, u.post) > RANGE_LEASH : !u.rts && (!u.march || o.camp !== u.march.camp)) continue; }
      else if (u.raid ? o.station !== u.raid.c : o.rts ? dist(o, u.post) > RANGE_LEASH : (o.march?.camp !== u.camp || o.march?.phase !== 'go' || dist(o, u.post) > RANGE_LEASH)) continue;
      const d = dist(o, u);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  mostInjuredAlly(u, range) {
    let best = null, bw = 0;
    for (const o of this.units) {
      if (!o.alive || o === u || this.isEnemy(u, o)) continue;
      const miss = o.maxHp - o.hp; if (miss < 8) continue;
      const d = dist(o, u); if (d > range) continue;
      const w = miss / o.maxHp - d / range * .2;
      if (w > bw) { bw = w; best = o; }
    }
    return best;
  }
  siegeTarget(u) {
    if (u.raid) { const h = u.raid.c.tower; return h && h.alive && dist(u, h.front) < 420 ? h : null; }
    if (u.side !== 'player' || u.march?.phase !== 'go' || u.hold || u.order) return null;
    const b = u.march.camp.building;
    return b && b.alive && u.march.camp.kind !== 'boss' && dist(u, b.front) < 420 ? b : null;
  }
  rallyPoint(u) {
    if (u.march?.phase === 'return') { u.hold = null; u.order = null; }
    if (u.hold && u.side === 'player' && !u.station && !u.homeward) return u.hold;
    const k = (u.slotI ?? u.id) * 2.399, r = 36 + Math.sqrt(u.slotI ?? 1) * 30;
    if (u.side === 'enemy' || u.station) return u.post;
    if (u.homeward) { const f = this.homeFront; return { x: f.x + Math.cos(k) * 30, y: f.y + 10 + Math.sin(k) * 20 }; }
    if (u.march.phase === 'go') {
      const b = u.march.camp.building;
      if (!b) return this.homeFront;
      const f = b.front;
      return { x: f.x + Math.cos(k) * r * 1.3, y: f.y + 50 + Math.abs(Math.sin(k)) * r * .6 };
    }
    const f = this.homeFront;
    return { x: f.x + Math.cos(k) * 30, y: f.y + 10 + Math.sin(k) * 20 };
  }
  damage(target, n, src, kind) {
    const now = this.state.now;
    if (src?.duel?.target === target && src.duel.until > now) n *= 1 + HERO_SKILLS.duel.bonus * src.duel.power;   // Desafio: mais dano no campeão
    if (src?.type === 'hero' && target instanceof Castle) n *= .5;           // herói não derruba prédio sozinho
    if (src?.warcryUntil > now) n *= 1 + HERO_SKILLS.warcry.buff;           // Grito de Guerra
    if (src?.bloodthirst && src.hp / src.maxHp < .4) n *= 1.25;              // traço Sanguinário
    if (src?.cautious) n *= .92;                                              // traço Cauteloso
    if (target?.cautious) n *= .88;
    // Golpe Crítico (árvore): chance de dano dobrado
    const crit = src?.stats?.crit && Math.random() < src.stats.crit;
    n = Math.round(n * (crit ? 2 : 1));
    if (target.alive) this.hooks.hit?.(target);   // som de batalha (só toca se o alvo está na tela)
    if (target.alive) fx(target.towerOf || target instanceof Castle ? 'build' : crit ? 'crit' : 'hit', target.x, target.y - (target instanceof Castle || target.towerOf ? 90 : 50));   // faíscas (GPU)
    if (target.towerOf) {                   // sua torre atacada
      if (!target.alive) return;
      target.damage(n);
      this.float(`-${n}`, target.x + (Math.random() - .5) * 40, target.y - 160, '#ff8a7a', 18);
      if (target.hp <= 0) this.loseTower(target.towerOf);
      return;
    }
    if (target instanceof Castle) {
      if (!target.alive || !target.camp?.building) return;
      target.damage(n);
      if (Math.random() < .35) this.effect('dust1', target.x + (Math.random() - .5) * target.radius * 1.4, target.y - Math.random() * 100);
      this.float(`-${n}`, target.x + (Math.random() - .5) * 60, target.y - target.baseY + 40, '#ffb38a', 18);
      if (target.hp <= 0) this.destroyCamp(target.camp, src?.march);
      return;
    }
    if (!target.alive) return;
    if (target.stats.dodge && Math.random() < target.stats.dodge) { this.float('esquivou', target.x, target.y - 100, '#cfe8ff', 18); return; }
    // defesa bloqueia parte de cada golpe; a Muralha de Escudos reduz flechas
    if (kind === 'arrow' && target.stats.arrowRes) n = Math.round(n * (1 - target.stats.arrowRes));
    n = Math.round(afterDefense(n, target.stats.def));
    if (target.duel?.until > now) {   // Desafio: o herói apanha menos (e com o Coração Abissal devolve parte)
      n = Math.round(n * (1 - HERO_SKILLS.duel.guard));
      if (target.duel.thorns && src instanceof Unit && src.alive) { const back = Math.max(1, Math.round(n * .3)); src.hp -= back; this.float(`-${back}`, src.x, src.y - 90, '#ff7aa0', 18); if (src.hp <= 0) this.kill(src); }
    }
    if (target.guardUntil > now && target.hp - n < 1) n = Math.max(0, Math.ceil(target.hp - 1));   // Estandarte: ninguém cai
    target.hp -= n; target.flash = .12;
    this.float(crit ? `-${n}!` : `-${n}`, target.x + (Math.random() - .5) * 20, target.y - 100, crit ? '#ff9f3a' : target.side === 'player' ? '#ff8a7a' : '#ffe27a', crit ? 28 : 22);
    // Sede de Sangue: quem bateu se cura · Espinhos: golpe corpo a corpo volta em parte para quem bateu
    if (src instanceof Unit && src.alive && src.stats.lifesteal) src.hp = Math.min(src.maxHp, src.hp + n * src.stats.lifesteal);
    if (!kind && target.stats.thorns && src instanceof Unit && src.alive && src.side !== target.side) {
      const back = Math.max(1, Math.round(n * target.stats.thorns));
      src.hp -= back; this.float(`-${back}`, src.x, src.y - 90, '#c9a0ff', 16);
      if (src.hp <= 0) this.kill(src);
    }
    if (!target.target && src instanceof Unit && src.alive && !(target.side === 'player' && target.march?.phase === 'return')) target.target = src;
    // herói: XP por inimigo derrotado na marcha dele · fúria enche batendo e apanhando
    if (target.hp <= 0 && target.side === 'enemy' && src?.march?.hero) this.state.addHeroXp(HERO.xpKill(target.level ?? 1), this.state.heroById(src.march.hero.heroId));
    if (target.hp <= 0) this.kill(target);
  }
  /* ---------- habilidades do herói: ele lê a batalha e escolhe qual usar ----------
     Prioridade: salvar quem está morrendo (Estandarte) > segurar o campeão inimigo (Desafio) > caçar quem ataca de longe (Carga) */
  heroBrain(u, dt) {
    const st = this.state, S = HERO_SKILLS, h = st.heroById(u.heroId); if (!h) return;
    const P = st.heroSkillPower(h), G = st.gearEff(h), cdr = 1 + (u.stats.cdr ?? 0);
    u.cds ??= { rally: 2, charge: 3, duel: 4, volley: 2, warcry: 5 };
    for (const k in u.cds) u.cds[k] -= dt * cdr;
    if (u.dash) { this.runDash(u, dt); return; }
    if ((u.brainT = (u.brainT ?? 0) - dt) > 0) return;
    u.brainT = .4;
    if (u.march?.phase !== 'go') return;
    const foes = this.units.filter(o => o.alive && o.side === 'enemy' && o.camp === u.march.camp && dist(o, u) < 700);   // só o alvo da marcha
    if (!foes.length) return;
    const allies = this.units.filter(o => o.alive && o.side === 'player' && o !== u && !o.station);
    if (st.heroSkillOn('rally', h) && u.cds.rally <= 0) {
      // finca o estandarte no meio dos feridos (ou em si mesmo quando ele está para cair)
      const hurt = allies.filter(o => dist(o, u) <= 520 && o.hp / o.maxHp < .45), self = u.hp / u.maxHp < .35;
      if (hurt.length >= 3 || (self && hurt.length >= 1)) {
        const cx = self ? u.x : hurt.reduce((a, o) => a + o.x, 0) / hurt.length, cy = self ? u.y : hurt.reduce((a, o) => a + o.y, 0) / hurt.length;
        return this.castRally(u, allies.filter(o => Math.hypot(o.x - cx, o.y - cy) <= S.rally.radius), P, G, cx, cy);
      }
    }
    if (st.heroSkillOn('duel', h) && u.cds.duel <= 0) {
      const avg = foes.reduce((s, o) => s + o.maxHp, 0) / foes.length;
      const champ = foes.filter(o => dist(o, u) <= S.duel.range && (o.stats.boss || o.maxHp >= avg * 1.8) && o.target && o.target !== u && o.target.side === 'player')
        .sort((a, b) => b.maxHp - a.maxHp)[0];
      if (champ) return this.castDuel(u, champ, P, G);
    }
    if (st.heroSkillOn('charge', h) && u.cds.charge <= 0) {
      // só ataca quem está atrás e pouco protegido, e só se o herói ainda tem vida para aguentar lá dentro
      const back = u.hp / u.maxHp > .5 && foes.filter(o => ['ranged', 'magic', 'healer'].includes(o.stats.role) && dist(o, u) > 140 && dist(o, u) <= S.charge.range
        && foes.filter(q => q.stats.role === 'melee' && dist(q, o) < 160).length <= 2).sort((a, b) => dist(a, u) - dist(b, u))[0];
      if (back) return this.castCharge(u, back, P, G);
    }
    if (st.heroSkillOn('volley', h) && u.cds.volley <= 0) {   // o grupo mais denso ao alcance
      let best = null, bn = 3;
      for (const o of foes) { if (dist(o, u) > S.volley.range) continue; const n = foes.filter(q => dist(q, o) <= S.volley.radius).length; if (n > bn) { bn = n; best = o; } }
      if (best) return this.castVolley(u, best, foes, P);
    }
    if (st.heroSkillOn('warcry', h) && u.cds.warcry <= 0) {
      const near = allies.filter(o => dist(o, u) <= S.warcry.radius);
      if (near.filter(o => o.target).length >= 8 && foes.length >= 4) return this.castWarcry(u, near, P);
    }
  }
  /** Chuva de Golpes: dano em todos do grupo escolhido */
  castVolley(u, center, foes, P) {
    const S = HERO_SKILLS.volley; u.cds.volley = S.cd;
    const dmg = Math.round((u.stats.dmg || u.stats.heal || 20) * S.dmg * P);
    fx('magic', u.x, u.y - 60, 1.4); this.float(`${S.icon} ${S.name}!`, u.x, u.y - 150, '#ffd84a', 26);
    for (let i = 0; i < 5; i++) this.effect(i % 2 ? 'explosion1' : 'dust2', center.x + (Math.random() - .5) * S.radius * 1.4, center.y - 10 + (Math.random() - .5) * S.radius * .6, { scale: .7, sortBias: 200 });
    for (const o of foes) if (o.alive && dist(o, center) <= S.radius) this.damage(o, dmg, u, 'volley');
  }
  /** Grito de Guerra: aliados em volta causam mais dano por alguns segundos */
  castWarcry(u, near, P) {
    const S = HERO_SKILLS.warcry, until = this.state.now + S.time * P; u.cds.warcry = S.cd;
    fx('magic', u.x, u.y - 60, 1.4); this.float(`${S.icon} ${S.name}!`, u.x, u.y - 150, '#ff9f3a', 26);
    for (const o of [u, ...near]) { o.warcryUntil = until; this.effect('dust1', o.x, o.y - 40, { scale: .8, sortBias: 200 }); }
  }
  /** Estandarte do Rei: cura em volta e ninguém cai por alguns segundos */
  castRally(u, near, P, G, cx = u.x, cy = u.y) {
    const S = HERO_SKILLS.rally, now = this.state.now;
    u.cds.rally = S.cd;
    fx('magic', u.x, u.y - 60, 1.4); this.float(`${S.icon} ${S.name}!`, u.x, u.y - 150, '#ffe27a', 26);
    this.effect('explosion1', u.x, u.y - 20, { scale: .9, sortBias: 200 });
    for (const o of new Set([u, ...near])) { this.heal(o, o.maxHp * S.heal * P * (1 + (G.rally ?? 0))); o.guardUntil = now + S.guard; this.effect('heal_' + PLAYER, o.x, o.y, { sortBias: 30 }); }
    u.banner = { x: cx, y: cy, until: now + S.guard + 1.5 };
  }
  /** Desafio do Campeão: o campeão inimigo só bate no herói, que apanha menos e bate mais nele */
  castDuel(u, champ, P, G) {
    const S = HERO_SKILLS.duel, now = this.state.now;
    u.cds.duel = S.cd;
    u.duel = { target: champ, until: now + S.time * P, power: P, thorns: !!G.duel };
    champ.taunt = { by: u, until: now + S.time * P };
    champ.target = u; u.target = champ;
    fx('magic', u.x, u.y - 60, 1.4); this.float(`${S.icon} ${S.name}!`, u.x, u.y - 150, '#ff9f3a', 26);
    this.float('Desafiado!', champ.x, champ.y - 130, '#ff9f3a', 20);
  }
  /** Carga Perfurante: galope em linha reta até o inimigo de longe, ferindo e empurrando quem estiver no caminho */
  castCharge(u, back, P, G) {
    const S = HERO_SKILLS.charge;
    u.cds.charge = S.cd * (G.charge ? .7 : 1);
    const dx = back.x - u.x, dy = back.y - u.y, d = Math.hypot(dx, dy) || 1, go = Math.max(0, d - 50);
    u.dash = { x0: u.x, y0: u.y, x1: u.x + dx / d * go, y1: u.y + dy / d * go, t: 0, dur: Math.min(.6, .2 + go / 1400), hit: new Set(), victim: back,
      dmg: Math.round(u.stats.dmg * S.dmg * P * (G.charge ? 2 : 1)) };
    u.flip = dx < 0; u.stop();
    fx('magic', u.x, u.y - 60, 1.4); this.float(`${S.icon} ${S.name}!`, u.x, u.y - 150, '#8fd0ff', 26);
  }
  runDash(u, dt) {
    const D = u.dash, S = HERO_SKILLS.charge;
    D.t += dt;
    const k = Math.min(1, D.t / D.dur), nx = D.x0 + (D.x1 - D.x0) * k, ny = D.y0 + (D.y1 - D.y0) * k;
    if (this.walkableAt(nx, ny)) { u.x = nx; u.y = ny; }
    if (Math.random() < .5) this.effect('dust1', u.x, u.y - 6, { scale: .9 });
    const len = Math.hypot(D.x1 - D.x0, D.y1 - D.y0) || 1, px = -(D.y1 - D.y0) / len, py = (D.x1 - D.x0) / len;
    for (const o of this.units) {
      if (!o.alive || o.side !== 'enemy' || o.camp !== u.march?.camp || D.hit.has(o) || dist(o, u) > S.width) continue;
      D.hit.add(o);
      const side = Math.sign((o.x - u.x) * px + (o.y - u.y) * py) || 1, qx = o.x + px * side * S.push, qy = o.y + py * side * S.push;
      if (this.walkableAt(qx, qy)) { o.x = qx; o.y = qy; }
      this.damage(o, D.dmg, u, 'charge');
    }
    if (k >= 1) {
      u.dash = null;
      if (D.victim.alive && !D.hit.has(D.victim)) this.damage(D.victim, D.dmg, u, 'charge');
      if (D.victim.alive) u.target = D.victim;
    }
  }

  /* ---------- controle RTS: selecionar tropas e dar ordens com o mouse ---------- */
  selectable(u) { return u.alive && u.side === 'player' && !u.station && !u.homeward && u.march?.phase === 'go'; }
  selectBox(x0, y0, x1, y1, add) {
    if (!add) this.sel.clear();
    const ax = Math.min(x0, x1) - 16, bx = Math.max(x0, x1) + 16, ay = Math.min(y0, y1) - 16, by = Math.max(y0, y1) + 50;
    for (const u of this.units) if (this.selectable(u) && u.x >= ax && u.x <= bx && u.y >= ay && u.y <= by) this.sel.add(u);
    return this.sel.size;
  }
  selectAll() { this.sel = new Set(this.units.filter(u => this.selectable(u))); return this.sel.size; }
  pickUnit(wx, wy, side) {
    let best = null, bd = 46;
    for (const u of this.units) {
      if (!u.alive || (side === 'player' ? !this.selectable(u) : u.side !== 'enemy') || this.fogged(u.x, u.y)) continue;
      const d = Math.hypot(u.x - wx, u.y - 34 - wy);
      if (d < bd) { bd = d; best = u; }
    }
    return best;
  }
  /** botão direito: inimigo → atacar · acampamento → cercar · chão → mover (em formação) e segurar a posição */
  command(wx, wy) {
    const us = [...this.sel].filter(u => this.selectable(u));
    if (!us.length) return 0;
    const foe = this.pickUnit(wx, wy, 'enemy');
    const c = foe ? null : this.camps.find(k => k.building?.alive && !this.fogged(k.building.x, k.building.y) && Math.hypot(wx - k.building.x, wy - (k.building.y - 60)) < k.building.radius + 30);
    const tgt = foe ?? c?.building ?? null;
    us.forEach((u, i) => {
      u.rts = true; u.hold = null; u.target = null; u.think = 0; u.repath = 0; u.stop();
      if (tgt) u.order = { kind: 'attack', target: tgt };
      else { const a = i * 2.399, r = i ? 26 + Math.sqrt(i) * 24 : 0; u.order = { kind: 'move', x: wx + Math.cos(a) * r, y: wy + Math.sin(a) * r * .6 }; }
    });
    this.marker = { x: tgt ? tgt.x : wx, y: tgt ? tgt.y : wy, t: .8, atk: !!tgt };
    return us.length;
  }

  /* ---------- construções do mundo: Santuário e Masmorra ---------- */
  pickSite(wx, wy) {
    for (const s of this.sites) {
      if (this.fog[s.region] > .5) continue;
      const b = s.b;
      if (Math.abs(wx - b.x) < s.fw * 32 + 12 && wy < b.y + 20 && wy > b.y - b.baseY + 20) return s;
    }
    return null;
  }
  heal(t, n) { const h = Math.min(Math.round(n), t.maxHp - t.hp); t.hp += h; if (h > 0) this.float(`+${h}`, t.x, t.y - 100, '#8dff9e'); }
  kill(u) {
    if (!u.alive) return;
    u.alive = false;
    fx('death', u.x, u.y - 30);
    this.effect('dust2', u.x, u.y - 20, { scale: 1.8 });
    if (u.camp?.kind === 'boss' && u.side === 'enemy') {   // chefe derrubado: vitória
      const c = u.camp;
      if (c.building) this.destroyCamp(c, this.marches.find(m => m.camp === c && m.phase === 'go') ?? null);
      return;
    }
    if (u.type === 'hero' && u.side === 'player') {   // herói não morre: volta ferido para a vila e se recupera
      const h = this.state.heroById(u.heroId);
      if (h) this.state.woundHero(h);
      const s = this.state.woundTime(), name = h ? HEROES[h.def].name : 'O herói';
      this.float(`🩹 ${name} ferido!`, u.x, u.y - 130, '#ff8a7a', 26);
      this.hooks.notice(`${name} foi ferido e voltou para a vila: ${Math.floor(s / 60)} min de recuperação (o Mosteiro encurta)`, 'red', 6000);
      return;
    }
    if (u.rivalOf) { const p = (this.pendingHits[u.rivalOf.slot] ??= {}); p[u.type] = (p[u.type] ?? 0) + 1; const G = this.rivalGar[u.rivalOf.slot]; if (G?.n?.[u.type]) G.n[u.type]--; }
    if (u.station) { const g = this.state.garrison[u.station.slot]; if (g?.[u.type]) { g[u.type]--; if (!this.state.garrisonOf(u.station.slot)) delete this.state.garrison[u.station.slot]; } }
    else if (u.side === 'player') this.state.away[u.type] = Math.max(0, (this.state.away[u.type] ?? 0) - 1);
  }

  /* ---------- ciclo ---------- */
  update(dt) {
    this.ready = true;
    const now = this.state.now;
    this.allyList = this.units.filter(u => u.alive && u.side === 'player');
    this.foeList = this.units.filter(u => u.alive && u.side !== 'player');
    for (const e of this.entities) if (e.alive) e.update(dt, this);
    for (const w of this.water) w.update(dt);
    this.separate(dt);
    for (const u of this.units) if (u.commander && u.alive) this.heroBrain(u, dt);
    for (const u of this.sel) if (!u.alive || !this.selectable(u)) this.sel.delete(u);
    if (this.marker && (this.marker.t -= dt) <= 0) this.marker = null;
    this.updateRaids(dt);
    // guarnição recolhida chegando na vila
    const hf = this.homeFront;
    for (const u of this.units) if (u.homeward && u.alive && dist(u, hf) < 90) {
      u.alive = false; this.effect('dust1', u.x, u.y - 10);
      this.state.away[u.type] = Math.max(0, (this.state.away[u.type] ?? 0) - 1); this.state.army[u.type]++;
    }
    // nuvens se abrindo (ou fechando) por área
    const vis = this.areas.filter(a => this.areaVisible(a));
    for (const a of this.areas) { const want = this.areaVisible(a) ? 0 : 1; this.fog[a.id] += Math.max(-dt / 2.5, Math.min(dt / 2.5, want - this.fog[a.id])); }
    if (vis.length > this.openN) this.hooks.notice(`☁ Novas terras reveladas: ${vis.filter(a => this.fog[a.id] > .5).map(a => a.name).join(', ')}`, 'gold', 5000);
    this.openN = vis.length;
    // rede: manda suas marchas 3x por segundo (o outro lado prevê o movimento entre pacotes) · fantasmas sem notícia há 4 s somem
    if (this.net && (this.netT -= dt) <= 0) {
      const pk = this.squadPacket();
      this.netT = pk.length ? 1 / 3 : .5;
      if (pk.length || this.sentSquads) this.net.sendSquads(pk);
      this.syncLocks();
      this.syncGarrisons();
      this.sentSquads = pk.length > 0;
      const now = performance.now();
      for (const [k, g] of this.ghosts) if (now - g.seen > 4000) { for (const u of g.units) u.alive = false; this.ghosts.delete(k); }
      for (const [slot, P] of Object.entries(this.pvp)) if (now - P.seen > 2500 || !this.state.towers[slot]) {
        const c = this.camps.find(k => k.slot === slot);
        if (c) for (const u of this.guardsOf(c)) u.hidden = false;
        for (const [k, g] of this.ghosts) if (k.endsWith(':def:' + slot)) { for (const u of g.units) u.alive = false; this.ghosts.delete(k); }
        delete this.pvp[slot];
      }
      if ((this.garT -= .5) <= 0) { this.garT = 20; this.garSent = {}; }
    }

    for (const c of this.camps) {
      if (!c.building) { if (this.isOwnedTower(c) || this.towerSeat[c.slot] != null) continue; if (now >= c.deadUntil) this.spawnCamp(c); continue; }
      // defensores só existem com uma marcha sua chegando (a 1100 px) · somem 4 s depois que ninguém mais está vindo
      const coming = this.marches.some(m => m.camp === c && m.phase === 'go' && m.units.some(u => u.alive && dist(u, c.building) < 1100));
      if (coming) { c.sleepT = 0; this.wakeCamp(c); }
      else if (c.awake && c.kind !== 'boss' && (c.sleepT = (c.sleepT ?? 0) + dt) > 4) this.sleepCamp(c);
      // acampamentos fortes atiram flechas
      if (c.level >= 2 && c.kind !== 'boss' && (c.cool -= dt) <= 0) {
        const b = c.building;
        const t = this.nearestEnemy({ x: b.x, y: b.y, side: 'enemy', post: b, camp: c }, ARROW_TOWER.range);
        if (t) {
          c.cool = ARROW_TOWER.cd;
          const h = c.def.img === 'Tower' ? 120 : c.def.img === 'Castle' ? 170 : 90;
          this.add(new Arrow({ x: b.x, y: b.y - h }, t, c.color, ARROW_TOWER.dmg + c.level * 2, null));
        }
      }
      // guardas se recuperam quando não há luta por perto
      const fighting = this.marches.some(m => m.camp === c && m.phase === 'go' && m.units.some(u => u.alive && dist(u, c.building) < 700));
      if (!fighting) {
        for (const g of c.guards) if (g.alive) g.hp = Math.min(g.maxHp, g.hp + (c.kind === 'boss' ? g.maxHp * .02 : 12) * dt);
        c.building.hp = Math.min(c.building.maxHp, c.building.hp + 20 * dt);
      }
    }

    for (const m of this.marches) {
      m.units = m.units.filter(u => u.alive || u.returned);
      for (const u of m.units) if (u.alive && u.stats.regen && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.stats.regen * dt);
      if (m.phase === 'go' && !m.camp.building) this.recall(m);   // outro exército chegou antes
      // marcha longa: acelera aos poucos até +50%; perto do destino volta ao normal (sem pressa na luta)
      const mc = this.marchCenter(m);
      if (mc) {
        const dst = m.phase === 'go' && m.camp.building ? m.camp.building.front : this.homeFront;
        const left = Math.hypot(dst.x - mc.x, dst.y - mc.y);
        const want = MARCH_BOOST.max * Math.max(0, Math.min(1, (left - MARCH_BOOST.near) / (MARCH_BOOST.far - MARCH_BOOST.near)));
        m.boost = (m.boost ?? 0) + Math.max(-MARCH_BOOST.rate * dt, Math.min(MARCH_BOOST.rate * dt, want - (m.boost ?? 0)));
        const wind = 1 + this.state.bonus().march;   // Botas de Vento
        for (const u of m.units) u.speedMul = u.target ? 1 : (1 + m.boost) * wind;
        // o herói marcha no passo do exército: não chega sozinho na frente para apanhar de todo mundo
        const H = m.hero;
        if (H?.alive && !H.target && !H.rts) {
          const slow = Math.min(...m.units.filter(o => o.alive && o !== H).map(o => o.stats.speed));
          if (isFinite(slow)) H.speedMul = Math.min(H.speedMul, slow / H.stats.speed * (1 + m.boost) * wind);
        }
      }
      if (m.phase === 'return') {
        const f = this.homeFront;
        for (const u of m.units) {
          if (!u.alive || dist(u, f) > 90) continue;
          u.alive = false; u.returned = true;
          this.effect('dust1', u.x, u.y - 10);
          if (u.type === 'hero') { const h = this.state.heroById(u.heroId); if (h) h.where = 'home'; this.state.syncHeroes(); continue; }
          this.state.away[u.type] = Math.max(0, (this.state.away[u.type] ?? 0) - 1);
          this.state.army[u.type]++;
        }
      }
      const left = m.units.filter(u => u.alive);
      if (!left.length) {
        m.done = true;
        if (m.phase === 'go') {
          this.state.stats.defeats++;
          this.hooks.battleEnd?.();
          this.hooks.notice('Sua tropa foi derrotada…', 'red');
        } else if (m.loot) {
          for (const [r, n] of Object.entries(m.loot)) { this.state.res[r] += n; this.hooks.flyRes?.(r, n, this.home.x, this.home.y - 150); }
          this.float(`+${m.loot.gold} ouro`, this.home.x, this.home.y - 220, RES_COLOR.gold, 26);
          this.hooks.notice('Saque entregue na vila!', 'gold');
        } else this.hooks.notice('Tropas de volta à vila');
      }
    }
    this.marches = this.marches.filter(m => !m.done);

    if (this.entities.some(e => !e.alive)) {
      this.entities = this.entities.filter(e => e.alive);
      this.units = this.units.filter(u => u.alive);
    }
  }
  separate(dt) {
    const CELL = 80, grid = new Map(), U = this.units, key = (x, y) => x * 8192 + y;
    for (const u of U) { if (!u.alive) continue; const k = key((u.x / CELL) | 0, (u.y / CELL) | 0); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(u); }
    for (const a of U) {
      if (!a.alive) continue;
      const cx = (a.x / CELL) | 0, cy = (a.y / CELL) | 0;
      for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) {
        const list = grid.get(key(gx, gy)); if (!list) continue;
        for (const b of list) {
          if (b.id <= a.id) continue;
          const dx = b.x - a.x, dy = b.y - a.y, min = a.radius + b.radius;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 === 0) continue;
          const d = Math.sqrt(d2), push = (min - d) * .5 * Math.min(1, dt * 10);
          const nx = dx / d, ny = dy / d;
          const am = a.state === 'attack' ? .2 : 1, bm = b.state === 'attack' ? .2 : 1;
          const ax = a.x - nx * push * am, ay = a.y - ny * push * am, bx = b.x + nx * push * bm, by = b.y + ny * push * bm;
          if (this.walkableAt(ax, ay)) { a.x = ax; a.y = ay; }
          if (this.walkableAt(bx, by)) { b.x = bx; b.y = by; }
        }
      }
    }
  }

  /* ---------- interação ---------- */
  pickCamp(wx, wy) {
    let best = null, bd = 170;
    for (const c of this.camps) {
      if (this.fog[c.region] > .5 || (c.kind !== 'tower' && !c.building)) continue;
      const cx = (c.x + c.def.fw / 2) * TILE, cy = (c.y + c.def.fh) * TILE - 50;
      const d = Math.hypot(wx - cx, wy - cy);
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }
  /* ---------- cristais arcanos ---------- */
  crystalReady(cr) { return (this.state.crystals[cr.i] ?? 0) <= this.state.now; }
  pickCrystal(wx, wy) {
    for (const cr of this.crystals) if (this.fog[cr.region] <= .5 && Math.abs(wx - cr.x) < 40 && wy < cr.y + 14 && wy > cr.y - 80) return cr;
    return null;
  }
  collectCrystal(cr) {
    if (!this.crystalReady(cr)) return `Este cristal ainda está brotando (${Math.ceil(this.state.crystals[cr.i] - this.state.now)}s)`;
    const n = CRYSTAL.amount(this.areas[cr.region].level);
    this.state.res.crystal = (this.state.res.crystal ?? 0) + n;
    this.state.crystals[cr.i] = this.state.now + CRYSTAL.respawn;
    this.state.mission('crystal');
    this.effect('magic_hit', cr.x, cr.y - 30, { scale: 1.6, sortBias: 300 });
    this.float(`+${n} cristal${n > 1 ? 'is' : ''}`, cr.x, cr.y - 90, RES_COLOR.crystal, 24);
    this.hooks.flyRes?.('crystal', n, cr.x, cr.y - 40);
    return '';
  }
  pickHome(wx, wy) { return Math.abs(wx - this.home.x) < 170 && wy < this.home.y + 40 && wy > this.home.y - 240; }
  campCenter(c) { return { x: (c.x + c.def.fw / 2) * TILE, y: (c.y + c.def.fh) * TILE }; }

  /* ---------- camadas de desenho ---------- */
  /** divisas dos territórios na vista normal: linha pontilhada suave, cada lado na cor da bandeira da área */
  /** fronteiras: as cores das áreas não mudam, então cada bloco de 1024 px é desenhado uma vez num bitmap
      (meia resolução quando a câmera está afastada) e depois só copiado — o traço tracejado era a camada mais cara do mundo */
  drawAreaBorders(ctx, cam) {
    if (this.isStrategic(cam) || this.bordersBaked) return;
    const v = cam.view, C = 1024, S = cam.zoom >= .8 ? 1 : .5, cache = (this.bdr ??= {})[S] ??= new Map(), MAX = S === 1 ? 16 : 40;
    const cx0 = Math.max(0, Math.floor(v.x0 / C)), cx1 = Math.min(Math.ceil(this.width / C) - 1, Math.floor(v.x1 / C));
    const cy0 = Math.max(0, Math.floor(v.y0 / C)), cy1 = Math.min(Math.ceil(this.height / C) - 1, Math.floor(v.y1 / C));
    let made = 0;
    ctx.save(); ctx.imageSmoothingEnabled = true;
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const k = cy * 1000 + cx;
      let c = cache.get(k);
      if (c === undefined) {
        if (made++ >= 3) continue;            // no máximo 3 blocos novos por quadro (sem engasgo ao entrar no mundo)
        c = this.borderChunk(cx * C, cy * C, C, S);
        cache.set(k, c);
        if (cache.size > MAX) cache.delete(cache.keys().next().value);   // guarda só os mais recentes
      } else { cache.delete(k); cache.set(k, c); }   // usado agora: vai para o fim da fila
      if (c) ctx.drawImage(c, cx * C, cy * C, C, C);
    }
    ctx.restore();
  }
  /** grava as fronteiras direto nos pedaços do chão (uma vez): o quadro não precisa mais de uma camada só para elas */
  bakeBorders() {
    for (const k of this.groundChunks) {
      const b = this.borderChunk(k.x, k.y, Math.max(k.c.width, k.c.height), 1);
      if (b) { const g = k.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b, 0, 0); }   // o pedaço guardou o translate de quando foi pintado
    }
    this.bordersBaked = true;
    for (const k of this.groundChunks) k.low = halfCanvas(k.c);   // zoom afastado: pronto desde o início
  }
  /** um bloco de fronteiras num canvas próprio (null se não houver fronteira nele) */
  borderChunk(X, Y, C, S) {
    const T = TILE, { W, H } = this.map;
    const paths = this.borderPaths(Math.max(0, X / T - 1), Math.min(W - 2, (X + C) / T), Math.max(0, Y / T - 1), Math.min(H - 2, (Y + C) / T));
    if (!paths.size) return null;
    const c = document.createElement('canvas'); c.width = c.height = Math.round(C * S);
    const ctx = c.getContext('2d');
    ctx.setTransform(S, 0, 0, S, -X * S, -Y * S);
    ctx.lineCap = 'round';
    ctx.lineWidth = 16; ctx.globalAlpha = .16;                // faixa suave na cor de cada lado
    for (const [col, p] of paths) { ctx.strokeStyle = col; ctx.stroke(p); }
    ctx.setLineDash([7, 10]); ctx.lineWidth = 6.5; ctx.globalAlpha = .6; ctx.strokeStyle = '#fffaf0';
    for (const p of paths.values()) ctx.stroke(p);          // contorno claro por baixo (aparece em qualquer chão)
    ctx.lineWidth = 4; ctx.globalAlpha = .85;
    for (const [col, p] of paths) { ctx.strokeStyle = col; ctx.stroke(p); }
    return c;
  }
  /** segmentos de fronteira (por cor) entre os tiles x0..x1, y0..y1 */
  borderPaths(x0, x1, y0, y1) {
    const { W, area, land } = this.map, T = TILE;
    const paths = new Map(), seg = (a, ax, ay, bx, by) => { const c = areaFlag(this.areas[a]).c; let p = paths.get(c); if (!p) paths.set(c, p = new Path2D()); p.moveTo(ax, ay); p.lineTo(bx, by); };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x; if (!land[i]) continue;
      const a = area[i];
      if (land[i + 1] && area[i + 1] !== a) { const X = (x + 1) * T; seg(a, X - 5, y * T, X - 5, (y + 1) * T); seg(area[i + 1], X + 5, y * T, X + 5, (y + 1) * T); }
      if (land[i + W] && area[i + W] !== a) { const Y = (y + 1) * T; seg(a, x * T, Y - 5, (x + 1) * T, Y - 5); seg(area[i + W], x * T, Y + 5, (x + 1) * T, Y + 5); }
    }
    return paths;
  }
  /** chão dos territórios dominados com a cor do reino do dono (refeito só quando muda) */
  ownerLayer() {
    const key = this.areas.map(a => this.areaOwnerColor(a) ?? '').join('|');
    if (this._olKey === key) return this._ol;
    this._olKey = key;
    const S = 4, { W, H, area } = this.map, c = this._ol ??= document.createElement('canvas');
    c.width = W * S; c.height = H * S;
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const col = this.areas.map(a => this.areaOwnerColor(a));
    this._olAny = col.some(Boolean);   // ninguém domina nada: nem desenha o véu
    if (col.some(Boolean)) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, cc = col[area[i]]; if (!cc || !this.map.land[i]) continue;
      g.fillStyle = cc; g.fillRect(x * S, y * S, S, S);
    }
    return c;
  }
  drawUnder(ctx, t, dt, cam) {
    if (cam) {   // território dominado: véu suave na cor do reino do dono
      const ol = this.ownerLayer();
      if (this._olAny) {
        const v = cam.view, s = ol.width / this.width;
        const x0 = Math.max(0, Math.floor(v.x0 * s) - 1), y0 = Math.max(0, Math.floor(v.y0 * s) - 1);
        const x1 = Math.min(ol.width, Math.ceil(v.x1 * s) + 1), y1 = Math.min(ol.height, Math.ceil(v.y1 * s) + 1);
        if (x1 > x0 && y1 > y0) { ctx.save(); ctx.globalAlpha = .16; ctx.imageSmoothingEnabled = true; ctx.drawImage(ol, x0, y0, x1 - x0, y1 - y0, x0 / s, y0 / s, (x1 - x0) / s, (y1 - y0) / s); ctx.restore(); }
      }
    }
    if (cam) this.drawAreaBorders(ctx, cam);
    // torres de controle: anel no chão na cor de quem domina (dourado tracejado = ainda livre para capturar)
    if (cam) {
      const v = cam.view;
      for (const c of this.camps) {
        if (c.kind !== 'tower' || this.fog[c.region] > .3) continue;
        const p = this.campCenter(c), r = (c.def.radius ?? 110) + 80;
        if (p.x < v.x0 - r || p.x > v.x1 + r || p.y < v.y0 - r || p.y > v.y1 + r) continue;
        const L = this.towerLook(c), owned = L.st === 'mine' || L.st === 'rival';
        ctx.save(); ctx.lineWidth = owned ? 7 : 5; ctx.strokeStyle = L.color;
        ctx.globalAlpha = owned ? .22 : .1; ctx.fillStyle = L.color;
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 10, r, r * .45, 0, 0, 7); ctx.fill();
        ctx.globalAlpha = owned ? .9 : .7;
        if (!owned) { ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 25; }
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 10, r, r * .45, 0, 0, 7); ctx.stroke();
        ctx.restore();
      }
    }
    // RTS: anel verde nas tropas selecionadas e o marcador da última ordem
    if (this.sel.size) {
      ctx.save(); ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 3;
      for (const u of this.sel) if (u.alive) { const r = u.radius + 8; ctx.beginPath(); ctx.ellipse(u.x, u.y - 2, r, r * .45, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
    if (this.marker) {
      const m = this.marker, k = Math.max(0, m.t / .8), r = 14 + (1 - k) * 30;
      ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = m.atk ? '#ff6b5b' : '#7dff8a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(m.x, m.y, r, r * .45, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    // habilidades do herói: área dourada do Estandarte e linha do Desafio
    const now = this.state.now;
    for (const u of this.units) {
      if (!u.alive || !u.commander) continue;
      if (u.banner?.until > now) {
        const R = HERO_SKILLS.rally.radius, a = Math.min(1, u.banner.until - now) * .5;
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,216,74,.18)'; ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(u.banner.x, u.banner.y, R, R * .45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      if (u.duel?.until > now && u.duel.target.alive) {
        const o = u.duel.target;
        ctx.save(); ctx.strokeStyle = 'rgba(255,120,60,.85)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 60;
        ctx.beginPath(); ctx.moveTo(u.x, u.y - 30); ctx.lineTo(o.x, o.y - 30); ctx.stroke(); ctx.restore();
      }
    }

    // rotas das marchas (linha tracejada animada, estilo RoK)
    for (const m of this.marches) {
      const c = this.marchCenter(m); if (!c) continue;
      const dst = m.phase === 'go' && m.camp.building ? m.camp.building.front : this.homeFront;
      ctx.save();
      ctx.strokeStyle = m.phase === 'go' ? 'rgba(120,205,255,.9)' : 'rgba(255,226,122,.9)';
      ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 40;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(dst.x, dst.y); ctx.stroke();
      ctx.restore();
    }
    const s = this.selected;
    if (s) {
      const p = this.campCenter(s), pulse = .55 + Math.sin(t * 5) * .3, r = s.def.radius + 60;
      ctx.strokeStyle = `rgba(255,120,100,${pulse})`; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 20, r, r * .45, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  drawOver(ctx, t, dt, cam) {
    this.drawFog(ctx, t, cam);
    // Santuário e Masmorra: placa com a situação
    for (const s of this.sites) {
      if (this.fog[s.region] > .3) continue;
      const b = s.b, st = this.state, top = b.y - b.baseY;
      const txt = s.id === 'sanctuary'
        ? (st.sanct ? `🌙 Herói treinando · ${mmss(st.sanct.end - st.now)}` : '🌙 Santuário das Mil Luas')
        : `🕳 Masmorra Abissal · ⚡ ${st.dungeon.energy}/${DUNGEON.energyMax}`;
      pill(ctx, txt, b.x, top - 4, { size: 16, border: s.id === 'sanctuary' ? '#c9a0ff' : '#ff7aa0', bg: 'rgba(40,24,60,.92)' });
      if (s.id === 'sanctuary' && st.sanct) {   // brilho lunar enquanto treina
        const p = .5 + .5 * Math.sin(t * 2), g = ctx.createRadialGradient(b.x, b.y - 150, 10, b.x, b.y - 150, 170);
        g.addColorStop(0, `rgba(200,170,255,${.25 + .2 * p})`); g.addColorStop(1, 'rgba(160,120,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y - 150, 170, 0, Math.PI * 2); ctx.fill();
      }
    }

    for (const c of this.camps) {
      if (this.fog[c.region] > .3) continue;            // debaixo das nuvens: nada aparece
      const p = this.campCenter(c);
      if (this.isOwnedTower(c)) {
        const h = c.tower, raid = this.raidOn(c) || this.pvp[c.slot], g = this.state.garrisonOf(c.slot), top = (h ? h.y - h.baseY : p.y - 226) + 4;
        this.towerFlag(ctx, p.x + 14, top + 58, '#4fb4ff', t, c.x * .013);
        pill(ctx, `🚩 DOMINADA · Você${g ? ` · 🛡 ${g}` : ''}`, p.x, top - 58, { size: 17, border: '#4fb4ff', bg: 'rgba(29,79,143,.92)' });
        if (h && h.hp < h.maxHp) this.hpBar(ctx, h.x, top - 40, 90, h.hp / h.maxHp);
        if (raid) pill(ctx, '⚔ Sob ataque!', p.x, top - 90 - Math.abs(Math.sin(t * 4)) * 4, { size: 16, bg: 'rgba(150,30,30,.92)', border: '#ff8a7a' });
      } else if (c.kind === 'boss') {
        const u = c.guards.find(g => g.alive);
        if (c.building && u && this.bossFight === c) {
          // lutando: a barra está fixa na tela · aqui só uma coroa pequena bem acima, sem cobrir ninguém
          ctx.font = '26px system-ui, "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👑', u.x, u.y - 232 + Math.sin(this.state.now * 3) * 3);
        } else if (c.building && u) {
          const top = u.y - 205;
          pill(ctx, `👑 CHEFE · ${c.def.name}`, u.x, top - 26, { size: 17, border: '#ff4a5a', bg: 'rgba(60,10,16,.92)' });
          this.bossBar(ctx, u.x, top, u.hp, u.maxHp);
        } else if (!c.building) pill(ctx, `👑 ${c.def.name} volta em ${mmss(c.deadUntil - this.state.now)}`, p.x, p.y - 40, { size: 15, bg: 'rgba(43,29,19,.8)', border: '#ff4a5a' });
      } else if (c.rivalTower && c.building === c.rivalTower) {
        const b = c.rivalTower, seat = this.towerSeat[c.slot], color = this.seatColor(seat), top = b.y - b.baseY + 10, g = Object.values(this.campGuardCounts(c)).reduce((s, n) => s + n, 0);
        this.towerFlag(ctx, b.x + 14, top + 52, COLORS[color]?.color ?? '#e2533f', t, c.x * .013);
        if (b.hp < b.maxHp) this.hpBar(ctx, b.x, top - 44, 100, b.hp / b.maxHp);
        pill(ctx, `🚩 DOMINADA · ${this.seatName(seat)}${g ? ` · 🛡 ${g}` : ''}`, b.x, top - 64, { size: 17, border: COLORS[color]?.color, bg: 'rgba(90,24,20,.92)' });
        const ls = this.lockedBy(c);
        if (ls != null) pill(ctx, `🔒 ${this.seatName(ls)} atacando`, b.x, top - 94, { size: 14, border: COLORS[this.seatColor(ls)]?.color, bg: 'rgba(90,24,20,.9)' });
      } else if (c.building) {
        const b = c.building, top = b.y - b.baseY + 10;
        if (b.hp < b.maxHp) this.hpBar(ctx, b.x, top - 4, Math.min(160, b.radius * 1.2), b.hp / b.maxHp);
        pill(ctx, c.kind === 'tower' ? `🏰 TORRE DE CONTROLE · Nv ${c.level}` : c.def.monster ? `💀 Nv ${c.level}` : `⚔ Nv ${c.level}`, b.x, top - 24, { size: 16, border: c.kind === 'tower' ? '#ffd84a' : campTint(c) });
        const ls = this.lockedBy(c);
        if (ls != null) pill(ctx, `🔒 ${this.seatName(ls)} atacando`, b.x, top - 54, { size: 14, border: COLORS[this.seatColor(ls)]?.color, bg: 'rgba(90,24,20,.9)' });
      } else if (c.kind === 'tower') {
        const s = Math.max(0, Math.ceil(c.deadUntil - this.state.now));
        ctx.fillStyle = 'rgba(43,29,19,.35)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 10, 70, 22, 0, 0, 7); ctx.fill();
        pill(ctx, `🏰 Torre de controle em ruínas · inimigos voltam em ${s}s`, p.x, p.y - 40, { size: 14, bg: 'rgba(43,29,19,.7)', border: '#b9a58a' });
      }
    }
    for (const g of this.ghosts.values()) {
      const us = g.units.filter(u => u.alive); if (!us.length || this.fogged(us[0].x, us[0].y)) continue;
      const x = us.reduce((s, u) => s + u.x, 0) / us.length, y = Math.min(...us.map(u => u.y));
      pill(ctx, `⚔ ${this.seatName(g.seat)}`, x, y - 120, { size: 14, border: COLORS[this.seatColor(g.seat)]?.color, bg: 'rgba(90,24,20,.85)' });
    }
    pill(ctx, 'Sua Vila', this.home.x, this.home.y - 262, { size: 18, border: '#4fb4ff', bg: 'rgba(29,79,143,.9)' });
    this.powerTag(ctx, this.home.x, this.home.y - 318, this.myPower, '#4fb4ff', 1.5);
    for (const r of this.rivals) {
      pill(ctx, this.rivalName(r), r.b.x, r.b.y - 262, r.b.who ? { size: 18, border: COLORS[r.color].color, bg: 'rgba(90,24,20,.9)' } : { size: 16, bg: 'rgba(43,29,19,.7)' });
      if (r.b.who?.power != null) this.powerTag(ctx, r.b.x, r.b.y - 318, r.b.who.power, COLORS[r.color].color, 1.5);
    }
    this.drawAreaLabels(ctx, cam);
    this.drawAreaFlags(ctx, cam, t);
    this.drawFogLabels(ctx, cam);   // marcador grande do chefe: só no mapa estratégico (drawStrategic)
  }
  /** nuvens sobre as áreas ainda não reveladas: máscara suave (1 pixel por tile) + nuvens do pacote numa grade fixa */
  drawFog(ctx, t, cam) {
    if (!this.fog.some(a => a > 0)) return;
    const key = this.fog.map(a => a.toFixed(2)).join(',');
    if (this.fogKey !== key) {
      this.fogKey = key;
      const { W, H, area } = this.map, g = this.fogMask.getContext('2d'), img = g.createImageData(W, H);
      for (let i = 0; i < W * H; i++) { img.data[i * 4] = 214; img.data[i * 4 + 1] = 226; img.data[i * 4 + 2] = 236; img.data[i * 4 + 3] = Math.round(this.fog[area[i]] * 245); }
      g.putImageData(img, 0, 0);
    }
    const v = cam.view, G = 220;
    ctx.save(); ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.fogMask, 0, 0, this.width, this.height);
    for (let gy = Math.floor((v.y0 - 160) / G); gy <= Math.ceil((v.y1 + 160) / G); gy++)
      for (let gx = Math.floor((v.x0 - 300) / G); gx <= Math.ceil((v.x1 + 300) / G); gx++) {
        const h = hash(gx, gy, 91), cx = gx * G + h * 110 + Math.sin(t * .2 + h * 6) * 16, cy = gy * G + hash(gx, gy, 92) * 90;
        const a = this.areaAt(cx, cy); if (!a || this.fog[a.id] <= 0) continue;
        const img = A.env['cloud' + (1 + Math.floor(h * 8))];
        ctx.globalAlpha = this.fog[a.id];
        ctx.drawImage(img, Math.round(cx - img.width / 2), Math.round(cy - img.height / 2));
      }
    ctx.restore();
  }
  /** rótulo no meio de cada área coberta: nome, nível e como revelar */
  drawFogLabels(ctx, cam) {
    const v = cam.view, z = 1 / Math.max(.35, cam.zoom);
    for (const a of this.areas) {
      if (this.fog[a.id] <= .3) continue;
      const x = a.cx * TILE, y = a.cy * TILE;
      if (x < v.x0 - 300 || x > v.x1 + 300 || y < v.y0 - 200 || y > v.y1 + 200) continue;
      ctx.save(); ctx.globalAlpha = this.fog[a.id];
      pill(ctx, `☁ ${a.name} · Nv ${a.level}`, x, y - 22 * z, { size: Math.round(22 * z), pad: 7 * z, bg: 'rgba(43,29,19,.88)', border: '#c9d6e3' });
      pill(ctx, '🔒 Capture uma torre numa área vizinha para revelar', x, y + 16 * z, { size: Math.round(15 * z), pad: 7 * z, bg: 'rgba(43,29,19,.8)' });
      ctx.restore();
    }
  }
  /* ---------- bandeira de cada território ---------- */
  /** onde fica a bandeira e o tamanho dela na tela (cresce quando a câmera se afasta, para continuar legível) */
  /** onde fica o brasão do território (em tiles): o ponto mais perto do centro que não encosta em torre,
      lugar de acampamento/covil, chefe, Santuário/Masmorra, cristal ou castelo · calculado uma vez por área */
  flagAnchor(a) {
    if (a.flagAt) return a.flagAt;
    const Wd = this.map.world, obs = [];   // [x, y] em tiles, no pé de cada coisa
    for (const t of Wd.towers) obs.push([t.x + 1, t.y + 1, 1]);
    for (const s of Wd.campSpots) obs.push([s.x + 2, s.y + 1, 1.6]);
    for (const b of this.areas) if (b.bossSpot) obs.push([b.bossSpot.x + 1, b.bossSpot.y + 1, 1.2]);
    for (const c of this.camps) if (c.kind === 'boss') obs.push([c.x + 1, c.y + 1, 1.2]);
    for (const s of this.sites ?? []) obs.push([s.b.x / TILE, s.b.y / TILE, 1.4]);
    for (const c of this.crystals ?? []) obs.push([c.x / TILE, c.y / TILE, .6]);
    obs.push([this.home.x / TILE, this.home.y / TILE, 2.2]);
    for (const r of this.rivals ?? []) obs.push([r.b.x / TILE, r.b.y / TILE, 2.2]);
    // o brasão ocupa ~2 tiles de largura e sobe ~2 tiles; uma torre sobe ~3 tiles acima do pé
    const hit = (x, y) => obs.some(([ox, oy, s]) => { const dx = (x - ox) / (2.6 * s), dy = (y - oy) / (y < oy ? 3.6 * s : 2.6 * s); return dx * dx + dy * dy < 1; });
    const inA = (x, y) => { const tx = Math.round(x), ty = Math.round(y); return this.map.in(tx, ty) && this.map.area[this.map.idx(tx, ty)] === a.id && this.map.isLand(tx, ty); };
    const x0 = a.cx, y0 = a.cy - 1;
    let best = [x0, y0];
    search: for (let r = 0; r <= a.r * .85; r += .75) {
      const n = Math.max(1, Math.round(r * 5));
      for (let i = 0; i < n; i++) {
        const an = i / n * Math.PI * 2 + r, x = x0 + Math.cos(an) * r * 1.25, y = y0 + Math.sin(an) * r * .8;
        if (inA(x, y) && inA(x - 1, y) && inA(x + 1, y) && !hit(x, y)) { best = [x, y]; break search; }
      }
    }
    return (a.flagAt = { x: best[0], y: best[1] });
  }
  flagBox(a, cam) {
    const fa = this.flagAnchor(a), k = Math.min(10, Math.max(1, 1 / cam.zoom)), x = fa.x * TILE, y = (fa.y + 1) * TILE - 60 * k;
    return { x, y, k, x0: x - 34 * k, x1: x + 34 * k, y0: y - 74 * k, y1: y + 22 * k };
  }
  pickAreaFlag(wx, wy, cam) {
    for (const a of this.areas) {
      if (this.areaVisible && !this.areaVisible(a)) continue;
      const f = this.flagBox(a, cam);
      if (wx >= f.x0 && wx <= f.x1 && wy >= f.y0 && wy <= f.y1) return a;
    }
    return null;
  }
  /** bandeira balançando: mastro, pano na cor do território com o emblema, base azul quando a área é sua */
  /** brasão de cada território (assets/ui/badges): aura azul se a área é sua, dourada se em disputa,
      cinza enquanto coberta de nuvens; cresce e brilha com o mouse em cima. Embaixo: torres suas / total */
  drawAreaFlags(ctx, cam, t) {
    const v = cam.view;
    for (const a of this.areas) {
      if (!this.isStrategic(cam) && this.areaVisible && !this.areaVisible(a)) continue;   // no mapa estratégico aparecem todos (os inexplorados em cinza)
      const f = this.flagBox(a, cam), k = f.k;
      if (f.x1 < v.x0 - 50 || f.x0 > v.x1 + 50 || f.y1 < v.y0 - 50 || f.y0 > v.y1 + 50) continue;
      const fog = this.fog[a.id] > .5, ctl = !fog && this.areaControlled(a), own = fog ? 0 : this.areaOwned(a), hot = this.hoverFlag === a;
      const img = A.badges[badgeOf(a)], S = (hot ? 70 : 62) * k, cy = f.y - 36 * k + Math.sin(t * 2 + a.id) * 1.5 * k;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 2 * k, 22 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
      if (ctl || own) {
        const g = ctx.createRadialGradient(f.x, cy, 6 * k, f.x, cy, 44 * k);
        g.addColorStop(0, ctl ? 'rgba(90,170,255,.6)' : 'rgba(255,210,90,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, cy, 44 * k, 0, Math.PI * 2); ctx.fill();
      }
      if (img) {
        if (fog) ctx.globalAlpha = .75;
        if (hot) { ctx.shadowColor = '#fff6c0'; ctx.shadowBlur = 16 * k; }
        ctx.drawImage(fog ? tinted(img, 'grayscale(1) brightness(.9)') : img, f.x - S / 2, cy - S / 2, S, S);
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      }
      if (!fog && cam.zoom > .6) {
        ctx.font = `800 ${Math.round(11 * k)}px "Fredoka", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.lineWidth = 3 * k; ctx.strokeStyle = '#2b1d13'; const txt = a.rival ? '🛡 terra natal' : `🏰 ${own}/${a.towers.length}`;
        ctx.strokeText(txt, f.x, f.y + 8 * k);
        ctx.fillStyle = ctl ? '#8fd0ff' : '#fff6dd'; ctx.fillText(txt, f.x, f.y + 8 * k);
      }
      ctx.restore();
    }
  }
  /** rótulo discreto do território (nome, nível e torres) quando a câmera está afastada */
  drawAreaLabels(ctx, cam) {
    if (cam.zoom > .6) return;
    const v = cam.view, z = 1 / Math.max(.3, cam.zoom);
    for (const a of this.areas) {
      if (this.fog[a.id] > .3) continue;
      const f = this.flagBox(a, cam), x = f.x, y = f.y + 34 * f.k;   // logo abaixo do brasão
      if (x < v.x0 - 300 || x > v.x1 + 300 || y < v.y0 - 200 || y > v.y1 + 200) continue;
      const own = this.areaOwned(a), ctl = this.areaControlled(a);
      ctx.save(); ctx.globalAlpha = .95; this.areaTag(ctx, x, y, a, z * .9); ctx.restore();
    }
  }
  hpBar(ctx, x, y, w, k) {
    x = Math.round(x - w / 2); y = Math.round(y);
    ctx.fillStyle = '#2b1d13'; ctx.fillRect(x - 2, y - 2, w + 4, 11);
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(x, y, w, 7);
    ctx.fillStyle = k > .5 ? '#ff6b6b' : '#ff9f3a'; ctx.fillRect(x, y, w * k, 7);
  }
  /* ---------- vista estratégica (zoom bem afastado): mapa político dos territórios ---------- */
  isStrategic(cam) { return cam.zoom < STRAT_ZOOM; }
  /** camada com a cor de cada área (sua, disputada, livre, coberta) e as fronteiras; refeita só quando algo muda */
  areaLayer() {
    const key = this.areas.map(a => this.areaOwned(a) + (this.fog[a.id] > .5 ? 'f' : '') + ':' + (this.areaRival(a) ?? '')).join('|');
    if (this._alKey === key) return this._al;
    this._alKey = key;
    const S = 4, { W, H, area } = this.map, c = this._al ??= document.createElement('canvas');
    c.width = W * S; c.height = H * S;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const rgba = (hex, al) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${al})`; };
    const col = this.areas.map(a => {
      if (this.fog[a.id] > .5) return 'rgba(205,214,224,.82)';
      const oc = this.areaOwnerColor(a);
      if (oc) return rgba(oc, .5);                                   // dominado: cor do reino do dono
      return this.areaOwned(a) ? 'rgba(79,180,255,.2)' : 'rgba(255,236,190,.14)';
    });
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!this.map.land[i]) continue;
      g.fillStyle = col[area[i]]; g.fillRect(x * S, y * S, S, S);
    }
    g.fillStyle = 'rgba(43,29,19,.85)';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!this.map.land[i]) continue;
      if (x + 1 < W && this.map.land[i + 1] && area[i + 1] !== area[i]) g.fillRect(x * S + S - 1, y * S, 2, S);
      if (y + 1 < H && this.map.land[i + W] && area[i + W] !== area[i]) g.fillRect(x * S, y * S + S - 1, S, 2);
    }
    return c;
  }
  /** terreno reduzido + camada dos territórios já juntos (uma imagem só para a vista estratégica) */
  stratBase() {
    const al = this.areaLayer();
    if (this._sbKey === this._alKey && this._sb) return this._sb;
    this._sbKey = this._alKey; this.stratKey = (this.stratKey ?? 0) + 1;
    const c = this._sb ??= document.createElement('canvas');
    c.width = this.overview.width; c.height = this.overview.height;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = true;
    g.drawImage(this.overview, 0, 0); g.drawImage(al, 0, 0, c.width, c.height);
    return c;
  }
  drawStrategic(ctx, cam, t) {
    const z = 1 / cam.zoom, dot = (x, y, r, fill, stroke = '#2b1d13') => {
      ctx.beginPath(); ctx.arc(x, y, r * z, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2 * z; ctx.strokeStyle = stroke; ctx.stroke();
    };
    // marchas: linha até o alvo
    for (const m of this.marches) {
      const c = this.marchCenter(m); if (!c) continue;
      const dst = m.phase === 'go' && m.camp.building ? m.camp.building.front : this.homeFront;
      ctx.save(); ctx.strokeStyle = m.phase === 'go' ? 'rgba(120,205,255,.95)' : 'rgba(255,226,122,.95)'; ctx.lineWidth = 3 * z; ctx.setLineDash([10 * z, 8 * z]);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(dst.x, dst.y); ctx.stroke(); ctx.restore();
      dot(c.x, c.y, 6, '#8fd0ff');
    }
    for (const c of this.camps) {
      if (this.fog[c.region] > .5) continue;
      const p = this.campCenter(c);
      if (c.kind === 'tower') {
        const own = this.isOwnedTower(c), raid = own && this.raidOn(c);
        dot(p.x, p.y - 30, 9, own ? '#4fb4ff' : c.building ? '#e2533f' : '#8a7a6a', raid && (t * 4 | 0) % 2 ? '#ff4a3a' : '#2b1d13');
        ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(10 * z)}px "Fredoka", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('♜', p.x, p.y - 30 + z); ctx.textBaseline = 'alphabetic';
      } else if (c.building) dot(p.x, p.y - 20, 6, c.def.monster ? '#c084ff' : '#ffb02e');
    }
    for (const s of this.sites) if (this.fog[s.region] <= .5) dot(s.b.x, s.b.y - 40, 7, s.id === 'sanctuary' ? '#c9a0ff' : '#ff7aa0');
    this.drawAreaFlags(ctx, cam, t);
    this.drawBossMarks(ctx, cam, t);
    for (const a of this.areas) {
      const f = this.flagBox(a, cam), x = f.x, y = f.y + 34 * f.k, fog = this.fog[a.id] > .5, own = this.areaOwned(a), ctl = this.areaControlled(a);
      this.areaTag(ctx, x, y, a, z);
    }
  }
  /** minimapa: base do terreno + territórios, torres, castelo e tropas */
  drawMini(g, base, s) {
    g.drawImage(base, 0, 0);
    g.save(); g.globalAlpha = .9; g.imageSmoothingEnabled = true; g.drawImage(this.areaLayer(), 0, 0, this.map.W * s, this.map.H * s); g.restore();
    for (const c of this.camps) {
      if (this.fog[c.region] > .5) continue;
      if (c.kind === 'tower') { g.fillStyle = this.isOwnedTower(c) ? '#4fb4ff' : this.towerSeat[c.slot] != null ? COLORS[this.seatColor(this.towerSeat[c.slot])].color : c.building ? '#e2533f' : '#6b5a4a'; g.fillRect(c.x * s, c.y * s, 2 * s, s * 1.5); }
      else if (c.building) { g.fillStyle = campTint(c); g.fillRect(c.x * s, c.y * s, c.def.fw * s, c.def.fh * s); }
    }
    for (const c of this.camps) if (c.kind === 'boss') {   // chefes: losango vermelho com borda dourada (aparece mesmo sob as nuvens)
      const x = (c.x + c.def.fw / 2) * s, y = (c.y + .5) * s, r = 4.5 * s;
      g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath();
      g.fillStyle = c.building ? '#e0283c' : '#6b5a4a'; g.fill(); g.lineWidth = s * .9; g.strokeStyle = '#ffd24a'; g.stroke();
    }
    g.fillStyle = '#1d4f8f'; g.fillRect(HOME.x * s, HOME.y * s, 5 * s, 2 * s);
    for (const r of this.rivals) { g.fillStyle = r.b.who ? COLORS[r.color].color : '#8a7a6a'; g.fillRect(r.h.x * s, r.h.y * s, 5 * s, 2 * s); }
    g.fillStyle = '#9fe0ff';
    for (const u of this.units) if (u.side === 'player') g.fillRect(u.x / TILE * s - 1.5, u.y / TILE * s - 1.5, 3, 3);
    g.fillStyle = '#ff4a3a';
    for (const r of this.raids) for (const u of r.units) if (u.alive) g.fillRect(u.x / TILE * s - 2, u.y / TILE * s - 2, 4, 4);
  }
  /** quem mora na terra natal desta área (você ou um rival) · null se não é terra natal ou está vaga */
  homeOwner(a) {
    if (a.homeSlot == null) return null;
    if (a.home) return { color: PLAYER, name: 'SUA VILA', user: 'Você', power: this.myPower, me: true };
    const r = this.rivals.find(r => r.slot === a.homeSlot);
    return r?.b.who ? { color: r.color, name: `${r.b.who.crest ?? '👤'} ${r.b.who.username}`, user: r.b.who.username, power: r.b.who.power > 0 ? r.b.who.power : null, me: false } : null;   // poder 0 = ainda não publicou (não abriu a versão nova) → não mostra
  }
  /** placa do território (vista afastada): nome grande + aba "NV n" em cima + torres embaixo, brasão à esquerda */
  areaTag(ctx, x, y, a, k = 1) {
    // a placa tem tamanho fixo na tela (k = 1/zoom): desenha uma vez em k = 1 numa imagem e só estica
    const fog0 = this.fog[a.id] > .5, who0 = this.homeOwner(a);
    const key = [fog0, fog0 ? 0 : this.areaOwned(a), !fog0 && this.areaControlled(a), a.level, a.name, a.homeSlot, a.home ? 1 : 0, a.rival ? 1 : 0,
      who0 && [who0.color, who0.user, who0.power == null ? '' : Math.round(who0.power / 100)].join(','), document.fonts?.status].join('|');
    const TW = 640, TH = 150, OX = TW / 2, OY = 56;
    const cache = this._tagC ??= {};
    let e = cache[a.id];
    if (!e || e.key !== key) {
      // rascunho na CPU (willReadFrequently): ler os pixels dele não trava a placa de vídeo
      const S = this._tagScratch ??= document.createElement('canvas');
      S.width = TW; S.height = TH;
      const g = S.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, TW, TH);
      this.areaTagDraw(g, OX, OY, a, 1);
      // recorta o vazio em volta; aberto pelo arquivo a leitura é proibida (brasão é imagem) → usa a área inteira
      let b = [0, 0, TW, TH];
      if (!this._tagNoRead) try {
        const d = g.getImageData(0, 0, TW, TH).data; let x0 = TW, y0 = TH, x1 = 0, y1 = 0;
        for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) if (d[(j * TW + i) * 4 + 3]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
        b = x1 >= x0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : [0, 0, 1, 1];
      } catch { this._tagNoRead = true; }
      // a placa pronta vai para um canvas novo, que nunca é lido (fica na GPU e é só copiado a cada quadro)
      e = cache[a.id] = { key, b, c: document.createElement('canvas') };
      e.c.width = b[2]; e.c.height = b[3];
      e.c.getContext('2d').drawImage(S, b[0], b[1], b[2], b[3], 0, 0, b[2], b[3]);
    }
    const [bx, by, bw, bh] = e.b;
    ctx.drawImage(e.c, 0, 0, bw, bh, x + (bx - OX) * k, y + (by - OY) * k, bw * k, bh * k);
  }
  areaTagDraw(ctx, x, y, a, k = 1) {
    const fog = this.fog[a.id] > .5, own = fog ? 0 : this.areaOwned(a), ctl = !fog && this.areaControlled(a), who = this.homeOwner(a);
    const border = who ? COLORS[who.color]?.color ?? '#ff8a7a' : fog ? '#9aa6b2' : ctl ? '#8fd0ff' : a.rival ? '#ff8a7a' : '#e0b04a';
    const name = (fog && !who ? '☁ ' : ctl ? '🏳 ' : '') + a.name;
    const sub = who ? '🛡 terra natal' : a.homeSlot != null && !a.home ? '🛡 Reino vago' : fog ? 'inexplorado' : `🏰 ${own}/${a.towers.length} torres`;
    const fs = 19 * k, fs2 = 14 * k, ic = 44 * k, h = 50 * k;
    ctx.save();
    ctx.font = `800 ${fs}px "Fredoka", system-ui, sans-serif`; const tw = ctx.measureText(name).width;
    ctx.font = `700 ${fs2}px "Fredoka", system-ui, sans-serif`; const tw2 = ctx.measureText(sub).width;
    const w = Math.max(tw, tw2) + 30 * k, x0 = x - w / 2, y0 = y - h / 2;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + h);
    if (ctl) { bg.addColorStop(0, '#2a5a9a'); bg.addColorStop(1, '#10284a'); } else if (fog) { bg.addColorStop(0, '#5a5a62'); bg.addColorStop(1, '#2a2a30'); } else { bg.addColorStop(0, '#6a3c18'); bg.addColorStop(1, '#2a1408'); }
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 6 * k; ctx.shadowOffsetY = 3 * k;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12 * k); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3 * k; ctx.strokeStyle = '#1e0f06'; ctx.stroke();
    ctx.lineWidth = 2 * k; ctx.strokeStyle = border; ctx.beginPath(); ctx.roundRect(x0 + 2.5 * k, y0 + 2.5 * k, w - 5 * k, h - 5 * k, 10 * k); ctx.stroke();
    // aba "NV n" na borda de cima
    const tab = `NV ${a.level}`; ctx.font = `800 ${11 * k}px "Fredoka", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lx = x0 + ic * .3 + (w - ic * .3) / 2, lw = ctx.measureText(tab).width + 12 * k;
    ctx.fillStyle = '#1e0f06'; ctx.beginPath(); ctx.roundRect(lx - lw / 2, y0 - 8 * k, lw, 14 * k, 7 * k); ctx.fill();
    ctx.fillStyle = border; ctx.fillText(tab, lx, y0 - 1 * k);
    // nome (dourado, com contorno) e linha de baixo
    const tx = x;
    ctx.font = `800 ${fs}px "Fredoka", system-ui, sans-serif`; ctx.lineJoin = 'round';
    const ty = y - 7 * k, tg = ctx.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2);
    if (fog) { tg.addColorStop(0, '#f4f6f8'); tg.addColorStop(1, '#b8c2cc'); } else { tg.addColorStop(0, '#fffbe0'); tg.addColorStop(.55, '#ffd24a'); tg.addColorStop(1, '#e8a23a'); }
    ctx.lineWidth = 4 * k; ctx.strokeStyle = '#2b1206'; ctx.strokeText(name, tx, ty); ctx.fillStyle = tg; ctx.fillText(name, tx, ty);
    ctx.font = `700 ${fs2}px "Fredoka", system-ui, sans-serif`;
    ctx.lineWidth = 3 * k; ctx.strokeText(sub, tx, y + 12 * k); ctx.fillStyle = ctl ? '#bfe4ff' : '#f3e2c0'; ctx.fillText(sub, tx, y + 12 * k);
    if (who) {   // faixa embaixo da placa: quem mora aqui (na cor do reino dele) + poder
      const pw = who.power == null ? '' : who.power >= 1e6 ? `${(who.power / 1e6).toFixed(1).replace('.', ',')} mi` : who.power >= 1e3 ? `${(who.power / 1e3).toFixed(1).replace('.', ',')} mil` : String(Math.round(who.power));
      const lab = who.me ? "⭐ SUA VILA" : "JOGADOR:", nm = who.me ? "" : who.user, f3 = 17 * k;
      ctx.font = `800 ${f3}px "Fredoka", system-ui, sans-serif`;
      const wl = ctx.measureText(lab).width, wn = nm ? ctx.measureText(' ' + nm).width : 0, wp = pw ? ctx.measureText(`  ⚔ ${pw}`).width : 0;
      const bw = wl + wn + wp + 28 * k, bh = 30 * k, bx = x - bw / 2, by = y0 + h + 3 * k;
      const n = parseInt(border.slice(1), 16), dk = (m) => `rgb(${((n >> 16) * m) | 0},${(((n >> 8) & 255) * m) | 0},${((n & 255) * m) | 0})`;
      const fg = ctx.createLinearGradient(0, by, 0, by + bh); fg.addColorStop(0, dk(.85)); fg.addColorStop(1, dk(.45));
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 5 * k; ctx.shadowOffsetY = 2 * k;
      ctx.fillStyle = fg; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8 * k); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 2.5 * k; ctx.strokeStyle = '#1e0f06'; ctx.stroke();
      ctx.lineWidth = 1.5 * k; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.roundRect(bx + 2 * k, by + 2 * k, bw - 4 * k, bh - 4 * k, 6 * k); ctx.stroke();
      ctx.textAlign = 'left'; ctx.lineWidth = 3.5 * k; ctx.strokeStyle = '#1a0a04';
      let cx = bx + 13 * k; const cy = by + bh / 2 + 1 * k;
      const put = (t, c) => { ctx.strokeText(t, cx, cy); ctx.fillStyle = c; ctx.fillText(t, cx, cy); cx += ctx.measureText(t).width; };
      put(lab, '#ffe9a8'); if (nm) put(' ' + nm, '#ffffff'); if (pw) put(`  ⚔ ${pw}`, '#ffd24a');
    }
    ctx.restore(); ctx.textBaseline = 'alphabetic';
  }
  /** marcador dos chefes com a câmera afastada: anel pulsando + coroa + nome (aparece até sob as nuvens) */
  drawBossMarks(ctx, cam, t) {
    if (!this.isStrategic(cam)) return;
    const z = 1 / Math.max(.12, cam.zoom), now = this.state.now;
    for (const c of this.camps) {
      if (c.kind !== 'boss') continue;
      const p = this.campCenter(c), x = p.x, y = p.y - 40, alive = !!c.building, pulse = (t * 1.4) % 1;
      ctx.save();
      // ondas saindo do chefe
      if (alive) for (const k of [pulse, (pulse + .5) % 1]) {
        ctx.globalAlpha = (1 - k) * .8; ctx.lineWidth = 4 * z; ctx.strokeStyle = '#ff4a5a';
        ctx.beginPath(); ctx.arc(x, y, (22 + k * 40) * z, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // medalhão
      const r = 22 * z, g = ctx.createRadialGradient(x, y - r * .3, r * .2, x, y, r);
      g.addColorStop(0, alive ? '#ff7a6a' : '#8a7a6a'); g.addColorStop(1, alive ? '#7a1020' : '#3a3028');
      ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8 * z; ctx.shadowOffsetY = 3 * z;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4 * z; ctx.strokeStyle = '#ffd24a'; ctx.stroke();
      ctx.lineWidth = 2 * z; ctx.strokeStyle = '#2b1206'; ctx.beginPath(); ctx.arc(x, y, r + 3 * z, 0, Math.PI * 2); ctx.stroke();
      ctx.font = `${Math.round(24 * z)}px system-ui, "Segoe UI Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(alive ? '👑' : '💀', x, y + 1 * z);
      ctx.restore();
      ctx.textBaseline = 'alphabetic';
      pill(ctx, alive ? `CHEFE · ${c.def.name}` : `Chefe volta em ${mmss(Math.max(0, c.deadUntil - now))}`, x, y + 44 * z,
        { size: Math.round(14 * z), pad: 6 * z, bg: alive ? 'rgba(122,16,32,.95)' : 'rgba(43,29,19,.85)', border: alive ? '#ffd24a' : null });
    }
  }
  /** área coberta de nuvens debaixo do mouse (para o popup) */
  fogInfo(wx, wy) { const a = this.areaAt(wx, wy); return a && this.fog[a.id] > .5 ? { area: a } : null; }
}

/** cristal arcano no chão do mundo: brilha quando pronto; depois de coletado fica pequeno e apagado até brotar de novo */
class CrystalNode extends Entity {
  constructor(world, i, x, y) { super(x, y); this.w = world; this.i = i; this.region = world.areaAt(x, y - 10)?.id ?? 0; this.t = Math.random() * 6; this.sortBias = -6; }
  update(dt) { this.t += dt; }
  draw(ctx) {
    const img = A.fx.crystal; if (!img) return;
    const ready = this.w.crystalReady(this);
    const left = ready ? 0 : Math.max(0, (this.w.state.crystals[this.i] - this.w.state.now) / CRYSTAL.respawn);   // 1 = acabou de coletar
    const k = ready ? 1 : .35 + .4 * (1 - left), s = 60 * k;
    ctx.save();
    if (ready) {
      const p = .5 + .5 * Math.sin(this.t * 2.4), g = ctx.createRadialGradient(this.x, this.y - 24, 4, this.x, this.y - 24, 56);
      g.addColorStop(0, `rgba(210,170,255,${.35 + .25 * p})`); g.addColorStop(1, 'rgba(160,100,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(this.x, this.y - 24, 56, 0, Math.PI * 2); ctx.fill();
    } else ctx.globalAlpha = .55;
    ctx.drawImage(img, this.x - s / 2, this.y - s + 6, s, s);
    if (ready) {   // brilhinhos subindo
      ctx.fillStyle = '#fff';
      for (let j = 0; j < 3; j++) {
        const q = (this.t * .6 + j / 3) % 1;
        ctx.globalAlpha = Math.sin(q * Math.PI);
        ctx.fillRect(this.x - 18 + j * 17 + Math.sin(this.t * 3 + j) * 4, this.y - 30 - q * 46, 3, 3);
      }
    }
    ctx.restore();
  }
}
return { WorldScene };
})();

/* ===== sound.js ===== */
__m['sound'] = (() => {
// Som de fundo da batalha: toca baixinho enquanto há golpes no mapa do mundo
// e some com um fade de ~1s quando a batalha termina (acampamento destruído, tropa derrotada ou recuo).
// Usa <audio> comum, então funciona abrindo o index.html direto do disco.

/* ---------------- mixer: volume geral, da música e dos efeitos (0..1) ----------------
   Ajustado no painel de Opções e salvo neste navegador. Todo som multiplica o seu volume por aqui. */
const MIX_KEY = 'reino.volume';
const mix = {
  master: 1, music: 1, sfx: 1,
  get musicGain() { return this.master * this.music; },
  get sfxGain() { return this.master * this.sfx; },
  load() { try { Object.assign(this, JSON.parse(localStorage.getItem(MIX_KEY) || '{}')); } catch {} },
  save() { try { localStorage.setItem(MIX_KEY, JSON.stringify({ master: this.master, music: this.music, sfx: this.sfx })); } catch {} },
  listeners: [],
  set(k, v) { this[k] = Math.max(0, Math.min(1, v)); this.save(); this.listeners.forEach(f => f()); },
};
mix.load();
/* builds de teste (servidor local localhost/127.0.0.1): música e efeitos SEMPRE zerados, desde o carregamento,
   sem mexer no volume salvo do jogo de verdade (aberto pelo arquivo). ?som=1 na URL libera o som no teste. */
const TEST_MUTE = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !/[?&]som=1/.test(location.search);
if (TEST_MUTE) { mix.master = mix.music = mix.sfx = 0; mix.save = () => {}; }

const SRC = 'assets/sfx/batalha.mp3';
const VOL_WORLD = 0.22;     // volume no mapa do mundo (onde a luta aparece)
const VOL_VILLAGE = 0.07;   // ainda dá para ouvir de longe quando se está na vila
const QUIET_AFTER = 2.5;    // segurança: segundos sem golpes = batalha acabou
const FADE_IN = 0.6;        // volume por segundo ao entrar
const FADE_OUT_TIME = 1.0;  // segundos para sumir ao acabar

class BattleSound {
  constructor() {
    this.a = new Audio(SRC);
    this.a.loop = true;
    this.a.preload = 'auto';
    this.a.volume = 0;
    this.lastHit = -99;
    this.quietUntil = 0;
    this.t = 0;
  }

  /** chamado a cada golpe (dano) no mundo */
  hit() { if (this.t >= this.quietUntil) this.lastHit = this.t; }
  /** a batalha acabou: começa o fade de ~1s na hora (flechas que ainda caem não religam o som) */
  end() { this.lastHit = -99; this.quietUntil = this.t + 2; }

  get fighting() { return this.t - this.lastHit < QUIET_AFTER; }

  update(dt, mode) {
    this.t += dt;
    const a = this.a;
    const target = this.fighting ? (mode === 'world' ? VOL_WORLD : VOL_VILLAGE) * mix.sfxGain : 0;
    if (target > 0 && a.paused) {
      // começa do início a cada batalha nova; o navegador pode bloquear até o primeiro clique
      if (a.volume === 0) a.currentTime = 0;
      a.play().catch(() => {});
    }
    // ao sair, a velocidade é fixada pelo volume do momento: some em FADE_OUT_TIME, suave
    if (target < a.volume) { if (!this.outRate) this.outRate = Math.max(.02, a.volume) / FADE_OUT_TIME; } else this.outRate = 0;
    const step = (target < a.volume ? this.outRate : FADE_IN) * dt;
    a.volume = Math.max(0, Math.min(1, a.volume + Math.max(-step, Math.min(step, target - a.volume))));
    if (target === 0 && a.volume <= 0.001 && !a.paused) a.pause();
  }
}

/* ---------------- música de fundo ----------------
   Bem baixa (~7%), em loop. O navegador só deixa tocar depois do primeiro clique/tecla,
   então ela começa no primeiro gesto. Ligada/desligada fica salvo neste navegador. */
const MUSIC_SRC = 'assets/sfx/musica.mp3';
const MUSIC_VOL = 0.0792;  // era 0.10 → 0.085 → 0.072 (−15% duas vezes) → +10%
const MUSIC_KEY = 'reino.musica';

class Music {
  constructor() {
    this.a = new Audio(MUSIC_SRC);
    this.a.loop = true;
    this.a.preload = 'auto';
    this.k = 1;   // 1 = tocando normal · 0 = calada (a música do chefe tomou o lugar)
    this.a.volume = MUSIC_VOL * mix.musicGain;
    mix.listeners.push(() => { this.a.volume = MUSIC_VOL * mix.musicGain * this.k; });
    let saved = null;
    try { saved = localStorage.getItem(MUSIC_KEY); } catch {}
    this.on = saved !== '0';
    const start = () => { if (this.on) this.play(); };
    addEventListener('pointerdown', start, { once: true });
    addEventListener('keydown', start, { once: true });
    if (this.on) this.play();   // pode falhar sem gesto; o primeiro clique tenta de novo
  }
  play() { if (this.k > 0) this.a.play().catch(() => {}); }
  /** troca de música: duck = true abaixa até sumir (e pausa); false volta devagar · ~1,5s */
  duck(dt, duck) {
    const k = Math.max(0, Math.min(1, this.k + (duck ? -dt : dt) / 1.5));
    if (k === this.k) return;
    this.k = k; this.a.volume = MUSIC_VOL * mix.musicGain * k;
    if (k === 0) this.a.pause(); else if (this.on && this.a.paused) this.a.play().catch(() => {});
  }
  toggle() {
    this.on = !this.on;
    try { localStorage.setItem(MUSIC_KEY, this.on ? '1' : '0'); } catch {}
    if (this.on) this.play(); else this.a.pause();
    return this.on;
  }
}

/* ---------------- música do chefe ----------------
   Tambores e trompa de guerra: entra quando suas tropas pisam no território do chefe e dura a batalha toda.
   Volume base 50% (vezes o volume de música). Troca com a música normal em ~1,5s (uma some enquanto a outra entra). */
const BOSS_SRC = 'assets/sfx/chefe.mp3';
const BOSS_VOL = 0.5;
class BossMusic {
  constructor(music) {
    this.music = music;
    this.a = new Audio(BOSS_SRC); this.a.loop = true; this.a.preload = 'auto'; this.a.volume = 0;
    this.k = 0;
  }
  update(dt, on) {
    on = on && this.music.on;                     // música desligada nas Opções: não toca nenhuma
    this.music.duck(dt, on);
    const k = Math.max(0, Math.min(1, this.k + (on ? dt : -dt) / 1.5));
    if (on && this.a.paused) { if (this.k === 0) this.a.currentTime = 0; this.a.play().catch(() => {}); }   // batalha nova: começa da trompa
    this.k = k; this.a.volume = Math.min(1, BOSS_VOL * mix.musicGain * k);
    if (k === 0 && !this.a.paused) this.a.pause();
  }
}

/* ---------------- clique dos botões ----------------
   Toca em qualquer <button> da interface, bem baixo (12%).
   Cada clique usa uma cópia do áudio, então cliques rápidos se sobrepõem sem cortar. */
const CLICK_SRC = 'assets/sfx/clique.mp3';
const CLICK_VOL = 0.12;

class ClickSound {
  constructor() {
    this.a = new Audio(CLICK_SRC);
    this.a.preload = 'auto';
    document.addEventListener('click', e => { if (e.target.closest('button')) this.play(); }, true);
  }
  play() {
    const a = this.a.cloneNode();
    a.volume = CLICK_VOL * mix.sfxGain;
    a.play().catch(() => {});
  }
}

/* ---------------- sons de ambiente da vila ----------------
   Loop que entra/sai com fade conforme algo acontece:
   serrando = obra em andamento (10%) · cortando madeira = Serraria (4,25%) · minerando = Mina (3,6%). */
class AmbientLoop {
  constructor(src, vol) {
    this.a = new Audio(src);
    this.a.loop = true;
    this.a.preload = 'auto';
    this.a.volume = 0;
    this.vol = vol;
  }
  update(dt, active) {
    const a = this.a, target = active ? this.vol * mix.sfxGain : 0;
    if (target > 0 && a.paused) a.play().catch(() => {});   // só toca depois do 1º clique na página
    const step = this.vol * 2 * dt;                           // fade de ~0,5s
    a.volume = Math.max(0, Math.min(1, a.volume + Math.max(-step, Math.min(step, target - a.volume))));
    if (target === 0 && a.volume <= 0.001 && !a.paused) a.pause();
  }
}
const SAW_SRC = 'assets/sfx/serrando.mp3';
const CHOP_SRC = 'assets/sfx/cortando.mp3';
const MINE_SRC = 'assets/sfx/minerando.mp3';   // picareta na Mina de Ouro
const MARCH_SRC = 'assets/sfx/marcha.mp3';   // tropas andando no mundo (ida e volta)

/* ---------------- efeito curto (one-shot) ----------------
   Ex.: passar o mouse numa habilidade e abrir o popup. Cópia por toque para não cortar. */
class OneShot {
  constructor(src, vol) { this.a = new Audio(src); this.a.preload = 'auto'; this.vol = vol; }
  play() { const a = this.a.cloneNode(); a.volume = this.vol * mix.sfxGain; a.play().catch(() => {}); }
}
const HOVER_SRC = 'assets/sfx/hover.mp3';
const DONE_SRC = 'assets/sfx/concluido.mp3';   // obra/melhoria concluída
const FORGE_SRC = 'assets/sfx/forjando.mp3';   // ferreiro martelando (janela da Ferraria aberta e forjando)
const COINS_SRC = 'assets/sfx/moedas.mp3';     // compra no Mercado
return { mix, TEST_MUTE, BattleSound, Music, BossMusic, ClickSound, AmbientLoop, SAW_SRC, CHOP_SRC, MINE_SRC, MARCH_SRC, OneShot, HOVER_SRC, DONE_SRC, FORGE_SRC, COINS_SRC };
})();

/* ===== ui.js ===== */
__m['ui'] = (() => {
// HUD em DOM com as peças de interface do Tiny Swords: recursos, painéis de prédio/acampamento,
// loja de construção, melhorias de tropa (Nv 1–3), envio de marcha e minimapa do mundo.
const { TOWER, EXPEDITIONS, EXP_MATS, QIC, MISSIONS, DAILY, gearIcon, UIC, badgeUrl, MYTHIC, AREA_CRYSTAL, MYTHIC_DROP, mythicUrl, campImgUrl, campName, packUrl, ICON, RES_ICON, RES_NAME, BUILDINGS, SHOP_ORDER, UNITS, MILITARY, UNIT_UPGRADE_COST, LEVEL_MULT, BUILD_TIME, buildTimeOf, newBuildTime, SHOP_GROUPS, TRAIN_TIME, RESEARCH_TIME, BUILDERS, COLORS, PLAYER, unitStats, SKILLS, SKILL_BRANCHES, SKILL_SHEETS, GEM_DROP, skillBonus, trainTimeOf, queueMaxOf, AREA, resIcon, RECIPES, recipeCost, IRON_PRICE, RAID, CAMP_RESPAWN, CRAFT_QUEUE, HERO, HERO_TREES, HERO_TALENTS, talentText, BUILD_PERKS, PERK_LABEL, CRYSTAL, TILE, HERO_SKILLS, GEAR, GEAR_SLOTS, gearText, ASCEND, MATERIALS, SANCTUARY, DUNGEON, HERO_STATS, HERO_TIERS, HEROES, RARITY, RARITY_ORDER, HERO_TRAITS, TAVERN, RTS_ENABLED, STABLE_XP, MYTH_DISCOUNT, HERO_TIPS, areaFlag, maxLvOf, BOSS, buildersAt } = __m['config'];
const { A } = __m['assets'];
const { mix } = __m['sound'];
const { gpu } = __m['gpu'];

const $ = s => document.querySelector(s);
/** texto/visibilidade só quando mudam: escrever o mesmo valor a cada quadro refaz estilo e layout da página inteira */
const setText = (el, v) => { v = String(v); if (el && el.textContent !== v) el.textContent = v; };
const setHidden = (el, h) => { h = !!h; if (el && el.hidden !== h) el.hidden = h; };
const fmt = n => n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(Math.floor(n));
const heroShort = def => HEROES[def].name.replace(/^(Sir|Irmã|Mestre|Rainha|Lady)\s+/, '').split(/[\s,]+/)[0];
const costHtml = (c, st) => Object.entries(c ?? {}).map(([k, v]) =>
  `<span class="cost${st && st.res[k] < v ? ' is-short' : ''}"><img src="${resIcon(k)}" alt="${RES_NAME[k]}">${v}</span>`).join('');
/** recompensas em quadradinhos (popups): ícone no meio, quantidade no canto */
const rewardTiles = (loot, gems) => Object.entries(loot).map(([k, v]) => {
  const fr = k.startsWith('frag:') && HEROES[k.slice(5)], nm = fr ? `Fragmentos de ${fr.name}` : RES_NAME[k];
  return `<span class="rtile rtile--${fr ? 'frag' : k}" title="${nm}"><img src="${fr ? 'assets/ui/res/frag.png' : resIcon(k)}" alt="${nm}"><b>${v}</b></span>`; }).join('')
  + (gems ? `<span class="rtile rtile--gem" title="Gemas"><i class="gem"></i><b>${gems}</b></span>` : '');
/** vida, ataque (ou cura) e defesa de uma tropa, com ícones */
const statsHtml = (u, cls = 'ustats') => `<span class="${cls}">
  <span title="Vida"><img src="${UIC('hp')}" alt="">${u.hp}</span>
  ${u.heal ? `<span title="Cura por golpe"><img src="${UIC('potion_red')}" alt="">${Math.round(u.heal)}</span>` : `<span title="Ataque"><img src="${UIC('atk')}" alt="">${Math.round(u.dmg)}</span>`}
  <span title="Defesa (dano bloqueado por golpe)"><img src="${UIC('def')}" alt="">${u.def}</span></span>`;
const num = v => String(Math.round(v * 10) / 10).replace('.', ',');
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
/** o que um prédio oferece em cada nível: [rótulo, valor] — usado no painel (atual ──► próximo) e no aviso ao subir */
/** linhas "Vida · Monge  +10%" do bônus que o prédio dá às tropas que treina */
function perkRows(type, lv) {
  const P = BUILD_PERKS[type]; if (!P) return [];
  const { units, ...eff } = P, k = lv - 1, who = units.map(t => UNITS[t].label).join(' e ');
  return Object.entries(eff).map(([key, v]) => [`${PERK_LABEL[key]} · ${who}`, ['def', 'range', 'splash'].includes(key) ? `+${v * k}` : `+${Math.round(v * k * 100)}%`]);
}
function levelInfo(type, lv) {
  const d = BUILDINGS[type];
  if (d.produces) return [['Produção', `${Math.round(d.rate[lv - 1] * 60)}/min`], ['Armazena', d.cap[lv - 1]]];
  if (d.housing) return [['Moradia', d.housing[lv - 1]]];
  if (type === 'castle') return [...perkRows(type, lv), ['Prédios até', `Nv ${Math.min(3, lv + 1)}`], ['Tropas até', `Nv ${Math.min(3, lv)}`], ['Casas', BUILDINGS.house.limit[lv - 1]], ['Geradores (cada)', BUILDINGS.lumber.limit[lv - 1]], ['Construtores', buildersAt(lv)]];
  if (d.market) return [['Preço do ferro', `${IRON_PRICE[lv - 1]} ouro`]];
  if (d.forge) return [...perkRows(type, lv), ['Madeira por madeira nobre', num(RECIPES.plank.in(lv).wood)], ['Ferro por aço', num(RECIPES.steel.in(lv).iron)],
    ['Ouro por gema arcana', RECIPES.arcane.in(lv).gold], ['Fila da oficina', CRAFT_QUEUE[lv - 1]]];
  if (type === 'stable') return [...perkRows(type, lv), ['XP dos heróis', `+${Math.round(STABLE_XP[lv - 1] * 100)}%`]];
  if (d.mythic) return [['Desconto nas relíquias', MYTH_DISCOUNT[lv - 1] ? `-${Math.round(MYTH_DISCOUNT[lv - 1] * 100)}%` : 'nenhum']];
  if (d.tavern) return [['Grátis a cada', mmss(TAVERN.freeEvery[lv - 1])], ['Garantia de Lendário', `${TAVERN.pity[lv - 1]} recrutamentos`]];
  if (d.trains) return [['Treino por tropa', `${num(trainTimeOf({ type, level: lv }))}s`], ['Vagas na fila', queueMaxOf({ type, level: lv })], ['Tropas até', `Nv ${lv}`],
    ...perkRows(type, lv),
    ...(type === 'monastery' ? [['Herói ferido se recupera', `${Math.round(HERO.woundCut[lv] * 100)}% mais rápido`]] : []),
    ...(d.forge ? [['Madeira por madeira nobre', num(RECIPES.plank.in(lv).wood)], ['Ferro por aço', num(RECIPES.steel.in(lv).iron)], ['Ouro por gema arcana', RECIPES.arcane.in(lv).gold]] : [])];
  return [];
}
/* ícones da barra de ações: recorte [x, y, w, h] dos círculos em assets/ui/action-icons.webp (2000×2000) */
const ACTION_UIC = { build: 'market', upgrades: 'swords', skills: 'book_star', collect: 'gold_bag', world: 'compass', village: 'crown', heroes: 'q:helmet_wings', quests: 'q:checklist' };
const ACTION_SHEET = 'assets/ui/action-icons.webp';
const ACTION_ICONS = {
  build:    [832, 828, 333, 342],   // casinha
  upgrades: [1200, 828, 336, 342],  // lanças cruzadas
  skills:   [94, 460, 339, 342],    // estrela
  collect:  [465, 94, 334, 337],    // coroa
  world:    [98, 94, 331, 337],     // bússola → Mundo
  village:  [1564, 94, 334, 337],   // castelo → Vila
};
const BIMG = { tavern: 'House3', mythforge: 'Tower', stable: 'Barracks', forge: 'House1', market: 'House2', wizardhouse: 'Tower', elfgrove: 'House1', castle: 'Castle', lumber: 'House1', farm: 'House2', house: 'House3', barracks: 'Barracks', archery: 'Archery', monastery: 'Monastery' };
const thumb = type => A.art[type] ? A.art[type].src : type === 'mine'
  ? packUrl('Terrain/Resources/Gold/Gold Stones/Gold Stone 6.png')
  : packUrl(`Buildings/${COLORS[BUILDINGS[type].color ?? 'blue'].folder} Buildings/${BIMG[type]}.png`);

class HUD {
  constructor(game) {
    this.g = game;
    document.querySelectorAll('[data-icon]').forEach(el => { el.src = ICON(el.dataset.icon); el.alt = ''; });
    document.querySelectorAll('[data-uic]').forEach(el => { el.src = UIC(el.dataset.uic); el.alt = ''; });
    // barra de ações: botão redondo de madeira (CSS) com o ícone novo no meio
    document.querySelectorAll('[data-aicon]').forEach(el => { const v = ACTION_UIC[el.dataset.aicon]; el.innerHTML = `<img class="aic" src="${v.startsWith('q:') ? QIC(v.slice(2)) : UIC(v)}" alt="">`; });
    this.portraits = [];            // canvases animados {ctx, team, type, anim}
    this.noticeTimer = 0;
    this.panelKey = null;
    this.mini = $('#minimap'); this.miniCtx = this.mini.getContext('2d');
    this.mini.addEventListener('pointerdown', e => this.miniJump(e));
    this.mini.addEventListener('pointermove', e => e.buttons & 1 && this.miniJump(e));

    // botões fixos
    $('#btnBuild').addEventListener('click', () => this.openShop());
    $('#btnUpgrades').addEventListener('click', () => this.openUpgrades());
    $('#btnCollect').addEventListener('click', () => game.collectAll());
    $('#btnSkills').addEventListener('click', () => this.openSkills());
    $('#btnHeroes').addEventListener('click', () => this.openHero());
    $('#btnQuests').addEventListener('click', () => this.openQuests());
    $('#btnNotes').addEventListener('click', () => this.openNotes());
    $('#questBody').addEventListener('click', e => {
      const st = this.g.state, q = e.target.closest('[data-qclaim]');
      if (q) {
        const m = st.ensureDaily().list[+q.dataset.qclaim], why = st.claimMission(+q.dataset.qclaim);
        if (why) this.notice(why, 'red'); else { this.g.doneSfx?.play(); this.notice(`Recompensa de ${MISSIONS[m.id].name} resgatada!`, 'gold'); this.fillQuests(); }
        return;
      }
      if (e.target.closest('[data-qchest]')) { const why = st.claimChest(); if (why) this.notice(why, 'red'); else { this.g.doneSfx?.play(); this.notice('🎁 Baú do dia aberto!', 'gold', 4000); this.fillQuests(); } }
    });
    // dica flutuante: some assim que o mouse sai do que a abriu (antes ficava presa em alguns quadros)
    document.addEventListener('pointermove', e => {
      if (!this.tipId || e.target === $('#game')) return;
      if (!e.target.closest?.('[data-skill],[data-upgrade],[data-research],[data-trow],[data-tvhero],[data-hsel]')) this.hideSkillTip();
    });
    $('#skillTree').addEventListener('click', e => {
      const tab = e.target.closest('[data-sbranch]');   // navegação lateral: troca o ramo mostrado
      if (tab) { this.skillBranch = tab.dataset.sbranch; this.hideSkillTip(); this.fillSkills(); return; }
      const b = e.target.closest('[data-learn]'); if (!b) return;
      const why = game.state.learn(b.dataset.learn);
      if (why) this.notice(why, 'red'); else this.fillSkills();
    });
    // popup das habilidades (um só, flutuante, para não ser cortado pela rolagem do quadro)
    this.skillTip = document.createElement('div'); this.skillTip.className = 'stip'; document.body.appendChild(this.skillTip);
    $('#skillTree').addEventListener('pointerover', e => {
      const n = e.target.closest('[data-skill]');
      if (n && n.dataset.skill !== this.tipId) { this.g.hoverSfx?.play(); this.showSkillTip(n.dataset.skill); }
    });
    $('#skillTree').addEventListener('pointerleave', () => this.hideSkillTip());
    $('#skillTree').addEventListener('focusin', e => { const n = e.target.closest('[data-skill]'); if (n) this.showSkillTip(n.dataset.skill); });
    $('#skills .banner').addEventListener('scroll', () => this.hideSkillTip());
    // popups de "o que aumenta" nos botões de melhorar (prédio e tropa)
    $('#panel').addEventListener('pointerover', e => { const b = e.target.closest('[data-upgrade]'); if (b && !b.hidden) this.showBuildingTip(b); else if (this.tipId?.startsWith('b:')) this.hideSkillTip(); });
    $('#panel').addEventListener('pointerleave', () => this.hideSkillTip());
    $('#panel').addEventListener('scroll', () => this.hideSkillTip());
    // Exército: passar o mouse numa tropa mostra vida, ataque, defesa...
    $('#troopsList').addEventListener('pointerover', e => { const r = e.target.closest('[data-trow]'); if (r) this.showTroopTip(r.dataset.trow, r.getBoundingClientRect()); });
    $('#troopsList').addEventListener('pointerleave', () => { if (this.tipId?.startsWith('tr:')) this.hideSkillTip(); });
    $('#troopsList').addEventListener('click', e => { if (e.target.closest('[data-trow="hero"]')) { this.hideSkillTip(); this.openHero(); } });
    // janela do herói: aprender talento / redistribuir
    $('#heroExp').addEventListener('click', e => {
      const st = this.g.state, s = e.target.closest('[data-xsend]'), c = e.target.closest('[data-xclaim]'), r = e.target.closest('[data-xrecall]');
      if (s) { const [id, k] = s.dataset.xsend.split(':'), h = st.heroById(+id), why = st.sendExpedition(h, k);
        if (why) this.notice(why, 'red'); else { game.marchSfx?.play?.(); this.notice(`🧭 ${HEROES[h.def].name} partiu: ${EXPEDITIONS[k].name} (${EXPEDITIONS[k].hours}h)`, 'blue'); }
        this.expLast = null; this.fillExp(); this.fillRoster(); return; }
      if (c) { const h = st.heroById(+c.dataset.xclaim), out = st.claimExpedition(h);
        if (out) { game.doneSfx?.play(); this.expLast = { name: HEROES[h.def].name, ...out }; }
        this.fillExp(); this.fillRoster(); return; }
      if (r) { const h = st.heroById(+r.dataset.xrecall); if (confirm(`Chamar ${HEROES[h.def].name} de volta agora? Ele volta sem prêmio.`)) { st.recallExpedition(h); this.fillExp(); this.fillRoster(); } }
    });
    $('#heroBody').addEventListener('click', e => {
      const st = this.g.state, t = e.target.closest('[data-talent]');
      if (t) { const why = st.learnTalent(t.dataset.talent); if (why) this.notice(why, 'red'); else { game.doneSfx?.play(); this.fillHero(); } return; }
      // cristais míticos: escolher o encaixe, encaixar e tirar
      const sp = e.target.closest('[data-sockpick]');
      if (sp) { const [id, i] = sp.dataset.sockpick.split(':'); this.sockPick = this.sockPick?.id === id && this.sockPick.i === +i ? null : { id, i: +i }; this.fillHero(); return; }
      const us = e.target.closest('[data-unsock]');
      if (us) { const [id, i] = us.dataset.unsock.split(':'); st.unsocket(id, +i); this.fillHero(); return; }
      const sg = e.target.closest('[data-sockgem]');
      if (sg) {
        const free = this.sockPick ?? Object.values(st.hero.gear).flatMap(id => st.socketsOfItem(id).map((c, i) => ({ id, i, c }))).find(x => !x.c);
        if (!free) { this.notice('Sem encaixe livre: vista um equipamento (ou clique num encaixe para trocar o cristal)', 'red'); return; }
        const why = st.socketGem(free.id, free.i, sg.dataset.sockgem);
        if (why) this.notice(why, 'red'); else { this.sockPick = null; game.doneSfx?.play(); this.notice(`💎 ${MYTHIC[sg.dataset.sockgem].name} encaixado: ${MYTHIC[sg.dataset.sockgem].txt}`, 'gold'); this.fillHero(); }
        return;
      }
      const eq = e.target.closest('[data-equip]');
      if (eq) { st.equip(eq.dataset.equip); this.fillHero(); return; }
      if (e.target.closest('[data-ascend]')) { const why = st.ascend(); if (why) this.notice(why, 'red'); else { game.doneSfx?.play(); this.notice(`✨ Ascensão! O herói agora tem ${st.hero.stars}★ e pode chegar ao nível ${st.heroCap()}`, 'gold', 5000); this.fillHero(); } return; }
      if (e.target.closest('[data-treset]') && Object.keys(st.hero.talents).length) { st.resetTalents(); this.notice('Pontos de talento devolvidos', 'gold'); this.fillHero(); }
    });
    // janela do herói: abas (Ficha | Comando) e copiar a ficha
    $('#hero').addEventListener('click', e => {
      const hs = e.target.closest('[data-hsel]');
      if (hs) { this.g.state.heroSel = +hs.dataset.hsel; this.fillHero(); return; }
      if (e.target.closest('[data-gotavern]')) { this.goTavern(); return; }
      if (e.target.closest('[data-gobuild]')) {   // leva direto ao menu Construir (na vila)
        this.hide('#hero');
        if (this.g.mode !== 'village') { this.g.toggleMode(); setTimeout(() => this.openShop(), 950); } else this.openShop();
        return;
      }
      const t = e.target.closest('[data-htab]');
      if (t) { this.setHeroTab(t.dataset.htab); return; }
      if (e.target.closest('[data-hcopy]')) {
        const txt = this.heroSheetText(), ok = () => this.notice('Ficha do herói copiada', 'gold');
        const old = () => { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(ok, old); else old();
      }
    });
    $('#heroRoster').addEventListener('pointerover', e => { const b = e.target.closest('[data-hsel]'); const h = b && this.g.state.heroById(+b.dataset.hsel); if (h) this.showHeroTip(h.def, h, b.getBoundingClientRect()); });
    $('#heroRoster').addEventListener('pointerleave', () => { if (this.tipId?.startsWith('hero:')) this.hideSkillTip(); });
    $('#panel').addEventListener('pointerover', e => { const b = e.target.closest('[data-tvhero]'); if (b) { const st = this.g.state; this.showHeroTip(b.dataset.tvhero, st.heroes.find(h => h.def === b.dataset.tvhero) ?? null, b.getBoundingClientRect()); } else if (this.tipId?.startsWith('hero:')) this.hideSkillTip(); });
    $('#upgList').addEventListener('pointerover', e => { const b = e.target.closest('[data-research]'); if (b) this.showUnitTip(b, b.dataset.research); else if (this.tipId?.startsWith('u:')) this.hideSkillTip(); });
    $('#upgList').addEventListener('pointerleave', () => this.hideSkillTip());
    // painel de tropas: recolhe/expande (lembrado neste navegador)
    const tp = $('#troops');
    try {
      const saved = localStorage.getItem('reino.troops.closed');
      tp.classList.toggle('is-closed', saved === '1' || (saved === null && innerWidth < 760));
    } catch {}
    $('#troopsToggle').addEventListener('click', () => {
      tp.classList.toggle('is-closed');
      try { localStorage.setItem('reino.troops.closed', tp.classList.contains('is-closed') ? '1' : '0'); } catch {}
    });
    $('#btnMode').addEventListener('click', () => game.toggleMode());
    $('#btnHelp').addEventListener('click', () => this.show('#help'));
    $('#btnGear').addEventListener('click', () => this.show('#settings'));
    // volumes (geral / música / efeitos): o controle mostra a % e salva na hora
    const vols = $('#volumes'), syncVol = () => vols.querySelectorAll('[data-vol]').forEach(i => {
      i.value = Math.round(mix[i.dataset.vol] * 100);
      i.style.setProperty('--p', i.value + '%');
      vols.querySelector(`[data-vol-out="${i.dataset.vol}"]`).textContent = i.value + '%';
    });
    syncVol();
    const og = $('#optGpu'), ogOut = $('#optGpuOut'), syncGpu = () => { og.checked = gpu.on; ogOut.textContent = gpu.on ? 'ligado' : gpu.failed ? 'indisponível' : 'desligado'; };
    if (og) { syncGpu(); og.addEventListener('change', () => { gpu.setWant(og.checked); syncGpu(); }); }
    vols.addEventListener('input', e => { const i = e.target.closest('[data-vol]'); if (!i) return; mix.set(i.dataset.vol, i.value / 100); syncVol(); });
    vols.addEventListener('change', e => { const i = e.target.closest('[data-vol]'); if (i && i.dataset.vol !== 'music') game.hoverSfx?.play(); });   // amostra do efeito
    const mb = $('#btnMusic'), syncMusic = () => { mb.classList.toggle('is-off', !game.music.on); mb.title = game.music.on ? 'Música ligada (clique para desligar)' : 'Música desligada (clique para ligar)'; };
    syncMusic();
    mb.addEventListener('click', () => { const on = game.music.toggle(); syncMusic(); this.notice(on ? 'Música ligada' : 'Música desligada'); });
    $('#btnReset').addEventListener('click', () => { game.resetSave(); this.hide('#settings'); });
    $('#btnPlaceOk').addEventListener('click', () => game.confirmPlacing());
    $('#btnPlaceNo').addEventListener('click', () => game.cancelPlacing());
    document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => {
      if (e.target !== m && !e.target.closest('[data-close]')) return;
      if (m.id === 'panelModal') game.deselect(); else this.hide('#' + m.id);
    }));
    // delegação: painel inferior, loja, melhorias, marcha, lista de marchas
    $('#panel').addEventListener('click', e => this.onPanelClick(e));
    // X do painel: fecha já ao apertar (o "click" exige apertar e soltar no mesmo elemento; um redesenho do painel
    // ou um leve arrasto no meio fazia o fechar falhar). Soltar depois em cima do mapa não faz nada (sem arrasto iniciado lá).
    $('#panelModal').addEventListener('pointerdown', e => {
      if (e.button > 0 || !e.target.closest('[data-close-panel]')) return;
      e.preventDefault(); e.stopPropagation(); game.deselect();
    }, true);
    $('#shopGrid').addEventListener('click', e => {
      const c = e.target.closest('[data-build]'); if (!c || c.classList.contains('is-off')) return;
      this.hide('#shop'); game.startPlacing(c.dataset.build);
    });
    $('#upgList').addEventListener('click', e => {
      const b = e.target.closest('[data-research]'); if (!b) return;
      const why = game.state.startResearch(b.dataset.research);
      if (why) this.notice(why, 'red'); else { this.notice(`Melhorando ${UNITS[b.dataset.research].label}…`, 'gold'); this.hideSkillTip(); this.fillUpgrades(); }
    });
    $('#marchBody').addEventListener('click', e => this.onMarchClick(e));
    $('#btnMarch').addEventListener('click', () => this.sendMarch());
    $('#marches').addEventListener('click', e => {
      const r = e.target.closest('[data-recall]'), v = e.target.closest('[data-view]');
      const m = game.world.marches.find(x => String(x.id) === (r ?? v)?.dataset[r ? 'recall' : 'view']);
      if (!m) return;
      if (r) { game.world.recall(m); this.notice('Tropas recuando para a vila', 'gold'); }
      else { const c = game.world.marchCenter(m); if (c) game.cams.world.flyTo(c.x, c.y); }
    });
  }

  show(sel) { $(sel).classList.add('show'); }
  hide(sel) { $(sel).classList.remove('show'); this.hideSkillTip(); }

  notice(text, kind = 'blue', ms = 2400) {
    const n = $('#notice');
    n.querySelector('span').textContent = text;
    n.className = 'notice show ' + (kind === 'red' ? 'is-red' : kind === 'gold' ? 'is-gold' : 'is-blue');
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => n.classList.remove('show'), ms);
  }

  /* ---------------- retratos animados ---------------- */
  portrait(team, type, size = 64, cls = 'pt', still = false) {
    return `<canvas class="${cls}" width="${size}" height="${size}" data-pteam="${team}" data-ptype="${type}"${still ? ' data-pstill' : ''}></canvas>`;
  }
  collectPortraits(root) {
    root.querySelectorAll('canvas[data-ptype]').forEach(c => {
      this.portraits.push({ c, ctx: c.getContext('2d'), team: c.dataset.pteam, type: c.dataset.ptype, t: Math.random() * 3, still: 'pstill' in c.dataset });
    });
  }
  drawPortraits(t) {
    this.portraits = this.portraits.filter(p => p.c.isConnected);
    for (const p of this.portraits) {
      if (p.still && p.done) continue;
      const s = (A.units[p.team]?.[p.type] ?? A.units.blue[p.type]).idle, f = p.still ? 0 : Math.floor((t + p.t) * s.fps) % s.n;
      if (!p.still && p.f === f) continue;                 // mesmo quadro da animação: nada a redesenhar
      if (!p.c.offsetParent) continue;
      if (p.still) { if (s.img.complete === false) continue; p.done = true; }
      p.f = f;
      const mon = UNITS[p.type]?.monster, size = p.type === 'darkknight' ? 240 : p.type === 'lancer' || p.type === 'hero' ? 150 : p.type === 'wizard' ? 116 : mon ? (UNITS[p.type].boss ? 160 : 92) : 104, g = p.ctx;
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, p.c.width, p.c.height);
      g.drawImage(s.img, f * s.fw + s.ax - size / 2, s.ay - size * (mon ? .9 : .78), size, size, 0, 0, p.c.width, p.c.height);
    }
  }

  bumpGems() { const r = $('#res-gems')?.closest('.res__row'); if (!r) return; r.classList.remove('bump'); void r.offsetWidth; r.classList.add('bump'); }

  /* ---------------- voo do recurso até o contador ---------------- */
  flyRes(res, n, sx, sy) {
    const target = $(`#res-${res}`)?.closest('.res__row'); if (!target) return;
    const tr = target.getBoundingClientRect();
    const count = Math.min(7, 2 + Math.floor(n / 40));
    for (let i = 0; i < count; i++) {
      const img = document.createElement('img');
      img.src = resIcon(res); img.className = 'fly';
      const x0 = sx + (Math.random() - .5) * 50, y0 = sy + (Math.random() - .5) * 30;
      img.style.transform = `translate(${x0}px,${y0}px) scale(.6)`;
      document.body.appendChild(img);
      setTimeout(() => {
        img.style.transition = `transform ${.55 + i * .06}s cubic-bezier(.5,-.3,.7,1), opacity .2s ${.5 + i * .06}s`;
        img.style.transform = `translate(${tr.left + 6}px,${tr.top + 2}px) scale(.9)`;
        img.style.opacity = '0';
      }, 20 + i * 40);
      setTimeout(() => { img.remove(); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); }, 650 + i * 100);
    }
  }

  /* ---------------- loja ---------------- */
  openShop() {
    const st = this.g.state;
    const fmtT = s => s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}s` : ''}` : `${s}s`;
    const card = type => {
      const d = BUILDINGS[type], n = st.count(type), lim = st.limit(type), full = lim > 0 && n >= lim;
      const why = lim === 0 ? 'Exige Castelo Nv 2' : full ? 'Limite atingido' : st.freeBuilders() <= 0 ? 'Construtores ocupados' : !st.canAfford(d.cost[0]) ? 'Faltam recursos' : '';
      const pips = lim > 0 && lim <= 8 ? Array.from({ length: lim }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('') : '';
      return `<button class="bcard${why ? ' is-off' : ''}${full ? ' is-full' : ''}" data-build="${type}" title="${d.desc}">
        <span class="bcard__img"><img src="${thumb(type)}" alt=""></span>
        <span class="bcard__body">
          <span class="bcard__top"><b>${d.name}</b><span class="bcard__count" title="Construídos / limite no nível atual do castelo">${pips ? `<span class="bcard__pips">${pips}</span>` : ''}${n}/${lim}</span></span>
          <small class="bcard__desc">${d.desc}</small>
          <span class="bcard__foot">
            <span class="bcard__cost">${costHtml(d.cost[0], st)}</span>
            <span class="bcard__time"><img src="${UIC('hourglass')}" alt="">${full || lim === 0 ? '—' : fmtT(newBuildTime(type, n))}</span>
          </span>
        </span>
        ${why ? `<em class="bcard__why${why === 'Faltam recursos' ? ' is-res' : ''}">${why}</em>` : ''}
      </button>`;
    };
    $('#shopGrid').innerHTML = SHOP_GROUPS.map(([title, sub, types]) => `
      <section class="bgroup"><h3 class="bgroup__t">${title}<small>${sub}</small></h3>
        <div class="bgroup__grid">${types.filter(t => BUILDINGS[t]).map(card).join('')}</div></section>`).join('')
      + (SHOP_ORDER.filter(t => !SHOP_GROUPS.some(g => g[2].includes(t))).map(card).join('') || '');
    this.show('#shop');
  }

  /** aviso ao entrar: qual raça já dá para jogar */
  showRaces() {
    const R = [['humanos', 'Humanos', true], ['elfos', 'Elfos', false], ['orcs', 'Orcs', false]];
    $('#raceList').innerHTML = R.map(([id, name, ok]) => `<div class="race${ok ? ' is-ok' : ''}">
        <img class="race__crest" src="assets/ui/badges/raca-${id}.png" alt="Brasão dos ${name}">
        <b>${name}</b><span class="race__tag">${ok ? '✓ Disponível' : '🔨 Em construção'}</span></div>`).join('');
    this.show('#races');
  }
  /* ---------------- melhorias de unidade ---------------- */
  openUpgrades() { this.fillUpgrades(); this.show('#upgrades'); }
  fillUpgrades() {
    const st = this.g.state;
    $('#upgList').innerHTML = MILITARY.filter(t => t !== 'hero').map(type => {
      const B = st.bonus(), lv = st.unitLevel[type], cur = unitStats(type, lv, B), nxt = lv < 3 ? unitStats(type, lv + 1, B) : null;
      const atk = Math.round(cur.dmg ?? cur.heal), atkN = nxt ? Math.round(nxt.dmg ?? nxt.heal) : null;
      const r = st.research?.type === type ? st.research : null;
      const why = r ? '' : st.researchCheck(type);
      const pips = [1, 2, 3].map(i => `<i class="pip${i <= lv ? ' on' : ''}"></i>`).join('');
      return `<div class="upg${lv >= 3 ? ' is-max' : ''}" data-row="${type}">
        ${this.portrait(PLAYER, type, 72, 'pt upg__pt')}
        <div class="upg__info">
          <div class="upg__name"><b>${UNITS[type].label}</b><span class="pips">${pips}</span><small>Nv ${lv}</small></div>
          <div class="upg__stats">
            <span><img src="${cur.heal ? UIC('potion_red') : UIC('atk')}" alt="">${cur.heal ? 'Cura' : 'Ataque'} <b>${atk}</b>${atkN ? ` → <b class="up">${atkN}</b>` : ''}</span>
            <span><i class="ic-hp">❤</i>Vida <b>${cur.hp}</b>${nxt ? ` → <b class="up">${nxt.hp}</b>` : ''}</span>
            <span><img src="${UIC('def')}" alt="">Defesa <b>${cur.def}</b>${nxt && nxt.def !== cur.def ? ` → <b class="up">${nxt.def}</b>` : ''}</span>
          </div>
          ${r ? `<div class="bar bar--sm"><i data-research-bar style="--k:0"></i></div><small data-research-left></small>`
              : lv >= 3 ? '<small class="ok">Nível máximo alcançado</small>'
              : `<div class="upg__cost">${costHtml(UNIT_UPGRADE_COST[lv], st)} <span class="t"><img src="${UIC('hourglass')}" alt="">${RESEARCH_TIME}s</span></div>${why ? `<small class="why">${why}</small>` : ''}`}
        </div>
        ${!r && lv < 3 ? `<button class="btn-up${why ? ' is-off' : ''}" data-research="${type}"><img src="${UIC('star_wing')}" alt="">Nv ${lv + 1}</button>` : ''}
      </div>`;
    }).join('');
    this.collectPortraits($('#upgList'));
    this.upgKey = JSON.stringify([st.unitLevel, st.research?.type, st.castleLevel, st.skills]);
  }

  /* ---------------- árvore de habilidades ---------------- */
  openSkills() { this.fillSkills(); this.show('#skills'); }

  /* ---------------- missões diárias ---------------- */
  openQuests() { this.fillQuests(); this.show('#quests'); }
  fillQuests() {
    const st = this.g.state, D = st.ensureDaily(), all = D.list.every(m => m.claimed);
    const left = (() => { const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n, h = Math.floor(t / 36e5), m = Math.floor(t / 6e4) % 60; return `${h}h ${String(m).padStart(2, '0')}min`; })();
    const split = rw => { const { gems = 0, ...res } = rw; return rewardTiles(res, gems); };
    $('#questBody').innerHTML = `
      <div class="qlist">${D.list.map((m, i) => { const Q = MISSIONS[m.id]; return `
        <div class="qrow${m.done ? ' is-done' : ''}${m.claimed ? ' is-claimed' : ''}">
          <img class="qrow__ic" src="${QIC(Q.icon)}" alt="">
          <div class="qrow__main"><b>${Q.name}</b><small>${Q.txt(m.goal)}</small>
            <div class="qbar"><i style="width:${m.n / m.goal * 100}%"></i><span>${m.n} / ${m.goal}</span></div></div>
          <div class="qrow__rw rtiles">${split(m.reward)}</div>
          <button class="sbtn qrow__btn${m.done && !m.claimed ? ' is-ready' : ''}" data-qclaim="${i}"${m.done && !m.claimed ? '' : ' disabled'}>${m.claimed ? '✓ Resgatado' : m.done ? 'Resgatar' : 'Em andamento'}</button>
        </div>`; }).join('')}</div>
      <div class="qchest${D.chest ? ' is-open' : all ? ' is-ready' : ''}">
        <img src="${QIC(DAILY.chestIcon)}" alt="">
        <div><b>Baú do dia</b><small>${D.chest ? 'Aberto! Volte amanhã.' : `Resgate as ${D.list.length} missões para abrir (${D.list.filter(m => m.claimed).length}/${D.list.length})`}</small></div>
        <div class="rtiles">${split(DAILY.chest)}</div>
        <button class="sbtn qrow__btn${all && !D.chest ? ' is-ready' : ''}" data-qchest${all && !D.chest ? '' : ' disabled'}>${D.chest ? '✓ Aberto' : 'Abrir'}</button>
      </div>
      <p class="qnext">⏳ Novas missões em <b>${left}</b></p>`;
    this.questKey = JSON.stringify(D);
  }

  /* ---------------- notificações ---------------- */
  openNotes() { this.fillNotes(); this.show('#notes'); const st = this.g.state; st.notesSeen = Date.now(); }
  fillNotes() {
    const st = this.g.state, ago = t => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? 'agora' : s < 3600 ? `há ${Math.floor(s / 60)} min` : s < 86400 ? `há ${Math.floor(s / 3600)} h` : `há ${Math.floor(s / 86400)} d`; };
    $('#notesBody').innerHTML = st.notes.length ? `<div class="nlist">${st.notes.map(n => `
      <div class="nrow nrow--${n.kind}${n.t > st.notesSeen ? ' is-new' : ''}"><img src="${QIC(n.icon)}" alt=""><span>${n.text}</span><small>${ago(n.t)}</small></div>`).join('')}</div>`
      : '<p class="hero-note">Nada por aqui ainda. Ataques às suas torres, missões concluídas e achados raros aparecem aqui.</p>';
  }
  bumpNotes() { const b = $('#btnNotes'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); if ($('#notes').classList.contains('show')) this.fillNotes(); }
  /** recorte de um ícone da folha skill-icons.webp como fundo CSS, em um quadrado de "size" px */
  skillIcon(box, size) {
    const [sh, x, y, w, h] = box, side = Math.max(w, h) * 1.06, k = size / side;
    const ox = x + w / 2 - side / 2, oy = y + h / 2 - side / 2;
    return `background-image:url('${SKILL_SHEETS[sh]}');background-size:${2000 * k}px;background-position:${-ox * k}px ${-oy * k}px`;
  }
  /** árvore: navegação dos ramos à esquerda, a árvore do ramo escolhido à direita (com rolagem se crescer).
      Ligações desenhadas em SVG depois do layout */
  fillSkills() {
    const st = this.g.state, cur = this.skillBranch ??= SKILL_BRANCHES[0].id;
    $('#gemTotal').textContent = st.gems;
    const info = SKILL_BRANCHES.map(br => {
      const nodes = Object.entries(SKILLS).filter(([, s]) => s.branch === br.id);
      return { br, nodes, spent: nodes.reduce((a, [id]) => a + st.skillLevel(id), 0), total: nodes.reduce((a, [, s]) => a + s.max, 0),
        ready: nodes.some(([id]) => !st.learnCheck(id)) };
    });
    const icon = br => `<img src="${UIC({ atk: 'atk', hp: 'hp', def: 'def', rk: 'crown' }[br.id] ?? 'star_gem')}" alt="">`;
    const B = info.find(i => i.br.id === cur) ?? info[0];
    const oldPage = $('#skillTree .skillpage'), keepScroll = oldPage && oldPage.dataset.branch === cur ? oldPage.scrollTop : 0;
    $('#skillTree').innerHTML = `
      <nav class="skillnav" aria-label="Ramos da árvore">${info.map(({ br, spent, total, ready }) => `
        <button class="skillnav__btn${br.id === B.br.id ? ' is-on' : ''}" data-sbranch="${br.id}">
          <span class="skillnav__ic">${icon(br)}</span>
          <b>${br.name}</b>
          <small>${spent}/${total} pontos${ready ? ' · <em>pode aprender</em>' : ''}</small>
          <i class="skillnav__bar"><i style="width:${total ? spent / total * 100 : 0}%"></i></i>
        </button>`).join('')}
      </nav>
      <div class="skillpage" data-branch="${B.br.id}">
        <header class="skillpage__head"><span class="skillnav__ic">${icon(B.br)}</span>
          <div><b>${B.br.name}</b><p>${B.br.desc ?? ''}</p></div><small>${B.spent}/${B.total}</small></header>
        <section class="branch branch--${B.br.id}" data-branch="${B.br.id}">
          <svg class="branch__links" aria-hidden="true"></svg>
          <div class="branch__grid">
          ${B.nodes.map(([id, s]) => {
            const n = st.skillLevel(id), why = st.learnCheck(id), [row, col] = s.pos, top = col === 0 && row > 1;
            const locked = (s.req ?? []).some(([r, lv]) => st.skillLevel(r) < lv);
            const cls = n >= s.max ? 'is-max' : locked ? 'is-locked' : !why ? 'is-ready' : n ? 'is-on' : '';
            const pips = Array.from({ length: s.max }, (_, k) => `<i class="pip${k < n ? ' on' : ''}"></i>`).join('');
            return `<div class="snode ${cls}${top ? ' snode--top' : ''}" data-skill="${id}" style="grid-row:${row};grid-column:${col === 0 ? '1 / 3' : col}">
              <button class="snode__dia" data-learn="${id}" aria-label="${s.name}"><span class="snode__ic" style="${this.skillIcon(s.icon, top ? 72 : 64)}"></span></button>
              <span class="snode__rank">${n}/${s.max}</span>
              <b class="snode__name">${s.name}</b>
              <span class="pips">${pips}</span>
            </div>`;
          }).join('')}
          </div>
        </section>
      </div>`;
    if (keepScroll) $('#skillTree .skillpage').scrollTop = keepScroll;
    this.skillKey = st.gems + JSON.stringify(st.skills);
    requestAnimationFrame(() => this.drawSkillLinks());
    if (this.tipId && SKILLS[this.tipId]) this.showSkillTip(this.tipId);
  }
  /** linhas entre os nós (curvas): douradas quando o requisito já foi cumprido */
  drawSkillLinks() {
    const st = this.g.state;
    this.linksW = innerWidth;
    for (const sec of document.querySelectorAll('#skillTree .branch')) {
      const svg = sec.querySelector('.branch__links'), R = sec.getBoundingClientRect();
      const k = sec.offsetWidth ? R.width / sec.offsetWidth : 1;      // o modal pode estar animando (escala)
      svg.setAttribute('viewBox', `0 0 ${sec.offsetWidth} ${sec.offsetHeight}`);
      const at = id => { const d = sec.querySelector(`[data-skill="${id}"] .snode__dia`)?.getBoundingClientRect(); return d && [(d.left + d.width / 2 - R.left) / k, (d.top + d.height / 2 - R.top) / k]; };
      let html = '';
      for (const [id, s] of Object.entries(SKILLS)) {
        if (s.branch !== sec.dataset.branch) continue;
        for (const [r, lv] of s.req ?? []) {
          const a = at(r), b = at(id); if (!a || !b) continue;
          const my = (a[1] + b[1]) / 2;
          html += `<path class="${st.skillLevel(r) >= lv ? 'on' : ''}" d="M${a[0]} ${a[1]} C${a[0]} ${my} ${b[0]} ${my} ${b[0]} ${b[1]}"/>`;
        }
      }
      svg.innerHTML = html;
    }
  }
  /** popup ao passar o mouse: o que faz, o que precisa e de onde vêm as gemas */
  showSkillTip(id) {
    const node = $(`#skillTree [data-skill="${id}"]`), tip = this.skillTip;
    if (!node || !$('#skills').classList.contains('show')) { this.hideSkillTip(); return; }
    this.tipId = id;
    const st = this.g.state, s = SKILLS[id], n = st.skillLevel(id), max = n >= s.max;
    const reqs = (s.req ?? []).map(([r, lv]) => ({ r, lv, ok: st.skillLevel(r) >= lv })), reqOk = reqs.every(q => q.ok);
    const gemsOk = st.gems >= s.cost;
    // linhas "atual ──► próximo": o atributo da habilidade e um exemplo numa tropa real
    const nxt = max ? n : n + 1;
    const row = (k, cur, next, cls = '') => `<div class="stip__row ${cls}"><span class="k">${k}</span><span class="v">${cur}</span>${max ? '<span class="mx">MÁX</span>' : `<i class="arr">──►</i><span class="v nx">${next}</span>`}</div>`;
    let rows = row(s.stat, n ? s.val(n) : s.val(0), s.val(nxt));
    if (s.ex) {
      const [ut, key, lab] = s.ex, ulv = st.unitLevel[ut];
      // valor sem arredondar, para o ganho aparecer mesmo quando é pequeno (ex.: 21,6 → 22,4 de dano)
      const raw = B => { const u = UNITS[ut], k = LEVEL_MULT[ulv - 1];
        return key === 'dmg' ? u.dmg * k * (1 + B.atk) : key === 'hp' ? u.hp * k * (1 + B.hp) : key === 'heal' ? u.heal * k * (1 + B.heal)
          : key === 'cd' ? u.cd / (1 + B.speed) : unitStats(ut, ulv, B)[key]; };
      const f = v => (key === 'cd' ? v.toFixed(2) : String(Math.round(v * 10) / 10)).replace('.', ',');
      rows += row(`${UNITS[ut].label} Nv ${ulv}`, `${f(raw(skillBonus(st.skills)))} ${lab}`, `${f(raw(skillBonus({ ...st.skills, [id]: nxt })))} ${lab}`, 'stip__row--ex');
    }
    tip.innerHTML = `
      <div class="stip__head"><span class="stip__ic" style="${this.skillIcon(s.icon, 52)}"></span>
        <div><b>${s.name}</b><small>Nível ${n} / ${s.max}</small></div></div>
      <p class="stip__desc">${s.max > 1 ? `Cada nível: ${s.txt(1).toLowerCase()}` : s.txt(1)}</p>
      <div class="stip__stats">${rows}</div>
      ${max ? '<p class="stip__ok">✓ Nível máximo alcançado</p>' : `
        <div class="stip__need">
          <span class="${gemsOk ? 'ok' : 'bad'}">${gemsOk ? '✓' : '✕'} Custo: <i class="gem"></i> ${s.cost} gema${s.cost > 1 ? 's' : ''} <small>(você tem ${st.gems})</small></span>
          ${reqs.map(q => `<span class="${q.ok ? 'ok' : 'bad'}">${q.ok ? '✓' : '✕'} Exige ${SKILLS[q.r].name} nível ${q.lv}</span>`).join('')}
        </div>
        ${!gemsOk ? '<p class="stip__hint">Sem gemas suficientes: ataque acampamentos no <b>Mundo</b> — todo acampamento destruído dá gemas.</p>' : ''}
        ${gemsOk && reqOk ? '<p class="stip__go">👆 Clique na habilidade para aprender</p>' : ''}`}`;
    this.placeTip(node.querySelector('.snode__dia').getBoundingClientRect());
  }
  /** mostra o popup ao lado do retângulo r (direita → esquerda → embaixo → em cima) */
  placeTip(r) {
    const tip = this.skillTip;
    tip.classList.add('show');
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = r.right + 14, y = r.top + r.height / 2 - th / 2;
    if (x + tw > innerWidth - 8) x = r.left - tw - 14;
    if (x < 8) {
      x = Math.min(innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2));
      y = r.bottom + 10 + th > innerHeight - 8 ? r.top - th - 10 : r.bottom + 10;
    }
    tip.style.left = x + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - th - 8, y)) + 'px';
  }
  /** linha "rótulo  atual ──► próximo" do popup */
  tipRow(k, cur, next) {
    return `<div class="stip__row"><span class="k">${k}</span><span class="v">${cur}</span>${next === undefined ? '<span class="mx">MÁX</span>'
      : next === cur ? '<i class="arr"></i><span class="v same">=</span>' : `<i class="arr">──►</i><span class="v nx">${next}</span>`}</div>`;
  }
  /** popup de um prédio: o que ele faz no nível atual ──► no próximo. Vem do botão "Melhorar" (btn)
      ou de passar o mouse no prédio da vila (hover) */
  showBuildingTip(btn, rec = this.sel?.e?.rec, rect = btn?.getBoundingClientRect(), hover = false) {
    const r = rec; if (!r || !rect) return;
    const st = this.g.state, d = BUILDINGS[r.type], lv = Math.max(1, r.level), max = r.level >= maxLvOf(r.type);
    const cost = max ? null : d.cost[r.level], costOk = !!cost && st.canAfford(cost);
    const key = (hover ? 'bh:' : 'b:') + r.id + ':' + r.level + ':' + !!r.build + ':' + costOk;
    if (this.tipId === key) { this.placeTip(rect); return; }
    this.tipId = key;
    const cur = levelInfo(r.type, lv), nx = max ? null : levelInfo(r.type, lv + 1);
    const rows = cur.map(([k, v], i) => this.tipRow(k, v, nx ? nx[i][1] : undefined)).join('');
    const why = r.build ? '' : st.upgradeCheck(r);
    const title = hover || max ? d.name : `Melhorar ${d.name}`;
    const sub = r.level < 1 ? 'Em construção' : hover ? `Nível ${r.level}${max ? ' · máximo' : ` · próxima melhoria: Nv ${r.level + 1}`}` : max ? 'Nível máximo' : `Nível ${r.level} → ${r.level + 1}`;
    this.skillTip.innerHTML = `
      <div class="stip__head"><span class="stip__thumb"><img src="${thumb(r.type)}" alt=""></span>
        <div><b>${title}</b><small>${sub}</small></div></div>
      <p class="stip__desc">${d.desc}</p>
      ${rows ? `<div class="stip__stats">${rows}</div>` : ''}
      ${r.build ? '<p class="stip__ok">Em obra agora</p>' : max ? '<p class="stip__ok">✓ Nível máximo alcançado</p>' : `
        <div class="stip__need">
          <span class="${costOk ? 'ok' : 'bad'}">${costOk ? '✓' : '✕'} Custo: ${costHtml(cost, st)}</span>
          <span class="ok">⏱ ${buildTimeOf(r.type)}s depois que o construtor chegar</span>
          ${why && why !== 'Recursos insuficientes' ? `<span class="bad">✕ ${why}</span>` : ''}
        </div>
        ${hover ? '<p class="stip__hint">Clique no prédio para melhorar ou treinar.</p>' : why ? '' : '<p class="stip__go">👆 Clique em Melhorar para subir de nível</p>'}`}`;
    this.placeTip(rect);
  }
  /** popup ao passar o mouse num prédio da vila (fica preso no prédio, não segue o mouse) */
  showBuildingHover(e) {
    const cam = this.g.cams.village, cv = document.querySelector('#game').getBoundingClientRect();
    const a = cam.toScreen(e.tx * TILE, e.top + 10), b = cam.toScreen((e.tx + e.fw) * TILE, e.y);
    this.showBuildingTip(null, e.rec, { left: a.x + cv.left, top: a.y + cv.top, right: b.x + cv.left, bottom: b.y + cv.top, width: b.x - a.x, height: b.y - a.y }, true);
  }
  /** popup do cristal arcano no mundo */
  showCrystalTip(cr) {
    const W = this.g.world, st = this.g.state, ready = W.crystalReady(cr), left = ready ? 0 : Math.ceil(st.crystals[cr.i] - st.now);
    const key = 'crys:' + cr.i + ':' + left + ':' + st.res.crystal + ':' + st.res.arcane;
    if (this.tipId !== key) {
      this.tipId = key;
      const n = CRYSTAL.amount(W.areas[cr.region]?.level ?? 1);
      this.skillTip.innerHTML = `<div class="stip__head"><span class="stip__thumb"><img src="${resIcon('crystal')}" alt=""></span>
          <div><b>Cristal arcano</b><small>Brota nos campos do mundo</small></div></div>
        <p class="stip__desc">Leve para a <b>Ferraria</b>: a oficina lapida o cristal em <b>Gema arcana</b>, gasta para treinar <b>Magos</b>.</p>
        <div class="stip__stats"><div class="stip__row"><span class="k">Você tem</span><span class="v">${st.res.crystal ?? 0} cristal · ${st.res.arcane ?? 0} gema arcana</span></div></div>
        ${ready ? `<p class="stip__go">👆 Clique no cristal para coletar +${n} cristal${n > 1 ? 'is' : ''}</p>` : `<p class="stip__hint">Coletado. Brota de novo em <b>${left}s</b>.</p>`}`;
    }
    const cam = this.g.cams.world, cv = document.querySelector('#game').getBoundingClientRect();
    const a = cam.toScreen(cr.x - 34, cr.y - 70), b = cam.toScreen(cr.x + 34, cr.y);
    this.placeTip({ left: a.x + cv.left, top: a.y + cv.top, right: b.x + cv.left, bottom: b.y + cv.top, width: b.x - a.x, height: b.y - a.y });
  }
  /** popup do botão de melhoria de tropa: vida / ataque / defesa atual ──► próximo */
  showUnitTip(btn, type) {
    const st = this.g.state, lv = st.unitLevel[type], key = 'u:' + type + ':' + lv;
    if (this.tipId === key) return;
    this.tipId = key;
    const B = st.bonus(), a = unitStats(type, lv, B), b = lv < 3 ? unitStats(type, lv + 1, B) : null;
    const nv = v => b ? v : undefined;
    const rows = this.tipRow('Vida', a.hp, nv(b?.hp))
      + (a.heal ? this.tipRow('Cura', Math.round(a.heal), nv(b && Math.round(b.heal))) : this.tipRow('Ataque', Math.round(a.dmg), nv(b && Math.round(b.dmg))))
      + this.tipRow('Defesa', a.def, nv(b?.def));
    const why = st.researchCheck(type), cost = UNIT_UPGRADE_COST[lv], costOk = cost && st.canAfford(cost);
    this.skillTip.innerHTML = `
      <div class="stip__head"><span class="stip__thumb">${this.portrait(PLAYER, type, 52, 'pt')}</span>
        <div><b>${UNITS[type].label}</b><small>${b ? `Nível ${lv} → ${lv + 1}` : 'Nível máximo'}</small></div></div>
      <p class="stip__desc">Vale para todas as tropas deste tipo, inclusive as que já existem.</p>
      <div class="stip__stats">${rows}</div>
      ${!b ? '<p class="stip__ok">✓ Nível máximo alcançado</p>' : `
        <div class="stip__need">
          <span class="${costOk ? 'ok' : 'bad'}">${costOk ? '✓' : '✕'} Custo: ${costHtml(cost, st)}</span>
          <span class="ok">⏱ ${RESEARCH_TIME}s de pesquisa</span>
          ${why && why !== 'Recursos insuficientes' ? `<span class="bad">✕ ${why}</span>` : ''}
        </div>
        ${why ? '' : '<p class="stip__go">👆 Clique em Melhorar para pesquisar</p>'}`}`;
    this.collectPortraits(this.skillTip);
    this.placeTip(btn.getBoundingClientRect());
  }
  /** popup de uma tropa no painel Exército: atributos atuais (com melhorias, habilidades e prédios) e onde ela está */
  showTroopTip(t, rect) {
    const st = this.g.state, lv = st.unitLevel[t], B = st.bonus(), u = t === 'hero' ? st.heroStats(st.hero) : unitStats(t, lv, B), U = UNITS[t];
    const away = st.away[t] ?? 0, gar = st.garrisonTotal(t);
    const key = 'tr:' + t + ':' + lv + ':' + st.army[t] + ':' + away + ':' + gar + ':' + JSON.stringify(B.perk?.[t] ?? {}) + JSON.stringify(st.skills);
    if (this.tipId !== key) {
      this.tipId = key;
      const row = (k, v) => `<div class="stip__row"><span class="k">${k}</span><span class="v">${v}</span></div>`;
      const role = { melee: 'Corpo a corpo', ranged: 'À distância', magic: 'Magia em área', healer: 'Curandeiro' }[U.role] ?? '';
      this.skillTip.innerHTML = `
        <div class="stip__head"><span class="stip__thumb">${this.portrait(PLAYER, t, 52, 'pt')}</span>
          <div><b>${U.label}</b><small>Nível ${lv} · ${role}</small></div></div>
        <p class="stip__desc">${U.desc}</p>
        <div class="stip__stats">
          ${row(`<img class="uic" src="${UIC('hp')}" alt="">Vida`, u.hp)}
          ${u.heal ? row(`<img class="uic" src="${UIC('potion_red')}" alt="">Cura por golpe`, Math.round(u.heal)) : row(`<img class="uic" src="${UIC('atk')}" alt="">Ataque`, Math.round(u.dmg))}
          ${row(`<img class="uic" src="${UIC('def')}" alt="">Defesa`, u.def)}
          ${row(`<img class="uic" src="${UIC('range')}" alt="">Alcance`, u.range)}
          ${row(`<img class="uic" src="${UIC('hourglass')}" alt="">Tempo entre golpes`, num(u.cd) + 's')}
          ${row(`<img class="uic" src="${UIC('speed')}" alt="">Velocidade`, U.speed)}
          ${u.splash ? row(`<img class="uic" src="${UIC('mana')}" alt="">Área da magia`, u.splash) : ''}
          ${row(`<img class="uic" src="${UIC('backpack')}" alt="">Ocupa no exército`, U.house + (U.house > 1 ? ' vagas' : ' vaga'))}
          ${t === 'hero' ? row(`<img class="uic" src="${UIC('star_wing')}" alt="">Nível do herói`, st.hero.lv) + row(`<img class="uic" src="${UIC('command')}" alt="">Liderança`, st.heroLead() + ' tropas') : ''}
        </div>
        <div class="stip__need">
          <span class="ok">Na vila: <b>${st.army[t]}</b>${away ? ` · em marcha: <b>${away}</b>` : ''}${gar ? ` · nas torres: <b>${gar}</b>` : ''}</span>
          <span class="ok">Treina em: ${BUILDINGS[U.building].name}${U.needs ? ` (exige ${BUILDINGS[U.needs].name})` : ''}</span>
        </div>`;
      this.collectPortraits(this.skillTip);
    }
    this.placeTip(rect);
  }
  /* ---------------- herói ---------------- */
  openHero() { this.fillHero(); this.setHeroTab(this.heroTab ?? 'ficha'); this.show('#hero'); }
  /** "Recrutar": abre a Taverna; se ainda não dá, explica o que falta dentro da própria janela */
  goTavern() {
    const st = this.g.state, built = st.buildings.some(b => b.type === 'tavern');
    const say = html => { const m = $('#heroMsg'); m.innerHTML = html; m.hidden = false; m.classList.remove('is-flash'); void m.offsetWidth; m.classList.add('is-flash'); };
    if (!built) return say(`<span class="hmsg__ic">🍺</span><span>Para recrutar heróis você precisa da <b>Taverna</b>. Construa na vila pelo menu <b>Construir</b> · custa ${costHtml(BUILDINGS.tavern.cost[0], st)}</span><button class="sbtn" data-gobuild>Construir</button>`);
    if (!st.tavernLevel()) return say('<span class="hmsg__ic">🔨</span><span>A <b>Taverna</b> ainda está em obra. Quando ficar pronta, clique em Recrutar de novo.</span>');
    this.hide('#hero');
    const open = () => { const v = [...(this.g.village?.vb?.values() ?? [])].find(v => v.rec.type === 'tavern' && v.rec.level > 0); if (v) this.openBuilding(v); };
    if (this.g.mode !== 'village') { this.g.toggleMode(); setTimeout(open, 950); } else open();
  }
  fillHero() {
    const SCROLL = ['.banner', '.hero-card', '.htrees', '.hero-talents', '#heroFicha', '.hroster'], hm = $('#hero');
    const keep = SCROLL.map(s => [s, hm.querySelector(s)?.scrollTop ?? 0, hm.querySelector(s)?.scrollLeft ?? 0]);
    this.fillHeroInner();
    for (const [s, top, left] of keep) { const e = hm.querySelector(s); if (e) { e.scrollTop = top; e.scrollLeft = left; } }
  }
  fillHeroInner() {
    this.fillRoster();
    const st = this.g.state, h = st.hero, D = st.heroDef(h), R = RARITY[D.rarity], u = st.heroStats(h);
    const has = h.where !== 'none';
    const left = Math.max(0, Math.ceil(h.woundUntil - st.now)), mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const status = !has ? '<span class="bad">Nenhum herói · recrute na Taverna</span>'
      : st.heroWounded() ? `<span class="bad">🩹 Ferido · volta em <b data-hwound>${mmss(left)}</b></span>`
      : h.where === 'sanct' ? '<span class="mid">🌙 Treinando no Santuário</span>'
      : h.where === 'march' ? '<span class="mid">⚔ Liderando uma marcha</span>'
      : h.where === 'expedition' ? (st.expDone(h) ? '<span class="ok">🧭 Voltou da expedição · colete em Expedições</span>' : '<span class="mid">🧭 Em expedição</span>') : '<span class="ok">✓ Pronto na vila</span>';
    const cap = st.heroCap(), max = h.lv >= cap, need = HERO.xpNeed(h.lv), free = st.heroPointsFree(), A = h.stars < st.heroMaxStars(h) ? st.ascendCost(h) : null, aWhy = st.ascendCheck();
    const row = (k, v) => `<div class="hstat"><span>${k}</span><b>${v}</b></div>`;
    $('#heroBody').innerHTML = `
      <div class="hero-card">
        <div class="hero-id">
        ${this.heroPortrait(h, 150, 'pt hero-card__pt')}
        <div class="hero-card__name"><b>${D.name}</b><small>${D.title} · <span class="rar--${D.rarity}">${R.name}</span> · Nível ${h.lv} / ${cap} <span class="hstars">${'★'.repeat(h.stars)}</span></small></div>
        <div class="htraits">${h.traits.map(t => `<span class="htrait" title="${HERO_TRAITS[t].txt}">${HERO_TRAITS[t].icon} ${HERO_TRAITS[t].name}</span>`).join('')}</div>
        <div class="hero-xp"><i style="width:${max ? 100 : h.xp / need * 100}%"></i></div>
        <small class="hero-xp__txt">${max ? 'Nível máximo: faça a Ascensão (mais abaixo)' : `XP ${h.xp} / ${need} · vença batalhas liderando a marcha`}</small>
        <p class="hero-status">${status}</p>
        <div class="hero-stats">
          ${row(`<img class="uic" src="${UIC('command')}" alt="">Liderança`, `${st.heroLead()} tropas${st.heroLeadRaw() > HERO.maxMarch ? ' (máx.)' : ''}`)}
          ${row(`<img class="uic" src="${UIC('hp')}" alt="">Vida`, u.hp)}${u.heal ? row(`<img class="uic" src="${UIC('potion_red')}" alt="">Cura`, Math.round(u.heal)) : row(`<img class="uic" src="${UIC('atk')}" alt="">Ataque`, Math.round(u.dmg))}${row(`<img class="uic" src="${UIC('def')}" alt="">Defesa`, u.def)}
          ${row(`<img class="uic" src="${UIC('potion_red2')}" alt="">Tempo ferido`, mmss(st.woundTime()))}
        </div>
        </div>
        <section class="hx hx--skills"><h4>Habilidades <small>ele decide sozinho quando usar</small></h4>
          ${D.skills.map((id, i) => { const k = HERO_SKILLS[id], on = st.heroSkillOn(id); return `<div class="hskill${on ? '' : ' is-locked'}">
            <span class="hskill__ic">${k.icon}</span>
            <div><b>${k.name} <i>${k.cd}s</i></b><small><em>Usa quando</em> ${k.when}.</small><small>${k.txt}</small>
            ${on ? '' : `<small class="bad">🔒 ${['', 'Libera no nível 5', 'Libera na 1ª Ascensão (★)'][i]}</small>`}</div></div>`; }).join('')}
          ${D.aura ? `<div class="hskill hskill--aura"><span class="hskill__ic">✨</span><div><b>${D.aura.name} <i>assinatura</i></b><small>${D.aura.txt}</small></div></div>` : ''}
          ${h.stars ? `<p class="hero-note">★ ${h.stars}: habilidades ${Math.round((st.heroSkillPower() - 1) * 100)}% mais fortes</p>` : ''}
        </section>
        <section class="hx hx--gear"><h4>Equipamento <small>Ferraria e Forja Mítica</small></h4>
          <div class="hgear">${Object.entries(GEAR_SLOTS).map(([slot, [, nm, sic]]) => { const g = GEAR[h.gear[slot]]; return `<div class="hslot${g ? ' is-on' : ''}${slot === 'relic' ? ' hslot--myth' : ''}">
            <span class="hslot__ic${g ? '' : ' is-empty'}"><img src="${g ? gearIcon(h.gear[slot]) : UIC(sic)}" alt=""></span><div><small>${nm}</small><b>${g ? g.name : '— vazio —'}</b>${g ? `<small>${gearText(g)}</small>` : ''}</div>${g ? `${this.socketsHtml(h.gear[slot])}<button class="hslot__off" data-equip="${h.gear[slot]}" title="Tirar (volta para a bolsa)">✕</button>` : ''}</div>`; }).join('')}</div>
          ${this.mythicHtml(h)}
          ${st.items.length ? `<h4>Bolsa de itens <small>clique para vestir ou tirar · pega de outro herói se ele estiver usando</small></h4><div class="hitems">${st.items.map(id => { const who = st.heroes.find(o => o !== h && Object.values(o.gear).includes(id)), on = Object.values(h.gear).includes(id);
            return `<button class="hitem${on ? ' is-on' : ''}${who ? ' is-other' : ''}" data-equip="${id}" title="${gearText(GEAR[id])}"><img src="${gearIcon(id)}" alt=""><b>${GEAR[id].name}</b><small>${on ? '✓ vestido' : who ? `com ${heroShort(who.def)}` : 'na bolsa'}</small></button>`; }).join('')}</div>` : '<p class="hero-note">Nenhum item ainda: os materiais vêm dos covis de monstros e da Masmorra.</p>'}
        </section>
        <section class="hx hx--asc"><h4>Ascensão <span class="hstars">${'★'.repeat(h.stars)}${'☆'.repeat(Math.max(0, st.heroMaxStars(h) - h.stars))}</span> <small>máximo ${st.heroMaxStars(h)}★ (${R.name})</small></h4>
          ${A ? `<p class="hero-note">No nível ${cap}: +10 níveis, +10% vida e ataque e habilidades 25% mais fortes${h.stars === 0 ? `. <b>Libera ${HERO_SKILLS[D.skills[2]]?.name ?? 'a 3ª habilidade'}.</b>` : '.'} Exige Castelo Nv ${A.castle}.</p>
            <div class="hcost">${costHtml(A.need, st)}<span class="cost${(st.frags[h.def] ?? 0) < A.frags ? ' is-short' : ''}"><img src="assets/ui/res/frag.png" alt="Fragmentos">${st.frags[h.def] ?? 0}/${A.frags}</span></div>
            <button class="sbtn hasc${aWhy ? ' is-off' : ''}" data-ascend>✨ Ascender</button>${aWhy ? `<small class="bad">${aWhy}</small>` : ''}`
            : `<p class="hero-note">Ascensão máxima para ${R.name}.</p>`}
          <h4>Bolsa de materiais</h4>
          <div class="rtiles">${rewardTiles(Object.fromEntries(MATERIALS.map(k => [k, st.res[k] ?? 0])))}</div>
        </section>
      </div>
      <div class="hero-talents">
        <div class="hpoints"><span>Pontos de talento: <b>${free}</b> <small>(1 por nível)</small></span>
          <button class="sbtn" data-treset${Object.keys(h.talents).length ? '' : ' disabled'}>Redistribuir</button></div>
        <p class="hero-note">Talentos valem para as tropas que o herói <b>lidera</b> na marcha — efeito cheio com ${HERO.fullAt}+ tropas. Escolha um estilo: espalhar pontos deixa tudo fraco.</p>
        <div class="htrees">${HERO_TREES.map(tr => `
          <section class="htree">
            <header class="htree__head"><span>${tr.icon}</span><div><b>${tr.name}</b><small>${tr.units.map(x => UNITS[x].label).join(', ')}</small></div></header>
            ${Object.entries(HERO_TALENTS).filter(([, t]) => t.tree === tr.id).map(([id, t]) => {
              const n = h.talents[id] ?? 0, why = st.talentCheck(id);
              return `<div class="htal">
                <b>${t.name}</b>
                <small>${n ? talentText(t, n) : 'ainda sem pontos'}${n < t.max ? ` · próximo: ${talentText(t, n + 1)}` : ' · máximo'}</small>
                <span class="pips">${Array.from({ length: t.max }, (_, k) => `<i class="pip${k < n ? ' on' : ''}"></i>`).join('')}</span>
                <button class="htal__btn${why ? ' is-off' : ''}" data-talent="${id}" title="${why || 'Aprender'}">+</button>
              </div>`;
            }).join('')}
          </section>`).join('')}
        </div>
      </div>`;
    this.collectPortraits($('#heroBody'));
    const tb = $('#talTabBadge'); tb.textContent = free; tb.hidden = !free;   // pontos de talento para gastar
    this.fillHeroSheet();
    this.heroKey = this.heroStateKey();
  }
  /** retrato de um herói da coleção (arte do catálogo) */
  heroPortrait(h, size, cls = 'pt') { const L = HEROES[h.def]?.look ?? HEROES.aldren.look; return this.portrait(L.color, L.type, size, cls); }
  /** lista de heróis no topo da janela: clicar escolhe qual aparece na Ficha e no Comando */
  fillRoster() {
    const st = this.g.state, sel = st.hero, rank = h => RARITY_ORDER.indexOf(HEROES[h.def].rarity) * 1000 + h.lv;
    $('#heroRoster').innerHTML = [...st.heroes].sort((a, b) => rank(b) - rank(a)).map(h => {
      const D = HEROES[h.def], ic = h.where === 'march' ? '⚔' : h.where === 'sanct' ? '🌙' : h.where === 'expedition' ? (st.expDone(h) ? '🎁' : '🧭') : st.heroWounded(h) ? '🩹' : '';
      return `<button class="hrc rar-b--${D.rarity}${h.id === sel.id ? ' is-on' : ''}" data-hsel="${h.id}" title="${D.name} · ${RARITY[D.rarity].name}">
        ${this.heroPortrait(h, 54, 'pt hrc__pt')}<b>${heroShort(h.def)}</b><small>Nv ${h.lv}${h.stars ? ' ' + '★'.repeat(h.stars) : ''}</small>${ic ? `<i>${ic}</i>` : ''}</button>`;
    }).join('') + (st.tavernLevel() ? `<button class="hrc hrc--add" data-gotavern title="Recrutar heróis na Taverna"><span>🍺</span><b>Recrutar</b><small>na Taverna</small></button>`
      : `<button class="hrc hrc--add is-locked" data-gotavern title="Precisa da Taverna construída na vila"><span>🍺</span><b>Recrutar</b><small>🔒 precisa Taverna</small></button>`);
    this.collectPortraits($('#heroRoster'));
  }
  /** Taverna: recrutar (×1, ×10, grátis), resultado e catálogo com fragmentos */
  tavernHtml() {
    const st = this.g.state, T = st.tavern, pity = st.tavernPity(), total = RARITY_ORDER.reduce((s, r) => s + RARITY[r].weight, 0), res = this.tavernResult;
    return `
      <div class="tv">
        <div class="tv__banner">
          <div class="tv__seal"><img src="assets/ui/res/seal.png" alt=""><b data-tv-seals>${st.res.seal ?? 0}</b><small>Selos</small></div>
          <div class="tv__rates">${RARITY_ORDER.map(r => `<span style="--rc:${RARITY[r].color}"><i></i>${RARITY[r].name} <b>${(RARITY[r].weight / total * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</b></span>`).join('')}</div>
          <div class="tv__pity"><small>Garantia de Lendário</small><div class="tv__bar"><i data-tv-pity></i></div><small data-tv-pitytxt></small></div>
        </div>
        <div class="tv__btns">
          <button class="tv__btn tv__btn--free" data-recruit="1:free"><b>Grátis</b><small data-tv-free></small></button>
          <button class="tv__btn" data-recruit="1"><b>Recrutar ×1</b><small><img src="assets/ui/res/seal.png" alt="">1 selo</small></button>
          <button class="tv__btn tv__btn--ten" data-recruit="10"><b>Recrutar ×10</b><small><img src="assets/ui/res/seal.png" alt="">10 · pelo menos 1 Raro</small></button>
        </div>
        ${res ? `<h4 class="pnl__sub">Resultado</h4>
        <div class="tv__res">${res.map((o, i) => { const D = HEROES[o.def]; return `<div class="tv__card rar-b--${o.rarity}${o.dup ? ' is-dup' : ' is-new'}" data-tvhero="${o.def}" style="animation-delay:${i * .12}s">
            ${this.portrait(D.look.color, D.look.type, 64, 'pt tv__pt')}<b>${D.name}</b><small>${RARITY[o.rarity].name}</small>
            <em>${o.dup ? `+${o.frags} fragmentos` : 'NOVO!'}</em></div>`; }).join('')}</div>` : ''}
        <h4 class="pnl__sub">Catálogo de heróis <small>${st.heroes.length}/${Object.keys(HEROES).length} na coleção · repetidos viram fragmentos</small></h4>
        <div class="tv__cat">${RARITY_ORDER.flatMap(r => Object.entries(HEROES).filter(([, D]) => D.rarity === r)).map(([k, D]) => {
          const own = st.heroes.some(h => h.def === k), f = st.frags[k] ?? 0, need = TAVERN.formFrags[D.rarity];
          return `<div class="tv__hero rar-b--${D.rarity}${own ? ' is-own' : ''}" data-tvhero="${k}">${this.portrait(D.look.color, D.look.type, 52, 'pt tv__pt')}
            <div><b>${D.name}</b><small>${D.title} · <span class="rar--${D.rarity}">${RARITY[D.rarity].name}</span></small>
            <span class="tv__frag"><img src="assets/ui/res/frag.png" alt="">${f}${own ? ' fragmentos' : ` / ${need}`}</span></div>
            ${own ? '<em>✓ na coleção</em>' : `<button class="sbtn craft__btn" data-form="${k}">Formar</button>`}</div>`; }).join('')}</div>
      </div>`;
  }
  refreshTavern(P) {
    const st = this.g.state, T = st.tavern, p = st.tavernPity(), q = sel => P.querySelector(sel);
    if (!q('[data-tv-seals]')) return;
    q('[data-tv-seals]').textContent = st.res.seal ?? 0;
    q('[data-tv-pity]').style.width = Math.min(100, T.pity / p * 100) + '%';
    q('[data-tv-pitytxt]').textContent = `${T.pity} / ${p}`;
    q('[data-tv-free]').textContent = st.freeReady() ? 'disponível!' : `volta em ${mmss(T.freeAt - st.now)}`;
    P.querySelectorAll('[data-recruit]').forEach(b => { const [n, f] = b.dataset.recruit.split(':'); b.classList.toggle('is-off', !!st.recruitCheck(+n, f === 'free')); });
    P.querySelectorAll('[data-form]').forEach(b => b.classList.toggle('is-off', !!st.formCheck(b.dataset.form)));
  }
  /* ---------------- ficha do herói (aba "Ficha") ---------------- */
  heroSheetData() {
    const st = this.g.state, h = st.hero, D = st.heroDef(h), iv = st.heroIV(h), u = st.heroStats(h), base = D.base;
    const val = { hp: u.hp, atk: Math.round(u.dmg ?? u.heal ?? 0), def: u.def, lead: st.heroLead(), spd: u.speed, agi: Math.round(100 * (1 + (u.cdr ?? 0))) };
    const bas = { hp: base.hp, atk: base.dmg || base.heal, def: base.def, lead: HERO.lead(1), spd: base.speed, agi: 100 };
    const ivSum = HERO_STATS.reduce((a, s) => a + iv[s.k], 0);
    const gearScore = Object.keys(h.gear).reduce((a, slot) => a + (slot === 'relic' ? .4 : .2), 0);
    const rIdx = RARITY_ORDER.indexOf(D.rarity) / 4;   // nota: nível, estrelas, potencial, equipamento e raridade
    const score = Math.min(10, 10 * (.3 * (h.lv - 1) / 39 + .2 * h.stars / 6 + .2 * ivSum / 192 + .15 * gearScore + .15 * rIdx));
    const tier = [...HERO_TIERS].reverse().find(t => score >= t.min);
    const pve = Math.round(Math.sqrt(u.hp * (u.dmg ?? u.heal ?? 1)) * (1 + u.def / 20));
    return { st, h, D, iv, u, val, bas, ivSum, score, tier, pve, march: pve + val.lead * 30 };
  }
  fillHeroSheet() {
    const D = this.heroSheetData(), { st, h, iv, val, bas, ivSum, score, tier } = D, HD = D.D, RR = RARITY[HD.rarity];
    const fmt2 = n => n.toLocaleString('pt-BR'), sc = score.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const card = (cls, k, v, sub = '') => `<div class="hf__card ${cls}"><small>${k}</small><b>${v}</b>${sub ? `<i>${sub}</i>` : ''}</div>`;
    const ivCls = n => n >= 25 ? 'hi' : n >= 13 ? 'mid' : 'lo';
    // radar: atributos atuais (preenchido) e potencial (tracejado)
    const R = 78, cx = 115, cy = 100, n = HERO_STATS.length;
    const pt = (i, k) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k]; };
    const poly = ks => ks.map((k, i) => pt(i, k).map(v => v.toFixed(1)).join(',')).join(' ');
    const radar = `<svg class="hf__radar" viewBox="0 0 230 205" aria-hidden="true">
      ${[.25, .5, .75, 1].map(k => `<polygon points="${poly(HERO_STATS.map(() => k))}" fill="none" stroke="#5a4250" stroke-width="1"/>`).join('')}
      ${HERO_STATS.map((s, i) => { const [x, y] = pt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#5a4250"/>`; }).join('')}
      <polygon points="${poly(HERO_STATS.map(s => Math.max(.06, Math.min(1, val[s.k] / s.max))))}" fill="rgba(201,160,255,.45)" stroke="#d9b8ff" stroke-width="2"/>
      <polygon points="${poly(HERO_STATS.map(s => iv[s.k] / 32))}" fill="none" stroke="#ffd84a" stroke-width="1.6" stroke-dasharray="4 3"/>
      ${HERO_STATS.map((s, i) => { const [x, y] = pt(i, 1.2); return `<text x="${x}" y="${y + 4}" text-anchor="middle">${s.short}</text>`; }).join('')}
    </svg>`;
    const bars = HERO_STATS.map(s => `<div class="hf__row"><span>${s.name}</span><span class="hf__track"><i style="width:${Math.max(3, Math.min(100, val[s.k] / s.max * 100))}%"></i></span>
      <b>${fmt2(val[s.k])}${s.k === 'agi' ? '%' : ''}</b><span class="hf__iv hf__iv--${ivCls(iv[s.k])}">POT ${iv[s.k]}</span></div>`).join('');
    const mark = Math.min(99, score / 10 * 100);
    const gear = Object.values(h.gear).map(id => GEAR[id]).filter(Boolean);
    $('#heroFicha').innerHTML = `
      <div class="hf__top">
        <div>
          <h3 class="hf__name">${HD.name}</h3>
          <div class="hf__tags"><span class="hf__lv">Nv ${h.lv}</span><span class="hf__rar" style="--rc:${RR.color}">${RR.name.toUpperCase()}</span><span class="hf__type">${HD.cls.toUpperCase()}</span><span class="hf__type hf__type--b">${HD.title.toUpperCase()}</span>
            ${h.stars ? `<span class="hf__badge">${'★'.repeat(h.stars)} ASCENDIDO</span>` : ''}<span class="hf__badge hf__badge--t" style="--tc:${tier.color}">${tier.name.toUpperCase()}</span></div>
          <div class="hf__traits">${h.traits.map(t => `<span class="hf__trait" title="${HERO_TRAITS[t].txt}">${HERO_TRAITS[t].icon} ${HERO_TRAITS[t].name}</span>`).join('')}${HD.aura ? `<span class="hf__trait" title="${HD.aura.txt}">✨ ${HD.aura.name}</span>` : ''}</div>
          <div class="hf__cards">
            ${card('hf__card--gray', 'ASCENSÃO', h.stars ? '★'.repeat(h.stars) : '—', `teto Nv ${st.heroCap()}`)}
            ${card('hf__card--purple', 'QUALIDADE', `${Math.round(ivSum / 192 * 100)}%`, 'do potencial máximo')}
            ${card('hf__card--blue', 'POTENCIAL SOMADO', `${ivSum}<small>/192</small>`, '6 atributos × 32')}
            ${card('hf__card--gold', 'PODER NO PVE', `⚔ ${fmt2(D.pve)}`, 'só o herói')}
            ${card('hf__card--gold', 'VIDA EM COMBATE', `✚ ${fmt2(val.hp)}`)}
            ${card('hf__card--gold', 'PODER DA MARCHA', `⚔ ${fmt2(D.march)}`, `liderando ${val.lead} tropas`)}
          </div>
          <div class="hf__btns">
            <button class="hf__btn" data-htab="cmd">🎒 Habilidades e itens</button><button class="hf__btn" data-htab="tal">🚩 Talentos</button>
            <button class="hf__btn hf__btn--gold" data-hcopy>📋 Copiar ficha</button>
          </div>
        </div>
        <div class="hf__show" style="--tc:${tier.color}">
          ${this.heroPortrait(h, 170, 'pt')}
          <span class="hf__floor"></span>
          <div class="hf__score">${sc}<small> / 10,0</small></div>
          <div class="hf__tier">PODER · ${tier.name.toUpperCase()}</div>
          <div class="hf__bar">${HERO_TIERS.map(t => `<i style="background:${t.color}"></i>`).join('')}<b class="hf__mark" style="left:${mark}%"></b></div>
        </div>
      </div>
      <section class="hf__box"><h4>★ Atributos atuais</h4>
        <div class="hf__stats">${radar}<div class="hf__bars">${bars}</div></div>
        <div class="hf__legend"><span><i class="hf__dot"></i>Atributos atuais</span><span><i class="hf__dot hf__dot--iv"></i>Potencial (de 1 a 32)</span></div>
        <p class="hf__note">O <b>potencial</b> ao lado de cada atributo foi sorteado quando o herói nasceu (1 a 32; soma até 192). Potencial 32 vale +10% no atributo
          (na defesa até +3 e na liderança até +4 tropas). <b>Agilidade</b> é a velocidade de recarga das 3 habilidades. Quando houver vários heróis, é isso que diferencia um do outro.</p>
      </section>
      <section class="hf__box"><h4>↑ Atributos-base <small>antes de nível, potencial, Ascensão e equipamento</small></h4>
        <div class="hf__base">${HERO_STATS.map(s => `<div><small>${s.short}</small><b>${fmt2(bas[s.k])}${s.k === 'agi' ? '%' : ''}</b></div>`).join('')}</div>
        <div class="hf__chips">${gear.length ? gear.map(g => `<span class="hf__chip">${GEAR_SLOTS[g.slot][0]} ${g.name} <i>${gearText(g)}</i></span>`).join('') : '<span class="hf__chip">Sem equipamento</span>'}</div>
      </section>`;
    this.collectPortraits($('#heroFicha'));
  }
  /** texto da ficha (para colar onde quiser) */
  heroSheetText() {
    const { h, D, iv, val, ivSum, score, tier, pve, march } = this.heroSheetData();
    return [`${D.name} (${D.title}, ${RARITY[D.rarity].name}) · Nv ${h.lv} · ${'★'.repeat(h.stars) || 'sem Ascensão'} · ${tier.name} ${score.toFixed(3)}/10`,
      ...HERO_STATS.map(s => `${s.name}: ${val[s.k]}${s.k === 'agi' ? '%' : ''} (potencial ${iv[s.k]}/32)`),
      `Potencial somado: ${ivSum}/192 · Poder PVE ${pve} · Poder da marcha ${march}`,
      `Equipamento: ${Object.values(h.gear).map(id => GEAR[id]?.name).filter(Boolean).join(', ') || 'nenhum'}`,
      `Talentos: ${Object.entries(h.talents).map(([id, n]) => `${HERO_TALENTS[id]?.name} ${n}`).join(', ') || 'nenhum'}`].join('\n');
  }
  setHeroTab(t) {
    this.heroTab = t;
    document.querySelectorAll('#heroTabs [data-htab]').forEach(b => b.classList.toggle('is-on', b.dataset.htab === t));
    $('#heroFicha').hidden = t !== 'ficha'; $('#heroBody').hidden = t !== 'cmd' && t !== 'tal'; $('#heroExp').hidden = t !== 'exp';
    $('#heroBody').dataset.view = t === 'tal' ? 'tal' : 'kit';
    $('#heroMsg').hidden = true;
    if (t === 'exp') this.fillExp();
  }
  /* ---------- expedições ---------- */
  fillExp() {
    const st = this.g.state, mmss = s => { s = Math.ceil(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${String(m).padStart(2, '0')}min` : `${m}min ${String(s % 60).padStart(2, '0')}s`; };
    const cards = Object.entries(EXPEDITIONS).map(([k, E]) => `
      <div class="xcard"><img src="${QIC(E.icon)}" alt=""><div><b>${E.name} <i>${E.hours}h</i></b><small>${E.txt}</small>
        <small class="xcard__rare">${E.mats} materiais de covil${E.crystal ? ` · ${E.crystal} cristal` : ''}${E.rare.star ? ' · chance de Fragmento Estelar' : ''}${E.rare.abyss ? ' e Núcleo Abissal' : ''}${E.rare.seal ? ` · ${Math.round(E.rare.seal * 100)}% de Selo` : ''}</small></div></div>`).join('');
    const rows = !st.heroes.length ? '<p class="hero-note">Nenhum herói ainda: recrute na Taverna.</p>' : st.heroes.map(h => {
      const D = HEROES[h.def], done = st.expDone(h), away = h.where === 'expedition';
      let side;
      if (done) side = `<button class="sbtn xbtn--claim" data-xclaim="${h.id}">🎁 Coletar</button>`;
      else if (away) { const E = EXPEDITIONS[h.exp.kind], k = 1 - st.expLeft(h) / (E.hours * 3600);
        side = `<div class="xprog"><small>${E.name} · volta em <b data-xleft="${h.id}">${mmss(st.expLeft(h))}</b></small><div class="xbar"><i data-xbar="${h.id}" style="width:${k * 100}%"></i></div>
          <button class="link" data-xrecall="${h.id}" title="Volta agora, sem prêmio">chamar de volta</button></div>`; }
      else { const why = st.expCheck(h, 'short');
        side = why ? `<small class="bad">${why}</small>` : `<div class="xbtns">${Object.entries(EXPEDITIONS).map(([k, E]) => { const P = st.expPreview(h, k);
          return `<button class="sbtn xbtn" data-xsend="${h.id}:${k}" title="${E.name}: ~${P.res.gold} ouro, ${P.res.wood} madeira, ${P.res.meat} carne, ${P.mats} materiais${P.res.crystal ? `, ${P.res.crystal} cristal` : ''} · +${P.xp} XP"><img src="${QIC(E.icon)}" alt="">${E.hours}h</button>`; }).join('')}</div>`; }
      return `<div class="xrow${done ? ' is-done' : away ? ' is-away' : ''}">
        ${this.heroPortrait(h, 56)}
        <div class="xrow__info"><b>${D.name}</b><small><span class="rar--${D.rarity}">${RARITY[D.rarity].name}</span> · Nv ${h.lv} · prêmio ×${st.expMult(h).toFixed(2)}</small></div>
        ${side}</div>`;
    }).join('');
    const last = this.expLast;
    $('#heroExp').innerHTML = `
      <p class="hero-note">Herói parado na vila pode sair em expedição. O tempo corre mesmo com o jogo fechado; quanto maior a raridade e o nível, maior o prêmio. Na volta ele ganha XP.</p>
      ${last ? `<div class="xlast"><b>🎁 ${last.name} voltou com:</b><div class="rtiles">${rewardTiles(last.loot)}</div><small>+${last.xp} XP</small></div>` : ''}
      <div class="xcards">${cards}</div>
      <div class="xlist">${rows}</div>`;
    this.collectPortraits($('#heroExp'));
    this.expKey = this.expStateKey();
  }
  expStateKey() { const st = this.g.state; return st.heroes.map(h => h.id + h.where + st.expDone(h) + st.heroWounded(h) + h.lv).join('|') + '|' + !!this.expLast; }
  heroStateKey() { const st = this.g.state, h = st.hero; return [st.heroSel, st.heroes.length, h.where, st.items.length, JSON.stringify(st.frags), h.lv, h.xp, JSON.stringify(h.talents), h.stars, JSON.stringify(h.gear), !!st.sanct, MATERIALS.map(k => st.res[k]).join(','), st.heroWounded(), st.army.hero, st.away.hero, st.unitLevel.hero].join('|'); }
  /** quantos pedidos dessa receita cabem na fila e dá para pagar agora */
  craftMax(r, id) {
    const st = this.g.state, room = st.craftQueueMax(r) - r.craftQ.length - (r.craft ? 1 : 0);
    let n = 0; while (n < room && st.canAfford(recipeCost(id, r.level, n + 1))) n++;
    return n;
  }
  /** Ferraria: faixa "em produção", estoque e quanto dá para fazer */
  refreshForge(r, P) {
    const st = this.g.state, q = s2 => P.querySelector(s2);
    if (!q('[data-fgname]')) return;
    const c = r.craft;
    setText(q('[data-fgname]'), c ? `Forjando: ${RECIPES[c.id].name}` : 'Oficina parada');
    setText(q('[data-fgleft]'), c ? `falta ${Math.max(0, Math.ceil(c.end - st.now))}s · ${r.craftQ.length} na fila` : 'escolha o que produzir abaixo');
    const pct = c ? Math.max(0, Math.min(100, (st.now - c.start) / (c.end - c.start) * 100)) : 0;
    q('[data-fgbar]').style.width = pct + '%';
    setText(q('[data-fgpct]'), c ? Math.floor(pct) + '%' : '');
    P.querySelector('.fg-now').classList.toggle('is-on', !!c);
    P.querySelectorAll('[data-fgstock]').forEach(e => setText(e, fmt(st.res[e.dataset.fgstock] ?? 0)));
    P.querySelectorAll('[data-fgneed]').forEach(e => { const [k, v] = e.dataset.fgneed.split(':'), n = st.res[k] ?? 0; e.classList.toggle('is-short', n < +v); setText(e.querySelector('small'), fmt(n)); });
    const full = r.craftQ.length + (r.craft ? 1 : 0) >= st.craftQueueMax(r);
    P.querySelectorAll('[data-fgcan]').forEach(e => { const n = this.craftMax(r, e.dataset.fgcan); setText(e, n ? `✓ Dá para pedir ${n} agora` : full ? '⏳ A fila da oficina está cheia' : '✕ Falta material'); e.classList.toggle('bad', !n); });
    P.querySelectorAll('.fgc__max').forEach(b => { const n = this.craftMax(r, b.dataset.craft.split(':')[0]); setText(b, n ? `Máx (${n})` : 'Máx'); });
  }
  /** popup de um herói (coleção ou catálogo da Taverna): o que ele faz de diferente */
  showHeroTip(defId, h, rect) {
    const st = this.g.state, D = HEROES[defId], R = RARITY[D.rarity], key = 'hero:' + defId + ':' + (h ? h.id + ':' + h.lv + ':' + h.stars : '-');
    if (this.tipId !== key) {
      this.tipId = key;
      const u = h ? st.heroStats(h) : unitStats('hero', 1, null, { ...UNITS.hero, ...D.base, role: D.role, hit: D.look.hit, heal: D.base.heal, dmg: D.base.dmg || undefined });
      const role = { melee: 'Corpo a corpo', ranged: 'Ataca de longe', magic: 'Magia em área', healer: 'Cura os aliados' }[D.role];
      const row = (k, v) => `<div class="stip__row"><span class="k">${k}</span><span class="v">${v}</span></div>`;
      this.skillTip.innerHTML = `
        <div class="stip__head"><span class="stip__thumb">${this.portrait(D.look.color, D.look.type, 52, 'pt')}</span>
          <div><small>${R.name} · ${D.cls}${h ? ` · Nv ${h.lv}${h.stars ? ' ' + '★'.repeat(h.stars) : ''}` : ''}</small><b>${D.name}</b></div></div>
        <p class="stip__desc"><b>${D.title}</b> · ${role}. ${HERO_TIPS[defId] ?? ''}</p>
        <div class="stip__stats">${row(`<img class="uic" src="${UIC('hp')}" alt="">Vida`, u.hp)}${u.heal ? row(`<img class="uic" src="${UIC('potion_red')}" alt="">Cura`, Math.round(u.heal)) : row(`<img class="uic" src="${UIC('atk')}" alt="">Ataque`, Math.round(u.dmg))}${row(`<img class="uic" src="${UIC('def')}" alt="">Defesa`, u.def)}${row(`<img class="uic" src="${UIC('range')}" alt="">Alcance`, u.range)}${row(`<img class="uic" src="${UIC('speed')}" alt="">Velocidade`, u.speed)}${u.splash ? row(`<img class="uic" src="${UIC('mana')}" alt="">Área`, u.splash) : ''}</div>
        <div class="stip__need">${D.skills.map((k, i) => `<span class="ok" title="${HERO_SKILLS[k].txt}">${HERO_SKILLS[k].icon} ${HERO_SKILLS[k].name}${['', ' · Nv 5', ' · ★1'][i]}</span>`).join('')}</div>
        ${D.aura ? `<p class="stip__mine">✨ <b>${D.aura.name}:</b> ${D.aura.txt}</p>` : ''}
        ${h ? (h.traits.length ? `<div class="stip__need">${h.traits.map(t => `<span class="ok">${HERO_TRAITS[t].icon} ${HERO_TRAITS[t].name}: ${HERO_TRAITS[t].txt}</span>`).join('')}</div>` : '')
          : '<p class="stip__hint">Ainda não está na sua coleção: recrute na Taverna ou junte fragmentos.</p>'}`;
      this.collectPortraits(this.skillTip);
    }
    this.placeTip(rect);
  }
  /** encaixes de uma peça: cristal encaixado (clique tira) ou vazio (clique escolhe este encaixe) */
  socketsHtml(id) {
    const st = this.g.state;
    return `<div class="hsocks">${st.socketsOfItem(id).map((c, i) => c
      ? `<button class="hsock is-on" data-unsock="${id}:${i}" title="${MYTHIC[c].name}: ${MYTHIC[c].txt} · clique para tirar"><img src="${mythicUrl(c)}" alt=""></button>`
      : `<button class="hsock${this.sockPick?.id === id && this.sockPick.i === i ? ' is-pick' : ''}" data-sockpick="${id}:${i}" title="Encaixe vazio: clique e escolha um cristal abaixo">+</button>`).join('')}</div>`;
  }
  /** cristais míticos guardados (clique encaixa no encaixe escolhido ou no primeiro livre) */
  mythicHtml(h) {
    const st = this.g.state, have = Object.entries(st.mythic).filter(([, n]) => n > 0);
    return `<h4 class="hx__sub">💎 Cristais míticos <small>encaixe no equipamento vestido</small></h4>
      ${have.length ? `<div class="hgems">${have.map(([c, n]) => `<button class="hgem" data-sockgem="${c}" title="${MYTHIC[c].name}: ${MYTHIC[c].txt}"><img src="${mythicUrl(c)}" alt=""><b>×${n}</b><small>${MYTHIC[c].txt}</small></button>`).join('')}</div>
        <p class="hero-note">${this.sockPick ? 'Encaixe escolhido: agora clique num cristal.' : 'Clique num cristal para encaixar no primeiro encaixe livre (ou clique antes num encaixe "+" para escolher onde).'}</p>`
        : `<p class="hero-note">Nenhum cristal ainda. Cada território dominado tem ${Math.round(MYTHIC_DROP * 100)}% de chance de dar o seu cristal a cada pagamento; o do Vazio vem da Masmorra.</p>`}`;
  }
  /** retângulo do acampamento na tela: o popup fica preso nele (não persegue o mouse) */
  campRect(c) {
    const cam = this.g.cams.world, W = this.g.world, p = W.campCenter(c), cv = document.querySelector('#game').getBoundingClientRect();
    const hw = c.def.fw * 32 + 20, top = p.y - (c.def.baseY ?? 170);
    const a = cam.toScreen(p.x - hw, top), b = cam.toScreen(p.x + hw, p.y);
    return { left: a.x + cv.left, top: a.y + cv.top, right: b.x + cv.left, bottom: b.y + cv.top, width: b.x - a.x, height: b.y - a.y };
  }
  /** popup ao passar o mouse num acampamento, covil ou torre do Mundo */
  /** linha simples "rótulo  valor" dos popups (sem comparação de nível) */
  infoRow(k, v) { return `<div class="stip__row"><span class="k">${k}</span><span class="v">${v}</span></div>`; }
  showCampTip(c) {
    const W = this.g.world, st = this.g.state, own = W.isOwnedTower(c), raid = !!W.raidOn(c), g = st.garrisonOf(c.slot), a = W.areas[c.region];
    const key = 'camp:' + c.slot + ':' + !!c.building + ':' + own + ':' + raid + ':' + g + ':' + W.areaOwned(a) + ':' + (c.building ? 0 : Math.ceil(c.deadUntil - st.now));
    if (this.tipId !== key) {
      this.tipId = key;
      const n = a.towers.length, have = W.areaOwned(a), need = W.areaNeed(a), ctl = W.areaControlled(a), pay = costHtml(W.areaPay(a)), cyc = Math.round(AREA.cycle / 60);
      const areaRow = this.infoRow('Território', `${a.name} · ${have}/${n} torres`) + this.infoRow('Domina com', `${need} torres`);
      let html;
      if (own) {
        const h = c.tower;
        html = `<div class="stip__head"><span class="stip__thumb"><img src="${packUrl('Buildings/Blue Buildings/Tower.png')}" alt=""></span>
          <div><b>Sua torre</b><small><img class="uic" src="${badgeUrl(a)}" alt=""> ${a.name} · Nv ${c.level}</small></div></div>
          <div class="stip__stats">${areaRow}${this.infoRow('Guarnição', g ? `${g} tropa${g > 1 ? 's' : ''}` : 'nenhuma')}${h ? this.infoRow('Vida', `${Math.round(h.hp / h.maxHp * 100)}%`) : ''}</div>
          ${raid ? '<p class="stip__warn">⚔ Sob ataque! A guarnição está defendendo</p>' : ''}
          <p class="${ctl ? 'stip__ok' : 'stip__hint'}">${ctl ? `🏳 Área dominada: ${pay} a cada ${cyc} min` : `Capture mais ${need - have} torre${need - have > 1 ? 's' : ''} desta área para receber ${pay} a cada ${cyc} min`}</p>
          ${g ? '' : '<p class="stip__hint">Sem guarnição: um contra-ataque pode derrubar a torre. Clique e envie tropas.</p>'}`;
      } else if (c.kind === 'tower' && !c.building) {
        html = `<div class="stip__head"><span class="stip__thumb"><img src="${campImgUrl(c)}" alt=""></span>
          <div><b>Torre em ruínas</b><small><img class="uic" src="${badgeUrl(a)}" alt=""> ${a.name} · Nv ${c.level}</small></div></div>
          <div class="stip__stats">${areaRow}</div>
          <p class="stip__hint">Os inimigos reocupam em <b>${Math.max(0, Math.ceil(c.deadUntil - st.now))}s</b>. Depois disso, ataque para capturar.</p>`;
      } else {
        const B = st.bonus(), loot = Object.fromEntries(Object.entries(c.def.loot).map(([k, v]) => [k, Math.round(v * (1 + B.loot))]));
        const cnt = W.campGuardCounts(c), col = W.campColor(c), riv = W.campInfo(c).rival, total = Object.values(cnt).reduce((s, n) => s + n, 0);
        const guards = Object.entries(cnt).map(([t, n]) => `<span class="gchip gchip--tip" title="${UNITS[t].label}">${this.portrait(col, t, 40, 'pt', true)}<b>×${n}</b></span>`).join('');
        html = `<div class="stip__head"><span class="stip__thumb"><img src="${campImgUrl(c)}" alt=""></span>
          <div><b>${riv ? `🏰 Torre de ${riv}` : campName(c)}</b><small><img class="uic" src="${badgeUrl(a)}" alt=""> ${a.name} · Nível ${c.level}${riv ? '' : ` · tropas Nv ${c.def.ulv}`}</small></div></div>
          <div class="stip__foes"><span class="k">Defensores · ${total}</span><div class="gchips">${guards || '<small>nenhuma tropa: só a torre</small>'}</div></div>`;
        html += `
          <div class="stip__loot"><span class="k">Recompensas</span><div class="rtiles">${rewardTiles(loot, GEM_DROP[c.level])}</div></div>
          ${c.kind === 'tower' ? `<p class="stip__mine">🏰 <b>Torre de controle:</b> capture e ela vira sua. ${a.name} tem ${n} torres (${have} suas) — com ${need} a área é sua e rende <b>${pay}</b> a cada ${cyc} min.</p>`
            : c.def.boss ? `<p class="stip__warn">👑 <b>Chefe do mapa</b> · vida <b>${W.campInfo(c).bossHp.toLocaleString('pt-BR')} / ${W.campInfo(c).bossMax.toLocaleString('pt-BR')}</b></p><p class="stip__mine">Muito forte: leve uns <b>⚔ ${BOSS.power.toLocaleString('pt-BR')}</b> de força ou mais (veja "Sua força" ao escolher as tropas). Derrotado, volta em ${Math.round(BOSS.respawn / 60)} min.</p>`
            : c.def.monster ? `<p class="stip__mine">💀 <b>Covil de monstros:</b> criaturas fortes, saque e materiais melhores. Depois de destruído reaparece em outro lugar de ${a.name}.</p>`
            : `<p class="stip__desc">Inimigo errante: depois de destruído reaparece em outro lugar de ${a.name} — bom para saquear de novo.</p>`}`;
      }
      this.skillTip.innerHTML = html;
      this.collectPortraits(this.skillTip);
    }
    this.placeTip(this.campRect(c));
  }
  /** popup de um território (vista estratégica ou nuvens): dono, torres, renda e inimigos */
  showAreaTip(a, sx, sy, rect = null) {
    const W = this.g.world, st = this.g.state, own = W.areaOwned(a), n = a.towers.length, need = W.areaNeed(a), ctl = W.areaControlled(a), fog = W.fog[a.id] > .5;
    const e = st.areaCtl[a.id], left = e ? Math.max(0, Math.ceil(e.next - st.now)) : 0;
    const key = 'area:' + a.id + ':' + own + ':' + fog + ':' + left;
    if (a.rival && this.tipId !== key) {   // terra natal de outro jogador
      this.tipId = key;
      const r = W.rivals.find(x => x.slot === a.homeSlot), who = r?.b.who;
      this.skillTip.innerHTML = `<div class="stip__head"><span class="stip__thumb stip__thumb--badge"><img src="${badgeUrl(a)}" alt=""></span>
          <div><b>${a.name}</b><small>Terra natal de outro jogador</small></div></div>
        <div class="stip__stats">${this.infoRow('Dono', who ? `${who.crest ?? '👤'} <b>${who.username}</b>${who.kingdom ? ' · ' + who.kingdom : ''}` : 'Vago (ainda sem jogador)')}</div>
        <p class="stip__hint">🛡 Protegida: não dá para tomar as torres de uma terra natal</p>`;
    } else if (!a.rival && this.tipId !== key) {
      this.tipId = key;
      const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      const foes = W.camps.filter(c => c.region === a.id && c.kind !== 'tower' && c.building).map(c => `${c.def.monster ? '💀' : '⚔'} ${campName(c)}`);
      const owner = ctl ? '<b class="ok">Você</b>' : own ? `Disputada (você tem ${own})` : 'Ninguém';
      const F = fog ? { c: '#9aa5b1', b: '#e3e8ee', e: '?' } : areaFlag(a);
      this.skillTip.innerHTML = `<div class="stip__head"><span class="stip__thumb stip__thumb--badge${fog ? ' is-fog' : ''}"><img src="${badgeUrl(a)}" alt=""></span>
          <div><b>${a.name}</b><small>Território Nv ${a.level} · rende ${RES_NAME[a.kind].toLowerCase()}</small></div></div>
        ${fog ? '<p class="stip__desc">Miolo do mapa, coberto pela névoa. Capture uma torre numa área vizinha para revelar.</p>' : ''}
        <div class="stip__stats">
          ${this.infoRow('Dono', owner)}
          ${this.infoRow('Torres', `${own}/${n} · domina com ${need}`)}
          ${this.infoRow('Renda', `${costHtml(W.areaPay(a))} a cada ${Math.round(AREA.cycle / 60)} min`)}
          ${ctl ? this.infoRow('Próximo pagamento', mm(left)) : ''}
          ${AREA_CRYSTAL[a.name] ? this.infoRow('Cristal mítico', `<img class="uic" src="${mythicUrl(AREA_CRYSTAL[a.name])}" alt=""> ${MYTHIC[AREA_CRYSTAL[a.name]].name} · ${Math.round(MYTHIC_DROP * 100)}% por pagamento`) : ''}
          ${fog ? '' : this.infoRow('Inimigos agora', foes.length ? foes.join(' · ') : 'nenhum')}
        </div>
        <p class="${ctl ? 'stip__ok' : 'stip__hint'}">${ctl ? '✓ Área sua: a renda cai sozinha no estoque' : fog ? '🔒 Revele a área primeiro' : `Capture ${need - own} torre${need - own > 1 ? 's' : ''} para dominar · clique para ir até lá`}</p>`;
    }
    this.placeTip(rect ?? { left: sx, right: sx + 12, top: sy, bottom: sy + 12, width: 12, height: 12 });
  }
  hideSkillTip() { this.tipId = null; this.skillTip?.classList.remove('show'); }

  /* ---------------- Santuário e Masmorra (construções do mundo) ---------------- */
  openSite(s) { this.panelKey = 's' + s.id; this.sel = { kind: 's', s }; if (s.id === 'dungeon') this.dg = { counts: { hero: 1 }, result: null }; this.fillSite(); }
  fillSite() {
    const { s } = this.sel, st = this.g.state;
    const head = (img, name, sub) => `<div class="pnl__head"><span class="pnl__img"><img src="${img}" alt=""></span>
      <div class="pnl__title"><b>${name}</b><span class="lv">${sub}</span></div>
      <button class="pnl__x" data-close-panel title="Fechar"><img src="${ICON(9)}" alt="Fechar"></button></div>`;
    if (s.id === 'sanctuary') {
      $('#panel').innerHTML = head(packUrl('Buildings/Purple Buildings/Monastery.png'), 'Santuário das Mil Luas', 'Treino do herói') + `
        <p class="pnl__desc">O herói medita sob as luas e ganha XP sozinho, inclusive com o jogo fechado. Cada bloco de treino custa cristais. Enquanto treina, ele não lidera marchas nem desce a Masmorra.</p>
        <div class="sanct">
          ${this.heroPortrait(st.sanctHero() ?? st.hero, 96, 'pt sanct__pt')}
          <div class="sanct__info"><b>${HEROES[(st.sanctHero() ?? st.hero).def].name} · Nível <span data-s-lv></span> / ${st.heroCap(st.sanctHero() ?? st.hero)}</b>
            ${!st.sanct && st.heroes.length > 1 ? '<button class="link" data-hcycle>⇄ trocar herói</button>' : ''}
            <div class="hero-xp"><i data-s-xp></i></div><small data-s-xptxt></small>
            <p class="sanct__state" data-s-state></p></div>
        </div>
        <div class="rgrid">${SANCTUARY.blocks.map((b, i) => `
          <div class="rcard">
            <span class="rcard__slot">🌙 ${b.t >= 3600 ? b.t / 3600 + ' h' : b.t / 60 + ' min'}</span>
            <b class="rcard__name">≈ ${Math.round(b.t * st.sanctRate())} XP</b>
            <span class="rcard__in">${costHtml({ crystal: b.cost }, st)}</span>
            <span class="rcard__btns"><button class="sbtn craft__btn" data-sanct="${i}">Treinar</button></span>
          </div>`).join('')}</div>
        <div class="pnl__actions"><button class="btn-act btn-act--red" data-sanctstop><span class="btn-act__ic"><img src="${ICON(9)}" alt=""></span>
          <span class="btn-act__txt"><b>Parar treino</b><small>o herói volta (sem devolver os cristais)</small></span></button></div>
        <div class="pnl__note" data-s-why></div>`;
    } else if (this.dg?.result) {
      const r = this.dg.result, all = { ...r.loot };
      $('#panel').innerHTML = head('assets/buildings/masmorra.png', 'Masmorra Abissal', r.reached ? `Chegou ao andar ${r.reached}` : 'Caiu no 1º andar') + `
        <div class="dg-log">${r.floors.map((f, i) => `
          <div class="dg-floor ${f.win ? 'is-win' : 'is-lose'}" style="animation-delay:${i * .4}s">
            <b>Andar ${f.f}</b>
            <span class="dg-foes">${f.foes.map(t => UNITS[t].label).join(' · ')}</span>
            <span class="dg-life" title="Vida do time"><i style="width:${Math.round(f.life * 100)}%"></i></span>
            ${f.win ? `<span class="rtiles rtiles--sm">${rewardTiles(f.got)}</span>` : '<span class="dg-ko">Derrota</span>'}
            ${f.lost.length ? `<small class="dg-lost">caíram: ${f.lost.map(t => UNITS[t].label).join(', ')}</small>` : ''}
          </div>`).join('')}</div>
        <div class="stip__loot dg-total" style="animation-delay:${r.floors.length * .4}s"><span class="k">Total da expedição${r.xp ? ` · +${r.xp} XP do herói` : ''}</span>
          <div class="rtiles">${Object.keys(all).length ? rewardTiles(all) : '<small>nada desta vez</small>'}</div>
          ${r.heroDown ? '<p class="stip__warn">🩹 O herói caiu e voltou ferido</p>' : ''}
          ${r.lost.filter(t => t !== 'hero').length ? `<p class="pnl__note">Tropas perdidas: ${r.lost.filter(t => t !== 'hero').map(t => UNITS[t].label).join(', ')}</p>` : ''}
        </div>
        <div class="pnl__actions"><button class="btn-act" data-dback><span class="btn-act__ic"><img src="${UIC('swords')}" alt=""></span>
          <span class="btn-act__txt"><b>Nova expedição</b><small>montar outro time</small></span></button></div>`;
    } else {
      const D = st.dungeon, types = MILITARY.filter(t => t !== 'hero');
      $('#panel').innerHTML = head('assets/buildings/masmorra.png', 'Masmorra Abissal', `Recorde: andar ${D.best ?? 0}`) + `
        <p class="pnl__desc">Desça com o herói e até ${DUNGEON.team} tropas: batalhas automáticas, andar após andar, até cair. Cada andar dá cristais e materiais; a cada 5 andares um <b>Fragmento Estelar</b> e a cada 10 um <b>Núcleo Abissal</b> (Forja Mítica e Ascensão). Quem cai lá dentro é perdido; o herói volta ferido.</p>
        <div class="dg-energy">⚡ Energia <b data-dg-en></b> / ${DUNGEON.energyMax} <small data-dg-entime></small></div>
        <div class="dg-team">
          <div class="mrow mrow--hero"><span class="dg-hero">${this.heroPortrait(st.hero, 52)}</span><b>${HEROES[st.hero.def].name} <small>comandante (sempre vai) · Nv ${st.hero.lv}</small>
            ${st.heroes.length > 1 ? '<button class="link" data-hcycle>⇄ trocar herói</button>' : ''}</b><span class="step"><output>1</output></span></div>
          ${types.map(t => `<div class="mrow${st.army[t] ? '' : ' is-off'}" data-dgrow="${t}">${this.portrait(PLAYER, t, 52)}
            <b>${UNITS[t].label} <small>Nv ${st.unitLevel[t]} · tem ${st.army[t]}</small></b>
            <span class="step"><button data-dstep="${t}:-1">−</button><output data-dgn="${t}">0</output><button data-dstep="${t}:1">+</button></span></div>`).join('')}
        </div>
        <p class="power" data-dg-sum></p>
        <div class="pnl__actions"><button class="btn-act btn-act--red" data-dgo><span class="btn-act__ic"><img src="${UIC('swords')}" alt=""></span>
          <span class="btn-act__txt"><b>Descer!</b><small>gasta 1 energia</small></span></button></div>
        <div class="pnl__note" data-dg-why></div>`;
    }
    this.collectPortraits($('#panel'));
    this.show('#panelModal');
    // Masmorra: o registro desce sozinho conforme os andares aparecem
    const log = $('#panel .dg-log');
    if (log) this.dg.result.floors.forEach((f, i) => setTimeout(() => { if (log.isConnected) log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' }); }, i * 400 + 380));
    this.refreshPanel();
  }
  refreshSite() {
    const s = this.sel.s, st = this.g.state, P = $('#panel');
    if (s.id === 'sanctuary') {
      const h = st.sanctHero() ?? st.hero, max = h.lv >= st.heroCap(h), need = HERO.xpNeed(h.lv), S = st.sanct;
      P.querySelector('[data-s-lv]').textContent = h.lv;
      P.querySelector('[data-s-xp]').style.width = (max ? 100 : Math.min(100, h.xp / need * 100)) + '%';
      P.querySelector('[data-s-xptxt]').textContent = max ? 'Nível máximo: faça a Ascensão na janela do Herói' : `XP ${Math.floor(h.xp)} / ${need}`;
      P.querySelector('[data-s-state]').innerHTML = S ? `🌙 Treinando · faltam <b>${mmss(S.end - st.now)}</b> · +${num(st.sanctRate())} XP/s`
        : st.heroWounded(h) ? '🩹 Ferido' : h.where === 'home' ? '✓ Pronto para treinar' : h.where === 'march' ? '⚔ Numa marcha' : 'Recrute um herói na Taverna';
      P.querySelectorAll('[data-sanct]').forEach(b => b.classList.toggle('is-off', !!st.sanctCheck(+b.dataset.sanct)));
      P.querySelector('[data-sanctstop]').hidden = !S;
      P.querySelector('[data-s-why]').textContent = S ? '' : st.sanctCheck(0);
      return;
    }
    if (this.dg?.result) return;
    const D = st.dungeon, c = this.dg.counts;
    P.querySelector('[data-dg-en]').textContent = D.energy;
    P.querySelector('[data-dg-entime]').textContent = D.energy < DUNGEON.energyMax ? `+1 em ${mmss(DUNGEON.energyEvery - (D.acc ?? 0))}` : 'cheia';
    for (const t of MILITARY) { const o = P.querySelector(`[data-dgn="${t}"]`); if (o) o.textContent = c[t] ?? 0; }
    const n = st.marchTroops(c);
    P.querySelector('[data-dg-sum]').innerHTML = `Time: herói + <b>${n}/${DUNGEON.team}</b> tropas`;
    const why = st.dungeonCheck(c);
    P.querySelector('[data-dgo]').classList.toggle('is-off', !!why);
    P.querySelector('[data-dg-why]').textContent = why;
  }
  onSiteClick(el) {
    const st = this.g.state;
    if (el.closest('[data-hcycle]')) {   // escolhe outro herói da coleção
      const ids = st.heroes.map(h => h.id), i = ids.indexOf(st.hero.id);
      st.heroSel = ids[(i + 1) % ids.length]; this.fillSite(); return;
    }
    const sb = el.closest('[data-sanct]');
    if (sb) { const why = st.sanctStart(+sb.dataset.sanct); this.notice(why || 'O herói começou a treinar no Santuário 🌙', why ? 'red' : 'gold'); return; }
    if (el.closest('[data-sanctstop]')) { st.sanctStop(); this.notice('Treino interrompido: o herói voltou para a vila', 'gold'); return; }
    const ds = el.closest('[data-dstep]');
    if (ds) {
      const [t, d] = ds.dataset.dstep.split(':'), c = this.dg.counts, v = (c[t] ?? 0) + +d;
      if (v >= 0 && v <= st.army[t] && (+d < 0 || st.marchTroops(c) < DUNGEON.team)) c[t] = v;
      this.refreshSite(); return;
    }
    if (el.closest('[data-dgo]')) {
      const r = st.runDungeon(this.dg.counts);
      if (r.why) { this.notice(r.why, 'red'); return; }
      this.g.doneSfx?.play();
      this.dg.result = r; this.fillSite(); return;
    }
    if (el.closest('[data-dback]')) { this.dg = { counts: { hero: 1 }, result: null }; this.fillSite(); }
  }
  /** popup do Santuário / Masmorra no mundo */
  showSiteTip(s) {
    const st = this.g.state, key = 'site:' + s.id + ':' + (st.sanct ? Math.ceil(st.sanct.end - st.now) : 0) + ':' + st.dungeon.energy + ':' + st.hero.lv;
    if (this.tipId !== key) {
      this.tipId = key;
      this.skillTip.innerHTML = s.id === 'sanctuary'
        ? `<div class="stip__head"><span class="stip__thumb"><img src="${packUrl('Buildings/Purple Buildings/Monastery.png')}" alt=""></span>
            <div><b>Santuário das Mil Luas</b><small>${st.sanct ? 'Treinando · ' + mmss(st.sanct.end - st.now) : 'Treino do herói'}</small></div></div>
          <p class="stip__desc">O herói treina sozinho e ganha XP por segundo, mesmo com o jogo fechado. Pague com cristais por bloco de tempo.</p>
          <div class="stip__need"><span class="ok">Herói Nv ${st.hero.lv} / ${st.heroCap()}</span><span class="ok">+${num(st.sanctRate())} XP/s</span></div>
          <p class="stip__go">👆 Clique no Santuário para abrir</p>`
        : `<div class="stip__head"><span class="stip__thumb"><img src="assets/buildings/masmorra.png" alt=""></span>
            <div><b>Masmorra Abissal</b><small>⚡ ${st.dungeon.energy}/${DUNGEON.energyMax} · recorde: andar ${st.dungeon.best ?? 0}</small></div></div>
          <p class="stip__desc">Herói + até ${DUNGEON.team} tropas descem andar por andar em batalhas automáticas. Drops raros para a Forja Mítica e a Ascensão.</p>
          <div class="stip__loot"><span class="k">Recompensas</span><div class="rtiles">${rewardTiles({ crystal: 'todo', bone: 'todo', star: '5º', abyss: '10º' })}</div></div>
          <p class="stip__go">👆 Clique na Masmorra para montar a expedição</p>`;
    }
    const cam = this.g.cams.world, cv = document.querySelector('#game').getBoundingClientRect(), b = s.b;
    const a = cam.toScreen(b.x - s.fw * 32, b.y - b.baseY + 20), c = cam.toScreen(b.x + s.fw * 32, b.y);
    this.placeTip({ left: a.x + cv.left, top: a.y + cv.top, right: c.x + cv.left, bottom: c.y + cv.top, width: c.x - a.x, height: c.y - a.y });
  }
  /** dica do controle RTS (aparece no Mundo quando há tropas em marcha) */
  rtsHint() {
    const el = $('#rtsHint'), W = this.g.world; if (!el || !W) return;
    if (!RTS_ENABLED) { if (el.dataset.t) { el.dataset.t = ''; el.classList.remove('show'); } return; }
    const inW = this.g.mode === 'world', n = inW ? [...W.sel].filter(u => u.alive).length : 0;
    const any = inW && W.units.some(u => W.selectable(u));
    const txt = n ? `🎯 <b>${n}</b> tropa${n > 1 ? 's' : ''} selecionada${n > 1 ? 's' : ''} · <b>botão direito</b>: mover / atacar · <b>T</b>: todas · <b>Esc</b>: soltar`
      : any ? '🖱 Arraste para selecionar tropas · <b>T</b>: todas · arraste com o <b>botão direito</b> (ou WASD) para mover o mapa' : '';
    if (el.dataset.t !== txt) { el.dataset.t = txt; el.innerHTML = txt; el.classList.toggle('show', !!txt); }
  }
  /* ---------------- painel inferior (prédio ou acampamento) ---------------- */
  openBuilding(e) { this.tavernResult = null; this.panelKey = 'b' + e.rec.id + ':' + e.rec.level + ':' + !!e.rec.build; this.sel = { kind: 'b', e }; this.fillBuilding(); }
  openMine(c) { this.panelKey = 'm' + c.slot; this.sel = { kind: 'm', c }; this.fillMine(); }
  openCamp(c) { this.panelKey = 'c' + c.slot; this.sel = { kind: 'c', c }; this.fillCamp(); }
  closePanel() { this.sel = null; this.panelKey = null; this.hide('#panelModal'); }
  /** janela da Ferraria aberta e forjando algo agora (liga o som do ferreiro) */
  forgeOpen() {
    const s = this.sel, r = s?.kind === 'b' ? s.e?.rec : null;
    return !!(r?.craft && BUILDINGS[r.type]?.forge && document.querySelector('#panelModal')?.classList.contains('show'));
  }

  fillBuilding() {
    const { e } = this.sel, r = e.rec, d = BUILDINGS[r.type], st = this.g.state, lv = Math.max(1, r.level);
    // atributos do nível atual ──► próximo nível
    const cur = levelInfo(r.type, lv), nx = r.level > 0 && r.level < maxLvOf(r.type) ? levelInfo(r.type, lv + 1) : null;
    let stats = cur.map(([k, v], i) => `<div class="lvrow"><span class="k">${k}</span><b>${v}</b>${nx ? (nx[i][1] !== v ? `<i>──►</i><b class="up">${nx[i][1]}</b>` : '<i></i><b class="same">—</b>') : ''}</div>`).join('');
    if (stats) stats = `<div class="lvtab">${nx ? `<div class="lvrow lvrow--head"><span></span><small>Nv ${lv}</small><i></i><small>Nv ${lv + 1}</small></div>` : ''}${stats}</div>`;
    if (d.trains && st.castleLevel < lv) stats += `<p class="pnl__note">Tropas limitadas ao Nv ${st.castleLevel} pelo Castelo</p>`;
    // Ferraria: receitas em cartões · Mercado: compra de ferro (botões ×1, ×5, ×10...)
    const qty = (attr, id, list) => list.map(n => `<button class="sbtn craft__btn" data-${attr}="${id}:${n}">×${n}</button>`).join('');
    const card = (ic, name, cost, out, note, btns) => `
        <div class="rcard">
          <img class="rcard__ic" src="${resIcon(ic)}" alt="">
          <b class="rcard__name">${name}</b>
          <span class="rcard__in">${costHtml(cost, st)}<i>→</i><span class="cost"><img src="${resIcon(out)}" alt="${RES_NAME[out]}">1</span></span>
          <small class="rcard__t">${note}</small>
          <span class="rcard__btns">${btns}</span>
        </div>`;
    const craft = d.forge && r.level > 0 ? `
      <div class="fg-now">
        <span class="fg-now__anvil"><img src="${QIC('anvil')}" alt=""><i class="fg-hammer">🔨</i><i class="fg-spark s1"></i><i class="fg-spark s2"></i><i class="fg-spark s3"></i></span>
        <div class="fg-now__info"><b data-fgname>Oficina parada</b><small data-fgleft>escolha o que produzir abaixo</small><div class="fg-now__bar"><i data-fgbar></i><em data-fgpct></em></div></div>
        <div class="queue queue--craft" data-craftq></div>
      </div>
      <div class="fg-grid">${Object.entries(RECIPES).map(([id, rc]) => `
        <div class="fgc fgc--${id}">
          <span class="fgc__medal" title="Você tem"><img src="${resIcon(rc.out)}" alt=""><b data-fgstock="${rc.out}">${fmt(st.res[rc.out] ?? 0)}</b></span>
          <div class="fgc__head"><b>${rc.name}</b><small>${rc.desc ?? ''}</small></div>
          <span class="fgc__t" title="Tempo por unidade"><img src="${UIC('hourglass')}" alt="">${num(st.craftTime(id))}s</span>
          <div class="fgc__recipe">${Object.entries(recipeCost(id, r.level, 1)).map(([k, v]) => `<span class="fgi${(st.res[k] ?? 0) < v ? ' is-short' : ''}" data-fgneed="${k}:${v}" title="${RES_NAME[k]}: precisa ${v}, você tem ${fmt(st.res[k] ?? 0)}"><img src="${resIcon(k)}" alt=""><b>${v}</b><small>${fmt(st.res[k] ?? 0)}</small></span>`).join('<i class="fgc__plus">+</i>')}
            <i class="fgc__arrow">➜</i><span class="fgi fgi--out" title="${RES_NAME[rc.out]}"><img src="${resIcon(rc.out)}" alt=""><b>1</b><small>${RES_NAME[rc.out]}</small></span></div>
          <div class="fgc__foot"><small class="fgc__can" data-fgcan="${id}"></small>
          <div class="fgc__btns">${[1, 5, 10].map(n => `<button class="sbtn craft__btn" data-craft="${id}:${n}">×${n}</button>`).join('')}<button class="sbtn craft__btn fgc__max" data-craft="${id}:max">Máx</button></div></div>
        </div>`).join('')}</div>` : '';
    const gearCard = (id, g, at) => { const have = st.items.includes(id), who = st.heroes.find(h => Object.values(h.gear).includes(id)),
        mine = st.heroes.length && st.hero.gear[g.slot] === id, hn = st.heroes.length ? heroShort(st.hero.def) : '';
      const btns = !have ? `<button class="sbtn craft__btn" data-forgegear="${id}:${at}">Forjar</button>`
        : `<span class="rcard__have">✓ ${who ? `Com ${heroShort(who.def)}` : 'Na bolsa'}</span>${st.heroes.length ? `<button class="sbtn craft__btn${mine ? ' is-red' : ''}" data-gearequip="${id}">${mine ? 'Tirar' : `Vestir em ${hn}`}</button>` : ''}`;
      return `
        <div class="rcard rcard--gear${have ? ' is-have' : ''}${at === 'mythic' ? ' rcard--myth' : ''}" data-gneed="${id}">
          <img class="rcard__ic rcard__ic--gear" src="${gearIcon(id)}" alt="">
          <b class="rcard__name">${g.name}</b>
          <small class="rcard__t">${gearText(g)}</small>
          <span class="rcard__in">${costHtml(st.gearCost(id), st)}</span>
          <span class="rcard__btns">${btns}</span>
        </div>`; };
    const gearCards = at => `<p class="pnl__note fg-note">${at === 'mythic' ? 'Relíquias caras que mudam uma habilidade do herói. Precisam dos drops raros da Masmorra.' : 'Equipamento dos heróis, feito com materiais dos covis de monstros. Depois de forjado, vista aqui no herói escolhido ou troque na janela dos Heróis.'}</p>`
      + Object.entries(GEAR_SLOTS).filter(([slot]) => Object.values(GEAR).some(g => g.at === at && g.slot === slot)).map(([slot, [, nm, sic]]) => `
      <h4 class="pnl__sub pnl__sub--ic"><img src="${UIC(sic)}" alt="">${nm}</h4><div class="rgrid">${Object.entries(GEAR).filter(([, g]) => g.at === at && g.slot === slot).map(([id, g]) => gearCard(id, g, at)).join('')}</div>`).join('');
    const tavern = d.tavern && r.level > 0 ? this.tavernHtml() : '';
    // lateral fixa com todos os materiais de forja: o que você tem (apagado = nenhum) · passar o mouse num item marca o que ele pede
    const MAT_GROUPS = [['Básicos', ['gold', 'wood']], ['Da Ferraria', ['plank', 'iron', 'steel', 'crystal', 'arcane']], ['Covis de monstros', ['bone', 'hide', 'shadow', 'shell', 'horn']], ['Masmorra · raros', ['star', 'abyss']]];
    const matSide = () => `<aside class="fg-side"><h4><img src="${UIC('backpack')}" alt="">Seus materiais</h4>${MAT_GROUPS.map(([t, ks]) => `<small class="fg-side__t">${t}</small>
      <div class="fg-side__list">${ks.map(k => `<span class="fg-mat${(st.res[k] ?? 0) > 0 ? '' : ' is-zero'}" data-fgmat="${k}" title="${RES_NAME[k]}"><img src="${resIcon(k)}" alt=""><em>${RES_NAME[k]}</em><b>${fmt(st.res[k] ?? 0)}</b></span>`).join('')}</div>`).join('')}</aside>`;
    const withSide = html => `<div class="fg-gearwrap"><div class="fg-gearmain">${html}</div>${matSide()}</div>`;
    const gearTab = r.level > 0 && d.forge ? withSide(gearCards('forge')) : '';   // Ferraria: aba própria
    const gear = r.level > 0 && d.mythic ? withSide(gearCards('mythic')) : '';
    const market = d.market && r.level > 0 ? `
      <div class="rgrid rgrid--one">${card('iron', 'Comprar ferro', { gold: IRON_PRICE[r.level - 1] }, 'iron', 'Usado na Ferraria para forjar aço', qty('buy', 'iron', [1, 5, 10, 25]))}</div>` : '';
    // tropa que exige outro prédio (ex.: Cavaleiro de Aço só depois da Ferraria)
    const lockOf = t => UNITS[t].needs && !st.buildings.some(b => b.type === UNITS[t].needs && b.level > 0) ? `Construa a ${BUILDINGS[UNITS[t].needs].name}` : '';
    const train = d.trains && r.level > 0 ? `
      <div class="train">${d.trains.map(t => { const lock = lockOf(t); return `
        <button class="tcard tcard--row${lock ? ' is-locked' : ''}" data-train="${t}">
          <span class="tcard__pt">${this.portrait(PLAYER, t, 64, 'pt', true)}</span>
          <span class="tcard__main">
            <b>${UNITS[t].label} <i class="tcard__lv">Nv ${st.unitLevel[t]}</i></b>
            ${statsHtml(unitStats(t, st.unitLevel[t], st.bonus()), 'ustats tcard__stats')}
            ${lock ? `<span class="tcard__lock">🔒 ${lock}</span>` : ''}
          </span>
          <span class="tcard__side">
            <span class="tcard__cost">${costHtml(UNITS[t].cost, st)}</span>
            <small><img src="${UIC('hourglass')}" alt="">${num(trainTimeOf(r))}s · ocupa ${UNITS[t].house}</small>
          </span>
        </button>`; }).join('')}
      </div>

      <div class="pnl__note" data-train-why></div>
      <div class="queue" data-queue></div>` : '';
    // abas: o trabalho do prédio primeiro (Oficina / Mercado / Treinar) e a melhoria separada
    const work = craft || market || train || gear || tavern;
    const workTab = d.forge ? ['🔨', 'Oficina'] : d.market ? ['⚖', 'Mercado'] : d.mythic ? ['✨', 'Forja'] : d.tavern ? ['🍺', 'Recrutar'] : ['⚔', 'Treinar'];
    const tab = work ? (this.pnlTab?.[r.type] ?? 'work') : 'up';
    const upgrade = `${stats}
      ${d.produces ? `<div class="store"><div class="bar bar--sm"><i data-store style="--k:0"></i></div><small data-store-txt></small></div>` : ''}
      <div class="pnl__actions">
        ${d.produces ? `<button class="btn-act btn-act--green" data-collect><span class="btn-act__ic"><img src="${resIcon(d.produces)}" alt=""></span>
          <span class="btn-act__txt"><b>Coletar</b><small data-collect-n></small></span></button>` : ''}
        <button class="btn-act" data-upgrade><span class="btn-act__ic"><img src="${UIC('star_wing')}" alt=""></span><span class="btn-act__txt" data-up-label></span></button>
      </div>
      <div class="pnl__note" data-up-why></div>`;
    $('#panel').innerHTML = `
      <div class="pnl__head">
        <span class="pnl__img"><img src="${thumb(r.type)}" alt=""></span>
        <div class="pnl__title"><b>${d.name}</b><span class="lv">Nível ${r.level || '—'}</span></div>
        <button class="pnl__x" data-close-panel title="Fechar"><img src="${ICON(9)}" alt="Fechar"></button>
      </div>
      <p class="pnl__desc">${d.desc}</p>
      ${work ? `<div class="ptabs" role="tablist">
        <button class="ptab${tab === 'work' ? ' is-on' : ''}" data-ptab="work" role="tab"><span>${workTab[0]}</span>${workTab[1]}</button>
        ${gearTab ? `<button class="ptab${tab === 'gear' ? ' is-on' : ''}" data-ptab="gear" role="tab"><span>🛡</span>Equipamento</button>` : ''}
        <button class="ptab${tab === 'up' ? ' is-on' : ''}" data-ptab="up" role="tab"><span>⬆</span>Melhorar<small>${r.level >= maxLvOf(r.type) ? 'nível máximo' : `Nv ${r.level} → ${r.level + 1}`}</small></button>
      </div>` : ''}
      <div class="ppage${tab === 'up' ? ' is-on' : ''}" data-ppage="up">${upgrade}</div>
      ${work ? `<div class="ppage${tab === 'work' ? ' is-on' : ''}" data-ppage="work">${tavern}${craft}${gear}${market}${train}</div>` : ''}
      ${gearTab ? `<div class="ppage${tab === 'gear' ? ' is-on' : ''}" data-ppage="gear">${gearTab}</div>` : ''}`;
    this.collectPortraits($('#panel'));
    // passar o mouse num equipamento marca na lateral os materiais que ele pede (vermelho = falta)
    $('#panel').querySelectorAll('[data-gneed]').forEach(card => {
      const mark = on => { const need = on ? st.gearCost(card.dataset.gneed) : null;
        $('#panel').querySelectorAll('[data-fgmat]').forEach(m => { const k = m.dataset.fgmat, v = need?.[k]; m.classList.toggle('is-need', !!v); m.classList.toggle('is-short', !!v && (st.res[k] ?? 0) < v); }); };
      card.onpointerenter = () => mark(true); card.onpointerleave = () => mark(false);
    });
    this.show('#panelModal');
    this.refreshPanel();
  }

  /** sua torre no mundo: situação do território e guarnição */
  fillMine() {
    const { c } = this.sel, st = this.g.state, W = this.g.world, a = W.areas[c.region];
    const n = a.towers.length, have = W.areaOwned(a), need = W.areaNeed(a), ctl = W.areaControlled(a);
    $('#panel').innerHTML = `
      <div class="pnl__head">
        <span class="pnl__img"><img src="${packUrl('Buildings/Blue Buildings/Tower.png')}" alt=""></span>
        <div class="pnl__title"><b>Torre de Controle</b><span class="lv"><img class="uic" src="${badgeUrl(a)}" alt=""> ${a.name} · Nv ${c.level}</span></div>
        <button class="pnl__x" data-close-panel title="Fechar"><img src="${ICON(9)}" alt="Fechar"></button>
      </div>
      <p class="pnl__desc">Esta torre é sua e conta para o controle de <b>${a.name}</b>. Os inimigos podem tentar retomá-la: deixe uma guarnição.</p>
      <div class="lvtab">
        <div class="lvrow"><span class="k">Torres suas na área</span><b>${have}/${n}</b><i></i><b>${ctl ? '✓ dominada' : `faltam ${need - have}`}</b></div>
        <div class="lvrow"><span class="k">Renda da área</span><b>${costHtml(W.areaPay(a))}</b><i></i><b>${ctl ? `a cada ${Math.round(AREA.cycle / 60)} min` : 'só dominando'}</b></div>
        <div class="lvrow"><span class="k">Áreas dominadas</span><b data-mine-total></b><i></i><b></b></div>
      </div>
      <h4 class="pnl__sub">Guarnição <small>tropas vigiando · não ocupam vaga no exército · máx. ${RAID.garrisonMax}</small></h4>
      <div class="guards" data-garrison></div>
      <div class="pnl__actions">
        <button class="btn-act" data-gsend><span class="btn-act__ic"><img src="${UIC('shield_round')}" alt=""></span><span class="btn-act__txt"><b>Enviar tropas</b><small>para vigiar a torre</small></span></button>
        <button class="btn-act" data-gback><span class="btn-act__ic"><img src="${UIC('boot')}" alt=""></span><span class="btn-act__txt"><b>Trazer de volta</b><small>voltam para a vila</small></span></button>
      </div>
      <p class="pnl__note" data-raid-note></p>`;
    this.show('#panelModal');
    this.refreshPanel();
  }

  fillCamp() {
    const { c } = this.sel, info = this.g.world.campInfo(c), col = COLORS[c.color];
    const W = this.g.world, guards = Object.entries(W.campGuardCounts(c)).map(([t, n]) => `<span class="gchip">${this.portrait(W.campColor(c), t, 44, 'pt', true)}<b>×${n}</b></span>`).join('');
    $('#panel').innerHTML = `
      <div class="pnl__head">
        <span class="pnl__img"><img src="${campImgUrl(c)}" alt=""></span>
        <div class="pnl__title"><b>${campName(c)}</b><span class="lv">${c.def.boss ? `👑 Chefe do mapa · recomendado ⚔ ${BOSS.power.toLocaleString("pt-BR")}+` : `Nível ${c.level} · tropas Nv ${c.def.ulv}`}</span></div>
        <button class="pnl__x" data-close-panel title="Fechar"><img src="${ICON(9)}" alt="Fechar"></button>
      </div>
      <div class="guards">${guards}</div>
      <div class="pnl__stats"><span>Saque:</span>${costHtml(info.loot)}<span class="cost cost--gem"><i class="gem"></i>${c.def.gems ?? GEM_DROP[c.level]} gema${(c.def.gems ?? GEM_DROP[c.level]) > 1 ? 's' : ''}</span></div>
      <div class="pnl__actions">
        <button class="btn-act btn-act--red" data-attack><span class="btn-act__ic"><img src="${UIC('swords')}" alt=""></span><span class="btn-act__txt"><b>Atacar</b><small>escolher tropas</small></span></button>
      </div>
      <div class="pnl__note" data-camp-note></div>`;
    this.collectPortraits($('#panel'));
    this.show('#panelModal');
    this.refreshPanel();
  }

  onPanelClick(ev) {
    const st = this.g.state, el = ev.target;
    if (el.closest('[data-close-panel]')) { this.g.deselect(); return; }
    if (!this.sel) return;
    if (this.sel.kind === 's') { this.onSiteClick(el); return; }
    if (this.sel.kind === 'b') {
      const b = this.sel.e.rec;
      const rc = el.closest('[data-recruit]');
      if (rc) {
        const [n, f] = rc.dataset.recruit.split(':'), r = st.recruit(+n, f === 'free');
        if (r.why) { this.notice(r.why, 'red'); return; }
        this.g.doneSfx?.play();
        const novos = r.out.filter(o => !o.dup);
        this.notice(novos.length ? `Novo herói: ${novos.map(o => HEROES[o.def].name).join(', ')}!` : 'Só repetidos: viraram fragmentos', 'gold', 4000);
        this.tavernResult = r.out; this.fillBuilding(); return;
      }
      const fm = el.closest('[data-form]');
      if (fm) { const why = st.formHero(fm.dataset.form); if (why) this.notice(why, 'red'); else { this.g.doneSfx?.play(); this.notice(`${HEROES[fm.dataset.form].name} entrou para a coleção!`, 'gold'); this.fillBuilding(); } return; }
      const ge = el.closest('[data-gearequip]');
      if (ge) {
        const id = ge.dataset.gearequip, on = st.hero.gear[GEAR[id].slot] === id; st.equip(id); st.save?.();
        this.notice(on ? `${GEAR[id].name} voltou para a bolsa` : `${heroShort(st.hero.def)} vestiu ${GEAR[id].name}`, 'gold'); this.fillBuilding(); return;
      }
      const fg = el.closest('[data-forgegear]');
      if (fg) {
        const [id, at] = fg.dataset.forgegear.split(':'), why = st.forgeGear(id, at);
        if (why) this.notice(why, 'red'); else { this.g.doneSfx?.play(); this.notice(`${GEAR[id].name} forjado!${st.heroes.length && Object.values(st.hero.gear).includes(id) ? ` ${heroShort(st.hero.def)} já está usando` : ' Está na bolsa'}`, 'gold'); this.fillBuilding(); }
        return;
      }
      if (el.closest('[data-openhero]')) { this.openHero(); return; }
      const pt = el.closest('[data-ptab]');   // abas do painel: trabalho | melhorar (lembra a escolha por tipo de prédio)
      if (pt) {
        (this.pnlTab ??= {})[b.type] = pt.dataset.ptab; this.hideSkillTip();
        $('#panel').querySelectorAll('[data-ptab]').forEach(x => x.classList.toggle('is-on', x === pt));
        $('#panel').querySelectorAll('[data-ppage]').forEach(x => x.classList.toggle('is-on', x.dataset.ppage === pt.dataset.ptab));
        return;
      }
      if (el.closest('[data-collect]')) { if (!st.collect(b)) this.notice('Nada para coletar ainda', 'red'); }
      if (el.closest('[data-upgrade]')) {
        const why = st.upgrade(b);
        if (why) this.notice(why, 'red'); else { this.notice(`${BUILDINGS[b.type].name}: construtor a caminho da obra`, 'gold'); this.hideSkillTip(); }
      }
      const t = el.closest('[data-train]');
      if (t) { const why = st.train(b, t.dataset.train); if (why) this.notice(why, 'red'); }
      const q = el.closest('[data-cancel]');
      if (q) st.cancelTrain(b, +q.dataset.cancel);
      const cr = el.closest('[data-craft]'), by = el.closest('[data-buy]');
      if (cr) {
        const [id, k] = cr.dataset.craft.split(':'), n = k === 'max' ? this.craftMax(b, id) : +k, why = n ? st.craft(b, id, n) : 'Nada a fazer: falta material ou a fila está cheia';
        if (why) this.notice(why, 'red'); else this.notice(`${n}× ${RES_NAME[RECIPES[id].out]} na fila da oficina (${RECIPES[id].time}s cada)`, 'gold');
      }
      if (by) {
        const n = +by.dataset.buy.split(':')[1], why = st.buyIron(b, n);
        if (why) this.notice(why, 'red');
        else { this.g.coinSfx?.play(); const rc = by.getBoundingClientRect(); this.flyRes('iron', n * 10, rc.left + rc.width / 2, rc.top); this.notice(`+${n} ${RES_NAME.iron}`, 'gold'); }
      }
      const cc = el.closest('[data-cancelcraft]');
      if (cc) st.cancelCraft(b, +cc.dataset.cancelcraft);
    } else if (this.sel.kind === 'm') {
      if (el.closest('[data-gsend]')) this.openMarch(this.sel.c, 'garrison');
      if (el.closest('[data-gback]')) {
        const why = this.g.world.recallGarrison(this.sel.c);
        if (why) this.notice(why, 'red'); else this.notice('Guarnição voltando para a vila', 'gold');
      }
    } else if (el.closest('[data-attack]')) this.openMarch(this.sel.c);
  }

  /** atualiza só as partes que mudam (barras, tempos, botões) */
  refreshPanel() {
    const s = this.sel, st = this.g.state, P = $('#panel');
    if (!s) return;
    if (s.kind === 's') { this.refreshSite(); return; }
    if (s.kind === 'b') {
      const r = s.e.rec, d = BUILDINGS[r.type];
      const key = 'b' + r.id + ':' + r.level + ':' + !!r.build;
      if (key !== this.panelKey) { this.panelKey = key; this.fillBuilding(); return; }
      if (d.produces && r.level > 0) {
        const cap = d.cap[r.level - 1];
        P.querySelector('[data-store]').style.setProperty('--k', r.stored / cap);
        P.querySelector('[data-store-txt]').textContent = `${Math.floor(r.stored)} / ${cap} acumulado`;
        P.querySelector('[data-collect-n]').textContent = Math.floor(r.stored) ? '+' + Math.floor(r.stored) : 'vazio';
        P.querySelector('[data-collect]').classList.toggle('is-off', r.stored < 1);
      }
      const up = P.querySelector('[data-upgrade]'), why = st.upgradeCheck(r);
      if (r.build) {
        up.classList.add('is-off');
        up.querySelector('[data-up-label]').innerHTML = r.build.wait ? '<b>Construtor a caminho…</b><small>a obra começa quando ele chegar</small>'
          : `<b>Em obra…</b><small>${Math.max(0, Math.ceil(r.build.end - st.now))}s restantes</small>`;
        up.dataset.html = '';
        P.querySelector('[data-up-why]').textContent = '';
      } else if (r.level >= maxLvOf(r.type)) {
        up.hidden = true; P.querySelector('[data-up-why]').textContent = 'Nível máximo';
      } else {
        up.classList.toggle('is-off', !!why);
        const html = `<b>Melhorar → Nv ${r.level + 1}</b><small>${costHtml(d.cost[r.level], st)}<span class="t">⏱ ${buildTimeOf(r.type)}s</span></small>`;
        if (up.dataset.html !== html) { up.querySelector('[data-up-label]').innerHTML = html; up.dataset.html = html; }
        P.querySelector('[data-up-why]').textContent = why;
      }
      P.querySelectorAll('[data-craft]').forEach(btn => { const [id, n] = btn.dataset.craft.split(':'); btn.classList.toggle('is-off', n === 'max' ? !this.craftMax(r, id) : !!st.craftCheck(r, id, +n)); });
      if (d.forge) this.refreshForge(r, P);
      if (d.tavern) this.refreshTavern(P);
      P.querySelectorAll('[data-fgmat]').forEach(e => { const n = st.res[e.dataset.fgmat] ?? 0; setText(e.querySelector('b'), fmt(n)); e.classList.toggle('is-zero', !n); });
      P.querySelectorAll('[data-forgegear]').forEach(btn => { const [id, at] = btn.dataset.forgegear.split(':'); btn.classList.toggle('is-off', !!st.forgeCheck(id, at)); });
      P.querySelectorAll('[data-buy]').forEach(btn => { const n = +btn.dataset.buy.split(':')[1]; btn.classList.toggle('is-off', !!st.buyCheck(r, n)); });
      // fila da oficina: o primeiro com barra de progresso, os outros cancelam (devolvem o material)
      const cq = P.querySelector('[data-craftq]');
      if (cq) {
        const items = [...(r.craft ? [r.craft.id] : []), ...r.craftQ], ck = items.join(',');
        if (cq.dataset.k !== ck) {
          cq.dataset.k = ck;
          cq.innerHTML = items.length
            ? items.slice(0, 14).map((id, i) => `<span class="qchip qchip--res${i === 0 && r.craft ? ' is-on' : ''}" ${i > 0 || !r.craft ? `data-cancelcraft="${r.craft ? i - 1 : i}" title="Cancelar (devolve o material)"` : ''}>
                <img src="${resIcon(RECIPES[id].out)}" alt="">${i === 0 && r.craft ? '<i class="qbar"><i></i></i>' : '<em>✕</em>'}</span>`).join('')
              + `<small class="qinfo">Oficina ${items.length}/${st.craftQueueMax(r)}${items.length > 14 ? ` (+${items.length - 14})` : ''}</small>`
            : '';   // parada: o cabeçalho já avisa (antes repetia o texto colado na moldura)
        }
        if (r.craft) {
          cq.querySelector('.qbar > i')?.style.setProperty('width', Math.min(100, (st.now - r.craft.start) / (r.craft.end - r.craft.start) * 100) + '%');
          const left = Math.max(0, Math.ceil(r.craft.end - st.now));
          const lab = cq.querySelector('.qinfo'); if (lab) lab.dataset.left = `${left}s`;
        }
      }

      const q = P.querySelector('[data-queue]');
      if (q) {
        const items = [...(r.train ? [r.train.type] : []), ...r.queue];
        const qk = items.join(',');
        if (q.dataset.k !== qk) {
          q.dataset.k = qk;
          q.innerHTML = items.length
            ? items.map((t, i) => `<span class="qchip${i === 0 && r.train ? ' is-on' : ''}" ${i > 0 || !r.train ? `data-cancel="${r.train ? i - 1 : i}" title="Cancelar (reembolsa)"` : ''}>
                ${this.portrait(PLAYER, t, 40)}${i === 0 && r.train ? '<i class="qbar"><i></i></i>' : '<em>✕</em>'}</span>`).join('')
              + `<small class="qinfo">Exército ${st.armyUsed()}/${st.capacity()}</small>`
            : `<small class="qinfo">Fila vazia · Exército ${st.armyUsed()}/${st.capacity()}</small>`;
          this.collectPortraits(q);
        }
        if (r.train) q.querySelector('.qbar > i')?.style.setProperty('width', Math.min(100, (st.now - r.train.start) / (r.train.end - r.train.start) * 100) + '%');
        const whys = [...P.querySelectorAll('[data-train]')].map(b => { const w = st.trainCheck(r, b.dataset.train); b.classList.toggle('is-off', !!w); return w; });
        P.querySelector('[data-train-why]').textContent = whys.every(Boolean) ? whys[0] : '';
      }
    } else if (s.kind === 'm') {
      const mk = 'm' + s.c.slot + ':' + this.g.world.isOwnedTower(s.c);   // torre perdida com o painel aberto: fecha
      if (!this.g.world.isOwnedTower(s.c)) { this.closePanel(); return; }
      if (mk !== this.panelKey) { this.panelKey = mk; this.fillMine(); return; }
      P.querySelector('[data-mine-total]').textContent = `${Object.keys(st.areaCtl).length} de ${this.g.world.areas.length}`;
      // guarnição: retratos com a quantidade de cada tropa + situação da torre
      const gEl = P.querySelector('[data-garrison]');
      if (gEl) {
        const g = st.garrison[s.c.slot] ?? {}, gk = JSON.stringify(g);
        if (gEl.dataset.k !== gk) {
          gEl.dataset.k = gk;
          const list = Object.entries(g).filter(([, n]) => n > 0);
          gEl.innerHTML = list.length ? list.map(([t, n]) => `<span class="gchip">${this.portrait(PLAYER, t, 44)}<b>×${n}</b></span>`).join('')
            : '<small class="qinfo">Ninguém vigiando. Sem guarnição, um contra-ataque pode derrubar a torre.</small>';
          this.collectPortraits(gEl);
        }
        const used = st.garrisonOf(s.c.slot), raid = this.g.world.raidOn(s.c), h = s.c.tower;
        P.querySelector('[data-gsend]').classList.toggle('is-off', used >= RAID.garrisonMax || st.armyHome() === 0);
        P.querySelector('[data-gback]').classList.toggle('is-off', !used || !!raid);
        const rn = P.querySelector('[data-raid-note]');
        rn.classList.toggle('is-bad', !!raid);
        rn.textContent = raid ? `⚔ Sob ataque! Vida da torre ${Math.round(h.hp / h.maxHp * 100)}% · ${raid.units.filter(u => u.alive).length} inimigos`
          : `Vida da torre ${h ? Math.round(h.hp / h.maxHp * 100) : 0}% · guarnição ${used}/${RAID.garrisonMax}`;
      }

    } else {
      const info = this.g.world.campInfo(s.c), note = P.querySelector('[data-camp-note]'), btn = P.querySelector('[data-attack]');
      const off = info.dead || info.attacking || st.armyHome() === 0;
      btn.classList.toggle('is-off', off);
      note.textContent = s.c.kind === 'boss' ? (info.dead ? `O chefe volta em ${Math.floor(info.respawn / 60)}:${String(info.respawn % 60).padStart(2, '0')}` : info.attacking ? 'Suas tropas estão a caminho' : `Vida do chefe ${info.bossHp.toLocaleString('pt-BR')} / ${info.bossMax.toLocaleString('pt-BR')} · força ⚔ ${info.bossPower.toLocaleString('pt-BR')}`) : info.dead ? `Em ruínas — volta em ${info.respawn}s` : info.attacking ? 'Suas tropas estão a caminho' : st.armyHome() === 0 ? 'Sem tropas na vila: treine no Quartel' : `Vida do acampamento ${Math.round(info.hp * 100)}%`;
    }
  }

  /* ---------------- marcha ---------------- */
  /** escolha de tropas: mode 'attack' (marcha contra acampamento) ou 'garrison' (vigiar uma torre).
      Ataque: o herói lidera (se puder) e a Liderança dele limita quantas tropas vão. */
  openMarch(c, mode = 'attack') {
    this.marchCamp = c; this.marchMode = mode;
    const st = this.g.state, guard = mode === 'garrison';
    this.marchCounts = Object.fromEntries(MILITARY.map(t => [t, 0]));
    this.marchHeroId = null;
    if (!guard) {   // ataque: herói + o exército até encher a Liderança · guarnição: começa vazio
      const H0 = st.heroReady(st.hero) ? st.hero : st.readyHeroes()[0];
      this.marchHeroId = H0?.id ?? null;
      if (H0) this.marchCounts.hero = 1;
      let room = st.marchCap(this.marchCounts, H0);
      for (const t of MILITARY) if (t !== 'hero') { const n = Math.min(st.army[t], room); this.marchCounts[t] = n; room -= n; }
    }
    $('#marchTitle').textContent = guard ? `Guarnição da torre (Nv ${c.level})` : c.kind === 'boss' ? `Atacar o chefe: ${c.def.name}` : `Atacar acampamento Nv ${c.level}`;
    $('#march .sub').textContent = guard ? 'Estas tropas ficam vigiando a torre e defendem dos contra-ataques. Não ocupam vaga no exército.'
      : 'O herói comanda a marcha: a Liderança dele diz quantas tropas cabem. Sem herói, só um capitão comum.';
    $('#btnMarch').textContent = guard ? 'Enviar para a torre' : 'Marchar!';
    $('#btnMarch').classList.toggle('big--red', !guard);
    this.renderMarch();
    this.show('#march');
  }
  renderMarch() {
    const st = this.g.state, guard = this.marchMode === 'garrison', H = st.heroById(this.marchHeroId);
    $('#marchBody').innerHTML = MILITARY.map(t => {
      if (t === 'hero') {   // linha do herói: qual herói comanda (dá para trocar entre os que estão prontos)
        if (guard) return '';
        const n = st.readyHeroes().length;
        return `<div class="mrow mrow--hero${H ? '' : ' is-off'}" data-mrow="hero">
          ${H ? this.heroPortrait(H, 52) : this.portrait(PLAYER, 'hero', 52)}
          <b>${H ? HEROES[H.def].name : 'Nenhum herói pronto'} <small>${H ? `<span class="rar--${HEROES[H.def].rarity}">${RARITY[HEROES[H.def].rarity].name}</span> · ⭐ ${H.lv} · Liderança ${st.heroLead(H)}` : 'todos em marcha, treinando ou feridos'}</small>
            ${n > 1 ? `<button class="link" data-mhero>⇄ trocar herói (${n} prontos)</button>` : ''}</b>
          <span class="step"><button data-step="-1" data-t="hero">−</button><output data-n="hero">0</output><button data-step="1" data-t="hero">+</button></span>
          <button class="link" data-max="hero">máx ${H ? 1 : 0}</button>
        </div>`;
      }
      return `
      <div class="mrow${st.army[t] ? '' : ' is-off'}" data-mrow="${t}">
        ${this.portrait(PLAYER, t, 52)}
        <b>${UNITS[t].label} <small>Nv ${st.unitLevel[t]}</small>${statsHtml(unitStats(t, st.unitLevel[t], st.marchBonus(this.marchCounts, H ?? st.hero)), 'ustats ustats--sm')}</b>
        <span class="step"><button data-step="-1" data-t="${t}">−</button><output data-n="${t}">0</output><button data-step="1" data-t="${t}">+</button></span>
        <button class="link" data-max="${t}">máx ${st.army[t]}</button>
      </div>`;
    }).join('') + `<p class="power" id="marchLead"></p><p class="power" id="marchPower"></p>`;
    this.collectPortraits($('#marchBody'));
    this.updateMarch();
  }
  onMarchClick(e) {
    const st = this.g.state, s = e.target.closest('[data-step]'), m = e.target.closest('[data-max]');
    if (e.target.closest('[data-mhero]')) {   // trocar o herói que comanda
      const ids = st.readyHeroes().map(h => h.id), i = ids.indexOf(this.marchHeroId);
      this.marchHeroId = ids[(i + 1) % ids.length] ?? null;
      this.renderMarch(); return;
    }
    const H = st.heroById(this.marchHeroId) ?? st.hero;
    const top = t => t === 'hero' ? (this.marchHeroId && this.marchMode !== 'garrison' ? 1 : 0) : st.army[t];
    const room = t => this.marchMode === 'garrison' || t === 'hero' ? Infinity : st.marchCap(this.marchCounts, H) - st.marchTroops(this.marchCounts) + this.marchCounts[t];
    if (s) { const t = s.dataset.t; this.marchCounts[t] = Math.max(0, Math.min(top(t), room(t), this.marchCounts[t] + +s.dataset.step)); }
    if (m) { const t = m.dataset.max; this.marchCounts[t] = Math.max(0, Math.min(top(t), room(t))); }
    // tirou o herói: a marcha encolhe para a liderança de um capitão comum
    if (this.marchMode !== 'garrison') { let over = st.marchTroops(this.marchCounts) - st.marchCap(this.marchCounts, H);
      for (const t of [...MILITARY].reverse()) { if (over <= 0) break; if (t === 'hero') continue; const k = Math.min(over, this.marchCounts[t]); this.marchCounts[t] -= k; over -= k; } }
    this.updateMarch();
  }
  updateMarch() {
    const st = this.g.state, c = this.marchCamp;
    for (const t of MILITARY) { const o = $(`#marchBody [data-n="${t}"]`); if (o) o.textContent = this.marchCounts[t]; }
    const H = st.heroById(this.marchHeroId) ?? st.hero;
    const sel = MILITARY.reduce((s, t) => s + this.marchCounts[t], 0);
    if (this.marchMode === 'garrison') {
      $('#marchLead').innerHTML = '';
      const used = st.garrisonOf(c.slot), over = used + sel > RAID.garrisonMax;
      $('#marchPower').innerHTML = `Vagas na torre <b>${used + sel}/${RAID.garrisonMax}</b>` + (over ? ' — <span class="bad">passou do limite</span>' : sel ? ' — <span class="ok">saem da vila e liberam vaga no exército</span>' : '');
      $('#btnMarch').classList.toggle('is-off', !sel || over);
      return;
    }
    const troops = st.marchTroops(this.marchCounts), cap = st.marchCap(this.marchCounts, H), hero = !!this.marchCounts.hero;
    $('#marchLead').innerHTML = `🚩 Liderança <b>${troops}/${cap}</b> — ` + (hero
      ? `<span class="ok">${HEROES[H.def].name} (Nv ${H.lv}) no comando${Object.keys(H.talents).length ? ' · talentos ativos' : ''}${HEROES[H.def].aura ? ' · ' + HEROES[H.def].aura.name : ''}</span>`
      : `<span class="mid">sem herói: um capitão leva só ${HERO.leadNoHero} tropas</span>`);
    const B = st.marchBonus(this.marchCounts, H);
    const mine = MILITARY.reduce((s, t) => { const u = t === 'hero' ? st.heroStats(H, B) : unitStats(t, st.unitLevel[t], B); return s + this.marchCounts[t] * (u.hp * (1 + u.def / 20) + (u.dmg ?? u.heal) * 6 / u.cd * UNITS[t].cd); }, 0);
    const F = c.rivalTower && c.building === c.rivalTower ? TOWER.fort : { hp: 0, def: 0, dmg: 0 };   // torre de jogador: guardas fortificados
    const foe = c.kind === 'boss' ? this.g.world.campInfo(c).bossPower : Object.entries(this.g.world.campGuardCounts(c)).reduce((s, [t, n]) => { const u = unitStats(t, c.def.ulv); return s + n * (u.hp * (1 + F.hp) * (1 + (u.def + F.def) / 20) + (u.dmg ?? u.heal) * (1 + F.dmg) * 6); }, 0) + c.def.hp * .5;
    const k = mine / foe;
    $('#marchPower').innerHTML = `Sua força <b>${Math.round(mine)}</b> × Inimigo <b>${Math.round(foe)}</b> — `
      + (k >= 1.4 ? '<span class="ok">vitória provável</span>' : k >= .9 ? '<span class="mid">luta equilibrada</span>' : '<span class="bad">arriscado</span>');
    $('#btnMarch').classList.toggle('is-off', !sel || troops > cap);
  }
  sendMarch() {
    const guard = this.marchMode === 'garrison';
    const why = guard ? this.g.world.sendGarrison(this.marchCamp, this.marchCounts) : this.g.world.startMarch(this.marchCamp, this.marchCounts, this.marchHeroId);
    if (why) { this.notice(why, 'red'); return; }
    this.hide('#march');
    if (guard) { this.notice('Tropas a caminho da torre para vigiar', 'gold'); return; }
    this.g.deselect();
    this.notice('Tropas em marcha! O combate é automático', 'gold');
  }

  /* ---------------- quadro a quadro ---------------- */
  update(t) {
    const st = this.g.state, mode = this.g.mode;
    this.rtsHint();
    for (const r of ['gold', 'wood', 'meat', 'plank', 'iron', 'steel', 'crystal', 'arcane']) setText($(`#res-${r}`), fmt(st.res[r]));
    setText($('#res-army'), `${st.armyUsed({ queued: false })}/${st.capacity()}`);
    setText($('#res-builders'), `${st.freeBuilders()}/${st.builders}`);
    setText($('#res-gems'), st.gems);
    const learnable = Object.keys(SKILLS).filter(id => !st.learnCheck(id)).length;
    setHidden($('#skillBadge'), !learnable); setText($('#skillBadge'), st.gems);
    const qr = st.questReady, nu = st.notesUnread;
    setHidden($('#questBadge'), !qr); setText($('#questBadge'), qr);
    setHidden($('#notesBadge'), !nu); setText($('#notesBadge'), nu > 9 ? '9+' : nu);
    if ($('#quests').classList.contains('show') && this.questKey !== JSON.stringify(st.ensureDaily())) this.fillQuests();
    if ($('#skills').classList.contains('show') && this.skillKey !== st.gems + JSON.stringify(st.skills)) this.fillSkills();
    const xr = st.expReady();
    setHidden($('#heroBadge'), !xr); setText($('#heroBadge'), xr); setHidden($('#expTabBadge'), !xr); setText($('#expTabBadge'), xr);
    if ($('#hero').classList.contains('show') && this.heroTab === 'exp') {
      if (this.expKey !== this.expStateKey()) this.fillExp();
      else for (const h of st.heroes) if (h.where === 'expedition' && h.exp) {
        const s = Math.ceil(st.expLeft(h)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60);
        setText($(`#heroExp [data-xleft="${h.id}"]`), hh ? `${hh}h ${String(mm).padStart(2, '0')}min` : `${mm}min ${String(s % 60).padStart(2, '0')}s`);
        $(`#heroExp [data-xbar="${h.id}"]`)?.style.setProperty('width', (1 - st.expLeft(h) / (EXPEDITIONS[h.exp.kind].hours * 3600)) * 100 + '%');
      }
    }
    if ($('#hero').classList.contains('show')) {
      if (this.heroKey !== this.heroStateKey()) this.fillHero();
      const hw = $('#heroBody [data-hwound]');
      if (hw) { const s = Math.max(0, Math.ceil(st.hero.woundUntil - st.now)); setText(hw, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); }
    }
    setText($('#modeTitle'), mode === 'village' ? `Sua Vila · Castelo Nv ${st.castleLevel}` : 'Mundo');
    if (document.body.dataset.mode !== mode) document.body.dataset.mode = mode;

    // melhoria em andamento (chip no botão)
    const R = st.research, chip = $('#researchChip');
    setHidden(chip, !R);
    if (R) setText(chip, `${UNITS[R.type].label} Nv ${R.to} · ${Math.max(0, Math.ceil(R.end - st.now))}s`);
    if ($('#upgrades').classList.contains('show')) {
      const key = JSON.stringify([st.unitLevel, st.research?.type, st.castleLevel, st.skills]);
      if (key !== this.upgKey) this.fillUpgrades();
      if (R) {
        const bar = $(`#upgList [data-row="${R.type}"] [data-research-bar]`);
        bar?.style.setProperty('--k', (st.now - R.start) / (R.end - R.start));
        const left = $(`#upgList [data-row="${R.type}"] [data-research-left]`);
        if (left) left.textContent = `Melhorando… ${Math.max(0, Math.ceil(R.end - st.now))}s`;
      }
    }
    if ($('#march').classList.contains('show')) for (const t of MILITARY) {
      if (t === 'hero') continue;
      if (this.marchCounts[t] > st.army[t]) { this.marchCounts[t] = st.army[t]; this.updateMarch(); }
    }
    if ($('#skills').classList.contains('show') && this.linksW !== innerWidth) this.drawSkillLinks();
    this.refreshPanel();
    this.updateTroops();
    this.drawPortraits(t);

    // lista de marchas (mundo)
    const W = this.g.world, list = $('#marches');
    const mk = W.marches.map(m => m.id + m.phase + m.units.filter(u => u.alive).length).join('|');
    if (list.dataset.k !== mk) {
      list.dataset.k = mk;
      list.innerHTML = W.marches.map(m => {
        const n = m.units.filter(u => u.alive).length;
        return `<div class="mitem ${m.phase}">
          <img src="${UIC(m.phase === 'go' ? 'swords' : 'boot')}" alt="">
          <div><b>${m.phase === 'go' ? 'Atacando' : 'Voltando'} · Nv ${m.camp.level}</b><small>${n} tropa${n === 1 ? '' : 's'}${m.loot ? ' · com saque' : ''}</small></div>
          <button class="link" data-view="${m.id}">ver</button>
          ${m.phase === 'go' ? `<button class="link" data-recall="${m.id}">recuar</button>` : ''}
        </div>`;
      }).join('');
    }
    $('#btnMode').classList.toggle('has-badge', mode === 'village' && W.marches.length > 0);
    if (mode === 'world' && !(t - this.miniT < 1 / 15)) { this.miniT = t; this.drawMini(); }
  }

  /** painel Exército logo abaixo da barra de recursos (a altura dela muda com a tela) */
  placeTroops() {
    const r = $('.hud-top .res')?.getBoundingClientRect(); if (!r) return;
    const top = Math.round(r.bottom + 10);
    if (top !== this.troopsTop) { this.troopsTop = top; document.documentElement.style.setProperty('--troops-top', top + 'px'); }
  }
  /** quantitativo de tropas: na vila, em marcha e na fila de treino */
  updateTroops() {
    const st = this.g.state;
    const queued = Object.fromEntries(MILITARY.map(t => [t, 0]));
    for (const b of st.buildings) for (const t of [...b.queue, ...(b.train ? [b.train.type] : [])]) queued[t]++;
    setText($('#troopsTotal'), `${st.armyUsed({ queued: false })}/${st.capacity()}`);
    const n = [...this.g.village.vb.values()].filter(e => this.g.village.showBubble(e)).length;
    setHidden($('#collectBadge'), !n); setText($('#collectBadge'), n);

    const key = MILITARY.map(t => [st.army[t], st.away[t] ?? 0, queued[t], st.unitLevel[t], st.garrisonTotal(t)].join(':')).join('|');
    this.placeTroops();
    const list = $('#troopsList');
    if (list.dataset.k === key) return;
    list.dataset.k = key;
    const have = MILITARY.filter(t => st.army[t] + (st.away[t] ?? 0) + queued[t] + st.garrisonTotal(t) > 0);   // só o que você tem
    const empty = have.some(t => t !== 'hero') ? '' : `<div class="troops__empty"><img src="${UIC('swords')}" alt=""><b>Ainda sem tropas</b><small>Treine soldados no Quartel</small></div>`;   // o herói sozinho não conta
    list.innerHTML = empty + have.map(t => {
      const home = st.army[t], away = st.away[t] ?? 0, q = queued[t], lv = st.unitLevel[t], g = st.garrisonTotal(t);
      const extra = [away ? `${away} em marcha` : '', g ? `${g} nas torres` : '', q ? `${q} na fila` : ''].filter(Boolean).join(' · ');
      const pips = [1, 2, 3].map(i => `<i class="pip${i <= lv ? ' on' : ''}"></i>`).join('');
      return `<div class="trow${home + away + q + g ? '' : ' is-empty'}" data-trow="${t}">
        ${this.portrait(PLAYER, t, 52, 'pt trow__pt')}
        <div class="trow__info"><b>${UNITS[t].label}</b><span class="pips">${pips}</span>${extra ? `<small>${extra}</small>` : ''}</div>
        <strong>${home}</strong>
      </div>`;
    }).join('');
    this.collectPortraits(list);
  }

  drawMini() {
    const W = this.g.world, s = 4;
    if (!this.miniBase) { this.miniBase = W.map.renderMini(s); this.mini.width = W.map.W * s; this.mini.height = W.map.H * s; }
    const g = this.miniCtx;
    W.drawMini(g, this.miniBase, s);
    const v = this.g.cams.world.view, k = s / 64;
    g.strokeStyle = '#fff8d6'; g.lineWidth = 1.5;
    g.strokeRect(v.x0 * k, v.y0 * k, (v.x1 - v.x0) * k, (v.y1 - v.y0) * k);
  }
  miniJump(e) {
    const r = this.mini.getBoundingClientRect(), W = this.g.world, cam = this.g.cams.world;
    cam.fly = null;
    cam.x = (e.clientX - r.left) / r.width * W.width; cam.y = (e.clientY - r.top) / r.height * W.height;
    cam.clamp();
  }
}
return { LEVEL_MULT, levelInfo, HUD };
})();

/* ===== auth.js ===== */
__m['auth'] = (() => {
// Telas de conta: entrar (Google ou offline), escolher nome de jogador e o quadro "Conta" nas Opções.
const { PLAYER_CRESTS } = __m['config'];
const { Online } = __m['online'];

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class AuthUI {
  constructor(online) {
    this.o = online;
    this.crest = online.profile?.crest ?? PLAYER_CRESTS[0];
    $('#nameCrests').innerHTML = PLAYER_CRESTS.map(c => `<button type="button" class="auth__crest" data-crest="${c}">${c}</button>`).join('');
    $('#nameCrests').addEventListener('click', e => { const b = e.target.closest('[data-crest]'); if (b) { this.crest = b.dataset.crest; this.markCrest(); } });
  }
  /** fluxo do começo do jogo: entrar (se ainda não escolheu) e escolher nome (se a conta ainda não tem) */
  async run() {
    if (this.o.needsLogin()) await this.login();
    if (this.o.needsName()) await this.name(false);
    this.hide();
  }
  show(step) {
    $('#auth').hidden = false;
    document.querySelectorAll('#auth [data-step]').forEach(c => { c.hidden = c.dataset.step !== step; });
  }
  hide() { $('#auth').hidden = true; }

  login() {
    this.show('login');
    const off = !this.o.enabled;
    $('#authBadge').innerHTML = off
      ? '🧪 <b>Servidor ainda desligado.</b> O botão do Google abre uma <b>conta de demonstração</b> para você ver o fluxo; nada sai deste computador.'
      : this.o.initError ? `⚠ ${esc(this.o.initError)}` : '';
    $('#authBadge').hidden = !$('#authBadge').innerHTML;
    $('#authErr').textContent = '';
    return new Promise(res => {
      $('#authGoogle').onclick = async () => {
        $('#authErr').textContent = '';
        $('#authGoogle').classList.add('is-busy');
        try { const r = await this.o.signInGoogle(); if (r !== 'redirect') res(); }
        catch (err) { $('#authErr').textContent = err.message; }
        finally { $('#authGoogle').classList.remove('is-busy'); }
      };
      $('#authOffline').onclick = () => { this.o.playOffline(); res(); };
    });
  }

  /** escolher (ou trocar) nome de jogador, brasão e nome do reino */
  name(edit) {
    this.show('name');
    const p = this.o.profile, input = $('#nameInput'), msg = $('#nameMsg'), go = $('#nameGo');
    $('#nameTitle').textContent = edit ? 'Trocar nome' : 'Escolha seu nome';
    $('#nameWho').textContent = this.o.user ? `Conta: ${this.o.user.email}${this.o.mode === 'demo' ? ' (demonstração)' : ''}` : '';
    input.value = p?.username ?? ''; $('#kingdomInput').value = p?.kingdom ?? '';
    this.crest = p?.crest ?? this.crest; this.markCrest();
    $('#nameBack').textContent = edit ? 'Cancelar' : 'Usar outra conta';
    let seq = 0, ok = false;
    const check = async () => {
      const n = input.value.trim(), my = ++seq;
      ok = false; go.classList.add('is-off');
      msg.className = ''; msg.textContent = Online.nameRule(n) || 'Conferindo…';
      if (Online.nameRule(n)) { msg.className = 'bad'; return; }
      const why = await this.o.checkName(n);
      if (my !== seq) return;
      ok = !why; go.classList.toggle('is-off', !ok);
      msg.className = ok ? 'ok' : 'bad'; msg.textContent = ok ? '✓ Nome disponível' : why;
      if (!$('#kingdomInput').value.trim() || $('#kingdomInput').dataset.auto) { $('#kingdomInput').value = `Reino de ${n}`; $('#kingdomInput').dataset.auto = '1'; }
    };
    let t = 0;
    input.oninput = () => { clearTimeout(t); t = setTimeout(check, 300); };
    $('#kingdomInput').oninput = () => { delete $('#kingdomInput').dataset.auto; };
    check();
    setTimeout(() => input.focus(), 50);
    return new Promise(res => {
      go.onclick = async () => {
        if (!ok) return;
        go.classList.add('is-busy');
        try { await this.o.setProfile({ username: input.value.trim(), kingdom: $('#kingdomInput').value, crest: this.crest }); this.hide(); this.renderChip(); this.renderAccount(); res(true); }
        catch (err) { msg.className = 'bad'; msg.textContent = err.message; }
        finally { go.classList.remove('is-busy'); }
      };
      $('#nameBack').onclick = async () => {
        if (edit) { this.hide(); res(false); return; }
        await this.o.signOut(); await this.login(); if (this.o.needsName()) res(await this.name(false)); else { this.hide(); res(true); }
      };
    });
  }
  markCrest() { document.querySelectorAll('#nameCrests [data-crest]').forEach(b => b.classList.toggle('is-on', b.dataset.crest === this.crest)); }

  /** botão do jogador no topo da tela */
  renderChip() {
    const p = this.o.profile, b = $('#btnAccount'); if (!b) return;
    b.innerHTML = `<span class="pchip__crest">${p?.crest ?? '👤'}</span><span class="pchip__name">${esc(p?.username ?? (this.o.mode === 'offline' ? 'Offline' : 'Conta'))}</span>`;
    b.title = p?.username ? `${p.username} · ${p.kingdom}` : 'Conta';
  }
  /** quadro "Conta" nas Opções */
  renderAccount() {
    const o = this.o, p = o.profile, box = $('#acctBox'); if (!box) return;
    box.innerHTML = `
      <div class="acct__card">
        <span class="acct__crest">${p?.crest ?? '👤'}</span>
        <div class="acct__info"><b>${esc(p?.username ?? 'Sem conta')}</b>
          <small>${p?.kingdom ? esc(p.kingdom) + ' · ' : ''}${o.user ? esc(o.user.email) : 'jogando offline'}</small>
          <small class="acct__mode acct__mode--${o.mode}">${o.statusText()}</small></div>
      </div>
      <div class="acct__btns">
        ${o.local ? '' : o.mode === 'offline' ? '<button class="sbtn acct__btn" data-acct="login">Entrar com Google</button>'
          : `<button class="sbtn acct__btn" data-acct="rename">Trocar nome</button><button class="sbtn acct__btn acct__btn--out" data-acct="out">Sair da conta</button>`}
      </div>`;
    box.onclick = async e => {
      const a = e.target.closest('[data-acct]')?.dataset.acct; if (!a) return;
      if (a === 'rename') { $('#settings')?.classList.remove('show'); await this.name(true); return; }
      if (a === 'out' || a === 'login') { await o.signOut(); location.reload(); }   // volta para a tela de entrar
    };
    $('#saveWhere').textContent = o.local ? 'Modo local: o progresso fica só neste navegador, separado do jogo publicado. Para jogar online, abra o endereço publicado.'
      : o.mode === 'online' ? 'O progresso é salvo neste navegador e na nuvem (a cada minuto).' : 'O progresso é salvo neste navegador automaticamente.';
  }
}
return { AuthUI };
})();

/* ===== main.js ===== */
__m['main'] = (() => {
// Ponto de entrada: carrega assets, cria o estado, as duas cenas (vila e mundo),
// liga entrada (mouse/toque/teclado), troca de modo, loop e salvamento automático.
const { loadAll } = __m['assets'];
const { gpu } = __m['gpu'];
const { GameState } = __m['state'];
const { VillageScene } = __m['village'];
const { WorldScene } = __m['worldmap'];
const { Camera, Renderer } = __m['render'];
const { HUD, levelInfo } = __m['ui'];
const { Online } = __m['online'];
const { AuthUI } = __m['auth'];
const { BattleSound, Music, BossMusic, ClickSound, AmbientLoop, SAW_SRC, CHOP_SRC, MINE_SRC, MARCH_SRC, OneShot, HOVER_SRC, DONE_SRC, FORGE_SRC, COINS_SRC } = __m['sound'];
const { BUILDINGS, UNITS, SKILLS, RTS_ENABLED, TILE, RES_NAME, MYTHIC, MISSIONS } = __m['config'];

const $ = s => document.querySelector(s);
const canvas = $('#game');

const game = {
  mode: 'village',
  get scene() { return this.mode === 'village' ? this.village : this.world; },
  get cam() { return this.cams[this.mode]; },

  onState(type, p) {
    game.village?.onEvent(type, p);
    if (!game.hud) return;
    if (type === 'built' || type === 'researched') game.doneSfx?.play();
    if (type === 'built') {
      if (p.level === 1) game.hud.notice(`${BUILDINGS[p.type].name} construído!`, 'gold');
      else {
        // mostra exatamente o que mudou com o novo nível
        const a = levelInfo(p.type, p.level - 1), b = levelInfo(p.type, p.level);
        const diff = b.map(([k, v], i) => [k, a[i][1], v]).filter(([, o, v]) => o !== v).map(([k, o, v]) => `${k} ${o} → ${v}`);
        game.hud.notice(`${BUILDINGS[p.type].name} Nv ${p.level}! ${diff.join(' · ')}`, 'gold', 5000);
      }
    }
    if (type === 'trained') game.hud.notice(`${UNITS[p.type].label} pronto!`);
    if (type === 'areaPay') game.hud.notice(`🏳 ${p.name}: ${Object.entries(p.paid).map(([r, v]) => `+${Math.round(v)} ${RES_NAME[r].toLowerCase()}`).join(' · ')}${p.gem ? ` · 💎 ${p.gems > 1 ? p.gems + '× ' : ''}${MYTHIC[p.gem].name}!` : ''}`, 'gold', p.gem ? 6000 : 3500);
    if (type === 'areaPay' && p.gem) game.state.notify('gem_shield', `${p.name} rendeu um ${MYTHIC[p.gem].name}!`, 'gold');
    if (type === 'missionDone') { game.doneSfx?.play(); game.hud.notice(`✅ Missão concluída: ${MISSIONS[p.id].name}. Resgate em Missões`, 'gold', 4500); }
    if (type === 'note') game.hud.bumpNotes?.();
    if (type === 'mineBuilt') { game.doneSfx?.play(); game.hud.notice('Mina construída! O ouro cai direto no seu estoque', 'gold', 4000); }
    if (type === 'learned') game.hud.notice(`${SKILLS[p.id].name} nível ${p.level}: ${SKILLS[p.id].txt(p.level)}`, 'gold');
    if (type === 'heroLevel') { game.doneSfx?.play(); game.hud.notice(`⭐ Herói subiu para o Nv ${p.lv}! +1 ponto de talento · Liderança ${p.lead} tropas`, 'gold', 5000); }
    if (type === 'researched') game.hud.notice(`${UNITS[p.type].label} agora é nível ${p.to}! Ataque e vida maiores`, 'gold');
  },

  toggleMode() {
    if (this.switching) return;
    this.switching = true;
    this.cancelPlacing(); this.deselect();
    const w = $('#wipe');
    w.classList.add('in');
    setTimeout(() => {
      this.mode = this.mode === 'village' ? 'world' : 'village';
      if (this.mode === 'world' && !this.world.marches.length) { const h = this.world.home; this.cams.world.x = h.x + 300 * this.world.toCenter.x; this.cams.world.y = h.y - 60; this.cams.world.clamp(); }
      w.classList.remove('in'); w.classList.add('out');
      setTimeout(() => { w.classList.remove('out'); this.switching = false; }, 450);
      this.hud.notice(this.mode === 'world' ? 'Mundo: clique num acampamento para atacar' : 'De volta à vila', 'gold');
    }, 420);
  },

  /* ---------- seleção ---------- */
  deselect() { if (this.village) this.village.selected = null; if (this.world) this.world.selected = null; this.hud?.closePanel(); },

  /* ---------- posicionar prédio ---------- */
  startPlacing(type) {
    const V = this.village, c = this.cams.village;
    V.startPlacing(type);
    V.placeNear(c.x, c.y);
    $('#placebar').classList.add('show');
    $('#placeName').textContent = BUILDINGS[type].name;
    this.hud.notice('Arraste/toque para posicionar · Esc cancela', 'gold');
  },
  confirmPlacing() {
    const V = this.village, P = V.placing;
    if (!P) return;
    if (!P.valid) { this.hud.notice('Local inválido: precisa de chão livre e firme', 'red'); return; }
    const why = this.state.place(P.type, P.tx, P.ty);
    if (why) { this.hud.notice(why, 'red'); return; }
    V.placing = null;
    $('#placebar').classList.remove('show');
  },
  cancelPlacing() { if (this.village?.placing) { this.village.placing = null; $('#placebar').classList.remove('show'); } },

  collectAll() {
    let n = 0;
    for (const b of this.state.buildings) if (BUILDINGS[b.type].produces && b.stored >= 1) n += this.state.collect(b);
    if (!n) this.hud.notice('Nada para coletar ainda', 'red');
  },

  async resetSave() {
    this.state.wipe();
    // marca de jogo novo (mais nova que o save da nuvem): ao recarregar, a nuvem não traz o save antigo de volta
    const mark = JSON.stringify({ v: 0, savedAt: Date.now() });
    try { localStorage.setItem('reino.vila.v1', mark); } catch {}
    this.state.save = () => {};
    await this.online?.pushSave(mark).catch(() => {});
    location.reload();
  },
};

/* ---------------- medidor de desempenho (abra o jogo com ?fps no endereço ou aperte F9) ---------------- */
const perf = { on: /[?&]fps/.test(location.search), n: 0, ms: 0, t0: 0, el: null, gpu: null };
/** nome da placa de vídeo que o navegador está usando (para saber se é a integrada ou a dedicada) */
function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return 'sem WebGL (aceleração desligada?)';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const s = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return String(s).replace(/^ANGLE \((.*)\)$/, '$1');
  } catch { return '?'; }
}
function perfMeter(now, ms) {
  if (!perf.on) { if (perf.el) perf.el.hidden = true; return; }
  if (!perf.el) { perf.el = document.createElement('div'); perf.el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;background:rgba(0,0,0,.75);color:#9f9;font:12px monospace;padding:4px 8px;border-radius:6px;pointer-events:none;white-space:pre'; document.body.appendChild(perf.el); }
  perf.el.hidden = false; perf.n++; perf.ms += ms;
  const gap = now - (perf.prev ?? now); perf.prev = now;   // intervalo entre quadros (o que o olho sente)
  if (gap > (perf.worst ?? 0)) { perf.worst = gap; perf.worstWork = perf.work ?? 0; }
  if (gap > 34) perf.hitch = (perf.hitch ?? 0) + 1;
  if (now - perf.t0 > 1000) {
    const W = game.world, vis = game.mode === 'world' ? W.entities.filter(e => game.renderer.visible(game.cam, e, 280)).length : 0;
    perf.gpu ??= gpuName();
    perf.el.textContent = `${Math.round(perf.n * 1000 / (now - perf.t0))} fps · desenho ${(perf.ms / perf.n).toFixed(1)} ms · tela ${game.renderer.c.width}×${game.renderer.c.height} · zoom ${game.cam.zoom.toFixed(2)} · na tela ${vis} · GPU: ${perf.gpu} · efeitos GPU: ${gpu.on ? 'ligados' : 'desligados'}`
      + `\npior quadro ${Math.round(perf.worst ?? 0)} ms (jogo ${(perf.worstWork ?? 0).toFixed(1)} ms) · travadas ${perf.hitch ?? 0}/s`;
    perf.n = 0; perf.ms = 0; perf.t0 = now; perf.worst = 0; perf.hitch = 0;
  }
}
addEventListener('keydown', e => { if (e.key === 'F9') { perf.on = !perf.on; e.preventDefault(); } });

/* ---------------- loop ---------------- */
let last = performance.now(), saveT = 0;
let cloudT = 0;
function frame(now) {
  const w0 = performance.now();
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const steps = Math.ceil(dt / .025);
  for (let i = 0; i < steps; i++) {
    game.state.tick(dt / steps);
    game.village.update(dt / steps);
    game.world.update(dt / steps);
  }
  game.t += dt;
  panKeys(dt);
  game.sound.update(dt, game.mode);
  const inVillage = game.mode === 'village', B = game.state.buildings;
  game.saw.update(dt, inVillage && B.some(b => b.build && !b.build.wait));
  game.chop.update(dt, inVillage && B.some(b => b.type === 'lumber' && b.level > 0));
  game.mine.update(dt, inVillage && B.some(b => b.type === 'mine' && b.level > 0));
  game.forgeSfx?.update(dt, !!game.hud?.forgeOpen());
  game.bossMusic?.update(dt, !!game.world?.bossBattle);
  game.marchSfx.update(dt, !inVillage && game.world.marchingIn(game.cam.view) && !game.sound.fighting);   // só andando na tela, não lutando
  game.cam.update(dt);
  const d0 = performance.now();
  game.renderer.draw(game.scene, game.cam, dt, game.t);
  perfMeter(now, performance.now() - d0);
  game.hud.update(game.t);
  perf.work = performance.now() - w0;   // tempo de CPU do quadro (atualizar + desenhar + painel)
  if ((saveT += dt) > 3) { saveT = 0; game.state.save(); }
  if (game.online?.mode === 'online' && (cloudT += dt) > 60) { cloudT = 0; game.online.pushSave(localStorage.getItem('reino.vila.v1')).catch(() => {}); game.online.fetchRivals().then(l => l && game.world.setRivals(l)).catch(() => {}); game.online.publishPower(game.state.power()).catch(() => {}); }   // nuvem a cada minuto
  requestAnimationFrame(frame);
}

/* ---------------- teclado ---------------- */
const keys = new Set();
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase();
  keys.add(k);
  if (RTS_ENABLED && k === 't' && game.mode === 'world') { const n = game.world.selectAll(); game.hud.notice(n ? `${n} tropas selecionadas · botão direito: mover / atacar` : 'Nenhuma tropa em marcha para selecionar', n ? 'gold' : 'red'); }
  if (k === 'escape') { game.world?.sel.clear(); game.cancelPlacing(); game.deselect(); document.querySelectorAll('.modal.show').forEach(m => m.classList.remove('show')); }
  if (k === 'm') game.toggleMode();
  if (game.mode === 'village' && k === 'c') game.collectAll();
  if (game.mode === 'village' && k === 'b') game.hud.openShop();
  if (game.mode === 'village' && k === 'u') game.hud.openUpgrades();
  if (k === 'h') game.hud.openSkills();
  if (k === 'e') game.hud.openHero();
  if (k === 'q') game.hud.openQuests();
  if (k === 'enter' && game.village.placing) game.confirmPlacing();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
function panKeys(dt) {
  const cam = game.cam, s = 700 * dt / cam.zoom; let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= s;
  if (keys.has('d') || keys.has('arrowright')) dx += s;
  if (keys.has('w') || keys.has('arrowup')) dy -= s;
  if (keys.has('s') || keys.has('arrowdown')) dy += s;
  if (dx || dy) { cam.fly = null; cam.x += dx; cam.y += dy; cam.clamp(); }
}

/* ---------------- mouse / toque ---------------- */
const pointers = new Map();
let drag = null, pinch = null;
const selBox = document.createElement('div'); selBox.id = 'selbox'; document.body.appendChild(selBox);
const toWorld = e => { const r = canvas.getBoundingClientRect(); return game.cam.toWorld(e.clientX - r.left, e.clientY - r.top); };
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: game.cam.zoom }; drag = null; return; }
  const V = game.village, w = toWorld(e);
  // arrastar o fantasma do prédio quando começa em cima dele
  const onGhost = game.mode === 'village' && V.placing && w.x >= V.placing.tx * 64 - 20 && w.x <= (V.placing.tx + BUILDINGS[V.placing.type].fw) * 64 + 20
    && w.y >= V.placing.ty * 64 - 120 && w.y <= (V.placing.ty + BUILDINGS[V.placing.type].fh) * 64 + 20;
  drag = { x0: e.clientX, y0: e.clientY, cx: game.cam.x, cy: game.cam.y, moved: false, ghost: onGhost, mouse: e.pointerType === 'mouse', btn: e.button,
    box: RTS_ENABLED && game.mode === 'world' && e.pointerType === 'mouse' && e.button === 0 };
  game.cam.fly = null;
});
canvas.addEventListener('pointermove', e => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    game.cam.setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    return;
  }
  const w = toWorld(e), V = game.village;
  if (!drag) { // hover
    if (game.mode === 'village' && V.placing && e.pointerType === 'mouse') V.movePlacing(w.x, w.y);
    // Vila: popup do prédio (o que ele faz agora e o que muda na próxima melhoria)
    if (game.mode === 'village' && e.pointerType === 'mouse') {
      const hb = !V.placing && !V.pickBubble(w.x, w.y) ? V.pickBuilding(w.x, w.y) : null;
      if (hb) game.hud.showBuildingHover(hb);
      else if (game.hud.tipId?.startsWith('bh:')) game.hud.hideSkillTip();
    }
    // bandeira do território: popup preso na bandeira
    if (game.mode === 'world' && e.pointerType === 'mouse') {
      const fa = game.world.pickAreaFlag(w.x, w.y, game.cam);
      game.world.hoverFlag = fa;
      if (fa) {
        const f = game.world.flagBox(fa, game.cam), r = canvas.getBoundingClientRect(), p0 = game.cam.toScreen(f.x0, f.y0), p1 = game.cam.toScreen(f.x1, f.y1);
        canvas.style.cursor = 'var(--cur-pick)';
        game.hud.showAreaTip(fa, 0, 0, { left: p0.x + r.left, top: p0.y + r.top, right: p1.x + r.left, bottom: p1.y + r.top, width: p1.x - p0.x, height: p1.y - p0.y });
        return;
      }
    }
    // vista estratégica (zoom bem afastado): popup do território debaixo do mouse
    if (game.mode === 'world' && game.world.isStrategic(game.cam)) {
      const a = game.world.areaAt(w.x, w.y);
      canvas.style.cursor = a ? 'var(--cur-pick)' : 'var(--cur-default)';
      if (/^(area|camp|crys|site):/.test(game.hud.tipId ?? '')) game.hud.hideSkillTip();   // status do território: só no brasão
      return;
    }
    canvas.style.cursor = hoverPick(w) ? 'var(--cur-pick)' : 'var(--cur-default)';
    // Mundo: popup do acampamento (força, saque e se tem jazida)
    // (o popup fica preso no acampamento, não segue o mouse) · nas nuvens: o que falta para liberar a região
    const inWorld = game.mode === 'world' && e.pointerType === 'mouse';
    const cr = inWorld ? game.world.pickCrystal(w.x, w.y) : null, site = inWorld && !cr ? game.world.pickSite(w.x, w.y) : null;
    const hc = inWorld && !cr && !site ? game.world.pickCamp(w.x, w.y) : null, fog = null;   // nuvens: o status do território aparece só passando o mouse no brasão
    if (cr) game.hud.showCrystalTip(cr);
    else if (site) game.hud.showSiteTip(site);
    else if (hc) game.hud.showCampTip(hc);
    else if (fog) game.hud.showAreaTip(fog.area, e.clientX, e.clientY);
    else if (/^(camp|area|crys|site):/.test(game.hud.tipId ?? '')) game.hud.hideSkillTip();
    return;
  }
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (Math.hypot(dx, dy) > 6) drag.moved = true;
  if (!drag.moved) return;
  if (drag.ghost) { V.movePlacing(w.x, w.y); return; }
  if (drag.box) {   // caixa de seleção (RTS)
    const b = selBox.style; b.display = 'block';
    b.left = Math.min(drag.x0, e.clientX) + 'px'; b.top = Math.min(drag.y0, e.clientY) + 'px';
    b.width = Math.abs(e.clientX - drag.x0) + 'px'; b.height = Math.abs(e.clientY - drag.y0) + 'px';
    return;
  }
  game.cam.x = drag.cx - dx / game.cam.zoom; game.cam.y = drag.cy - dy / game.cam.zoom; game.cam.clamp();
});
canvas.addEventListener('pointerup', e => {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
  if (!drag) return;
  const d = drag; drag = null;
  if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) d.moved = true;   // arrasto rápido (sem pointermove no meio)
  if (d.box) selBox.style.display = 'none';
  if (d.box && d.moved) { const a = toWorld({ clientX: d.x0, clientY: d.y0 }), b = toWorld(e); game.world.selectBox(a.x, a.y, b.x, b.y, e.shiftKey); return; }
  if (d.moved) return;
  if (d.btn === 2) { if (RTS_ENABLED && game.mode === 'world') game.world.command(toWorld(e).x, toWorld(e).y); return; }   // ordem RTS
  click(toWorld(e), d.mouse, e.shiftKey);
});
canvas.addEventListener('pointerleave', () => { if (/^(camp|area|crys|bh|site):/.test(game.hud?.tipId ?? '')) game.hud.hideSkillTip(); });
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); drag = null; pinch = null; });
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  game.cam.fly = null;
  game.cam.setZoom(game.cam.zoom * Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

function hoverPick(w) {
  if (game.mode === 'village') return game.village.pickBubble(w.x, w.y) || game.village.pickBuilding(w.x, w.y);
  return (RTS_ENABLED && game.world.pickUnit(w.x, w.y, 'player')) || game.world.pickCrystal(w.x, w.y) || game.world.pickSite(w.x, w.y) || game.world.pickCamp(w.x, w.y) || game.world.pickHome(w.x, w.y);
}

function click(w, mouse, shift = false) {
  if (game.mode === 'village') {
    const V = game.village;
    if (V.placing) {
      V.movePlacing(w.x, w.y);
      if (mouse && V.placing.valid) game.confirmPlacing();
      return;
    }
    const bub = V.pickBubble(w.x, w.y);
    if (bub) { game.state.collect(bub.rec); return; }
    const b = V.pickBuilding(w.x, w.y);
    if (b) {
      if (V.showBubble(b)) { game.state.collect(b.rec); return; }   // gerador cheio: o toque só coleta
      game.hud.hideSkillTip();
      V.selected = b; game.world.selected = null; game.hud.openBuilding(b);
    } else game.deselect();
  } else {
    const W = game.world;
    game.hud.hideSkillTip();   // fecha o popup do acampamento ao clicar
    // vista estratégica: clicar num território aproxima a câmera nele
    if (W.isStrategic(game.cam)) { const a = W.areaAt(w.x, w.y); if (a) { game.cam.setZoom(.62); game.cam.flyTo(a.cx * TILE, a.cy * TILE, .7); } return; }
    // RTS: clicar numa tropa sua seleciona (Shift soma) · clicar no chão solta a seleção
    const mine = RTS_ENABLED && W.pickUnit(w.x, w.y, 'player');
    if (mine) { if (!shift) W.sel.clear(); W.sel.add(mine); return; }
    if (W.sel.size && !shift) W.sel.clear();
    const cr = W.pickCrystal(w.x, w.y);
    if (cr) { const why = W.collectCrystal(cr); if (why) game.hud.notice(why, 'red'); return; }
    const site = W.pickSite(w.x, w.y);
    if (site) { game.hud.openSite(site); return; }
    const c = W.pickCamp(w.x, w.y);
    if (c && c.kind === 'tower' && !c.building && !W.isOwnedTower(c) && W.towerSeat[c.slot] == null) { game.hud.notice(`Torre em ruínas: os inimigos reocupam em ${Math.max(0, Math.ceil(c.deadUntil - game.state.now))}s`, 'red'); return; }
    if (c) { W.selected = c; if (W.isOwnedTower(c)) game.hud.openMine(c); else { if (c.rivalTower) W.refreshRival(c); game.hud.openCamp(c); } return; }
    const fog = W.fogInfo(w.x, w.y);
    if (fog) { game.hud.notice(`☁ ${fog.area.name}: capture uma torre numa área vizinha para revelar`, 'red', 3500); return; }
    if (W.pickHome(w.x, w.y)) { game.toggleMode(); return; }
    const rv = W.pickRival(w.x, w.y);
    if (rv) { game.hud.notice(rv.b.who ? `👑 ${rv.b.who.kingdom ?? 'Reino'} de ${rv.b.who.username}: terra natal protegida · ataques entre jogadores chegam na próxima fase` : '🏳 Reino vago: outro jogador vai começar aqui', 'gold', 4500); return; }
    game.deselect();
  }
}

/* ---------------- boot ---------------- */
addEventListener('resize', () => game.renderer.resize(Object.values(game.cams)));
const saveNow = () => game.state?.save();
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => document.hidden && saveNow());

(async () => {
  try {
    await loadAll(p => { $('#loadBar').style.setProperty('--k', p); $('#loadPct').textContent = Math.round(p * 100) + '%'; });
    if (document.fonts?.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
    // conta: entrar (Google ou offline) e escolher nome antes do jogo começar (pula se já escolheu antes)
    game.online = await new Online().init();
    game.auth = new AuthUI(game.online);
    $('#loading').classList.add('done');
    await game.auth.run();
    await game.online.syncDown('reino.vila.v1').catch(() => false);   // online: o save da nuvem, se for mais novo
    const seat = await game.online.joinWorld().catch(() => null);      // online: o canto deste jogador no mapa de 4
    game.t = 0;
    game.sound = new BattleSound();
    game.music = new Music();
    game.bossMusic = new BossMusic(game.music);   // tropas no território do chefe: troca a música
    game.click = new ClickSound();
    game.saw = new AmbientLoop(SAW_SRC, 0.10);    // obra em andamento
    game.chop = new AmbientLoop(CHOP_SRC, 0.0425); // lenhador da Serraria (5% − 15%)
    game.mine = new AmbientLoop(MINE_SRC, 0.036);  // minerador da Mina (4,25% − 15%)
    game.marchSfx = new AmbientLoop(MARCH_SRC, 0.05); // tropas andando no mundo
    game.hoverSfx = new OneShot(HOVER_SRC, 0.12);  // abrir o popup de uma habilidade
    game.doneSfx = new OneShot(DONE_SRC, 0.195);  // construção ou melhoria concluída (15% + 30%)
    game.forgeSfx = new AmbientLoop(FORGE_SRC, 0.25); // Ferraria forjando, só com a janela dela aberta (era 50% → metade)
    game.coinSfx = new OneShot(COINS_SRC, 0.5);      // comprou algo no Mercado (50%)
    game.state = new GameState((t, p) => game.onState(t, p));
    if (seat) game.state.changeSlot(seat.seat);
    game.state.shared = await game.online.fetchWorldState().catch(() => null);   // torres e acampamentos do mapa (iguais para todos)
    const hooks = name => ({
      notice: (txt, kind, ms) => game.hud?.notice(txt, kind, ms),
      gems: () => game.hud?.bumpGems(),
      hit: p => {   // barulho de luta só se ela está na tela que você está olhando
        if (game.mode !== name) return;
        const v = game.cams[name]?.view, pad = 160;
        if (!v || !p || p.x == null || (p.x > v.x0 - pad && p.x < v.x1 + pad && p.y > v.y0 - pad && p.y < v.y1 + pad + 200)) game.sound?.hit();
      },
      battleEnd: () => game.sound?.end(),
      flyRes: (res, n, wx, wy) => {
        if (!game.hud) return;
        const p = game.mode === name ? game.cams[name].toScreen(wx, wy) : { x: innerWidth / 2, y: innerHeight / 2 };
        game.hud.flyRes(res, n, p.x, p.y);
      },
    });
    game.village = new VillageScene(game.state, hooks('village'));
    game.world = new WorldScene(game.state, hooks('world'));
    game.world.setRivals(game.online.rivals);
    game.online.publishPower?.(game.state.power()).catch(() => {});
    game.world.net = game.online.joinChannel({
      squads: (s, list) => game.world.remoteSquads(s, list),
      tower: (slot, s) => game.world.remoteTower(slot, s),
      camp: (slot, gen, until) => game.world.remoteCamp(slot, gen, until),
      lock: (slot, s, until) => game.world.remoteLock(slot, s, until),
      unlock: slot => game.world.remoteUnlock(slot),
      garrison: (slot, s, g) => game.world.remoteGarrison(slot, s, g),
      hit: (slot, d) => game.world.remoteHit(slot, d),
      hello: () => game.world.remoteHello(),
    });
    game.cams = { village: new Camera(game.village), world: new Camera(game.world) };
    game.renderer = new Renderer(canvas);
    game.renderer.resize(Object.values(game.cams));
    const cv = game.cams.village, c = game.village.castleEnt;
    cv.setZoom(Math.min(1, Math.max(.55, innerWidth / 1700)));
    cv.x = c.x; cv.y = c.y + 40; cv.clamp();
    const cw = game.cams.world;
    cw.setZoom(Math.min(.9, Math.max(.5, innerWidth / 1900)));
    cw.x = game.world.home.x + 300 * game.world.toCenter.x; cw.y = game.world.home.y; cw.clamp();
    game.hud = new HUD(game);
    game.auth.renderChip();
    $('#btnGear').addEventListener('click', () => game.auth.renderAccount());
    $('#btnAccount').addEventListener('click', () => { game.auth.renderAccount(); game.hud.show('#settings'); });
    $('#loading').classList.add('done');
    const off = game.state.offline;
    if (game.state.worldReset) setTimeout(() => game.hud.notice('🗺 Mapa novo para 6 reinos: territórios menores, com menos torres e um inimigo neutro em cada. O progresso do mundo recomeçou (vila, tropas e heróis continuam)', 'gold', 9000), 3200);
    // raças: só Humanos por enquanto · o aviso aparece só na primeira vez que o jogador entra no reino
    if (!localStorage.getItem('reino.racas.v1')) { try { localStorage.setItem('reino.racas.v1', '1'); } catch {} setTimeout(() => game.hud.showRaces(), 400); }
    setTimeout(() => game.hud.notice(off > 60 ? `Bem-vindo de volta! A vila produziu por ${Math.round(off / 60)} min` : 'Bem-vindo à sua vila! Toque nos prédios', 'gold'), 600);
    requestAnimationFrame(t => { last = t; frame(t); });
  } catch (err) {
    console.error(err);
    $('#loadPct').textContent = 'Erro: ' + err.message;
  }
})();

window.__reino = game;
window.__gpu = gpu;   // para testar pelo console

})();

})();
