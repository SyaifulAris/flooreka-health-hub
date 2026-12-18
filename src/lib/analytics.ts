'use client';
import { getSupabase } from './supabase';

/**
 * Analitik agregat TANPA maklumat peribadi.
 * Hanya jenis peristiwa + sasaran (contoh: 'game_play' + 'dam-ular') direkod.
 * Tiada IP, ID pengguna, input kalkulator atau maklumat kesihatan individu.
 */
export type AnalyticsEvent =
  | 'page_view' | 'article_view' | 'search' | 'game_play' | 'quiz_complete'
  | 'whatsapp_click' | 'call_click' | 'navigation_click' | 'promo_click' | 'tip_share' | 'review_click';

const sent = new Set<string>();

export function track(event: AnalyticsEvent, target = '', value?: number) {
  try {
    if (typeof window === 'undefined') return;
    if (localStorage.getItem('fhh-no-analytics') === '1') return;
    const key = `${event}:${target}`;
    // elak kiraan berulang dalam sesi yang sama untuk paparan halaman/permainan
    if ((event === 'page_view' || event === 'article_view' || event === 'game_play') && sent.has(key)) return;
    sent.add(key);
    const sb = getSupabase();
    if (!sb) return;
    const clean = String(target).toLowerCase().replace(/[^a-z0-9\-_/ ]/g, '').slice(0, 80);
    const row: Record<string, unknown> = { event, target: clean };
    if (typeof value === 'number' && Number.isFinite(value)) row.value = Math.max(0, Math.min(100, Math.round(value)));
    void sb.from('analytics_events').insert(row).then(() => undefined, () => undefined);
  } catch {
    /* abaikan */
  }
}
