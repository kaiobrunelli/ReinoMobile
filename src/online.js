// Camada online (contas e multijogador) — por enquanto DESLIGADA.
// Desligada (padrão): o botão "Entrar com Google" abre um MODO DEMONSTRAÇÃO (conta de mentira, só neste
// navegador) para ver todo o fluxo; "Jogar offline" joga sem conta. Nada sai do computador.
// Para LIGAR: siga server/LIGAR-ONLINE.md (Supabase + Google) e preencha ONLINE em config.js.
// Com ela ligada: login de verdade pelo Google (Supabase Auth), perfil com nome único e o save da vila na nuvem.
import { ONLINE } from './config.js';

const LS = 'reino.conta.v1';
const RESERVED = ['admin', 'administrador', 'moderador', 'mod', 'reino', 'sistema', 'suporte', 'null', 'undefined', 'teste'];
/** aberto pelo arquivo (dois cliques no index.html): modo local — joga offline e nunca fala com o servidor */
export const LOCAL = location.protocol === 'file:' || new URLSearchParams(location.search).has('local');   // ?local força o modo local (teste)
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';

const loadScript = src => new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.async = true;
  s.onload = res; s.onerror = () => rej(new Error('Não deu para carregar o serviço de login (sem internet?)'));
  document.head.appendChild(s);
});

export class Online {
  constructor() {
    this.mode = 'none';      // none (ainda não escolheu) · offline (sem conta) · demo (servidor desligado) · online
    this.user = null;        // { id, email, name }
    this.profile = null;     // { username, kingdom, crest }
    this.client = null;      // cliente do Supabase (só ligado)
  }
  /** a configuração está completa e ligada? */
  get enabled() { return !LOCAL && !!(ONLINE.enabled && ONLINE.supabaseUrl && ONLINE.supabaseAnonKey); }
  get local() { return LOCAL; }
  /** o login do Google exige o jogo publicado num endereço http(s): aberto pelo arquivo não volta do Google */
  get canRedirect() { return location.protocol === 'https:' || location.protocol === 'http:'; }

  async init() {
    // modo local: sem tela de entrar, sem carregar o Supabase (sem cliente, nenhuma chamada consegue sair)
    if (LOCAL) { this.mode = 'offline'; this.user = null; this.profile = null; return this; }
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LS) || 'null'); } catch { saved = null; }
    if (this.enabled) {
      try {
        await loadScript(SUPABASE_JS);
        this.client = window.supabase.createClient(ONLINE.supabaseUrl, ONLINE.supabaseAnonKey);
        const { data } = await this.client.auth.getSession();   // volta do Google: a sessão vem no endereço
        if (data.session) {
          const u = data.session.user;
          this.mode = 'online';
          this.user = { id: u.id, email: u.email, name: u.user_metadata?.full_name ?? u.email };
          await this.fetchProfile();
          return this;
        }
      } catch (err) { console.warn(err); this.initError = err.message; }
      if (saved?.mode === 'offline') this.mode = 'offline';   // quem escolheu jogar sem conta continua assim
      return this;
    }
    if (saved && (saved.mode === 'offline' || saved.mode === 'demo')) Object.assign(this, { mode: saved.mode, user: saved.user ?? null, profile: saved.profile ?? null });
    return this;
  }
  needsLogin() { return this.mode === 'none'; }
  needsName() { return (this.mode === 'demo' || this.mode === 'online') && !this.profile?.username; }

  /** botão "Entrar com Google" */
  async signInGoogle() {
    if (this.enabled) {
      if (!this.canRedirect) throw new Error('Para entrar com o Google, abra o jogo pelo endereço publicado (https), não pelo arquivo.');
      const { error } = await this.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) throw error;
      return 'redirect';   // a página vai para o Google e volta logada
    }
    // servidor desligado: conta de demonstração (só neste navegador)
    this.mode = 'demo';
    this.user = { id: 'demo-' + Math.random().toString(36).slice(2, 10), email: 'demonstracao@reino.local', name: 'Conta de demonstração' };
    this.persist();
    return 'demo';
  }
  playOffline() { this.mode = 'offline'; this.user = null; this.profile = null; this.persist(); }

  /** regras do nome: 3 a 16 letras (sem acento), números ou _ */
  static nameRule(n) {
    if (!n) return 'Escolha um nome';
    if (n.length < 3) return 'Mínimo de 3 caracteres';
    if (n.length > 16) return 'Máximo de 16 caracteres';
    if (!/^[A-Za-z0-9_]+$/.test(n)) return 'Use só letras sem acento, números ou _';
    if (RESERVED.includes(n.toLowerCase())) return 'Esse nome é reservado';
    return '';
  }
  /** '' se o nome pode ser usado; senão, o motivo */
  async checkName(n) {
    const why = Online.nameRule(n); if (why) return why;
    if (this.mode === 'online') {
      const { data, error } = await this.client.from('profiles').select('id').ilike('username', n).limit(1);
      if (error) return 'Não deu para conferir o nome agora';
      if (data.length && data[0].id !== this.user.id) return 'Esse nome já está em uso';
      return '';
    }
    await new Promise(r => setTimeout(r, 250));   // demonstração: só as regras (sem servidor para conferir)
    return '';
  }
  async setProfile({ username, kingdom, crest }) {
    const why = await this.checkName(username); if (why) throw new Error(why);
    const p = { username, kingdom: (kingdom || '').trim() || `Reino de ${username}`, crest: crest || '🦁' };
    if (this.mode === 'online') {
      const { error } = await this.client.from('profiles').upsert({ id: this.user.id, ...p, updated_at: new Date().toISOString() });
      if (error) throw new Error(error.code === '23505' ? 'Esse nome já está em uso' : 'Não deu para salvar o perfil');
    }
    this.profile = p; this.persist();
  }
  async fetchProfile() {
    const { data } = await this.client.from('profiles').select('username, kingdom, crest').eq('id', this.user.id).maybeSingle();
    this.profile = data ?? null;
  }
  async signOut() {
    if (LOCAL) return;   // modo local: sempre offline
    if (this.mode === 'online') { try { await this.client.auth.signOut(); } catch {} }
    this.mode = 'none'; this.user = null; this.profile = null;
    try { localStorage.removeItem(LS); } catch {}
  }
  persist() { try { localStorage.setItem(LS, JSON.stringify({ mode: this.mode, user: this.user, profile: this.profile })); } catch {} }

  /* ---------- mapa de 4 jogadores ---------- */
  /** entra num mapa (o servidor escolhe um canto livre; quem já tem canto volta para o mesmo) · sem servidor: null */
  async joinWorld() {
    this.world = null; this.rivals = [];
    if (this.mode !== 'online') return null;
    const { data, error } = await this.client.rpc('join_world');
    if (error) { console.warn('join_world', error); this.worldError = error.message; return null; }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    this.world = { id: row.world, seat: row.seat };
    await this.fetchRivals();
    return this.world;
  }
  /** grava o poder do seu reino no perfil (os rivais leem a cada minuto) · só quando muda mais de 1% */
  async publishPower(p) {
    if (this.mode !== 'online' || !this.user || this.noPower) return;
    if (this.sentPower && Math.abs(p - this.sentPower) <= this.sentPower * .01) return;
    const { error } = await this.client.from('profiles').update({ power: p }).eq('id', this.user.id);
    if (error) { if (/power/.test(error.message)) this.noPower = true; return; }   // coluna ainda não existe no banco
    this.sentPower = p;
  }
  /** os outros jogadores do mesmo mapa: [{ slot, username, crest, kingdom, power }] */
  async fetchRivals() {
    if (this.mode !== 'online' || !this.world) return null;
    let { data, error } = await this.client.from('world_players').select('slot, user_id, profiles(username, crest, kingdom, power)').eq('world_id', this.world.id);
    if (error) ({ data, error } = await this.client.from('world_players').select('slot, user_id, profiles(username, crest, kingdom)').eq('world_id', this.world.id));   // sem o poder-do-reino.sql
    if (error) return null;
    this.rivals = data.filter(r => r.user_id !== this.user.id).map(r => ({ slot: r.slot, ...(r.profiles ?? {}) }));
    return this.rivals;
  }

  /** estado compartilhado do mapa: { seed, towers: {slot: canto}, camps: {slot: {gen, until(ms)}} } · null sem servidor */
  async fetchWorldState() {
    if (this.mode !== 'online' || !this.world) return null;
    const w = this.world.id;
    const [t, c, l] = await Promise.all([
      this.client.from('world_towers').select('slot, seat, owner, garrison, loss').eq('world_id', w)
        .then(r => r.error ? this.client.from('world_towers').select('slot, seat, owner').eq('world_id', w) : r),   // sem o torre-pvp.sql: só os donos
      this.client.from('world_camps').select('slot, gen, dead_until').eq('world_id', w),
      this.client.from('world_targets').select('slot, seat, until').eq('world_id', w),
    ]);
    const locks = {};
    for (const r of l.data ?? []) locks[r.slot] = { seat: r.seat, until: Date.parse(r.until) };
    if (t.error || c.error) { console.warn('mundo compartilhado indisponível', t.error ?? c.error); this.sharedError = (t.error ?? c.error).message; return { seed: w, towers: {}, camps: {} }; }
    const towers = {}, camps = {}, garrisons = {}, losses = {};
    for (const r of t.data) if (r.owner) { towers[r.slot] = r.seat; if (r.garrison) garrisons[r.slot] = r.garrison; if (r.loss && Object.keys(r.loss).length) losses[r.slot] = r.loss; }
    for (const r of c.data) camps[r.slot] = { gen: r.gen, until: r.dead_until ? Date.parse(r.dead_until) : 0 };
    return { seed: w, towers, camps, locks, garrisons, losses };
  }
  /** canal ao vivo do mapa (Realtime broadcast): marchas, torres e acampamentos dos outros jogadores */
  joinChannel(handlers) {
    if (this.mode !== 'online' || !this.world) return null;
    const ch = this.client.channel('mundo-' + this.world.id, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'squads' }, ({ payload }) => handlers.squads?.(payload.seat, payload.s ?? []))
      .on('broadcast', { event: 'tower' }, ({ payload }) => handlers.tower?.(payload.slot, payload.seat))
      .on('broadcast', { event: 'camp' }, ({ payload }) => handlers.camp?.(payload.slot, payload.gen, payload.until))
      .on('broadcast', { event: 'lock' }, ({ payload }) => handlers.lock?.(payload.slot, payload.seat, payload.until))
      .on('broadcast', { event: 'unlock' }, ({ payload }) => handlers.unlock?.(payload.slot))
      .on('broadcast', { event: 'garrison' }, ({ payload }) => handlers.garrison?.(payload.slot, payload.seat, payload.g))
      .on('broadcast', { event: 'hit' }, ({ payload }) => handlers.hit?.(payload.slot, payload.d))
      .on('broadcast', { event: 'hello' }, () => handlers.hello?.())
      .subscribe(st => { this.live = st === 'SUBSCRIBED'; if (this.live) ch.send({ type: 'broadcast', event: 'hello', payload: { seat: this.world.seat } }).catch(() => {}); });
    this.channel = ch;
    const seat = this.world.seat, send = (event, payload) => { if (this.live) ch.send({ type: 'broadcast', event, payload }).catch(() => {}); };
    return {
      sendSquads: s => send('squads', { seat, s }),
      /** true = alvo é seu · false = outro jogador chegou primeiro · null = sem servidor (deixa atacar) */
      lockTarget: async slot => {
        const { data, error } = await this.client.rpc('lock_target', { w: this.world.id, s: slot });
        if (error) return null;
        if (data) send('lock', { slot, seat, until: Date.now() + 15 * 60 * 1000 });
        return !!data;
      },
      unlockTarget: async slot => {
        await this.client.rpc('unlock_target', { w: this.world.id, s: slot });
        send('unlock', { slot });
      },
      /** sua guarnição numa torre (os outros veem e lutam contra ela) */
      setGarrison: async (slot, g) => {
        send('garrison', { slot, seat, g });
        const { error } = await this.client.rpc('set_garrison', { w: this.world.id, s: slot, g });
        if (error) console.warn('set_garrison', error.message);
      },
      /** guarnição de uma torre direto do banco */
      fetchGarrison: async slot => {
        const { data, error } = await this.client.from('world_towers').select('garrison').eq('world_id', this.world.id).eq('slot', slot).maybeSingle();
        if (error) { console.warn('fetchGarrison', error.message); return null; }
        return data?.garrison ?? null;
      },
      /** baixas que você causou na guarnição de outro jogador */
      hitGarrison: async (slot, d) => {
        send('hit', { slot, d });
        const { error } = await this.client.rpc('hit_garrison', { w: this.world.id, s: slot, d });
        if (error) console.warn('hit_garrison', error.message);
      },
      /** tomar a torre de outro jogador (o servidor confere que o alvo está travado para você) */
      conquerTower: async slot => {
        const { data, error } = await this.client.rpc('conquer_tower', { w: this.world.id, s: slot });
        if (error) console.warn('conquer_tower', error.message);
        if (!error && data) send('tower', { slot, seat });
        return !error && !!data;
      },
      claimTower: async slot => {
        const { data, error } = await this.client.rpc('claim_tower', { w: this.world.id, s: slot });
        if (!error && data) send('tower', { slot, seat });
      },
      killCamp: async (slot, secs) => {
        const { data, error } = await this.client.rpc('kill_camp', { w: this.world.id, s: slot, secs });
        if (!error && data) send('camp', { slot, gen: data, until: Date.now() + secs * 1000 });
      },
    };
  }

  /* ---------- save da vila na nuvem (só com o servidor ligado) ---------- */
  /** envia o save local para a nuvem */
  async pushSave(json) {
    if (this.mode !== 'online' || !json) return false;
    const { error } = await this.client.from('villages').upsert({ user_id: this.user.id, data: JSON.parse(json), updated_at: new Date().toISOString() });
    this.lastPush = error ? null : Date.now();
    return !error;
  }
  /** ao entrar: se a nuvem tem um save mais novo que o deste navegador, ele passa a valer */
  async syncDown(key) {
    if (this.mode !== 'online') return false;
    const { data } = await this.client.from('villages').select('data').eq('user_id', this.user.id).maybeSingle();
    if (!data?.data) return false;
    let local = null; try { local = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
    if ((data.data.savedAt ?? 0) > (local?.savedAt ?? 0)) { localStorage.setItem(key, JSON.stringify(data.data)); return true; }
    return false;
  }
  /** texto curto da situação (tela de Opções) */
  statusText() {
    if (LOCAL) return '📁 Modo local (aberto pelo arquivo): nada é enviado ao servidor';
    return { online: '☁ Online: seu reino é salvo na nuvem', demo: '🧪 Demonstração: servidor ainda desligado (nada sai deste computador)',
      offline: '💾 Offline: o reino fica salvo só neste navegador', none: 'Sem conta' }[this.mode];
  }
}
