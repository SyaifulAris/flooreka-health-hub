import { Lock } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { CLINIC } from '@/lib/clinic';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata = pageMeta({ title: 'Dasar Privasi', description: `Dasar privasi ${CLINIC.platform}: pengumpulan data minimum, tiada maklumat kesihatan individu direkod, dan pematuhan prinsip Akta Perlindungan Data Peribadi 2010.`, path: '/privasi' });

const S = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <section className="card p-6"><h2 className="mb-3 text-xl">{t}</h2><div className="prose-health text-muted">{children}</div></section>
);

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Dasar Privasi" description="Privasi anda penting bagi kami. Laman web ini direka untuk mengumpul data seminimum mungkin." crumbs={[{ name: 'Dasar Privasi', path: '/privasi' }]} icon={<Lock className="h-8 w-8" aria-hidden />} />
      <div className="container-x max-w-4xl space-y-4 py-10">
        <S t="1. Prinsip umum">
          <p>{CLINIC.platform} dikendalikan oleh {CLINIC.name}. Kami mengamalkan prinsip Akta Perlindungan Data Peribadi 2010 (Akta 709), termasuk prinsip notis, persetujuan, keselamatan dan pengumpulan data minimum.</p>
        </S>
        <S t="2. Maklumat yang TIDAK dikumpul">
          <ul>
            <li>Kami tidak meminta nombor kad pengenalan, keputusan ujian perubatan atau maklumat sensitif melalui laman web ini.</li>
            <li>Input kalkulator kesihatan (berat, tinggi, tekanan darah, tarikh) diproses dalam peranti anda sahaja dan tidak dihantar ke pelayan.</li>
            <li>Permainan dan kuiz tidak memerlukan pendaftaran.</li>
          </ul>
        </S>
        <S t="3. Data yang disimpan dalam peranti anda">
          <ul>
            <li>Tetapan paparan (bahasa, tema, saiz tulisan) dan pencapaian permainan/kuiz disimpan dalam storan tempatan pelayar (localStorage) peranti anda sahaja.</li>
            <li>Anda boleh memadamnya bila-bila masa melalui tetapan pelayar.</li>
          </ul>
        </S>
        <S t="4. Statistik penggunaan agregat">
          <p>Jika diaktifkan oleh pihak klinik, laman web merekod kiraan agregat tanpa nama seperti bilangan paparan halaman, artikel popular, permainan dimainkan dan klik butang WhatsApp. Tiada alamat IP, identiti, maklumat kesihatan individu atau input kalkulator direkod dalam statistik ini.</p>
        </S>
        <S t="5. WhatsApp dan pautan pihak ketiga">
          <p>Butang WhatsApp, Google Maps dan Waze membuka perkhidmatan pihak ketiga yang tertakluk kepada dasar privasi masing-masing. Mesej WhatsApp hanya dihantar apabila anda sendiri menekan butang hantar.</p>
        </S>
        <S t="6. Akaun kakitangan">
          <p>Portal admin hanya untuk kakitangan klinik yang diberi kuasa. Akses dilindungi oleh pengesahan selamat dan kawalan akses berasaskan peranan.</p>
        </S>
        <S t="7. Hubungi kami">
          <p>Untuk sebarang pertanyaan mengenai privasi, sila hubungi {CLINIC.name} di {CLINIC.phoneDisplay}.</p>
        </S>
        <p className="text-sm text-muted">Dikemas kini: 4 Disember 2026</p>
      </div>
    </>
  );
}
