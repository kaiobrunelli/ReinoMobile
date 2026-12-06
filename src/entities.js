// Entidades: cenário animado, prédios com vida, unidades com IA de combate, projéteis e efeitos.
import { TILE, unitStats, UNIT_SHEETS } from './config.js';
import { A } from './assets.js';
import { Animator, drawFrame } from './anim.js';
import { hash } from './tilemap.js';

/** cópia de uma imagem com um filtro aplicado, feita uma vez e guardada (ctx.filter em cada desenho é caro) */
const TINT = new WeakMap();
export function tinted(img, filter) {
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
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const tileCenter = (tx, ty) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 + 10 });

export class Entity {
  constructor(x, y) { this.id = NEXT_ID++; this.x = x; this.y = y; this.alive = true; this.sortBias = 0; }
  get sortY() { return this.y + this.sortBias; }
  update() {}
  draw() {}
}

/* ---------------- cenário ---------------- */
export class Prop extends Entity {
  constructor(sheet, x, y, { offset = 0, flip = false, sortBias = 0 } = {}) {
    super(x, y);
    this.anim = new Animator(sheet, { offset });
    this.flip = flip; this.sortBias = sortBias;
  }
  update(dt) { this.anim.update(dt); }
  draw(ctx) { this.anim.draw(ctx, this.x, this.y, { flip: this.flip }); }
}

export class Tree extends Entity {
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

export class GoldRock extends Entity {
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

export class Sheep extends Entity {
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
export class Building extends Entity {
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
export class Castle extends Building {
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
export class Effect extends Entity {
  constructor(sheet, x, y, { scale = 1, sortBias = 40, alpha = 1 } = {}) {
    super(x, y);
    this.anim = new Animator(sheet, { loop: false });
    this.scale = scale; this.sortBias = sortBias; this.alpha = alpha;
  }
  update(dt) { this.anim.update(dt); if (this.anim.done) this.alive = false; }
  draw(ctx) { this.anim.draw(ctx, this.x, this.y, { scale: this.scale, alpha: this.alpha }); }
}

export class FloatText extends Entity {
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

export class Arrow extends Entity {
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
export class MagicBolt extends Entity {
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
export function teamRing(ctx, x, y, color, s = 1) {
  ctx.save(); ctx.globalAlpha = .6; ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 2, 24 * s, 8 * s, 0, 0, 7); ctx.stroke(); ctx.restore();
}
/* ---------------- unidades ----------------
   O "mundo" que a unidade recebe precisa ter: pf, toTile, walkableAt, landAt,
   nearestEnemy, mostInjuredAlly, siegeTarget, rallyPoint, damage, heal, effect, add */
export class Unit extends Entity {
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
