'use client';
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabase } from './supabase';
import { OPERATING_HOURS, OPERATING_HOURS_NOTE, SERVICES, DOCTORS } from '@/config/clinic-settings';
import type { DoctorItem, NewsItem, Promotion, QuizQuestion, ServiceItem, Tip, WeeklyHours } from './types';
import { PROMO_COLUMNS, mapDbPromotion, type DbPromotion } from './promo-map';

const cache = new Map<string, Promise<unknown>>();

/**
 * Ambil data daripada Supabase (jika dikonfigurasi) dengan nilai sandaran statik.
 * Jika backend belum dikonfigurasi atau gagal, kandungan statik digunakan.
 */
export function useRemote<T>(key: string, fetcher: (sb: SupabaseClient) => Promise<T | null>, fallback: T) {
  const [state, setState] = useState<{ data: T; loading: boolean; remote: boolean }>({
    data: fallback,
    loading: true,
    remote: false,
  });
  useEffect(() => {
    let alive = true;
    const sb = getSupabase();
    if (!sb) {
      setState({ data: fallback, loading: false, remote: false });
      return;
    }
    if (!cache.has(key)) cache.set(key, fetcher(sb).catch(() => null));
    (cache.get(key) as Promise<T | null>).then((d) => {
      if (!alive) return;
      setState(d === null || d === undefined ? { data: fallback, loading: false, remote: false } : { data: d, loading: false, remote: true });
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });

export type ClinicSettings = {
  hours: WeeklyHours | null;
  note: string | null;
  emergencyBanner: string | null;
};

export function useClinicSettings() {
  return useRemote<ClinicSettings>(
    'settings',
    async (sb) => {
      const { data, error } = await sb.from('clinic_settings').select('operating_hours, hours_note, emergency_banner, emergency_active').eq('id', 1).maybeSingle();
      if (error || !data) return null;
      return {
        hours: (data.operating_hours as WeeklyHours) || null,
        note: data.hours_note || null,
        emergencyBanner: data.emergency_active ? data.emergency_banner : null,
      };
    },
    { hours: OPERATING_HOURS, note: OPERATING_HOURS_NOTE, emergencyBanner: null },
  );
}

/**
 * Promosi aktif. `initial` dikira di pelayan (Supabase atau fail statik) supaya HTML
 * awal (SEO) dan hidrasi sepadan; selepas dimuatkan, data terkini daripada Supabase
 * menggantikannya (perubahan oleh pendaftar kelihatan serta-merta).
 */
export function usePromotions(initial: Promotion[] = []) {
  const state = useRemote<Promotion[]>(
    'promotions',
    async (sb) => {
      const d = today();
      const { data, error } = await sb
        .from('promotions')
        .select(PROMO_COLUMNS)
        .eq('active', true)
        .or(`start_date.is.null,start_date.lte.${d}`)
        .or(`end_date.is.null,end_date.gte.${d}`)
        .order('sort', { ascending: true })
        .limit(60);
      if (error || !data) return null;
      return (data as unknown as DbPromotion[]).map(mapDbPromotion);
    },
    [],
  );
  const data = useMemo(() => (state.remote ? state.data : initial), [state.remote, state.data, initial]);
  return { ...state, data };
}

export function useServices() {
  return useRemote<ServiceItem[]>(
    'services',
    async (sb) => {
      const { data, error } = await sb.from('services').select('id,name,name_en,icon,description,details,image_url,confirmed,promo').order('sort');
      if (error || !data?.length) return null;
      return data.map((s) => ({ ...s, nameEn: s.name_en, promo: s.promo || undefined })) as ServiceItem[];
    },
    SERVICES,
  );
}

export function useDoctors() {
  return useRemote<DoctorItem[]>(
    'doctors',
    async (sb) => {
      const { data, error } = await sb.from('doctors').select('id,name,title,qualifications,photo_url').eq('active', true).order('sort');
      if (error) return null;
      return data as DoctorItem[];
    },
    DOCTORS,
  );
}

export function useNews(fallback: NewsItem[]) {
  return useRemote<NewsItem[]>(
    'news',
    async (sb) => {
      const { data, error } = await sb
        .from('news')
        .select('id,title,category,body,source_title,source_url,published_at,updated_at,emergency')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(30);
      if (error || !data?.length) return null;
      const db: NewsItem[] = data.map((n) => ({
        id: n.id,
        title: n.title,
        category: n.category,
        body: n.body,
        source: { title: n.source_title, url: n.source_url || undefined },
        publishedAt: n.published_at,
        updatedAt: (n.updated_at || n.published_at).slice(0, 10),
        emergency: n.emergency,
      }));
      return [...db, ...fallback];
    },
    fallback,
  );
}

export function useExtraQuiz() {
  return useRemote<QuizQuestion[]>(
    'quiz',
    async (sb) => {
      const { data, error } = await sb.from('quiz_questions').select('id,category,level,question,options,answer,explanation').eq('status', 'published').limit(500);
      if (error) return null;
      return data.map((q) => ({ id: `db-${q.id}`, category: q.category, level: q.level, q: q.question, options: q.options, answer: q.answer, explain: q.explanation })) as QuizQuestion[];
    },
    [],
  );
}

export function useExtraTips() {
  return useRemote<Tip[]>(
    'tips',
    async (sb) => {
      const { data, error } = await sb.from('tips').select('id,text,theme,source_title,source_url').eq('status', 'published').limit(500);
      if (error) return null;
      return data.map((t, i) => ({ id: 10000 + i, text: t.text, theme: t.theme, source: { title: t.source_title, url: t.source_url || undefined } }));
    },
    [],
  );
}

export type WaitingSlide = { id: string; kind: string; title: string; body: string; image_url?: string | null; duration_sec?: number | null };

export function useWaitingSlides() {
  return useRemote<WaitingSlide[]>(
    'waiting',
    async (sb) => {
      const { data, error } = await sb.from('waiting_room_slides').select('id,kind,title,body,image_url,duration_sec').eq('active', true).order('sort');
      if (error) return null;
      return data as WaitingSlide[];
    },
    [],
  );
}
