import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLIC_URL, SUPABASE_PUBLISHABLE_KEY } from '@/config/supabase-public';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || SUPABASE_PUBLIC_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(url && anon && /^https:\/\//.test(url));

let browserClient: SupabaseClient | null = null;

/** Klien Supabase untuk pelayar (sesi admin disimpan dalam localStorage). */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (typeof window === 'undefined') {
    return createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  if (!browserClient) {
    browserClient = createClient(url, anon, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fhh-admin-auth' },
    });
  }
  return browserClient;
}

/** Klien pelayan (build/ISR) – hanya membaca kandungan yang diterbitkan (RLS). */
export function getServerSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  return createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
}
