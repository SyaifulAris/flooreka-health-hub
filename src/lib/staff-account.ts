/**
 * Akaun kakitangan dengan NAMA PENGGUNA (tanpa emel).
 * Supabase memerlukan emel, jadi nama pengguna disimpan sebagai emel dalaman
 * <nama>@flooreka-health-hub.vercel.app. Tiada emel dihantar ke alamat ini.
 * Mesti sepadan dengan fungsi public._staff_create_user dalam supabase/schema.sql.
 */
export const STAFF_USERNAME_DOMAIN = 'flooreka-health-hub.vercel.app';
export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{1,29}$/;

/** Input log masuk (emel atau nama pengguna) → emel untuk Supabase. */
export function loginEmail(input: string): string {
  const v = input.trim();
  return v.includes('@') ? v : `${v.toLowerCase()}@${STAFF_USERNAME_DOMAIN}`;
}

/** Emel dalaman → nama pengguna; null jika akaun emel biasa. */
export function usernameOf(email: string | null | undefined): string | null {
  const m = new RegExp(`^([^@]+)@${STAFF_USERNAME_DOMAIN.replace(/\./g, '\\.')}$`, 'i').exec(email || '');
  return m ? m[1].toLowerCase() : null;
}

/** Paparan akaun: "Nama pengguna: ain" atau emel. */
export function accountLabel(email: string | null | undefined): string {
  const u = usernameOf(email);
  return u ? `Nama pengguna: ${u}` : email || '';
}
