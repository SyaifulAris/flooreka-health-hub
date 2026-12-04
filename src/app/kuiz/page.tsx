import { Brain } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { QuizApp } from '@/components/tools/QuizApp';
import { AchievementShelf } from '@/components/games/Achievements';

export const metadata = pageMeta({
  title: 'Kuiz Kesihatan – 150 Soalan & Cabaran Harian',
  description: 'Kuiz kesihatan interaktif dalam Bahasa Melayu: kesihatan kanak-kanak, pemakanan, penyakit berjangkit, penyakit kronik, pertolongan cemas, kesihatan mental dan ubat-ubatan. 3 tahap kesukaran dengan penjelasan setiap jawapan.',
  path: '/kuiz',
});

export default function QuizPage() {
  return (
    <>
      <PageHeader title="Kuiz Kesihatan" description="Uji pengetahuan anda, belajar daripada penjelasan setiap jawapan dan kumpul lencana pencapaian." crumbs={[{ name: 'Kuiz', path: '/kuiz' }]} icon={<Brain className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-10 py-10">
        <QuizApp />
        <AchievementShelf />
      </div>
    </>
  );
}
