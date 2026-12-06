import { Stethoscope } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { ServicesClient } from '@/components/pages/ServicesClient';

export const metadata = pageMeta({
  title: 'Perkhidmatan Klinik',
  description: 'Perkhidmatan Poliklinik Flooreka Teras Jernang, Kajang: pemeriksaan kesihatan & ujian darah, vaksinasi termasuk vaksin umrah/haji, ECG, ultrasound kehamilan, Pap smear, ujian HIV, ujian alahan dan program pengurusan berat badan.',
  path: '/perkhidmatan',
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader title="Perkhidmatan Klinik" description="Perkhidmatan yang telah disahkan oleh pihak klinik. Tekan butang WhatsApp pada setiap perkhidmatan untuk pertanyaan lanjut." crumbs={[{ name: 'Perkhidmatan', path: '/perkhidmatan' }]} icon={<Stethoscope className="h-8 w-8" aria-hidden />} />
      <div className="container-x py-10">
        <ServicesClient />
      </div>
    </>
  );
}
