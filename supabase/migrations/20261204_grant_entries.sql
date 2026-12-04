-- Applied 2026-12-04: lets signed-in users use the table; row-level security still limits each to their own entries.
grant select, insert, delete on table public.entries to authenticated;
