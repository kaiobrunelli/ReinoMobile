-- Reino · um alvo, um atacante (rode UMA vez, depois do mundo-compartilhado.sql: SQL Editor → New query → colar → Run)
-- Quando um jogador manda tropas para uma torre ou acampamento, o alvo fica travado para ele:
-- os outros jogadores do mapa não conseguem atacar até a batalha acabar (ou 15 min, se ele sair do jogo).

create table if not exists public.world_targets (
  world_id  bigint   not null references public.worlds on delete cascade,
  slot      text     not null,                         -- 'T12' torre · 'C3' acampamento · 'D3' covil
  user_id   uuid     not null references public.profiles (id) on delete cascade,
  seat      smallint not null,
  until     timestamptz not null,
  primary key (world_id, slot)
);
alter table public.world_targets enable row level security;
drop policy if exists "alvos do meu mapa" on public.world_targets;
create policy "alvos do meu mapa" on public.world_targets for select to authenticated
  using (exists (select 1 from public.world_players p where p.world_id = world_targets.world_id and p.user_id = auth.uid()));

-- trava o alvo para quem chamou (true) · false = outro jogador já está atacando
create or replace function public.lock_target(w bigint, s text)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare me smallint;
begin
  select p.slot into me from public.world_players p where p.world_id = w and p.user_id = auth.uid();
  if me is null then raise exception 'você não está neste mapa'; end if;
  insert into public.world_targets as t (world_id, slot, user_id, seat, until)
    values (w, s, auth.uid(), me, now() + interval '15 minutes')
  on conflict (world_id, slot) do update set user_id = auth.uid(), seat = me, until = excluded.until
    where t.until < now() or t.user_id = auth.uid();
  return found;
end $$;

-- batalha acabou (vitória, derrota ou retirada): libera o alvo
create or replace function public.unlock_target(w bigint, s text)
returns void
language sql security definer set search_path = public
as $$
  delete from public.world_targets where world_id = w and slot = s and user_id = auth.uid();
$$;

revoke all on function public.lock_target(bigint, text) from public, anon;
revoke all on function public.unlock_target(bigint, text) from public, anon;
grant execute on function public.lock_target(bigint, text) to authenticated;
grant execute on function public.unlock_target(bigint, text) to authenticated;

notify pgrst, 'reload schema';
