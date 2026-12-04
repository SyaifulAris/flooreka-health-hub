import { Smartphone } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { InstallClient } from '@/components/pages/InstallClient';

export const metadata = pageMeta({ title: 'Pasang Aplikasi Flooreka Health Hub', description: 'Pasang Flooreka Health Hub sebagai aplikasi di Android, iPhone, iPad, Windows dan Mac. Percuma, tanpa App Store, dan permainan terpilih boleh digunakan tanpa internet.', path: '/pasang-aplikasi' });

export default function InstallPage() {
  return (
    <>
      <PageHeader title="Pasang Aplikasi" description="Flooreka Health Hub boleh dipasang terus dari pelayar web – percuma, ringan dan tanpa App Store." crumbs={[{ name: 'Pasang Aplikasi', path: '/pasang-aplikasi' }]} icon={<Smartphone className="h-8 w-8" aria-hidden />} />
      <div className="container-x py-10">
        <InstallClient />
      </div>
    </>
  );
}
