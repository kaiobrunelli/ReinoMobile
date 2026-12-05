-- Reino · mapas de 4 jogadores (rode UMA vez: Supabase → SQL Editor → New query → colar → Run)
-- Cada mapa tem 4 cantos. Ao entrar, o jogador recebe um canto livre (ou volta para o mesmo de sempre).
-- Quando um mapa enche, o próximo jogador abre um mapa novo.

create table if not exists public.worlds (
  id          bigserial primary key,
  created_at  timestamptz not null default now()
);

create table if not exists public.world_players (
  world_id   bigint   not null references public.worlds on delete cascade,
  slot       smallint not null check (slot between 0 and 3),   -- 0 noroeste · 1 nordeste · 2 sudoeste · 3 sudeste
  user_id    uuid     not null unique references public.profiles (id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (world_id, slot)
);

alter table public.worlds enable row level security;
alter table public.world_players enable row level security;
-- logado vê os mapas e quem está em cada canto (para mostrar os rivais)
drop policy if exists "mapas visiveis" on public.worlds;
create policy "mapas visiveis" on public.worlds for select to authenticated using (true);
drop policy if exists "jogadores visiveis" on public.world_players;
create policy "jogadores visiveis" on public.world_players for select to authenticated using (true);
-- ninguém insere direto: só pela função abaixo, que escolhe o canto livre

create or replace function public.join_world()
returns table (world bigint, seat smallint)
language plpgsql
security definer
set search_path = public
as $$
declare
  w bigint;
  s smallint;
begin
  if auth.uid() is null then
    raise exception 'precisa estar logado';
  end if;
  -- já tem canto: volta para ele
  select p.world_id, p.slot into w, s from public.world_players p where p.user_id = auth.uid();
  if found then
    return query select w, s;
    return;
  end if;
  if not exists (select 1 from public.profiles pr where pr.id = auth.uid()) then
    raise exception 'escolha o nome de jogador antes';
  end if;
  -- um de cada vez: dois jogadores nunca pegam o mesmo canto
  perform pg_advisory_xact_lock(424242);
  select wo.id into w from public.worlds wo
   where (select count(*) from public.world_players p where p.world_id = wo.id) < 4
   order by wo.id
   limit 1;
  if w is null then
    insert into public.worlds default values returning id into w;
  end if;
  select min(g)::smallint into s from generate_series(0, 3) g
   where not exists (select 1 from public.world_players p where p.world_id = w and p.slot = g);
  insert into public.world_players (world_id, slot, user_id) values (w, s, auth.uid());
  return query select w, s;
end;
$$;

revoke all on function public.join_world() from public, anon;
grant execute on function public.join_world() to authenticated;

notify pgrst, 'reload schema';
