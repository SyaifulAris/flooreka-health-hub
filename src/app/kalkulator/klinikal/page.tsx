import { Stethoscope } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import ClinicalCalculators from '@/components/clinical/ClinicalCalculators';

export const metadata = pageMeta({
  title: 'Kalkulator Klinikal – Dos Ubat Pediatrik, eGFR, Risiko CVD, Denggi',
  description: 'Rujukan klinikal untuk anggota kesihatan: dos ubat pediatrik, resusitasi dan saluran udara, cecair penyelenggaraan, denggi, eGFR CKD-EPI 2021, FIB-4, risiko CVD Framingham, CHA2DS2-VASc/HAS-BLED dan skor Alvarado.',
  path: '/kalkulator/klinikal',
  noindex: true,
});

export default function ClinicalCalcPage() {
  return (
    <>
      <PageHeader
        title="Kalkulator Klinikal"
        description="Rujukan pantas untuk doktor dan anggota kesihatan. Semua pengiraan dibuat dalam peranti anda dan tidak disimpan."
        crumbs={[{ name: 'Kalkulator', path: '/kalkulator' }, { name: 'Kalkulator Klinikal', path: '/kalkulator/klinikal' }]}
        icon={<Stethoscope className="h-8 w-8" aria-hidden />}
      />
      <div className="container-x py-10">
        <ClinicalCalculators />
      </div>
    </>
  );
}
