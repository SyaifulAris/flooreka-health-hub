import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BadgeInfo, BookOpen, ClipboardList, Info, Maximize2, Phone, Tag, TriangleAlert } from 'lucide-react';
import { pageMeta, jsonLd } from '@/lib/seo';
import { CLINIC, SITE_URL } from '@/lib/clinic';
import { promoMessage, waLink } from '@/lib/whatsapp';
import { isPromoActive, fmtRM, allPrices, PROMO_TYPE_LABEL } from '@/content/promotions';
import { getPromotions, getPromotionBySlug } from '@/lib/server-data';
import { PageHeader } from '@/components/ui/PageHeader';
import { Disclaimer, EmergencyBox } from '@/components/ui/Notices';
import { TrackedLink } from '@/components/ui/TrackedLink';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { PromoTile, PromoValidity } from '@/components/home/PromoList';
import { fmtDate } from '@/components/ui/format';

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getPromotions()).filter((p) => p.slug).map((p) => ({ slug: p.slug! }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPromotionBySlug(slug);
  if (!p) return { title: 'Promosi tidak ditemui', robots: { index: false } };
  const poster = p.posters?.[0];
  return pageMeta({
    title: `${p.title} di Kajang`,
    description: p.summary || p.description,
    path: `/promosi/${p.slug}`,
    image: poster?.jpg || poster?.src,
    imageWidth: poster?.width,
    imageHeight: poster?.height,
    imageAlt: poster?.alt,
    keywords: p.keywords,
    noindex: !isPromoActive(p),
  });
}

export default async function PromoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPromotionBySlug(slug);
  if (!p) redirect('/promosi');
  const active = isPromoActive(p);
  const url = `${SITE_URL}/promosi/${p.slug}`;
  const others = (await getPromotions()).filter((x) => x.id !== p.id && x.slug);
  const wa = waLink(p.whatsapp_message || promoMessage(p.title));
  const hasPrices = allPrices(p).length > 0;

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: p.title,
    description: p.summary || p.description,
    url,
    image: (p.posters || []).map((x) => `${SITE_URL}${x.jpg || x.src}`),
    serviceType: PROMO_TYPE_LABEL[p.type] || p.type,
    provider: { '@id': `${SITE_URL}/#clinic` },
    areaServed: { '@type': 'City', name: 'Kajang' },
    offers: allPrices(p).map((x) => ({
      '@type': 'Offer',
      name: x.label,
      price: x.price.toFixed(2),
      priceCurrency: 'MYR',
      url,
      availability: active ? 'https://schema.org/InStock' : 'https://schema.org/Discontinued',
      ...(p.start_date ? { validFrom: p.start_date } : {}),
      ...(p.end_date ? { validThrough: `${p.end_date}T23:59:59+08:00` } : {}),
    })),
  };

  return (
    <>
      <PageHeader
        title={p.title}
        description={p.summary}
        crumbs={[{ name: 'Promosi', path: '/promosi' }, { name: p.title, path: `/promosi/${p.slug}` }]}
        icon={<Tag className="h-8 w-8" aria-hidden />}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(serviceLd)} />

      <div className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        {/* Poster */}
        <div className="space-y-5 lg:sticky lg:top-28">
          {!p.posters?.length && <PromoTile p={p} className="card aspect-[4/3] rounded-3xl" />}
          {(p.posters || []).map((poster, i) => (
            <figure key={poster.src} className="card overflow-hidden">
              <a href={poster.jpg || poster.src} target="_blank" rel="noopener noreferrer" className="group relative block bg-gradient-to-br from-sunset-50 to-brand-50 dark:from-ink-900 dark:to-brand-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={poster.src}
                  alt={poster.alt}
                  width={poster.width}
                  height={poster.height}
                  className="h-auto w-full"
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : undefined}
                  decoding="async"
                />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-800 shadow-soft group-hover:bg-white dark:bg-ink-900/90 dark:text-ink-100">
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden /> Saiz penuh
                </span>
              </a>
              <figcaption className="px-4 py-2 text-xs text-muted">Gambar hiasan. Poster rasmi {CLINIC.name}.</figcaption>
            </figure>
          ))}
        </div>

        {/* Butiran */}
        <div className="space-y-6">
          {!active && (
            <div role="status" className="flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
              <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
              <p>
                Promosi ini telah tamat{p.end_date ? ` pada ${fmtDate(p.end_date)}` : ''}. Sila hubungi klinik untuk harga dan promosi terkini.
              </p>
            </div>
          )}

          <section aria-labelledby="harga-h" className="card p-6 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="harga-h" className="text-2xl">{hasPrices ? 'Harga' : 'Pertanyaan & temu janji'}</h2>
              <span className="chip bg-sunset-50 text-sunset-700 dark:bg-sunset-700/20 dark:text-sunset-200">{PROMO_TYPE_LABEL[p.type] || p.type}</span>
            </div>
            <div className="space-y-5">
              {(p.priceGroups || []).map((g, gi) => (
                <table key={gi} className="w-full text-left">
                  {g.title && <caption className="mb-2 text-left text-sm font-bold uppercase tracking-wide text-muted">{g.title}</caption>}
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">Perkara</th>
                      <th scope="col">Harga</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {g.items.map((x) => (
                      <tr key={x.label}>
                        <th scope="row" className="py-3 pr-4 font-semibold">{x.label}</th>
                        <td className="whitespace-nowrap py-3 text-right">
                          {x.was && (
                            <span className="mr-2 text-sm text-muted">
                              <span className="sr-only">Harga biasa </span>
                              <s>{fmtRM(x.was)}</s>
                            </span>
                          )}
                          <span className="text-xl font-extrabold text-sunset-700 dark:text-sunset-300">{fmtRM(x.price)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </div>
            <div className={`space-y-1.5 text-sm ${hasPrices ? 'mt-4 border-t border-line pt-4' : ''}`}>
              {p.excludesConsultation && (
                <p className="flex items-center gap-2 font-semibold">
                  <BadgeInfo className="h-4 w-4 shrink-0 text-brand-600" aria-hidden /> Harga tidak termasuk konsultasi doktor.
                </p>
              )}
              <PromoValidity p={p} />
              {!hasPrices && <p className="text-muted">Hubungi klinik melalui WhatsApp atau telefon untuk maklumat lanjut dan temu janji.</p>}
              {hasPrices && !p.start_date && !p.end_date && <p className="text-muted">Tiada tarikh tamat dinyatakan. Harga tertakluk kepada pengesahan pihak klinik.</p>}
              {p.kkliu && <p className="text-muted">No. kelulusan iklan: {p.kkliu}</p>}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <TrackedLink href={wa} external event="promo_click" target={`${p.id}-wa-detail`} className="btn-wa">
                <WhatsAppIcon /> Tanya / temu janji
              </TrackedLink>
              <TrackedLink href={`tel:${CLINIC.phoneIntl}`} event="call_click" target={`promo-${p.id}`} className="btn-ghost">
                <Phone className="h-5 w-5" aria-hidden /> {CLINIC.phoneDisplay}
              </TrackedLink>
            </div>
          </section>

          {p.includes && p.includes.length > 0 && (
            <section aria-labelledby="termasuk-h" className="card p-6 sm:p-7">
              <h2 id="termasuk-h" className="mb-4 flex items-center gap-3 text-2xl">
                <ClipboardList className="h-6 w-6 text-brand-600" aria-hidden /> Apa yang termasuk
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {p.includes.map((g) => (
                  <div key={g.title}>
                    <h3 className="text-base font-bold">{g.title}</h3>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-muted">
                      {g.items.map((it) => <li key={it}>{it}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {p.about && p.about.length > 0 && (
            <section aria-labelledby="info-h" className="card p-6 sm:p-7">
              <h2 id="info-h" className="mb-3 flex items-center gap-3 text-2xl">
                <Info className="h-6 w-6 text-brand-600" aria-hidden /> Perlu tahu
              </h2>
              <ul className="prose-health">
                {p.about.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </section>
          )}

          {p.emergency && <EmergencyBox />}

          {p.related && p.related.length > 0 && (
            <section aria-labelledby="bacaan-h" className="card p-6">
              <h2 id="bacaan-h" className="mb-3 flex items-center gap-3 text-xl">
                <BookOpen className="h-5 w-5 text-brand-600" aria-hidden /> Bacaan berkaitan
              </h2>
              <ul className="flex flex-wrap gap-2">
                {p.related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="chip bg-brand-50 text-brand-800 hover:bg-brand-100 dark:bg-brand-900 dark:text-brand-100">
                      {r.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Disclaimer />
          <p className="text-sm text-muted">Harga dan terma tertakluk kepada pengesahan pihak klinik. Jangan kongsi maklumat perubatan sulit melalui laman web ini.</p>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="lain-h" className="border-t border-line bg-brand-50/40 py-10 dark:bg-brand-950/30">
          <div className="container-x">
            <div className="mb-5 flex items-end justify-between gap-3">
              <h2 id="lain-h" className="text-2xl">Promosi lain</h2>
              <Link href="/promosi" className="btn-ghost">
                Semua promosi <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((o) => (
                <li key={o.id}>
                  <Link href={`/promosi/${o.slug}`} className="card card-hover flex h-full items-center gap-3 p-3">
                    {o.posters?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.posters[0].src} alt="" className="h-20 w-16 shrink-0 rounded-lg object-cover object-top" loading="lazy" />
                    )}
                    <span className="text-sm font-semibold leading-snug">{o.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
