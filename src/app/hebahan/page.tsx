import { Newspaper } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { NewsList } from '@/components/home/NewsList';
import { Disclaimer } from '@/components/ui/Notices';

export const metadata = pageMeta({
  title: 'Hebahan & Nasihat Kesihatan',
  description: 'Hebahan dan nasihat kesihatan mengenai denggi, influenza, HFMD, COVID-19, keracunan makanan, cuaca panas dan vaksinasi berdasarkan sumber rasmi KKM, MyHEALTH dan WHO.',
  path: '/hebahan',
});

export default function NewsPage() {
  return (
    <>
      <PageHeader title="Hebahan & Nasihat Kesihatan" description="Maklumat dan nasihat kesihatan berdasarkan sumber rasmi. Setiap hebahan dipaparkan bersama tarikh penerbitan, tarikh kemas kini dan sumber rujukan." crumbs={[{ name: 'Hebahan', path: '/hebahan' }]} icon={<Newspaper className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-6 py-10">
        <Disclaimer />
        <p className="text-sm text-muted">Untuk statistik dan status wabak terkini, sila rujuk kenyataan rasmi Kementerian Kesihatan Malaysia. Laman ini tidak menerbitkan data wabak yang tidak disahkan.</p>
        <NewsList />
      </div>
    </>
  );
}
