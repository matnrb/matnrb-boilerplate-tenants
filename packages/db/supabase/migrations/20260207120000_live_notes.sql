create table if not exists public.live_notes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  content text not null default '',
  updated_at timestamptz not null default now()
);

alter publication supabase_realtime add table public.live_notes;

alter table public.live_notes enable row level security;

create policy "Users can view their live note"
  on public.live_notes
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their live note"
  on public.live_notes
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their live note"
  on public.live_notes
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
