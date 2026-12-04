import { createClient } from '@supabase/supabase-js';

// Server-only client. Uses the service_role key so server components, route
// handlers and server actions can read/write the whole DB. NEVER import this
// in a Client Component or "use client" file — the service_role key is a secret.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    'Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY',
  );
}

export const db = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    // No user session on the server side — this client acts as the backend.
    persistSession: false,
    autoRefreshToken: false,
  },
});
