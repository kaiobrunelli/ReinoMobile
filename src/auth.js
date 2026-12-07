// Telas de conta: entrar (Google ou offline), escolher nome de jogador e o quadro "Conta" nas Opções.
import { PLAYER_CRESTS } from './config.js';
import { Online } from './online.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class AuthUI {
  constructor(online) {
    this.o = online;
    this.crest = online.profile?.crest ?? PLAYER_CRESTS[0];
    $('#nameCrests').innerHTML = PLAYER_CRESTS.map(c => `<button type="button" class="auth__crest" data-crest="${c}">${c}</button>`).join('');
    $('#nameCrests').addEventListener('click', e => { const b = e.target.closest('[data-crest]'); if (b) { this.crest = b.dataset.crest; this.markCrest(); } });
  }
  /** fluxo do começo do jogo: entrar (se ainda não escolheu) e escolher nome (se a conta ainda não tem) */
  async run() {
    if (this.o.needsLogin()) await this.login();
    if (this.o.needsName()) await this.name(false);
    this.hide();
  }
  show(step) {
    $('#auth').hidden = false;
    document.querySelectorAll('#auth [data-step]').forEach(c => { c.hidden = c.dataset.step !== step; });
  }
  hide() { $('#auth').hidden = true; }

  login() {
    this.show('login');
    const off = !this.o.enabled;
    $('#authBadge').innerHTML = off
      ? '🧪 <b>Servidor ainda desligado.</b> O botão do Google abre uma <b>conta de demonstração</b> para você ver o fluxo; nada sai deste computador.'
      : this.o.initError ? `⚠ ${esc(this.o.initError)}` : '';
    $('#authBadge').hidden = !$('#authBadge').innerHTML;
    $('#authErr').textContent = '';
    return new Promise(res => {
      $('#authGoogle').onclick = async () => {
        $('#authErr').textContent = '';
        $('#authGoogle').classList.add('is-busy');
        try { const r = await this.o.signInGoogle(); if (r !== 'redirect') res(); }
        catch (err) { $('#authErr').textContent = err.message; }
        finally { $('#authGoogle').classList.remove('is-busy'); }
      };
      $('#authOffline').onclick = () => { this.o.playOffline(); res(); };
    });
  }

  /** escolher (ou trocar) nome de jogador, brasão e nome do reino */
  name(edit) {
    this.show('name');
    const p = this.o.profile, input = $('#nameInput'), msg = $('#nameMsg'), go = $('#nameGo');
    $('#nameTitle').textContent = edit ? 'Trocar nome' : 'Escolha seu nome';
    $('#nameWho').textContent = this.o.user ? `Conta: ${this.o.user.email}${this.o.mode === 'demo' ? ' (demonstração)' : ''}` : '';
    input.value = p?.username ?? ''; $('#kingdomInput').value = p?.kingdom ?? '';
    this.crest = p?.crest ?? this.crest; this.markCrest();
    $('#nameBack').textContent = edit ? 'Cancelar' : 'Usar outra conta';
    let seq = 0, ok = false;
    const check = async () => {
      const n = input.value.trim(), my = ++seq;
      ok = false; go.classList.add('is-off');
      msg.className = ''; msg.textContent = Online.nameRule(n) || 'Conferindo…';
      if (Online.nameRule(n)) { msg.className = 'bad'; return; }
      const why = await this.o.checkName(n);
      if (my !== seq) return;
      ok = !why; go.classList.toggle('is-off', !ok);
      msg.className = ok ? 'ok' : 'bad'; msg.textContent = ok ? '✓ Nome disponível' : why;
      if (!$('#kingdomInput').value.trim() || $('#kingdomInput').dataset.auto) { $('#kingdomInput').value = `Reino de ${n}`; $('#kingdomInput').dataset.auto = '1'; }
    };
    let t = 0;
    input.oninput = () => { clearTimeout(t); t = setTimeout(check, 300); };
    $('#kingdomInput').oninput = () => { delete $('#kingdomInput').dataset.auto; };
    check();
    setTimeout(() => input.focus(), 50);
    return new Promise(res => {
      go.onclick = async () => {
        if (!ok) return;
        go.classList.add('is-busy');
        try { await this.o.setProfile({ username: input.value.trim(), kingdom: $('#kingdomInput').value, crest: this.crest }); this.hide(); this.renderChip(); this.renderAccount(); res(true); }
        catch (err) { msg.className = 'bad'; msg.textContent = err.message; }
        finally { go.classList.remove('is-busy'); }
      };
      $('#nameBack').onclick = async () => {
        if (edit) { this.hide(); res(false); return; }
        await this.o.signOut(); await this.login(); if (this.o.needsName()) res(await this.name(false)); else { this.hide(); res(true); }
      };
    });
  }
  markCrest() { document.querySelectorAll('#nameCrests [data-crest]').forEach(b => b.classList.toggle('is-on', b.dataset.crest === this.crest)); }

  /** botão do jogador no topo da tela */
  renderChip() {
    const p = this.o.profile, b = $('#btnAccount'); if (!b) return;
    b.innerHTML = `<span class="pchip__crest">${p?.crest ?? '👤'}</span><span class="pchip__name">${esc(p?.username ?? (this.o.mode === 'offline' ? 'Offline' : 'Conta'))}</span>`;
    b.title = p?.username ? `${p.username} · ${p.kingdom}` : 'Conta';
  }
  /** quadro "Conta" nas Opções */
  renderAccount() {
    const o = this.o, p = o.profile, box = $('#acctBox'); if (!box) return;
    box.innerHTML = `
      <div class="acct__card">
        <span class="acct__crest">${p?.crest ?? '👤'}</span>
        <div class="acct__info"><b>${esc(p?.username ?? 'Sem conta')}</b>
          <small>${p?.kingdom ? esc(p.kingdom) + ' · ' : ''}${o.user ? esc(o.user.email) : 'jogando offline'}</small>
          <small class="acct__mode acct__mode--${o.mode}">${o.statusText()}</small></div>
      </div>
      <div class="acct__btns">
        ${o.local ? '' : o.mode === 'offline' ? '<button class="sbtn acct__btn" data-acct="login">Entrar com Google</button>'
          : `<button class="sbtn acct__btn" data-acct="rename">Trocar nome</button><button class="sbtn acct__btn acct__btn--out" data-acct="out">Sair da conta</button>`}
      </div>`;
    box.onclick = async e => {
      const a = e.target.closest('[data-acct]')?.dataset.acct; if (!a) return;
      if (a === 'rename') { $('#settings')?.classList.remove('show'); await this.name(true); return; }
      if (a === 'out' || a === 'login') { await o.signOut(); location.reload(); }   // volta para a tela de entrar
    };
    $('#saveWhere').textContent = o.local ? 'Modo local: o progresso fica só neste navegador, separado do jogo publicado. Para jogar online, abra o endereço publicado.'
      : o.mode === 'online' ? 'O progresso é salvo neste navegador e na nuvem (a cada minuto).' : 'O progresso é salvo neste navegador automaticamente.';
  }
}
