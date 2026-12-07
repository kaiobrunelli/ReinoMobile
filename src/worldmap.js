// Cena do MUNDO: mapa externo com o castelo do jogador e acampamentos inimigos.
// As tropas marcham pelo mapa (A*) e o combate é automático. Saque entregue ao voltar.
import { CAMP_LEVEL_MULT, LEVEL_MULT, TILE, areaFlag, badgeOf, AREA_CRYSTAL, campDef, campName, campTint, CAMP_RESPAWN, AREA, TOWER, CRYSTAL, HERO, HERO_SKILLS, HEROES, DUNGEON, ARROW_TOWER, COLORS, UNITS, UNIT_SHEETS, MILITARY, PLAYER, RES_COLOR, GEM_DROP, afterDefense, RAID, BOSS, BOSS_CAMP } from './config.js';
import { A } from './assets.js';
import { genWorld, HOME, HOMES, WORLD_SITES, setHomeSlot, hash } from './tilemap.js';
/** 12.345 → "12,3 mil" · 1.250.000 → "1,25 mi" */
const fmtPower = n => n >= 1e6 ? `${(n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} mi` : n >= 1e4 ? `${(n / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : Math.round(n).toLocaleString('pt-BR');
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
import { Pathfinder } from './pathfinding.js';
import { Entity, Prop, Tree, GoldRock, Sheep, Building, Castle, Unit, tinted, Effect, FloatText, Arrow, dist, teamRing } from './entities.js';
import { Animator } from './anim.js';

import { pill } from './render.js';
import { fx } from './gpu.js';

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

export class WorldScene {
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
