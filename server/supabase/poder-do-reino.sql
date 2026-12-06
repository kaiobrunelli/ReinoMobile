-- Reino · poder de cada reino (rode UMA vez: Supabase → SQL Editor → New query → colar → Run)
-- O jogo grava o poder do seu reino no seu perfil (a cada minuto, se mudou) e lê o dos outros jogadores
-- do mesmo mapa para mostrar a placa "PODER" em cima de cada castelo no Mundo.
-- Quem pode gravar: só o dono do perfil (a política "edita o proprio perfil" do schema.sql já cobre isso).

alter table public.profiles add column if not exists power integer not null default 0 check (power >= 0);

notify pgrst, 'reload schema';
