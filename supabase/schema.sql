-- Progresso do painel: uma linha por usuário.
create table if not exists public.progresso (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.progresso enable row level security;

-- Cada usuário só lê e grava a própria linha.
drop policy if exists "progresso: dono lê" on public.progresso;
create policy "progresso: dono lê" on public.progresso
  for select using (auth.uid() = user_id);

drop policy if exists "progresso: dono cria" on public.progresso;
create policy "progresso: dono cria" on public.progresso
  for insert with check (auth.uid() = user_id);

drop policy if exists "progresso: dono atualiza" on public.progresso;
create policy "progresso: dono atualiza" on public.progresso
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
