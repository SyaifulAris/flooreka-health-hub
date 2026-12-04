import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { CalendarCheck2, BadgeCheck, Clock3, ExternalLink, AlertTriangle, Stethoscope, ShieldPlus, Home, Search, HelpCircle, Bug, ArrowRight } from 'lucide-react';
import { getAllArticles, getArticle } from '@/lib/server-data';
import { CATEGORIES, sectionLabels } from '@/content/articles';
import { pageMeta, jsonLd } from '@/lib/seo';
import { CLINIC, SITE_URL } from '@/lib/clinic';
import { PageHeader } from '@/components/ui/PageHeader';
import { Disclaimer, EmergencyBox } from '@/components/ui/Notices';
import { ArticleCard } from '@/components/ui/ArticleCard';
import { ArticleTools, ArticleViewTracker } from '@/components/library/ArticleTools';
import { Icon } from '@/components/ui/Icon';
import { fmtDate } from '@/components/ui/format';
import { waLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getAllArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: 'Topik tidak ditemui', robots: { index: false } };
  return pageMeta({
    title: `${a.title}: Punca, Simptom, Pencegahan & Bila Jumpa Doktor`,
    description: a.summary,
    path: `/info-kesihatan/${a.slug}`,
    type: 'article',
    keywords: a.keywords,
  });
}

function Section({ id, title, icon, children, tone = 'default' }: { id: string; title: string; icon: React.ReactNode; children: React.ReactNode; tone?: 'default' | 'warn' | 'danger' }) {
  const ring = tone === 'danger' ? 'border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40' : tone === 'warn' ? 'border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30' : '';
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`card scroll-mt-28 p-6 sm:p-7 ${ring}`}>
      <h2 id={`${id}-h`} className="mb-4 flex items-center gap-3 text-xl sm:text-2xl">
        {icon} {title}
      </h2>
      <div className="prose-health text-[1.05rem]">{children}</div>
    </section>
  );
}

const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((x) => <li key={x}>{x}</li>)}
  </ul>
);

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  const all = await getAllArticles();
  const cat = CATEGORIES.find((c) => c.id === a.category)!;
  const L = sectionLabels(a.category);
  const related = all.filter((x) => x.category === a.category && x.slug !== a.slug).slice(0, 3);
  const url = `${SITE_URL}/info-kesihatan/${a.slug}`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': ['Article', 'MedicalWebPage'],
    headline: `${a.title} (${a.titleEn})`,
    description: a.summary,
    inLanguage: 'ms-MY',
    url,
    mainEntityOfPage: url,
    datePublished: a.publishedAt,
    dateModified: a.lastReviewed,
    lastReviewed: a.lastReviewed,
    ...(a.reviewed && a.reviewedBy ? { reviewedBy: { '@type': 'Person', name: a.reviewedBy } } : {}),
    image: `${SITE_URL}/images/og-image.png`,
    author: { '@type': 'Organization', name: CLINIC.name, url: SITE_URL },
    publisher: { '@type': 'Organization', name: CLINIC.name, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo/flooreka-teras-jernang.png` } },
    about: a.category === 'kesihatan-keluarga' ? { '@type': 'Thing', name: a.titleEn } : { '@type': 'MedicalCondition', name: a.titleEn, alternateName: a.title },
    audience: { '@type': 'PeopleAudience', audienceType: 'Orang awam' },
    keywords: a.keywords.join(', '),
  };

  const sectionsText = [
    a.title, a.what, L.causes, ...a.causes, L.symptoms, ...a.symptoms, L.prevention, ...a.prevention,
    L.homeCare, ...a.homeCare, L.seeDoctor, ...a.seeDoctor, L.danger, ...a.danger,
  ].join('. ');

  const toc = [
    ['apa', L.what], ['punca', L.causes], ['simptom', L.symptoms], ['pencegahan', L.prevention],
    ['penjagaan', L.homeCare], ['jumpa-doktor', L.seeDoctor], ['tanda-bahaya', L.danger], ['rujukan', 'Rujukan'],
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <ArticleViewTracker slug={a.slug} />
      <PageHeader
        title={a.title}
        description={a.summary}
        crumbs={[{ name: 'Info Kesihatan', path: '/info-kesihatan' }, { name: a.title, path: `/info-kesihatan/${a.slug}` }]}
        icon={<Icon name={cat.icon} className="h-8 w-8" />}
      />
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href={`/info-kesihatan?kategori=${cat.id}`} className={`chip bg-gradient-to-br ${cat.color}`}>{cat.name}</Link>
            <span className="chip bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200">{a.titleEn}</span>
            {a.reviewed ? (
              <span className="chip bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"><BadgeCheck className="h-4 w-4" aria-hidden /> Disemak doktor{a.reviewedBy ? `: ${a.reviewedBy}` : ''}</span>
            ) : (
              <span className="chip bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"><Clock3 className="h-4 w-4" aria-hidden /> Draf – menunggu semakan doktor klinik</span>
            )}
          </div>
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><CalendarCheck2 className="h-4 w-4" aria-hidden /> Tarikh terakhir disemak: {fmtDate(a.lastReviewed)}</span>
            <span>Diterbitkan: {fmtDate(a.publishedAt)}</span>
          </p>
          <Disclaimer />
          <ArticleTools text={sectionsText} title={a.title} />

          <Section id="apa" title={L.what} icon={<HelpCircle className="h-6 w-6 text-brand-600" aria-hidden />}>
            <p>{a.what}</p>
          </Section>
          <Section id="punca" title={L.causes} icon={<Bug className="h-6 w-6 text-brand-600" aria-hidden />}><List items={a.causes} /></Section>
          <Section id="simptom" title={L.symptoms} icon={<Search className="h-6 w-6 text-brand-600" aria-hidden />}><List items={a.symptoms} /></Section>
          <Section id="pencegahan" title={L.prevention} icon={<ShieldPlus className="h-6 w-6 text-brand-600" aria-hidden />}><List items={a.prevention} /></Section>
          <Section id="penjagaan" title={L.homeCare} icon={<Home className="h-6 w-6 text-brand-600" aria-hidden />}><List items={a.homeCare} /></Section>
          <Section id="jumpa-doktor" title={L.seeDoctor} icon={<Stethoscope className="h-6 w-6 text-amber-600" aria-hidden />} tone="warn"><List items={a.seeDoctor} /></Section>
          <Section id="tanda-bahaya" title={L.danger} icon={<AlertTriangle className="h-6 w-6 text-rose-600" aria-hidden />} tone="danger">
            <List items={a.danger} />
            <p className="mt-3 font-semibold text-rose-700 dark:text-rose-300">Dalam kecemasan, hubungi 999 atau pergi terus ke Jabatan Kecemasan terdekat. Jangan tunggu balasan WhatsApp.</p>
          </Section>

          <section id="rujukan" aria-labelledby="rujukan-h" className="card scroll-mt-28 p-6 sm:p-7">
            <h2 id="rujukan-h" className="mb-3 text-xl">Rujukan</h2>
            <ol className="list-decimal space-y-2 pl-5 text-[0.95rem]">
              {a.references.map((r) => (
                <li key={r.title}>
                  {r.url ? (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-700 hover:underline dark:text-brand-300">
                      {r.title} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  ) : (
                    r.title
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">Tarikh terakhir disemak: {fmtDate(a.lastReviewed)} · {a.reviewed ? 'Disemak oleh doktor klinik' : 'Kandungan ini sedang menunggu semakan doktor klinik.'}</p>
          </section>
          <EmergencyBox />
        </article>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <nav aria-label="Kandungan artikel" className="card p-5">
            <p className="mb-3 font-bold">Dalam artikel ini</p>
            <ol className="space-y-1.5 text-sm">
              {toc.map(([id, label]) => (
                <li key={id}><a href={`#${id}`} className="block rounded-lg px-2 py-1.5 text-muted hover:bg-brand-50 hover:text-brand-800 dark:hover:bg-brand-950 dark:hover:text-brand-200">{label}</a></li>
              ))}
            </ol>
          </nav>
          <div className="card p-5">
            <p className="font-bold">Ada pertanyaan?</p>
            <p className="mt-1 text-sm text-muted">Hubungi {CLINIC.name} untuk pertanyaan perkhidmatan.</p>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-wa mt-4 w-full"><WhatsAppIcon /> WhatsApp Klinik</a>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t bg-[rgb(var(--surface))] py-12 border-line" aria-labelledby="berkaitan">
          <div className="container-x">
            <div className="mb-6 flex items-end justify-between gap-3">
              <h2 id="berkaitan" className="text-2xl">Topik berkaitan</h2>
              <Link href="/info-kesihatan" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-brand-300">Semua topik <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <ArticleCard key={r.slug} a={r} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
