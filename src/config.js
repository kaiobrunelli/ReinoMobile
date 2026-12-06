// Configuração central: caminhos do pacote, folhas de sprite, atributos, custos e regras da vila.
export const TILE = 64;

const PACK = 'Tiny Swords (Free Pack)(1)/Tiny Swords (Free Pack)/';
export const packUrl = p => encodeURI(PACK + p);
export const ICON = n => packUrl(`UI Elements/UI Elements/Icons/Icon_${String(n).padStart(2, '0')}.png`);
// número = ícone do pacote (Icon_0N) · texto = arquivo próprio (assets/ui/res)
export const RES_ICON = { gold: 3, wood: 2, meat: 4, plank: 'assets/ui/res/plank.png', iron: 'assets/ui/res/iron.png', steel: 'assets/ui/res/steel.png', crystal: 'assets/ui/res/crystal.png', arcane: 'assets/ui/res/arcane.png' };
export const RES_NAME = { gold: 'Ouro', wood: 'Madeira', meat: 'Carne', plank: 'Madeira nobre', iron: 'Ferro', steel: 'Aço', crystal: 'Cristal bruto', arcane: 'Gema arcana' };
export const RES_COLOR = { gold: '#ffd84a', wood: '#d7f08a', meat: '#ff9f8a', plank: '#f2d39a', iron: '#cfd3da', steel: '#9fd0ff', crystal: '#c9a8ff', arcane: '#e0b3ff' };
// materiais dos covis e drops da masmorra (ícones em assets/ui/res)
Object.assign(RES_NAME, { bone: 'Osso Antigo', hide: 'Couro Goblin', shadow: 'Essência Sombria', shell: 'Casco de Fera', horn: 'Chifre de Chefe', star: 'Fragmento Estelar', abyss: 'Núcleo Abissal', seal: 'Selo de Recrutamento' });
RES_ICON.seal = 'assets/ui/res/seal.png';
Object.assign(RES_COLOR, { bone: '#efe4c8', hide: '#a8d27a', shadow: '#c9a0ff', shell: '#d2a86a', horn: '#f0e2c0', star: '#ffd84a', abyss: '#ff7aa0' });
for (const k of ['bone', 'hide', 'shadow', 'shell', 'horn', 'star', 'abyss']) RES_ICON[k] = `assets/ui/res/${k}.png`;
/* ícones de interface (arte própria, assets/ui/icons — tools/recortar-icones.js): nome → arquivo */
export const UIC = n => `assets/ui/icons/${n}.png`;
// recursos com ícone novo no HUD e nos painéis (os outros seguem com o do pacote / assets/ui/res)
export const RES_UIC = { gold: 'coins', wood: 'log', meat: 'meat', crystal: 'crystal_purple',
  // materiais da Ferraria com arte pintada (tools/icones-oficina.js)
  plank: 'plank_stack', iron: 'iron_bars', steel: 'steel_bars', arcane: 'arcane_gem' };
export const resIcon = k => RES_UIC[k] ? UIC(RES_UIC[k]) : typeof RES_ICON[k] === 'number' ? ICON(RES_ICON[k]) : encodeURI(RES_ICON[k] ?? '');

/* Cores (times). O jogador é sempre o Azul; os acampamentos usam as outras cores. */
export const COLORS = {
  blue:   { name: 'Azul',     folder: 'Blue',   color: '#4fb4ff' },
  yellow: { name: 'Amarelo',  folder: 'Yellow', color: '#ffd23f' },
  purple: { name: 'Roxo',     folder: 'Purple', color: '#b07cff' },
  red:    { name: 'Vermelho', folder: 'Red',    color: '#ff5d5d' },
  black:  { name: 'Preto',    folder: 'Black',  color: '#8b8fa3' },
  // 5ª cor de rival: a arte azul com o azul trocado por verde (assets.js) · hue = matiz de destino
  green:  { name: 'Verde',    folder: 'Blue',   color: '#5fd068', recolor: { from: [180, 255], to: 118 } },
};
export const PLAYER = 'blue';

/* Folhas de animação. fw/fh = quadro · ax/ay = "pés" dentro do quadro · anims: nome → [arquivo, quadros, fps] */
export const UNIT_SHEETS = {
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
export const trainTimeOf = b => BUILDINGS[b.type].trainTime?.[Math.max(1, b.level) - 1] ?? TRAIN_TIME;
export const queueMaxOf = b => BUILDINGS[b.type].queueMax?.[Math.max(1, b.level) - 1] ?? 6;

/* ---------------- tempos ---------------- */
export const BUILD_TIME = 8;
/** tempo de obra de um prédio (o Castelo tem o próprio) */
export const buildTimeOf = type => BUILDINGS[type]?.buildTime ?? BUILD_TIME;
/** tempo para erguer a (n+1)-ésima cópia de um prédio novo (ex.: 2ª fazenda 20s, 3ª 1 min) */
export const newBuildTime = (type, n) => { const T = BUILDINGS[type]?.nthTime; return T ? T[Math.min(n, T.length - 1)] : buildTimeOf(type); };
/** seções da página Construir */
export const SHOP_GROUPS = [
  ['Recursos e moradia', 'Produzem ouro, madeira e carne e abrigam o exército', ['lumber', 'mine', 'farm', 'house']],
  ['Militar', 'Treinam as tropas', ['barracks', 'archery', 'monastery', 'wizardhouse', 'elfgrove', 'stable']],
  ['Ofícios e especiais', 'Materiais, comércio, heróis e relíquias', ['forge', 'market', 'tavern', 'mythforge']],
];     // construir ou subir nível de prédio (conta só depois que o construtor chega)
export const TRAIN_TIME = 3;     // cada unidade
export const RESEARCH_TIME = 5;  // melhoria de unidade
export const BUILDERS = 2;       // obras simultâneas

/* ---------------- unidades ---------------- */
// house = espaço que ocupa no exército · hit = quadro do golpe · def = dano bloqueado por golpe
export const UNITS = {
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
export const MILITARY = ['warrior', 'axeman', 'swordsman', 'lancer', 'archer', 'monk', 'wizard', 'knight', 'elfblade', 'elfmage', 'elfarcher', 'hero'];
export const LEVEL_MULT = [1, 1.15, 1.3];
export const CAMP_LEVEL_MULT = [1, 1.35, 1.8];   // guardas dos acampamentos neutros mantêm a força antiga (o mapa não ficou mais fácil)                     // vida, ataque e defesa por nível (1, 2, 3) · era 1,35/1,8: uma melhoria quase dobrava o ataque
export const UNIT_UPGRADE_COST = [null, { gold: 150, wood: 100, meat: 60 }, { gold: 400, wood: 300, meat: 160 }];

/* ---------------- árvore de habilidades (paga com gemas) ----------------
   4 ramos. Cada ramo: raiz → 2 caminhos → 2 especializações → topo (exige os dois caminhos no máximo).
   pos: [linha, coluna] — coluna 0 = centro (raiz/topo), 1 = esquerda, 2 = direita.
   req: lista de [habilidade, nível] — a próxima só abre com a anterior no nível MÁXIMO. eff: bônus por nível.
   stat/val: atributo e valor no nível n (popup mostra atual → próximo) · ex: [tropa, campo, rótulo] para um exemplo real.
   icon: [folha, x, y, w, h] — folha 0 = skill-icons.webp, 1 = skill-icons2.webp (2000×2000 cada). */
export const SKILL_SHEETS = ['assets/ui/skill-icons.webp', 'assets/ui/skill-icons2.webp'];
export const SKILL_BRANCHES = [
  { id: 'atk', name: 'Ataque', icon: 5, desc: 'Mais dano para todas as tropas: golpes críticos, flechas e magia em área.' },
  { id: 'hp',  name: 'Vida',   icon: 4, desc: 'Mais vida, cura e recuperação para aguentar batalhas longas.' },
  { id: 'def', name: 'Defesa', icon: 6, desc: 'Defesa, esquiva e espinhos: suas tropas apanham menos.' },
  { id: 'rk',  name: 'Reino',  icon: 3, desc: 'Economia do reino: saque, minas, gemas, marcha e Ferraria.' },
];
const pct = k => n => `+${Math.round(k * n * 100)}%`;
// todo nível de qualquer habilidade custa 1 gema
export const SKILLS = {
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
export const GEM_DROP = [0, 1, 2, 3, 4, 6];   // gemas por saque, pelo nível do acampamento
export const HEAVY = ['lancer', 'knight', 'hero'];   // "tropas pesadas" (Coração Valente)

/** soma os bônus das habilidades aprendidas: { skillId: nível } → { atk, hp, def, ... } */
export function skillBonus(skills = {}) {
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
export function unitStats(type, level = 1, B = null, base = null) {   // base: atributos próprios (heróis do catálogo)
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
export const afterDefense = (n, def) => Math.max(Math.ceil(n * .3), n - (def ?? 0));

/* ---------------- prédios da vila ----------------
   img: imagem do pacote · fw/fh: pegada em tiles · baseY: linha da base dentro da imagem
   cost[n]: custo para chegar ao nível n+1 · limit[castelo-1]: quantos podem existir */
export const BUILDINGS = {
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
export const PROD_BONUS = 1.2;
for (const d of Object.values(BUILDINGS)) if (d.rate) d.rate = d.rate.map(r => r * PROD_BONUS);

/** nível máximo do prédio (todos vão até 3; o Castelo até 6) · construtores (o Castelo Nv 4 dá mais um e o Nv 6 outro) */
export const maxLvOf = type => BUILDINGS[type]?.maxLv ?? 3;
export const buildersAt = castleLv => BUILDERS + (castleLv >= 4 ? 1 : 0) + (castleLv >= 6 ? 1 : 0);

export const SHOP_ORDER = ['lumber', 'mine', 'farm', 'house', 'barracks', 'archery', 'monastery', 'wizardhouse', 'elfgrove', 'forge', 'stable', 'tavern', 'market', 'mythforge'];

/* Ferraria: receitas por nível (quanto de entrada para 1 de saída) · Mercado: preço do ferro em ouro por nível */
// time: segundos por unidade (cada pedido entra na fila da Oficina) · CRAFT_QUEUE: vagas da fila por nível
export const RECIPES = {
  plank: { name: 'Tratar madeira', desc: 'Toras secas e fortes: vão no aço e nas armaduras', out: 'plank', time: 5,  in: lv => ({ wood: [3, 2.5, 2][lv - 1] }) },
  steel: { name: 'Forjar aço',      desc: 'Armas, armaduras e o Cavaleiro de Aço', out: 'steel', time: 10, in: lv => ({ iron: [2, 1.75, 1.5][lv - 1], plank: 1 }) },
  // cristal bruto (achado nos campos do mundo) → gema arcana (gasta para treinar Magos)
  arcane: { name: 'Lapidar gema', desc: 'Treina Magos e forja relíquias míticas', out: 'arcane', time: 12, in: lv => ({ crystal: 1, gold: [30, 25, 20][lv - 1] }) },
};
export const CRAFT_QUEUE = [10, 15, 20];
export const IRON_PRICE = [12, 10, 8];
/** custo de n unidades de uma receita (arredonda para cima) */
export const recipeCost = (id, lv, n) => Object.fromEntries(Object.entries(RECIPES[id].in(lv)).map(([k, v]) => [k, Math.ceil(v * n)]));

export const START = {
  res: { gold: 500, wood: 500, meat: 200, plank: 0, iron: 0, steel: 0, crystal: 0, arcane: 0,
         bone: 0, hide: 0, shadow: 0, shell: 0, horn: 0, star: 0, abyss: 0, seal: 1 },   // começo normal de jogo (1 selo = 1 recrutamento na Taverna)
  buildings: [
    ['castle', 21, 13], ['lumber', 15, 13], ['mine', 29, 13], ['farm', 15, 18], ['house', 27, 18], ['barracks', 23, 18],
  ],
};
/* a ilha da vila cresceu (36×24 → 48×32): saves antigos têm os prédios deslocados por este valor */
export const VILLAGE_MAP = 2;
export const VILLAGE_SHIFT = { x: 6, y: 4 };

/* ---------------- mundo externo ---------------- */
// nível do acampamento → cor, prédio, guardas e saque
export const CAMPS = [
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
export const MONSTER_CAMPS = [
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
export const BOSS = { areaLevel: 3, power: 3000, respawn: 1800, xp: 4 };
export const BOSS_CAMP = { boss: true, name: 'Cavaleiro Sombrio', color: 'black', tint: '#ff4a5a', img: null, fw: 2, fh: 1, baseY: 60, radius: 60, hp: 1, ulv: 1,
  guards: { darkknight: 1 }, loot: { gold: 3000, wood: 3000, meat: 2000 }, gems: 5 };
export const campDef = (level, kind) => kind === 'monster' ? MONSTER_CAMPS[level] ?? MONSTER_CAMPS[1]
  : kind === 'tower' ? { tower: true, name: 'Torre de Controle', img: 'Tower', fw: 2, fh: 1, baseY: 226, radius: 60, ...TOWERS[level] ?? TOWERS[1] }
  : CAMPS[level];
/** nome, cor e imagem do acampamento (covil de monstros usa arte própria) */
export const campName = c => c.def.monster || c.def.tower || c.def.boss ? c.def.name : 'Acampamento ' + COLORS[c.color].name;
export const campTint = c => c.def.tint ?? COLORS[c.color].color;
export const campImgUrl = c => c.def.boss ? 'assets/units/boss/DarkKnight_Icon.png' : c.def.monster ? `assets/units/monsters/${c.def.img}.png` : packUrl(`Buildings/${COLORS[c.color].folder} Buildings/${c.def.img}.png`);
export const CAMP_RESPAWN = 45;          // segundos para o acampamento/covil reaparecer (em outro lugar da área)
/* ---------------- territórios do mundo ----------------
   O mundo é dividido em ÁREAS. Cada área tem 2–4 TORRES de controle: com "need" delas (a maioria)
   a área é sua e paga uma renda a cada "cycle" segundos. Acampamentos e covis são inimigos que
   aparecem em lugares aleatórios da área (farm de saque, gemas, materiais e XP). */
export const WORLD_VERSION = 5;            // 5: mapa de 6 reinos (212×95, grade 7×3) ·            // 4: mapa de 4 jogadores (160×100, um castelo em cada canto) · 3: mapa 15% maior (147×92) ·            // 3: mapa 15% maior (147×92) ·            // mapa novo (128×80 com territórios): saves antigos recomeçam o mundo
/* bandeira de cada território: cor do pano, cor da faixa e emblema (pelo nome da área) */
export const AREA_FLAGS = {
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
export const AREA_BADGE = {
  'Planície do Castelo': 'knight', 'Campos de Trigo': 'boar', 'Bosque dos Ecos': 'stag', 'Vale Dourado': 'sun', 'Lagoa Prateada': 'arcane',
  'Colinas do Vento': 'eagle', 'Pântano Sombrio': 'spider', 'Desfiladeiro Rubro': 'phoenix', 'Terras Altas': 'forge', 'Floresta Antiga': 'serpent',
  'Baía dos Corsários': 'kraken', 'Ruínas do Norte': 'skull', 'Planalto Gelado': 'frost', 'Vale das Cinzas': 'shadow', 'Fortaleza Negra': 'demon',
  'Campos de Lavanda': 'arcane', 'Pedreira Antiga': 'forge', 'Bosque Encantado': 'stag', 'Prado das Flores': 'sun', 'Penhasco das Águias': 'eagle', 'Costa Esmeralda': 'serpent',
};
export const badgeOf = a => AREA_BADGE[a?.name] ?? 'abyss';
export const badgeUrl = a => `assets/ui/badges/${badgeOf(a)}.png`;
export const areaFlag = a => AREA_FLAGS[a.name] ?? { c: '#8a5a2a', b: '#ffd84a', e: '⚑' };
export const AREA = {
  cycle: 180,                              // segundos entre pagamentos da área dominada
  need: n => Math.floor(n / 2) + 1,        // torres para dominar: 2→2 · 3→2 · 4→3
  /** renda por pagamento: o recurso da área (+ um pouco de ouro) */
  pay: (lv, kind) => {
    const k = { wood: 1, meat: 1, gold: .8, iron: .15, crystal: .03 }[kind] ?? 1;
    return { [kind]: Math.max(1, Math.round((80 + 70 * lv) * k)), ...(kind === 'gold' ? {} : { gold: 30 + 25 * lv }) };
  },
};
// torre inimiga por nível do território: guardas e vida · depois de capturada vira sua (azul)
export const TOWERS = [
  null,
  { color: 'yellow', hp: 400,  ulv: 1, guards: { rogue: 1, barbarian: 1, elf: 1 },                 loot: { gold: 60 } },
  { color: 'purple', hp: 650,  ulv: 1, guards: { dwarf: 1, rogue: 1, elf: 1, spearman: 1 },        loot: { gold: 120 } },
  { color: 'red',    hp: 950,  ulv: 2, guards: { barbarian: 2, elf: 2, spearman: 1, priestess: 1 }, loot: { gold: 200 } },
  { color: 'black',  hp: 1350, ulv: 2, guards: { paladin: 1, assassin: 2, elf: 2, necro: 1, priestess: 1 }, loot: { gold: 320 } },
  { color: 'black',  hp: 2000, ulv: 3, guards: { paladin: 2, elf: 2, spearman: 2, druid: 1, priestess: 1 }, loot: { gold: 500 } },
];
export const TOWER = {
  rearm: 120,                              // torre perdida: os inimigos reocupam depois disso (segundos)
  ownHp: level => 600 + 200 * level,       // vida da sua torre (contra-ataques)
  // fortificação: quem DEFENDE uma torre de território (a sua guarnição e a dos rivais) luta atrás das muralhas
  fort: { hp: .30, def: 4, dmg: .10 },
};

/* contra-ataques: de tempos em tempos um acampamento manda tropas contra uma torre sua.
   Sem defesa, a torre cai (os inimigos reocupam). Guarnição: tropas paradas na torre, fora do limite do exército. */
export const RAID = {
  enabled: false,   // neutros NÃO contra-atacam as torres do jogador (só jogadores poderão, na fase de ataques entre jogadores)
  first: 150, every: [170, 280],          // segundos até o 1º ataque e intervalo entre ataques
  army: level => ({ warrior: 1 + level, archer: Math.max(0, level - 1), lancer: level >= 3 ? 1 : 0 }),
  ulv: level => Math.min(3, Math.ceil(level / 2)),
  gems: level => 1 + Math.floor(level / 2),   // prêmio por repelir
  garrisonMax: 20,
};
/* cristais arcanos nos campos do mundo: um clique coleta, brotam de novo depois de "respawn" segundos */
export const CRYSTAL = { respawn: 150, amount: level => level >= 3 ? 2 : 1 };   // pelo nível do território
/* bônus que cada PRÉDIO dá às tropas que treina, por nível acima do 1 (Nv 2 = 1×, Nv 3 = 2×).
   hp/dmg/heal = % · def/range/splash = valor somado. Vale para as tropas que já existem também. */
export const BUILD_PERKS = {
  stable:      { units: ['hero'],              hp: .10, dmg: .10 },   // e as próximas tropas a cavalo
  barracks:    { units: ['warrior', 'axeman', 'swordsman', 'lancer'], hp: .10, def: 1 },
  archery:     { units: ['archer'],            dmg: .10, range: 30 },
  monastery:   { units: ['monk'],              heal: .20, hp: .10 },
  wizardhouse: { units: ['wizard'],            dmg: .10, splash: 15 },
  elfgrove:    { units: ['elfblade', 'elfmage', 'elfarcher'], dmg: .08, hp: .06 },
  forge:       { units: ['knight'],            hp: .08, def: 2 },
};
export const PERK_LABEL = { hp: 'Vida', dmg: 'Ataque', heal: 'Cura', def: 'Defesa', range: 'Alcance', splash: 'Área da magia' };
/** bônus por tipo de tropa vindo dos prédios (vale o de maior nível) → { warrior: { hp: .1, def: 1 }, ... } */
export function buildPerks(buildings) {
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
export const HERO = {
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
export const HERO_TREES = [
  { id: 'inf', name: 'Infantaria', icon: '⚔️', units: ['warrior', 'axeman', 'swordsman', 'lancer', 'knight', 'elfblade'] },
  { id: 'arc', name: 'Arqueria',   icon: '🏹', units: ['archer', 'elfarcher'] },
  { id: 'mag', name: 'Magia',      icon: '✨', units: ['wizard', 'monk', 'elfmage'] },
  { id: 'cav', name: 'Cavalaria',  icon: '🐎', units: ['hero'] },
];
// key: atributo (hp/dmg = %, def/range/splash = valor, cdr = habilidades recarregam mais rápido) · per: por ponto
export const HERO_TALENTS = {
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
export function talentPerks(talents, led) {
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
export function mergePerks(a = {}, b = {}) {
  const o = JSON.parse(JSON.stringify(a));
  for (const [u, e] of Object.entries(b)) { o[u] ??= {}; for (const [k, v] of Object.entries(e)) o[u][k] = (o[u][k] ?? 0) + v; }
  return o;
}
/** texto do efeito de um talento com n pontos */
export function talentText(t, n) {
  const what = { hp: 'vida', dmg: t.tree === 'mag' ? 'dano e cura' : 'ataque', def: 'defesa', range: 'alcance', splash: 'área da magia', cdr: 'recarga das habilidades' }[t.key];
  return ['def', 'range', 'splash'].includes(t.key) ? `+${t.per * n} ${what}` : `+${Math.round(t.per * n * 100)}% ${what}`;
}
/* ---------------- Habilidades do herói: só 3, cada uma com IA própria ----------------
   O herói lê a batalha e decide sozinho quando usar (não é só "barra cheia → solta").
   unlock: nível do herói ou estrelas de Ascensão · cada estrela deixa as habilidades 25% mais fortes */
export const HERO_SKILLS = {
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
export const ASCEND = [
  null,
  { need: { bone: 10, star: 1 },              castle: 1 },
  { need: { shadow: 10, star: 3, abyss: 1 },  castle: 2 },
  { need: { horn: 10, star: 5, abyss: 3 },    castle: 3 },
  { need: { horn: 15, star: 8, abyss: 5 },    castle: 3 },
  { need: { horn: 20, star: 12, abyss: 8 },   castle: 3 },
  { need: { horn: 30, star: 16, abyss: 12 },  castle: 3 },
];
/* materiais: os covis de monstros dão os 5 primeiros; a masmorra dá todos (e os 2 raros) */
export const MATERIALS = ['bone', 'hide', 'shadow', 'shell', 'horn', 'star', 'abyss'];
/* equipamento do herói: forjado com materiais. at = onde se forja (Ferraria ou Forja Mítica) · eff no herói
   hp/dmg = % · def/lead = valor · relíquias míticas mudam uma habilidade */
export const GEAR_SLOTS = { weapon: ['🗡', 'Arma', 'swords'], armor: ['🛡', 'Armadura', 'helmet'], banner: ['🚩', 'Estandarte', 'scroll_blue'], relic: ['✨', 'Relíquia mítica', 'star_gem'] };
export const GEAR = {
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
export const MYTHIC = {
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
export const AREA_CRYSTAL = {
  'Planície do Castelo': 'royal', 'Campos de Trigo': 'fae', 'Bosque dos Ecos': 'nature', 'Vale Dourado': 'sun', 'Lagoa Prateada': 'moon',
  'Colinas do Vento': 'sky', 'Pântano Sombrio': 'venom', 'Desfiladeiro Rubro': 'fire', 'Terras Altas': 'gear', 'Floresta Antiga': 'rune',
  'Baía dos Corsários': 'ocean', 'Ruínas do Norte': 'spirit', 'Planalto Gelado': 'frost', 'Vale das Cinzas': 'storm', 'Fortaleza Negra': 'blood',
};
export const MYTHIC_DROP = .25;                                   // chance por pagamento do território
export const mythicUrl = id => `assets/ui/crystals/${id}.png`;
export const socketsOf = id => GEAR[id]?.at === 'mythic' ? 2 : 1;   // encaixes de cada peça
/** ícone de um equipamento (cai no ícone do espaço) */
export const gearIcon = id => `assets/ui/icons/${GEAR[id]?.icon ?? GEAR_SLOTS[GEAR[id]?.slot]?.[2] ?? 'chest'}.png`;
/** texto curto do efeito de um equipamento */
export const gearText = g => g.txt ?? Object.entries(g.eff).map(([k, v]) =>
  k === 'lead' ? `+${v} liderança` : k === 'def' ? `+${v} defesa` : `+${Math.round(v * 100)}% ${k === 'hp' ? 'vida' : 'ataque'}`).join(' · ');
/* Santuário das Mil Luas (mundo): o herói treina sozinho, ganhando XP por segundo, inclusive com o jogo fechado.
   Paga em cristais por bloco de tempo; enquanto treina, ele não lidera marchas. (tempos de teste: ajustar no fim) */
export const SANCTUARY = {
  blocks: [{ t: 600, cost: 5 }, { t: 1800, cost: 12 }, { t: 7200, cost: 40 }],
  xpPerSec: lv => 1.2 + lv * .35,
};
/* Masmorra Abissal (mundo): o herói + até 5 tropas descem andares em batalhas automáticas até cair.
   Cada andar dá cristais e materiais; a cada 5 andares um Fragmento Estelar, a cada 10 um Núcleo Abissal.
   Energia limita as descidas. Tropas que caem lá dentro são perdidas; o herói volta ferido. */
export const DUNGEON = {
  energyMax: 5, energyEvery: 1200, team: 5, maxFloors: 60,
  pools: [['skeleton', 'spider', 'shaman'], ['goblin', 'goblinT', 'bat'], ['hyena', 'reaper', 'bee'], ['bear', 'panda', 'turtle']],
  bosses: ['minotaur', 'ogre'],
  mats: ['bone', 'hide', 'shadow', 'shell', 'horn'],
};
/* Ficha do herói (pensando em heróis colecionáveis): 6 atributos, cada um com um "potencial" de 1 a 32
   sorteado uma vez (como IV). Potencial 32 = +10% no atributo (defesa até +3, liderança até +4).
   max = referência para as barras (herói Nv 40, ★★★, bem equipado) */
export const HERO_STATS = [
  { k: 'hp',   name: 'Vida',       short: 'VIDA', max: 3200 },
  { k: 'atk',  name: 'Ataque',     short: 'ATQ',  max: 260 },
  { k: 'def',  name: 'Defesa',     short: 'DEF',  max: 40 },
  { k: 'lead', name: 'Liderança',  short: 'LID',  max: 20 },
  { k: 'spd',  name: 'Velocidade', short: 'VEL',  max: 140 },
  { k: 'agi',  name: 'Agilidade',  short: 'AGI',  max: 150 },
];
/* nota de 0 a 10 do herói (nível, estrelas, potencial, equipamento e raridade) → ranque de poder (não confundir com a raridade) */
export const HERO_TIERS = [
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
export const RARITY = {
  common:    { name: 'Comum',    color: '#a8a8a8', iv: [1, 16],  stars: 2, traits: 1, weight: 55 },
  rare:      { name: 'Raro',     color: '#4fa8ff', iv: [6, 22],  stars: 3, traits: 1, weight: 30 },
  epic:      { name: 'Épico',    color: '#b07cff', iv: [10, 26], stars: 4, traits: 2, weight: 11 },
  legendary: { name: 'Lendário', color: '#ffb02e', iv: [14, 30], stars: 5, traits: 2, weight: 3.5 },
  mythic:    { name: 'Mítico',   color: '#ff4fa0', iv: [18, 32], stars: 6, traits: 3, weight: .5 },
};
export const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic'];
/* catálogo de heróis. look = arte usada (tropa ou monstro já existente, numa cor e tamanho) · hit = quadro do golpe
   base = atributos de partida · skills = habilidades na ordem em que liberam (Nv 1, Nv 5, 1ª ★) · aura = assinatura (Lendário+) */
export const HEROES = {
  aldren:  { name: 'Sir Aldren',             title: 'Cavaleiro Montado',  rarity: 'rare',      cls: 'Cavalaria',  role: 'melee',
             look: { type: 'hero', color: 'blue', scale: 1, hit: 2 },        base: { hp: 380, dmg: 25, def: 5, range: 90, cd: 1.1, speed: 112 }, skills: ['rally', 'charge', 'duel'] },
  auric:   { name: 'Auric, o Dourado',       title: 'Paladino Dourado',   rarity: 'legendary', cls: 'Infantaria', role: 'melee',
             look: { type: 'goldhero', color: 'blue', scale: 1.25, hit: 2 }, base: { hp: 460, dmg: 30, def: 7, range: 66, cd: 1.0, speed: 100 }, skills: ['rally', 'duel', 'charge'],
             aura: { name: 'Glória Dourada', txt: '+10% de ataque e +10% de vida para toda a marcha', eff: { dmg: .1, hp: .1 } } },
};
/* traços: sorteados quando o herói nasce (quantidade pela raridade) */
export const HERO_TRAITS = {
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
export const TAVERN = {
  pity: [50, 45, 40], freeEvery: [600, 480, 360],
  dupFrags:  { common: 10, rare: 15, epic: 20, legendary: 30, mythic: 40 },
  formFrags: { common: 30, rare: 50, epic: 80, legendary: 120, mythic: 160 },
  ascFrags: [0, 10, 20, 40, 60, 80, 100],
};
/* controle RTS das tropas no mundo (selecionar com o mouse e dar ordens): desligado por enquanto */
export const RTS_ENABLED = false;
/* o jeito de jogar de cada herói (popup ao passar o mouse) */
export const HERO_TIPS = {
  aldren:  'Cavaleiro equilibrado: rápido, cura a tropa com o estandarte e caça quem ataca de longe com a carga.',
  auric:   'Lendário de linha de frente: armadura dourada, muita vida e defesa, e uma aura que dá +10% de ataque e de vida a toda a marcha.',
};
export const ARROW_TOWER = { range: 420, dmg: 12, cd: 1.3 };

/* ---------------- conta e multijogador (DESLIGADO por enquanto) ----------------
   Para ligar: siga server/LIGAR-ONLINE.md e preencha os 3 campos abaixo. A chave "anon" do Supabase
   pode ficar no jogo (as regras do banco protegem os dados); a chave "service_role" NUNCA entra aqui. */
export const ONLINE = {
  enabled: true,
  supabaseUrl: 'https://qmcdwojpnsyawrofnmws.supabase.co',   // Project Settings → Data API → Project URL (ex.: 'https://abcdefgh.supabase.co')
  supabaseAnonKey: 'sb_publishable_2TkVgKZo0gOkIOO9sRGWWw_l--p1NcT',   // chave PUBLICÁVEL (pode ficar no jogo). A sb_secret NUNCA entra aqui.
};
/* brasões que o jogador escolhe junto com o nome */
export const PLAYER_CRESTS = ['🦁', '🐺', '🦅', '🐉', '🦉', '🐻', '🦊', '🐗', '🦄', '🐍', '🦂', '👑'];

/* vantagens de nível que não estavam escritas: Estábulo dá XP extra aos heróis · Forja Mítica barateia as relíquias */
export const STABLE_XP = [0, .10, .20];
export const MYTH_DISCOUNT = [0, .15, .30];
/* mostrar as tropas passeando dentro da vila (desligado: a vila fica só com prédios e trabalhadores) */
export const SHOW_TROOPS_IN_VILLAGE = false;

/* ---------------- missões diárias ----------------
   5 por dia, sorteadas pela data (todo mundo do mesmo canto tem as mesmas). goal = [castelo Nv 1, Nv 2+]
   recompensa cresce 50% por nível do Castelo (gemas e selos não) · baú do dia quando todas forem resgatadas */
export const QIC = n => `assets/ui/quest/${n}.png`;
export const MISSIONS = {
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
export const EXPEDITIONS = {
  short: { name: 'Patrulha',         icon: 'compass_gold',  hours: 1, xp: 120, res: { gold: 160, wood: 120, meat: 80 },  mats: 2,  crystal: 0, rare: { seal: .05 },
           txt: 'Ronda curta pelas estradas do reino.' },
  mid:   { name: 'Caçada nos Covis', icon: 'map_alert',     hours: 4, xp: 420, res: { gold: 520, wood: 380, meat: 260 }, mats: 7,  crystal: 1, rare: { seal: .15, star: .12 },
           txt: 'Limpa covis de monstros e traz os materiais.' },
  long:  { name: 'Grande Expedição', icon: 'compass_wings', hours: 8, xp: 900, res: { gold: 1000, wood: 700, meat: 500 }, mats: 15, crystal: 3, rare: { seal: .30, star: .35, abyss: .10 },
           txt: 'Viagem longa a terras distantes: chance de itens raros.' },
};
export const EXP_RARITY = { common: 1, rare: 1.15, epic: 1.3, legendary: 1.5, mythic: 1.75 };
export const EXP_MATS = ['bone', 'hide', 'shadow', 'shell', 'horn'];
export const DAILY = { count: 5, chest: { gold: 600, meat: 300, gems: 2, seal: 1 }, chestIcon: 'crown_pillow' };
