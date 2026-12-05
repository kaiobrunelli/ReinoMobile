-- Reino · banco do Supabase (rode uma vez em: Supabase → SQL Editor → New query → colar → Run)
-- Perfis dos jogadores (nome único) e o save de cada vila. As regras (RLS) garantem que
-- cada jogador só altera o que é dele, mesmo com a chave "anon" dentro do jogo.

-- ---------- perfis ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  username    text not null check (username ~ '^[A-Za-z0-9_]{3,16}$'),
  kingdom     text check (char_length(kingdom) <= 24),
  crest       text check (char_length(crest) <= 8),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
-- nome único sem diferenciar maiúsculas (Rei_Ana = rei_ana)
create unique index if not exists profiles_username_ci on public.profiles (lower(username));

alter table public.profiles enable row level security;
-- todos podem ver os perfis (para ranking e ver quem é quem no mundo)
create policy "perfis visiveis" on public.profiles for select using (true);
-- cada um cria e edita só o próprio perfil
create policy "cria o proprio perfil" on public.profiles for insert with check (auth.uid() = id);
create policy "edita o proprio perfil" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- save da vila (o jogo envia a cada minuto) ----------
create table if not exists public.villages (
  user_id     uuid primary key references auth.users on delete cascade,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);
alter table public.villages enable row level security;
-- só o dono lê e grava a própria vila
create policy "le a propria vila" on public.villages for select using (auth.uid() = user_id);
create policy "cria a propria vila" on public.villages for insert with check (auth.uid() = user_id);
create policy "grava a propria vila" on public.villages for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Próximas fases (mundo compartilhado): tabelas de territórios/torres por servidor, marchas e eventos
-- ficam para quando houver o processo que roda o mundo 24h (ver LIGAR-ONLINE.md, "Depois").
