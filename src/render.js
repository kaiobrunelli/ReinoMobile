// Câmera e desenho em camadas, comum às duas cenas (vila e mundo):
// água → pedras/pato → espuma → terreno → camada "abaixo" da cena → entidades por Y → camada "acima" → nuvens.
import { TILE } from './config.js';
import { A } from './assets.js';
import { drawFrame } from './anim.js';
import { gpu } from './gpu.js';

/** quanto a câmera pode passar da borda do mapa, em fração de meia tela (0,6 = 30% da largura visível) */
const OVERSCROLL = { x: .6, y: .5 };

export class Camera {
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

export class Renderer {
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
export function pill(ctx, text, x, y, { bg = 'rgba(43,29,19,.88)', fg = '#fff3dc', size = 15, pad = 7, border = null } = {}) {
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
