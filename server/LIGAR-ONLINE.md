# Como ligar o Reino online

Hoje o jogo já tem as telas de **entrar com Google**, **escolher nome de jogador** e o quadro **Conta** nas Opções.
O servidor está **desligado**: o botão do Google abre uma conta de demonstração (só no seu computador).
Para ligar de verdade são 4 partes, nesta ordem. Nada no código do jogo precisa mudar, só o `ONLINE` em `src/config.js`.

---

## 1. Criar o projeto no Supabase (login + banco)

1. Entre em **supabase.com** → **New project**. Anote a senha do banco.
2. Quando terminar de criar: **SQL Editor** → **New query** → cole todo o arquivo `server/supabase/schema.sql` → **Run**.
   Isso cria as tabelas `profiles` (nome do jogador) e `villages` (save da vila) com as regras de segurança.
3. Em **Project Settings → API** copie:
   - **Project URL** (ex.: `https://abcdefgh.supabase.co`)
   - a chave **anon public**
   - ⚠ A chave **service_role** é secreta: **nunca** coloque no jogo.

## 2. Criar o login do Google

1. Entre em **console.cloud.google.com** → crie um projeto (ex.: "Reino").
2. **APIs e serviços → Tela de consentimento OAuth**: tipo *Externo*, nome do app "Reino", seu e-mail de suporte. Salvar.
3. **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**
   - **URIs de redirecionamento autorizados**: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
     (o endereço exato aparece no Supabase em **Authentication → Providers → Google**)
4. Copie o **ID do cliente** e a **Chave secreta do cliente**.
5. No Supabase: **Authentication → Providers → Google** → ative, cole o ID e a chave secreta → **Save**.

## 3. Publicar o jogo (Vercel)

O login do Google **não funciona abrindo o arquivo** (`file://`): o Google precisa devolver o jogador para um endereço `https`.

1. Suba a pasta `ChienBao` para um repositório no GitHub (ou use o `vercel` na linha de comando).
2. Em **vercel.com → Add New → Project** → escolha o repositório → **Deploy** (é um site estático, sem configuração).
3. Anote o endereço, ex.: `https://reino.vercel.app`.
4. No Supabase: **Authentication → URL Configuration**:
   - **Site URL**: `https://reino.vercel.app`
   - **Redirect URLs**: adicione `https://reino.vercel.app/**` (e `http://localhost:5193/**` para testar no computador)

## 4. Ligar no jogo

Em `src/config.js`:

```js
export const ONLINE = {
  enabled: true,
  supabaseUrl: 'https://abcdefgh.supabase.co',
  supabaseAnonKey: 'cole-aqui-a-chave-anon',
};
```

Depois rode `node tools/bundle-reino.js` e publique de novo.

Pronto. A partir daí:
- **Entrar com Google** abre o login de verdade e volta para o jogo logado.
- No primeiro acesso o jogador escolhe **nome** (único, conferido no banco), **brasão** e **nome do reino**.
- A vila é salva na nuvem **a cada minuto**; ao entrar em outro computador, o save mais novo vale.
- **Jogar offline** continua funcionando (sem conta, salvo só no navegador).

---

## 5. Mapa de 4 jogadores

No Supabase: **SQL Editor → New query** → cole `server/supabase/mapa-4-jogadores.sql` → **Run** (uma vez só).
Cria as tabelas `worlds` e `world_players` e a função `join_world()`: ao entrar, cada jogador recebe um canto
livre de um mapa (0 noroeste · 1 nordeste · 2 sudoeste · 3 sudeste) e sempre volta para o mesmo. Mapa cheio → abre outro.
Sem essa etapa o jogo funciona igual, só que sempre no canto noroeste e sem ver os outros jogadores.

## 6. Mundo compartilhado

No Supabase: **SQL Editor → New query** → cole `server/supabase/mundo-compartilhado.sql` → **Run** (uma vez, depois do passo 5).
Guarda de quem é cada torre e quando cada acampamento volta. As marchas dos outros jogadores chegam ao vivo pelo
**Realtime** (canal `mundo-<id>`): em **Project Settings → Realtime**, deixe ligado **"Allow public access"** (vem ligado).

## 7. Um alvo, um atacante

No Supabase: **SQL Editor → New query** → cole `server/supabase/travar-alvo.sql` → **Run** (uma vez, depois do passo 6).
Quem manda tropas para uma torre ou acampamento trava esse alvo: os outros jogadores não conseguem atacá-lo
até a batalha acabar (ou 15 minutos, se o atacante sair do jogo).

## 8. Atacar a torre de outro jogador

No Supabase: **SQL Editor → New query** → cole `server/supabase/torre-pvp.sql` → **Run** (uma vez, depois do passo 7).
Cada dono publica a guarnição das suas torres. Quem ataca vê essas tropas (na cor do dono), luta contra elas e, se derrubar
a torre, ela passa a ser dele. As tropas derrubadas somem também para o dono — mesmo que ele esteja fora do jogo.

---

## O que cada arquivo faz

| Arquivo | Papel |
|---|---|
| `src/online.js` | Conta (Google pelo Supabase), perfil, conferir nome, save na nuvem. Desligado = modo demonstração |
| `src/auth.js` | Telas: entrar, escolher nome, quadro "Conta" nas Opções, botão do jogador no topo |
| `server/supabase/schema.sql` | Tabelas e regras de segurança do banco |

## Depois (mundo compartilhado)

Para vários jogadores no **mesmo mundo** (territórios disputados, ataques entre jogadores, ranking, guildas) falta
um processo que rode o mundo **24 horas** (as marchas e a renda acontecem mesmo com todo mundo desconectado).
Opções: uma função agendada do Supabase (Edge Function + cron) para coisas simples, ou um servidor pequeno
(Fly.io / Railway) para o mundo em tempo real. As contas e perfis feitos agora já servem para essa fase.
