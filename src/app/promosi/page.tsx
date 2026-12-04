import { Megaphone } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { PromoList } from '@/components/home/PromoList';

export const metadata = pageMeta({
  title: 'Promosi & Pengumuman Klinik',
  description: 'Pakej pemeriksaan kesihatan, program saringan, promosi vaksinasi, kempen kesihatan, perubahan waktu operasi dan hebahan cuti umum Poliklinik Flooreka Teras Jernang.',
  path: '/promosi',
});

export default function PromoPage() {
  return (
    <>
      <PageHeader title="Promosi & Pengumuman" description="Pakej pemeriksaan, program saringan, kempen kesihatan dan hebahan terkini daripada pihak klinik." crumbs={[{ name: 'Promosi', path: '/promosi' }]} icon={<Megaphone className="h-8 w-8" aria-hidden />} />
      <div className="container-x py-10">
        <PromoList layout="grid" />
        <p className="mt-6 text-sm text-muted">Terma dan syarat setiap promosi tertakluk kepada pengesahan pihak klinik. Sila hubungi klinik melalui WhatsApp untuk maklumat lanjut.</p>
      </div>
    </>
  );
}
