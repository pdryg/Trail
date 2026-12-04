# Trail

A calm daily check-in and journal: reflect at night, act in small pieces, plan once a month.

- `app/page.jsx`: the phone screens (sign-in, morning entry, energy tap, reflection, day logged).
- `lib/prompts.js`: the prompt library. Add or edit prompts here.
- `lib/day.js`: the day rules (4am reset, morning until 2pm, evening from 5pm).
- `supabase/migrations/`: the database setup. Entries are private to each account via row-level security.

Hosted on Vercel; every push to `main` goes live.
