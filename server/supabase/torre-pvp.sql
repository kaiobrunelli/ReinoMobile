-- Reino · atacar a torre de outro jogador (rode UMA vez, depois do travar-alvo.sql: SQL Editor → New query → colar → Run)
-- O dono publica a guarnição de cada torre; quem ataca vê essas tropas, luta contra elas e, se vencer, toma a torre.
-- As baixas causadas ficam guardadas em "loss" até o dono voltar ao jogo (ele perde essas tropas).

alter table public.world_towers add column if not exists garrison jsonb not null default '{}'::jsonb;   -- { "n": {"warrior": 5}, "lv": {"warrior": 2} }
alter table public.world_towers add column if not exists loss     jsonb not null default '{}'::jsonb;   -- { "warrior": 2 } baixas ainda não vistas pelo dono

-- o dono atualiza a guarnição (e confirma que já viu as baixas)
create or replace function public.set_garrison(w bigint, s text, g jsonb)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  update public.world_towers set garrison = coalesce(g, '{}'::jsonb), loss = '{}'::jsonb, updated_at = now()
   where world_id = w and slot = s and owner = auth.uid();
  return found;
end $$;

-- quem está atacando (alvo travado para ele) registra as tropas que derrubou
create or replace function public.hit_garrison(w bigint, s text, d jsonb)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare k text; v int; cur jsonb; l jsonb;
begin
  if not exists (select 1 from public.world_targets t where t.world_id = w and t.slot = s and t.user_id = auth.uid() and t.until > now()) then
    return false;
  end if;
  select garrison, loss into cur, l from public.world_towers where world_id = w and slot = s for update;
  if not found then return false; end if;
  for k, v in select key, value::int from jsonb_each_text(coalesce(d, '{}'::jsonb)) loop
    if v <= 0 or v > 200 then continue; end if;
    l := jsonb_set(l, array[k], to_jsonb(coalesce((l ->> k)::int, 0) + v));
    if cur ? 'n' and (cur -> 'n') ? k then
      cur := jsonb_set(cur, array['n', k], to_jsonb(greatest(0, (cur -> 'n' ->> k)::int - v)));
    end if;
  end loop;
  update public.world_towers set garrison = cur, loss = l, updated_at = now() where world_id = w and slot = s;
  return true;
end $$;

-- venceu a batalha: a torre passa para quem atacou (só com o alvo travado para ele)
create or replace function public.conquer_tower(w bigint, s text)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare me smallint;
begin
  select p.slot into me from public.world_players p where p.world_id = w and p.user_id = auth.uid();
  if me is null then raise exception 'você não está neste mapa'; end if;
  if not exists (select 1 from public.world_targets t where t.world_id = w and t.slot = s and t.user_id = auth.uid() and t.until > now()) then
    return false;
  end if;
  insert into public.world_towers as t (world_id, slot, owner, seat) values (w, s, auth.uid(), me)
  on conflict (world_id, slot) do update set owner = auth.uid(), seat = me, garrison = '{}'::jsonb, loss = '{}'::jsonb, updated_at = now();
  delete from public.world_targets where world_id = w and slot = s;
  return true;
end $$;

revoke all on function public.set_garrison(bigint, text, jsonb) from public, anon;
revoke all on function public.hit_garrison(bigint, text, jsonb) from public, anon;
revoke all on function public.conquer_tower(bigint, text) from public, anon;
grant execute on function public.set_garrison(bigint, text, jsonb) to authenticated;
grant execute on function public.hit_garrison(bigint, text, jsonb) to authenticated;
grant execute on function public.conquer_tower(bigint, text) to authenticated;

notify pgrst, 'reload schema';
