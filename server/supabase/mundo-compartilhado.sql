-- Reino · mundo compartilhado (rode UMA vez, depois do mapa-4-jogadores.sql: SQL Editor → New query → colar → Run)
-- Guarda o que é igual para os 4 jogadores do mapa: de quem é cada torre e quando cada acampamento volta.
-- O movimento das tropas vai ao vivo pelo Realtime (canal "mundo-<id>"), sem tabela.

create table if not exists public.world_towers (
  world_id    bigint   not null references public.worlds on delete cascade,
  slot        text     not null,                      -- 'T12' (torre 12 do mapa)
  owner       uuid     references public.profiles (id) on delete set null,
  seat        smallint,                               -- canto do dono (0–3)
  updated_at  timestamptz not null default now(),
  primary key (world_id, slot)
);
create table if not exists public.world_camps (
  world_id    bigint   not null references public.worlds on delete cascade,
  slot        text     not null,                      -- 'C3' acampamento · 'D3' covil
  gen         int      not null default 0,            -- quantas vezes já caiu (decide o próximo lugar dele)
  dead_until  timestamptz,                            -- volta a aparecer nesta hora
  primary key (world_id, slot)
);

alter table public.world_towers enable row level security;
alter table public.world_camps enable row level security;
-- só quem está no mapa lê o estado dele
drop policy if exists "torres do meu mapa" on public.world_towers;
create policy "torres do meu mapa" on public.world_towers for select to authenticated
  using (exists (select 1 from public.world_players p where p.world_id = world_towers.world_id and p.user_id = auth.uid()));
drop policy if exists "acampamentos do meu mapa" on public.world_camps;
create policy "acampamentos do meu mapa" on public.world_camps for select to authenticated
  using (exists (select 1 from public.world_players p where p.world_id = world_camps.world_id and p.user_id = auth.uid()));
-- gravar: só pelas funções abaixo

-- torre conquistada: fica sua se estava livre (ou já era sua)
create or replace function public.claim_tower(w bigint, s text)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare me smallint;
begin
  select p.slot into me from public.world_players p where p.world_id = w and p.user_id = auth.uid();
  if me is null then raise exception 'você não está neste mapa'; end if;
  insert into public.world_towers as t (world_id, slot, owner, seat) values (w, s, auth.uid(), me)
  on conflict (world_id, slot) do update set owner = auth.uid(), seat = me, updated_at = now()
    where t.owner is null or t.owner = auth.uid();
  return found;
end $$;

-- acampamento destruído: conta mais uma queda e marca a volta (ignora se já estava caído)
create or replace function public.kill_camp(w bigint, s text, secs int)
returns int
language plpgsql security definer set search_path = public
as $$
declare g int;
begin
  if not exists (select 1 from public.world_players p where p.world_id = w and p.user_id = auth.uid()) then
    raise exception 'você não está neste mapa';
  end if;
  insert into public.world_camps as c (world_id, slot, gen, dead_until)
    values (w, s, 1, now() + make_interval(secs => greatest(30, least(secs, 3600))))
  on conflict (world_id, slot) do update set gen = c.gen + 1, dead_until = excluded.dead_until
    where c.dead_until is null or c.dead_until < now()
  returning gen into g;
  return g;   -- null = outro jogador derrubou primeiro
end $$;

revoke all on function public.claim_tower(bigint, text) from public, anon;
revoke all on function public.kill_camp(bigint, text, int) from public, anon;
grant execute on function public.claim_tower(bigint, text) to authenticated;
grant execute on function public.kill_camp(bigint, text, int) to authenticated;

notify pgrst, 'reload schema';
