import { pageMeta } from '@/lib/seo';
import { WaitingDisplay } from '@/components/tools/WaitingDisplay';

export const metadata = pageMeta({ title: 'Paparan Ruang Menunggu', description: 'Paparan skrin penuh ruang menunggu Poliklinik Flooreka Teras Jernang.', path: '/ruang-menunggu/paparan', noindex: true });

export default function DisplayPage() {
  return <WaitingDisplay />;
}
