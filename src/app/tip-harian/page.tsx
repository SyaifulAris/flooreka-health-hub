import { Lightbulb, ChevronDown } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { TipOfDay } from '@/components/home/TipOfDay';
import { TIPS, TIP_THEMES } from '@/content/tips';

export const metadata = pageMeta({
  title: 'Tip Kesihatan Harian – 365 Tip Praktikal',
  description: '365 tip kesihatan harian yang ringkas dan praktikal dalam Bahasa Melayu: pemakanan, aktiviti fizikal, tidur, kesihatan mental, kebersihan, denggi dan banyak lagi.',
  path: '/tip-harian',
});

export default function TipsPage() {
  return (
    <>
      <PageHeader title="Tip Kesihatan Harian" description={`${TIPS.length} tip ringkas, praktikal dan berdasarkan bukti. Tip baharu dipaparkan secara automatik setiap hari.`} crumbs={[{ name: 'Tip Harian', path: '/tip-harian' }]} icon={<Lightbulb className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-8 py-10">
        <TipOfDay showLink={false} />
        <div className="space-y-3">
          <h2 className="text-2xl">Semua tip mengikut tema</h2>
          {TIP_THEMES.map((theme) => {
            const list = TIPS.filter((t) => t.theme === theme);
            return (
              <details key={theme} className="card group p-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{theme} <span className="text-sm font-medium text-muted">({list.length} tip)</span></span>
                  <ChevronDown className="h-5 w-5 transition group-open:rotate-180" aria-hidden />
                </summary>
                <div className="px-5 pb-5">
                  <ol className="space-y-2">
                    {list.map((t) => (
                      <li key={t.id} className="flex gap-3"><span className="w-10 shrink-0 text-right text-sm font-bold text-brand-600 tabular-nums">#{t.id}</span><span>{t.text}</span></li>
                    ))}
                  </ol>
                  <p className="mt-4 text-sm text-muted">Sumber: {list[0].source.title}</p>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </>
  );
}
