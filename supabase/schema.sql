-- Execute no Supabase: SQL Editor > New query
create table public.subscriptions (
  email text primary key,
  status text not null default 'inactive',
  raw_event text,
  updated_at timestamptz not null default now()
);
create table public.app_data (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
alter table public.app_data enable row level security;

create policy "ver propria assinatura" on public.subscriptions
  for select to authenticated using (email = lower(auth.jwt()->>'email'));

-- Só quem tem assinatura ativa lê e grava dados (bloqueio no servidor)
create policy "ler dados" on public.app_data for select to authenticated
  using (user_id = auth.uid() and exists (select 1 from public.subscriptions s where s.email = lower(auth.jwt()->>'email') and s.status = 'active'));
create policy "inserir dados" on public.app_data for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.subscriptions s where s.email = lower(auth.jwt()->>'email') and s.status = 'active'));
create policy "atualizar dados" on public.app_data for update to authenticated
  using (user_id = auth.uid() and exists (select 1 from public.subscriptions s where s.email = lower(auth.jwt()->>'email') and s.status = 'active'))
  with check (user_id = auth.uid());
