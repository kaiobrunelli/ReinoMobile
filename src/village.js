// Cena da VILA: prédios do jogador (com obra animada), geradores com trabalhadores,
// construtores, tropas na praça, bolhas de coleta e o modo de posicionar prédios.
import { TILE, BUILDINGS, RES_ICON, RES_COLOR, RES_NAME, RECIPES, PLAYER, HEROES, SHOW_TROOPS_IN_VILLAGE } from './config.js';
import { A } from './assets.js';
import { Animator, drawFrame } from './anim.js';
import { genVillage } from './tilemap.js';
import { Pathfinder } from './pathfinding.js';
import { Entity, Prop, Tree, GoldRock, Sheep, Unit, Effect, FloatText, Building, tileCenter } from './entities.js';
import { pill } from './render.js';
import { fx } from './gpu.js';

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
export class VillageScene {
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
