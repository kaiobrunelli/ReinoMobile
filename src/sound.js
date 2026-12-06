// Som de fundo da batalha: toca baixinho enquanto há golpes no mapa do mundo
// e some com um fade de ~1s quando a batalha termina (acampamento destruído, tropa derrotada ou recuo).
// Usa <audio> comum, então funciona abrindo o index.html direto do disco.

/* ---------------- mixer: volume geral, da música e dos efeitos (0..1) ----------------
   Ajustado no painel de Opções e salvo neste navegador. Todo som multiplica o seu volume por aqui. */
const MIX_KEY = 'reino.volume';
export const mix = {
  master: 1, music: 1, sfx: 1,
  get musicGain() { return this.master * this.music; },
  get sfxGain() { return this.master * this.sfx; },
  load() { try { Object.assign(this, JSON.parse(localStorage.getItem(MIX_KEY) || '{}')); } catch {} },
  save() { try { localStorage.setItem(MIX_KEY, JSON.stringify({ master: this.master, music: this.music, sfx: this.sfx })); } catch {} },
  listeners: [],
  set(k, v) { this[k] = Math.max(0, Math.min(1, v)); this.save(); this.listeners.forEach(f => f()); },
};
mix.load();
/* builds de teste (servidor local localhost/127.0.0.1): música e efeitos SEMPRE zerados, desde o carregamento,
   sem mexer no volume salvo do jogo de verdade (aberto pelo arquivo). ?som=1 na URL libera o som no teste. */
export const TEST_MUTE = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !/[?&]som=1/.test(location.search);
if (TEST_MUTE) { mix.master = mix.music = mix.sfx = 0; mix.save = () => {}; }

const SRC = 'assets/sfx/batalha.mp3';
const VOL_WORLD = 0.22;     // volume no mapa do mundo (onde a luta aparece)
const VOL_VILLAGE = 0.07;   // ainda dá para ouvir de longe quando se está na vila
const QUIET_AFTER = 2.5;    // segurança: segundos sem golpes = batalha acabou
const FADE_IN = 0.6;        // volume por segundo ao entrar
const FADE_OUT_TIME = 1.0;  // segundos para sumir ao acabar

export class BattleSound {
  constructor() {
    this.a = new Audio(SRC);
    this.a.loop = true;
    this.a.preload = 'auto';
    this.a.volume = 0;
    this.lastHit = -99;
    this.quietUntil = 0;
    this.t = 0;
  }

  /** chamado a cada golpe (dano) no mundo */
  hit() { if (this.t >= this.quietUntil) this.lastHit = this.t; }
  /** a batalha acabou: começa o fade de ~1s na hora (flechas que ainda caem não religam o som) */
  end() { this.lastHit = -99; this.quietUntil = this.t + 2; }

  get fighting() { return this.t - this.lastHit < QUIET_AFTER; }

  update(dt, mode) {
    this.t += dt;
    const a = this.a;
    const target = this.fighting ? (mode === 'world' ? VOL_WORLD : VOL_VILLAGE) * mix.sfxGain : 0;
    if (target > 0 && a.paused) {
      // começa do início a cada batalha nova; o navegador pode bloquear até o primeiro clique
      if (a.volume === 0) a.currentTime = 0;
      a.play().catch(() => {});
    }
    // ao sair, a velocidade é fixada pelo volume do momento: some em FADE_OUT_TIME, suave
    if (target < a.volume) { if (!this.outRate) this.outRate = Math.max(.02, a.volume) / FADE_OUT_TIME; } else this.outRate = 0;
    const step = (target < a.volume ? this.outRate : FADE_IN) * dt;
    a.volume = Math.max(0, Math.min(1, a.volume + Math.max(-step, Math.min(step, target - a.volume))));
    if (target === 0 && a.volume <= 0.001 && !a.paused) a.pause();
  }
}

/* ---------------- música de fundo ----------------
   Bem baixa (~7%), em loop. O navegador só deixa tocar depois do primeiro clique/tecla,
   então ela começa no primeiro gesto. Ligada/desligada fica salvo neste navegador. */
const MUSIC_SRC = 'assets/sfx/musica.mp3';
const MUSIC_VOL = 0.0792;  // era 0.10 → 0.085 → 0.072 (−15% duas vezes) → +10%
const MUSIC_KEY = 'reino.musica';

export class Music {
  constructor() {
    this.a = new Audio(MUSIC_SRC);
    this.a.loop = true;
    this.a.preload = 'auto';
    this.k = 1;   // 1 = tocando normal · 0 = calada (a música do chefe tomou o lugar)
    this.a.volume = MUSIC_VOL * mix.musicGain;
    mix.listeners.push(() => { this.a.volume = MUSIC_VOL * mix.musicGain * this.k; });
    let saved = null;
    try { saved = localStorage.getItem(MUSIC_KEY); } catch {}
    this.on = saved !== '0';
    const start = () => { if (this.on) this.play(); };
    addEventListener('pointerdown', start, { once: true });
    addEventListener('keydown', start, { once: true });
    if (this.on) this.play();   // pode falhar sem gesto; o primeiro clique tenta de novo
  }
  play() { if (this.k > 0) this.a.play().catch(() => {}); }
  /** troca de música: duck = true abaixa até sumir (e pausa); false volta devagar · ~1,5s */
  duck(dt, duck) {
    const k = Math.max(0, Math.min(1, this.k + (duck ? -dt : dt) / 1.5));
    if (k === this.k) return;
    this.k = k; this.a.volume = MUSIC_VOL * mix.musicGain * k;
    if (k === 0) this.a.pause(); else if (this.on && this.a.paused) this.a.play().catch(() => {});
  }
  toggle() {
    this.on = !this.on;
    try { localStorage.setItem(MUSIC_KEY, this.on ? '1' : '0'); } catch {}
    if (this.on) this.play(); else this.a.pause();
    return this.on;
  }
}

/* ---------------- música do chefe ----------------
   Tambores e trompa de guerra: entra quando suas tropas pisam no território do chefe e dura a batalha toda.
   Volume base 50% (vezes o volume de música). Troca com a música normal em ~1,5s (uma some enquanto a outra entra). */
const BOSS_SRC = 'assets/sfx/chefe.mp3';
const BOSS_VOL = 0.5;
export class BossMusic {
  constructor(music) {
    this.music = music;
    this.a = new Audio(BOSS_SRC); this.a.loop = true; this.a.preload = 'auto'; this.a.volume = 0;
    this.k = 0;
  }
  update(dt, on) {
    on = on && this.music.on;                     // música desligada nas Opções: não toca nenhuma
    this.music.duck(dt, on);
    const k = Math.max(0, Math.min(1, this.k + (on ? dt : -dt) / 1.5));
    if (on && this.a.paused) { if (this.k === 0) this.a.currentTime = 0; this.a.play().catch(() => {}); }   // batalha nova: começa da trompa
    this.k = k; this.a.volume = Math.min(1, BOSS_VOL * mix.musicGain * k);
    if (k === 0 && !this.a.paused) this.a.pause();
  }
}

/* ---------------- clique dos botões ----------------
   Toca em qualquer <button> da interface, bem baixo (12%).
   Cada clique usa uma cópia do áudio, então cliques rápidos se sobrepõem sem cortar. */
const CLICK_SRC = 'assets/sfx/clique.mp3';
const CLICK_VOL = 0.12;

export class ClickSound {
  constructor() {
    this.a = new Audio(CLICK_SRC);
    this.a.preload = 'auto';
    document.addEventListener('click', e => { if (e.target.closest('button')) this.play(); }, true);
  }
  play() {
    const a = this.a.cloneNode();
    a.volume = CLICK_VOL * mix.sfxGain;
    a.play().catch(() => {});
  }
}

/* ---------------- sons de ambiente da vila ----------------
   Loop que entra/sai com fade conforme algo acontece:
   serrando = obra em andamento (10%) · cortando madeira = Serraria (4,25%) · minerando = Mina (3,6%). */
export class AmbientLoop {
  constructor(src, vol) {
    this.a = new Audio(src);
    this.a.loop = true;
    this.a.preload = 'auto';
    this.a.volume = 0;
    this.vol = vol;
  }
  update(dt, active) {
    const a = this.a, target = active ? this.vol * mix.sfxGain : 0;
    if (target > 0 && a.paused) a.play().catch(() => {});   // só toca depois do 1º clique na página
    const step = this.vol * 2 * dt;                           // fade de ~0,5s
    a.volume = Math.max(0, Math.min(1, a.volume + Math.max(-step, Math.min(step, target - a.volume))));
    if (target === 0 && a.volume <= 0.001 && !a.paused) a.pause();
  }
}
export const SAW_SRC = 'assets/sfx/serrando.mp3';
export const CHOP_SRC = 'assets/sfx/cortando.mp3';
export const MINE_SRC = 'assets/sfx/minerando.mp3';   // picareta na Mina de Ouro
export const MARCH_SRC = 'assets/sfx/marcha.mp3';   // tropas andando no mundo (ida e volta)

/* ---------------- efeito curto (one-shot) ----------------
   Ex.: passar o mouse numa habilidade e abrir o popup. Cópia por toque para não cortar. */
export class OneShot {
  constructor(src, vol) { this.a = new Audio(src); this.a.preload = 'auto'; this.vol = vol; }
  play() { const a = this.a.cloneNode(); a.volume = this.vol * mix.sfxGain; a.play().catch(() => {}); }
}
export const HOVER_SRC = 'assets/sfx/hover.mp3';
export const DONE_SRC = 'assets/sfx/concluido.mp3';   // obra/melhoria concluída
export const FORGE_SRC = 'assets/sfx/forjando.mp3';   // ferreiro martelando (janela da Ferraria aberta e forjando)
export const COINS_SRC = 'assets/sfx/moedas.mp3';     // compra no Mercado
