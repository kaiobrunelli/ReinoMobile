// Camada da GPU (WebGL): água animada com espuma na costa, partículas e chuva (o shader de noite existe, mas fica desligado: night = 0). Tudo aqui é GERADO POR CÓDIGO: nenhuma imagem do jogo vai para a GPU, então
// funciona com o jogo aberto pelo arquivo (file://).
// Segurança: qualquer erro, contexto perdido ou GPU fraca (render por software) → a camada desliga sozinha
// e o Canvas volta a desenhar tudo como antes. Opções → "Efeitos da GPU" liga/desliga. ?gpu=0 desliga, ?gpu=1 força.
import { TILE } from './config.js';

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

export const gpu = new Gpu();
/** atalho para os outros módulos soltarem partículas sem se preocupar se a GPU está ligada */
export const fx = (kind, x, y, mul) => { try { gpu.burst(kind, x, y, mul); } catch (e) { gpu.fail(e); } };
