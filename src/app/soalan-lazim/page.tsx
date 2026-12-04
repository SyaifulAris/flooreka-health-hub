import { HelpCircle, ChevronDown } from 'lucide-react';
import { pageMeta, jsonLd } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { FAQ } from '@/content/misc';
import { EmergencyBox } from '@/components/ui/Notices';

export const metadata = pageMeta({
  title: 'Soalan Lazim (FAQ)',
  description: 'Jawapan kepada soalan lazim mengenai Poliklinik Flooreka Teras Jernang: lokasi, waktu operasi, temu janji melalui WhatsApp, privasi dan cara memasang aplikasi.',
  path: '/soalan-lazim',
});

export default function FaqPage() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <PageHeader title="Soalan Lazim" description="Jawapan ringkas kepada soalan yang kerap ditanya." crumbs={[{ name: 'Soalan Lazim', path: '/soalan-lazim' }]} icon={<HelpCircle className="h-8 w-8" aria-hidden />} />
      <div className="container-x max-w-4xl space-y-3 py-10">
        {FAQ.map((f, i) => (
          <details key={f.q} className="card group p-0" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" aria-hidden />
            </summary>
            <p className="px-5 pb-5 text-muted">{f.a}</p>
          </details>
        ))}
        <EmergencyBox className="mt-6" />
      </div>
    </>
  );
}
