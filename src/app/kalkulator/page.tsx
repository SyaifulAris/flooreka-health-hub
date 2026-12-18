import { Calculator } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { Calculators } from '@/components/tools/Calculators';
import { Disclaimer } from '@/components/ui/Notices';

export const metadata = pageMeta({
  title: 'Kalkulator Kesihatan – BMI, Risiko Diabetes, Asma, PHQ-9',
  description: 'Kalkulator BMI (titik potong Malaysia), tekanan darah, tarikh bersalin, serta saringan risiko diabetes (FINDRISC), kawalan asma, apnea tidur (STOP-BANG), simptom prostat (IPSS), kemurungan (PHQ-9) dan kebimbangan (GAD-7). Data tidak disimpan.',
  path: '/kalkulator',
  keywords: ['kalkulator BMI Malaysia', 'kira BMI', 'tarikh jangkaan bersalin', 'kategori tekanan darah', 'risiko diabetes', 'ujian kemurungan PHQ-9', 'GAD-7 kebimbangan', 'STOP-BANG apnea tidur', 'skor prostat IPSS', 'kawalan asma'],
});

export default function CalcPage() {
  return (
    <>
      <PageHeader title="Kalkulator Kesihatan" description="Alat pengiraan asas dan soal selidik saringan penyakit, lengkap dengan penerangan dan batasan penggunaan. Semua pengiraan dibuat dalam peranti anda." crumbs={[{ name: 'Kalkulator', path: '/kalkulator' }]} icon={<Calculator className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-6 py-10">
        <Disclaimer />
        <Calculators />
      </div>
    </>
  );
}
