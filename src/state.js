// Estado persistente do jogador e todas as regras de economia:
// obras com tempo, produção dos geradores, fila de treino, melhorias de unidade e salvamento.
import { MISSIONS, DAILY, EXPEDITIONS, EXP_RARITY, EXP_MATS } from './config.js';
import { BUILDINGS, UNITS, MILITARY, START, AREA, WORLD_VERSION, RECIPES, recipeCost, IRON_PRICE, BUILD_TIME, buildTimeOf, newBuildTime, TRAIN_TIME, RESEARCH_TIME, BUILDERS, UNIT_UPGRADE_COST, SKILLS, skillBonus, MYTHIC, MYTHIC_DROP, socketsOf, buildPerks, trainTimeOf, queueMaxOf, CRAFT_QUEUE, RAID, HERO, HERO_TALENTS, talentPerks, mergePerks, unitStats, afterDefense, HERO_STATS, GEAR, ASCEND, HERO_SKILLS, SANCTUARY, DUNGEON, HEROES, RARITY, RARITY_ORDER, HERO_TRAITS, TAVERN, STABLE_XP, MYTH_DISCOUNT, VILLAGE_MAP, VILLAGE_SHIFT, maxLvOf, buildersAt } from './config.js';

import { LOCAL } from './online.js';

const SAVE_KEY = 'reino.vila.v1';
/** modo local (aberto pelo arquivo) é de teste: começa com isto de cada recurso e de gemas */
const LOCAL_START = 10000, LOCAL_BOOST_KEY = 'reino.local.10k';
/** "herói nenhum": só para as telas não quebrarem antes do primeiro recrutamento */
const NO_HERO = Object.freeze({ id: 0, def: 'aldren', lv: 1, xp: 0, talents: {}, woundUntil: 0, stars: 0, gear: {}, iv: { hp: 16, atk: 16, def: 16, lead: 16, spd: 16, agi: 16 }, traits: [], where: 'none' });
const OFFLINE_CAP = 4 * 3600;   // no máximo 4h de produção offline

export class GameState {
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
