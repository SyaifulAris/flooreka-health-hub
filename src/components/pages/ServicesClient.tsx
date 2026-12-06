'use client';
import Link from 'next/link';
import { ArrowRight, ClipboardList, UserRound } from 'lucide-react';
import { useServices, useDoctors } from '@/lib/remote';
import { serviceMessage, waLink } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import { Icon } from '../ui/Icon';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

export function ServicesClient() {
  const { data, loading } = useServices();
  const { data: doctors } = useDoctors();
  const confirmed = data.filter((s) => s.confirmed);
  return (
    <div className="space-y-12">
      {!loading && confirmed.length === 0 ? (
        <div className="card flex flex-col items-center gap-5 p-8 text-center sm:p-12">
          <span className="icon-tile h-16 w-16 bg-brand-50 text-brand-600 dark:bg-brand-900"><ClipboardList className="h-8 w-8" aria-hidden /></span>
          <div>
            <h2 className="text-2xl">Senarai perkhidmatan sedang dikemas kini</h2>
            <p className="mx-auto mt-2 max-w-xl text-muted">
              Senarai perkhidmatan penuh akan dipaparkan sebaik sahaja disahkan oleh pihak klinik. Untuk sebarang pertanyaan mengenai rawatan, pemeriksaan kesihatan atau vaksinasi, sila hubungi kami.
            </p>
          </div>
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-wa" onClick={() => track('whatsapp_click', 'services-empty')}>
            <WhatsAppIcon /> Tanya perkhidmatan melalui WhatsApp
          </a>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {confirmed.map((s) => (
            <li key={s.id} className="card card-hover flex flex-col p-6">
              {s.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.image_url} alt={s.name} className="mb-4 aspect-video w-full rounded-2xl object-cover" loading="lazy" />
              ) : (
                <span className="icon-tile mb-4 h-14 w-14 bg-gradient-to-br from-brand-100 to-leaf-100 text-brand-700 dark:from-brand-900 dark:to-leaf-900 dark:text-brand-200">
                  <Icon name={s.icon} className="h-7 w-7" />
                </span>
              )}
              <h2 className="text-xl">{s.name}</h2>
              {s.nameEn && <p className="text-xs font-semibold uppercase tracking-wide text-muted">{s.nameEn}</p>}
              <p className="mt-2 flex-1 text-muted">{s.description}</p>
              {s.details && <p className="mt-2 whitespace-pre-line text-sm text-muted">{s.details}</p>}
              {s.promo && (
                <Link href={`/promosi/${s.promo}`} className="mt-3 inline-flex items-center gap-1 self-start text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">
                  Lihat harga & promosi <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
              <a href={waLink(serviceMessage(s.name))} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', `service-${s.id}`)} className="btn-wa mt-5">
                <WhatsAppIcon /> Tanya melalui WhatsApp
              </a>
            </li>
          ))}
        </ul>
      )}
      {doctors.length > 0 && (
        <section aria-labelledby="doktor">
          <h2 id="doktor" className="mb-5 text-2xl">Doktor Kami</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((d) => (
              <li key={d.id} className="card p-5 text-center">
                {d.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.photo_url} alt={d.name} className="mx-auto h-28 w-28 rounded-full object-cover" loading="lazy" />
                ) : (
                  <span className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900"><UserRound className="h-12 w-12" aria-hidden /></span>
                )}
                <p className="mt-3 font-bold">{d.name}</p>
                {d.title && <p className="text-sm text-muted">{d.title}</p>}
                {d.qualifications && <p className="text-xs text-muted">{d.qualifications}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
