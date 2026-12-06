-- Reino · mapas de 6 reinos (rode UMA vez: Supabase → SQL Editor → New query → colar → Run)
-- Depois do mapa-4-jogadores.sql, mundo-compartilhado.sql, travar-alvo.sql e torre-pvp.sql.
-- O que muda:
--   • cada mapa aceita 6 jogadores (assentos 0–5: 0 noroeste · 1 nordeste · 2 sudoeste · 3 sudeste · 4 norte · 5 sul)
--   • quem já tinha assento (0–3) continua no mesmo mapa e no mesmo canto
--   • o terreno mudou (grade 7×3, territórios menores): torres, acampamentos caídos e alvos travados do mapa
--     antigo apontam para lugares que não existem mais, então são apagados (vila, tropas e heróis ficam no jogo)

-- assentos 0–5
alter table public.world_players drop constraint if exists world_players_slot_check;
alter table public.world_players add constraint world_players_slot_check check (slot between 0 and 5);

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
  -- já tem reino: volta para ele
  select p.world_id, p.slot into w, s from public.world_players p where p.user_id = auth.uid();
  if found then
    return query select w, s;
    return;
  end if;
  if not exists (select 1 from public.profiles pr where pr.id = auth.uid()) then
    raise exception 'escolha o nome de jogador antes';
  end if;
  -- um de cada vez: dois jogadores nunca pegam o mesmo reino
  perform pg_advisory_xact_lock(424242);
  select wo.id into w from public.worlds wo
   where (select count(*) from public.world_players p where p.world_id = wo.id) < 6
   order by wo.id
   limit 1;
  if w is null then
    insert into public.worlds default values returning id into w;
  end if;
  select min(g)::smallint into s from generate_series(0, 5) g
   where not exists (select 1 from public.world_players p where p.world_id = w and p.slot = g);
  insert into public.world_players (world_id, slot, user_id) values (w, s, auth.uid());
  return query select w, s;
end;
$$;

revoke all on function public.join_world() from public, anon;
grant execute on function public.join_world() to authenticated;

-- estado do terreno antigo (as tabelas existem se os outros scripts já foram rodados)
do $$
begin
  if to_regclass('public.world_towers') is not null then delete from public.world_towers; end if;
  if to_regclass('public.world_camps') is not null then delete from public.world_camps; end if;
  if to_regclass('public.world_targets') is not null then delete from public.world_targets; end if;
end $$;

notify pgrst, 'reload schema';
