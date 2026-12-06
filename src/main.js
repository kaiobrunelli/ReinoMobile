// Ponto de entrada: carrega assets, cria o estado, as duas cenas (vila e mundo),
// liga entrada (mouse/toque/teclado), troca de modo, loop e salvamento automático.
import { loadAll } from './assets.js';
import { gpu } from './gpu.js';
import { GameState } from './state.js';
import { VillageScene } from './village.js';
import { WorldScene } from './worldmap.js';
import { Camera, Renderer } from './render.js';
import { HUD, levelInfo } from './ui.js';
import { Online } from './online.js';
import { AuthUI } from './auth.js';
import { BattleSound, Music, BossMusic, ClickSound, AmbientLoop, SAW_SRC, CHOP_SRC, MINE_SRC, MARCH_SRC, OneShot, HOVER_SRC, DONE_SRC, FORGE_SRC, COINS_SRC } from './sound.js';
import { BUILDINGS, UNITS, SKILLS, RTS_ENABLED, TILE, RES_NAME, MYTHIC, MISSIONS } from './config.js';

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
