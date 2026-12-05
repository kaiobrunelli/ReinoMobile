// Animador de folha de sprites: controla quadro, loop e eventos de quadro.
export class Animator {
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

export function drawFrame(ctx, s, frame, x, y, { flip = false, alpha = 1, scale = 1 } = {}) {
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
