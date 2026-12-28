import Link from 'next/link';
import { BookOpenCheck, Siren, Baby } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormulariApp } from '@/components/formulari/FormulariApp';
import { FORMULARI_DATA } from '@/lib/formulari-data';
import { Bi } from '@/lib/i18n';

const count = FORMULARI_DATA.count.toLocaleString('en-MY');
const y = FORMULARI_DATA.years;

export const metadata = pageMeta({
  title: 'Formulari Ubat – Dos, Indikasi & Kategori Preskriber',
  description: `Cari ${count} ubat daripada formulari Hospital Duchess of Kent (${y.HDOK}), Hospital Raja Permaisuri Bainun (${y.HRPB}) dan Hospital Tengku Ampuan Afzan (${y.HTAA}): indikasi, dos, kategori preskriber, sekatan dan jenama. Rujukan untuk anggota kesihatan.`,
  path: '/formulari',
  keywords: ['formulari ubat', 'formulari ubat KKM', 'dos ubat', 'kategori preskriber A* A B C', 'formulari hospital Malaysia', 'drug formulary Malaysia', 'nama jenama ubat'],
});

export default function FormulariPage() {
  return (
    <>
      <PageHeader
        title={<Bi ms="Formulari Ubat" en="Drug Formulary" />}
        description={
          <Bi
            ms={`Indikasi, dos, kategori preskriber dan jenama bagi ${count} ubat daripada formulari tiga hospital KKM: HDOK ${y.HDOK}, HRPB ${y.HRPB} dan HTAA ${y.HTAA}. Terbuka kepada semua.`}
            en={`Indications, doses, prescriber categories and brands for ${count} drugs from the formularies of three MOH hospitals: HDOK ${y.HDOK}, HRPB ${y.HRPB} and HTAA ${y.HTAA}. Open to everyone.`}
          />
        }
        crumbs={[{ name: 'Formulari Ubat', path: '/formulari' }]}
        icon={<BookOpenCheck className="h-8 w-8" aria-hidden />}
      />
      <div className="container-x space-y-6 py-10">
        <div className="grid gap-3 md:grid-cols-2">
          <aside className="flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100" aria-label="Notis penggunaan">
            <BookOpenCheck className="h-5 w-5 shrink-0" aria-hidden />
            <p>
              <Bi
                ms={<><strong>Rujukan untuk anggota kesihatan.</strong> Bukan formulari rasmi KKM, dan bukan senarai ubat atau harga di Poliklinik Flooreka. Orang awam: jangan mula, ubah dos atau henti ubat tanpa nasihat doktor atau ahli farmasi.</>}
                en={<><strong>A reference for healthcare workers.</strong> Not an official MOH formulary, and not a list of the medicines or prices at Poliklinik Flooreka. Public users: do not start, change or stop a medicine without advice from a doctor or pharmacist.</>}
              />
            </p>
          </aside>
          <aside className="flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-100" aria-label="Kecemasan">
            <Siren className="h-5 w-5 shrink-0 text-rose-600" aria-hidden />
            <p>
              <Bi
                ms={<><strong>Tertelan ubat berlebihan, sesak nafas atau tidak sedar?</strong> Hubungi <a href="tel:999" className="font-bold underline">999</a> segera. Nasihat keracunan: Pusat Racun Negara <a href="tel:+6046536999" className="font-semibold underline">04-653 6999</a>.</>}
                en={<><strong>Overdose, breathing difficulty or unconscious?</strong> Call <a href="tel:999" className="font-bold underline">999</a> now. Poisoning advice: National Poison Centre <a href="tel:+6046536999" className="font-semibold underline">04-653 6999</a>.</>}
              />
            </p>
          </aside>
        </div>
        <FormulariApp />
        <p className="flex items-start gap-2 text-sm text-muted">
          <Baby className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
          <Bi
            ms={<>Dos ubat kanak-kanak ikut berat: lihat <Link href="/kalkulator#ubat-kanak-kanak" className="font-semibold text-brand-700 underline dark:text-brand-300">Kalkulator &gt; Dos Ubat Kanak-kanak</Link>.</>}
            en={<>Children&apos;s weight-based doses: see <Link href="/kalkulator#ubat-kanak-kanak" className="font-semibold text-brand-700 underline dark:text-brand-300">Calculators &gt; Children&apos;s Medicine Doses</Link>.</>}
          />
          </span>
        </p>
      </div>
    </>
  );
}
