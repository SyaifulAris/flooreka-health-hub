import { Megaphone } from 'lucide-react';
import { pageMeta, jsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/clinic';
import { PageHeader } from '@/components/ui/PageHeader';
import { PromoList } from '@/components/home/PromoList';
import { activePromotions } from '@/content/promotions';

export const revalidate = 3600;

export const metadata = pageMeta({
  title: 'Promosi & Harga Pemeriksaan Kesihatan di Kajang',
  description:
    'Promosi terkini Poliklinik Flooreka Teras Jernang, Kajang: pakej 51 ujian kesihatan RM90, ujian alahan, vaksin umrah & haji, vaksin influenza, ECG, ultrasound kehamilan, Pap smear dan ujian HIV.',
  path: '/promosi',
  keywords: ['promosi klinik Kajang', 'harga pemeriksaan kesihatan Kajang', 'pakej ujian darah', 'vaksin umrah Kajang', 'ECG Kajang', 'pap smear Kajang', 'ujian HIV Kajang', 'ultrasound kehamilan Kajang'],
});

export default function PromoPage() {
  const promos = activePromotions();
  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Promosi Poliklinik Flooreka Teras Jernang',
    itemListElement: promos
      .filter((p) => p.slug)
      .map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/promosi/${p.slug}`, name: p.title })),
  };
  return (
    <>
      <PageHeader
        title="Promosi & Pengumuman"
        description="Pakej pemeriksaan, saringan, vaksinasi dan hebahan terkini daripada Poliklinik Flooreka Teras Jernang."
        crumbs={[{ name: 'Promosi', path: '/promosi' }]}
        icon={<Megaphone className="h-8 w-8" aria-hidden />}
      />
      {promos.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(listLd)} />}
      <div className="container-x py-10">
        <PromoList layout="grid" initial={promos} />
        <div className="mt-8 space-y-1 text-sm text-muted">
          <p>Harga dan terma setiap promosi tertakluk kepada pengesahan pihak klinik. Sila hubungi klinik melalui WhatsApp untuk maklumat lanjut atau temu janji.</p>
          <p>Gambar dalam poster ialah gambar hiasan.</p>
        </div>
      </div>
    </>
  );
}
