import { createClient } from '@supabase/supabase-js';

// Both values are public by design: the publishable key only allows what the
// database's row-level security permits (each account sees only its own entries).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(url, key, {
  auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true },
});
