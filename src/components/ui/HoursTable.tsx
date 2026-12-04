'use client';
import { useEffect, useState } from 'react';
import { DAY_NAMES_MS, malaysiaNow } from '@/lib/clinic';
import { useClinicSettings } from '@/lib/remote';
import { OpenStatusBadge } from '../layout/OpenStatus';

const ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export function HoursTable({ compact = false }: { compact?: boolean }) {
  const { data } = useClinicSettings();
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(malaysiaNow().day), []);
  if (!data.hours || Object.keys(data.hours).length === 0) {
    return (
      <div className="text-sm">
        <OpenStatusBadge />
        <p className="mt-1 text-muted">
          Waktu operasi akan dipaparkan selepas ditetapkan oleh pihak klinik. Sila hubungi klinik melalui WhatsApp atau telefon untuk pengesahan.
        </p>
      </div>
    );
  }
  return (
    <div>
      <OpenStatusBadge className="mb-2 text-sm" />
      <table className={`w-full ${compact ? 'text-sm' : ''}`}>
        <caption className="sr-only">Waktu operasi klinik</caption>
        <tbody>
          {ORDER.map((d) => {
            const h = data.hours?.[d];
            const isToday = today === d;
            return (
              <tr key={d} className={isToday ? 'font-bold text-brand-700 dark:text-brand-300' : ''}>
                <th scope="row" className="py-1 pr-4 text-left font-medium">
                  {DAY_NAMES_MS[d]} {isToday && <span className="chip ml-1 bg-brand-50 px-2 py-0 text-xs dark:bg-brand-900">Hari ini</span>}
                </th>
                <td className="py-1 text-right tabular-nums">
                  {!h || h.closed || h.sessions.length === 0 ? 'Tutup' : h.sessions.map((s) => `${s.open} – ${s.close}`).join(', ')}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {data.note && <p className="mt-2 text-sm text-muted">{data.note}</p>}
    </div>
  );
}
