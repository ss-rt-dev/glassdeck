-- Run this in Supabase SQL Editor once

create table if not exists public.presentations (
  id uuid primary key,
  owner_id text not null,
  title text not null default 'Untitled presentation',
  theme_id text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists presentations_owner_id_idx on public.presentations (owner_id);
create index if not exists presentations_updated_at_idx on public.presentations (updated_at desc);

-- Optional RLS (API uses service role; still good practice)
alter table public.presentations enable row level security;

-- No public policies: only service role (server) accesses rows.
-- If you later switch to Supabase Auth, add:
-- create policy "own rows" on public.presentations
--   for all using (auth.uid()::text = owner_id) with check (auth.uid()::text = owner_id);
