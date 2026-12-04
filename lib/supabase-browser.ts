'use client';

import { createBrowserClient } from '@supabase/ssr';

// Browser client for the admin panel (auth + row edits). Uses the public anon
// key, so it can only do what Row Level Security policies allow.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function createSupabaseBrowser() {
  return createBrowserClient(supabaseUrl, anonKey);
}
