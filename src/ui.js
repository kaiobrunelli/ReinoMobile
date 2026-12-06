// HUD em DOM com as peças de interface do Tiny Swords: recursos, painéis de prédio/acampamento,
// loja de construção, melhorias de tropa (Nv 1–3), envio de marcha e minimapa do mundo.
import { TOWER, EXPEDITIONS, EXP_MATS, QIC, MISSIONS, DAILY, gearIcon, UIC, badgeUrl, MYTHIC, AREA_CRYSTAL, MYTHIC_DROP, mythicUrl, campImgUrl, campName, packUrl, ICON, RES_ICON, RES_NAME, BUILDINGS, SHOP_ORDER, UNITS, MILITARY, UNIT_UPGRADE_COST, LEVEL_MULT,
  BUILD_TIME, buildTimeOf, newBuildTime, SHOP_GROUPS, TRAIN_TIME, RESEARCH_TIME, BUILDERS, COLORS, PLAYER, unitStats, SKILLS, SKILL_BRANCHES, SKILL_SHEETS, GEM_DROP, skillBonus, trainTimeOf, queueMaxOf, AREA, resIcon, RECIPES, recipeCost, IRON_PRICE, RAID, CAMP_RESPAWN, CRAFT_QUEUE, HERO, HERO_TREES, HERO_TALENTS, talentText, BUILD_PERKS, PERK_LABEL, CRYSTAL, TILE, HERO_SKILLS, GEAR, GEAR_SLOTS, gearText, ASCEND, MATERIALS, SANCTUARY, DUNGEON, HERO_STATS, HERO_TIERS, HEROES, RARITY, RARITY_ORDER, HERO_TRAITS, TAVERN, RTS_ENABLED, STABLE_XP, MYTH_DISCOUNT, HERO_TIPS, areaFlag, maxLvOf, BOSS, buildersAt } from './config.js';
import { A } from './assets.js';
import { mix } from './sound.js';
import { gpu } from './gpu.js';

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
export function levelInfo(type, lv) {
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

export class HUD {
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

export { LEVEL_MULT };
