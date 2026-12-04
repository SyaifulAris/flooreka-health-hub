import { Calculator } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { Calculators } from '@/components/tools/Calculators';
import { Disclaimer } from '@/components/ui/Notices';

export const metadata = pageMeta({
  title: 'Kalkulator Kesihatan – BMI, Tekanan Darah, Tarikh Bersalin',
  description: 'Kalkulator BMI dewasa (titik potong Malaysia), berat badan rujukan, nisbah pinggang-tinggi, kalkulator umur, anggaran tarikh bersalin dan panduan kategori tekanan darah. Data tidak disimpan.',
  path: '/kalkulator',
  keywords: ['kalkulator BMI Malaysia', 'kira BMI', 'tarikh jangkaan bersalin', 'kategori tekanan darah'],
});

export default function CalcPage() {
  return (
    <>
      <PageHeader title="Kalkulator Kesihatan" description="Alat pengiraan asas berdasarkan garis panduan Malaysia, lengkap dengan penerangan dan batasan penggunaan." crumbs={[{ name: 'Kalkulator', path: '/kalkulator' }]} icon={<Calculator className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-6 py-10">
        <Disclaimer />
        <Calculators />
      </div>
    </>
  );
}
