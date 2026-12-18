import { MapPin, Phone, Navigation, Clock, MessageCircle, ShieldAlert } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { CLINIC, FULL_ADDRESS, MAP_LINKS } from '@/lib/clinic';
import { PageHeader } from '@/components/ui/PageHeader';
import { HoursTable } from '@/components/ui/HoursTable';
import { TrackedLink } from '@/components/ui/TrackedLink';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { EmergencyBox } from '@/components/ui/Notices';
import { WA_CATEGORIES, waLink } from '@/lib/whatsapp';
import { Icon } from '@/components/ui/Icon';
import { CLINIC_PHOTOS } from '@/config/clinic-settings';
import { GoogleReviewCard } from '@/components/ui/GoogleReview';

export const metadata = pageMeta({
  title: 'Hubungi Kami & Lokasi – Klinik di Taman Jernang Jaya, Kajang',
  description: `Lokasi ${CLINIC.name}: ${FULL_ADDRESS}. Telefon & WhatsApp ${CLINIC.phoneDisplay}. Dapatkan arah melalui Google Maps atau Waze.`,
  path: '/hubungi',
  keywords: ['Klinik Teras Jernang', 'Klinik Taman Jernang Jaya', 'Klinik Kajang', 'lokasi Poliklinik Flooreka'],
});

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Hubungi Kami" description="Kami sedia membantu. Hubungi kami melalui telefon atau WhatsApp, atau kunjungi klinik kami di Taman Jernang Jaya, Kajang." crumbs={[{ name: 'Hubungi Kami', path: '/hubungi' }]} icon={<MapPin className="h-8 w-8" aria-hidden />} />
      <div className="container-x grid gap-6 py-10 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-6">
          <div className="card p-6 sm:p-8">
            <span className="inline-block rounded-2xl bg-white p-2 ring-1 ring-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/flooreka-teras-jernang.png" alt={`Logo ${CLINIC.name}`} width={312} height={153} className="h-20 w-auto" />
            </span>
            <h2 className="mt-4 text-2xl">{CLINIC.name}</h2>
            <address className="mt-4 space-y-3 not-italic">
              <p className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {FULL_ADDRESS}</p>
              <p className="flex gap-3"><Phone className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden /> <a href={`tel:${CLINIC.phoneIntl}`} className="font-semibold hover:underline">{CLINIC.phoneDisplay}</a> (Telefon & WhatsApp)</p>
            </address>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <TrackedLink href={`tel:${CLINIC.phoneIntl}`} event="call_click" target="contact" className="btn-primary"><Phone className="h-5 w-5" aria-hidden /> Telefon</TrackedLink>
              <TrackedLink href={waLink()} external event="whatsapp_click" target="contact" className="btn-wa"><WhatsAppIcon /> WhatsApp</TrackedLink>
              <TrackedLink href={MAP_LINKS.directions} external event="navigation_click" target="google-contact" className="btn-ghost"><Navigation className="h-5 w-5" aria-hidden /> Google Maps</TrackedLink>
              <TrackedLink href={MAP_LINKS.waze} external event="navigation_click" target="waze-contact" className="btn-ghost"><Navigation className="h-5 w-5" aria-hidden /> Waze</TrackedLink>
            </div>
          </div>
          <div className="card p-6 sm:p-8">
            <h2 className="mb-4 flex items-center gap-2 text-xl"><Clock className="h-5 w-5 text-brand-600" aria-hidden /> Waktu Operasi</h2>
            <HoursTable />
          </div>
        </div>
        <div className="space-y-6">
          <div className="card overflow-hidden p-0">
            <iframe title={`Peta lokasi ${CLINIC.name}`} src={MAP_LINKS.embed} className="h-[420px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
          <div className="card p-6 sm:p-8">
            <h2 className="mb-1 flex items-center gap-2 text-xl"><MessageCircle className="h-5 w-5 text-emerald-600" aria-hidden /> Pertanyaan pantas melalui WhatsApp</h2>
            <p className="mb-4 text-sm text-muted">Pilih kategori – mesej akan disediakan secara automatik.</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {WA_CATEGORIES.map((c) => (
                <li key={c.id}>
                  <TrackedLink href={waLink(c.message)} external event="whatsapp_click" target={`contact-${c.id}`} className="btn-soft w-full justify-start">
                    <Icon name={c.icon} className="h-5 w-5" /> {c.label}
                  </TrackedLink>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex gap-2 text-sm text-muted"><ShieldAlert className="h-4 w-4 shrink-0" aria-hidden /> Demi privasi anda, jangan hantar nombor kad pengenalan atau keputusan ujian perubatan melalui WhatsApp atau laman web.</p>
          </div>
          <GoogleReviewCard source="contact" />
        </div>
        {CLINIC_PHOTOS.length > 0 && (
          <section className="lg:col-span-2" aria-labelledby="galeri">
            <h2 id="galeri" className="mb-4 text-2xl">Galeri Klinik</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CLINIC_PHOTOS.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.src} src={p.src} alt={p.alt} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-soft" loading="lazy" />
              ))}
            </div>
          </section>
        )}
        <EmergencyBox className="lg:col-span-2" />
      </div>
    </>
  );
}
