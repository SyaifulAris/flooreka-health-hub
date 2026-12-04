import { ShieldCheck } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { Disclaimer, EmergencyBox } from '@/components/ui/Notices';

export const metadata = pageMeta({ title: 'Penafian Perubatan', description: 'Maklumat di Flooreka Health Hub adalah untuk pendidikan kesihatan sahaja dan tidak menggantikan pemeriksaan, diagnosis atau nasihat doktor.', path: '/penafian' });

export default function DisclaimerPage() {
  return (
    <>
      <PageHeader title="Penafian Perubatan" crumbs={[{ name: 'Penafian Perubatan', path: '/penafian' }]} icon={<ShieldCheck className="h-8 w-8" aria-hidden />} />
      <div className="container-x max-w-4xl space-y-5 py-10">
        <Disclaimer />
        <div className="card prose-health space-y-3 p-6 text-muted">
          <p>Kandungan dalam laman web ini, termasuk artikel, tip, kuiz, permainan dan kalkulator, disediakan untuk tujuan pendidikan kesihatan umum berdasarkan sumber rasmi seperti Kementerian Kesihatan Malaysia, Portal MyHEALTH dan Pertubuhan Kesihatan Sedunia (WHO).</p>
          <ul>
            <li>Laman web ini bukan alat diagnosis automatik dan tidak memberikan preskripsi atau dos ubat.</li>
            <li>Kalkulator kesihatan memberikan anggaran umum dan mempunyai batasan. Keputusan perlu ditafsir bersama doktor.</li>
            <li>Jangan menangguhkan atau menghentikan rawatan berdasarkan maklumat di laman web ini.</li>
            <li>Kandungan disemak secara berkala; tarikh semakan terakhir dipaparkan pada setiap artikel.</li>
          </ul>
        </div>
        <EmergencyBox />
      </div>
    </>
  );
}
