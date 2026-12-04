-- Applied to the Trail Supabase project on 2026-12-04.
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  slot text not null check (slot in ('morning', 'evening')),
  energy text check (energy in ('drained', 'okay', 'good')),
  pillar text,
  prompt text not null,
  body text not null default '',
  parked text,
  created_at timestamptz not null default now(),
  unique (user_id, day, slot)
);
create index entries_user_day_idx on public.entries (user_id, day desc);
alter table public.entries enable row level security;
create policy "Owners read their entries" on public.entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "Owners add their entries" on public.entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Owners delete their entries" on public.entries for delete to authenticated using ((select auth.uid()) = user_id);
