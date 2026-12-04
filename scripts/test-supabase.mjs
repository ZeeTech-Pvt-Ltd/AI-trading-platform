// Quick connectivity check against Supabase.
// Run: node --env-file=.env.local scripts/test-supabase.mjs
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing env vars. Run with: node --env-file=.env.local scripts/test-supabase.mjs');
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

// This query is a real network call to PostgREST. It proves both reachability
// AND that the key is accepted: a valid key on a missing table returns a
// "relation ... does not exist" error; an invalid key returns a 401/JWT error.
const { data, error } = await db.from('authors').select('*').limit(1);

if (error) {
  const msg = error.message || String(error);
  if (/does not exist|relation|PGRST/i.test(msg)) {
    console.log('✅ Connection OK — Supabase reachable and key accepted.');
    console.log('   (Table "authors" does not exist yet — that is expected, we create it next.)');
  } else {
    console.log('❌ PostgREST error:', msg);
  }
} else {
  console.log('✅ Connection OK — "authors" table already exists.');
  console.log('   Rows returned:', data.length);
}
