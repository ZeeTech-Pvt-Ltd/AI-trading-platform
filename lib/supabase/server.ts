import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// SSR server client (anon key + user session cookies). Use this for auth
// checks in Server Components, Server Actions and route handlers — it reads
// the logged-in admin's session. For full database access on the server,
// use `db` from '@/lib/supabase' (service_role) instead.
export async function createSupabaseServer() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component — safe to ignore, the middleware
            // refreshes the session cookie instead.
          }
        },
      },
    },
  );
}
