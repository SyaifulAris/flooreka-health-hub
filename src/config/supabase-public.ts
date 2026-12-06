/**
 * Sambungan Supabase AWAM (bukan rahsia).
 * - URL projek dan "publishable key" memang direka untuk didedahkan kepada pelayar;
 *   keselamatan data dikawal oleh Row Level Security (RLS) dalam supabase/schema.sql.
 * - JANGAN letak kunci "secret"/"service_role" di sini atau di mana-mana fail repositori.
 * - Pemboleh ubah persekitaran NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   (jika ditetapkan di Vercel) akan menggantikan nilai ini.
 */
export const SUPABASE_PUBLIC_URL = 'https://opejbgxsjcyocquvnbbw.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_pVdZMrPszlVJerVaw_KrJw_QZcw-WCg';
