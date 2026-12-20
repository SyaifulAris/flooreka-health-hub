import Link from 'next/link';
import {
  BookOpen, Gamepad2, Brain, Calculator, Megaphone, Stethoscope, Lightbulb, HelpCircle, MapPin, ArrowRight,
  Phone, Navigation, ShieldCheck, Sparkles, HeartHandshake, Search, Clock, Baby, Users, MonitorPlay,
} from 'lucide-react';
import { CLINIC, FULL_ADDRESS, MAP_LINKS } from '@/lib/clinic';
import { T } from '@/lib/i18n';
import { waLink } from '@/lib/whatsapp';
import { pageMeta } from '@/lib/seo';
import { ARTICLES } from '@/content/articles';
import { GAMES } from '@/content/games';
import { HeroIllustration, PlayIllustration } from '@/components/ui/Illustrations';
import { LiveClock, GreetingText } from '@/components/layout/LiveClock';
import { OpenStatusBadge } from '@/components/layout/OpenStatus';
import { TipOfDay } from '@/components/home/TipOfDay';
import { NewsList } from '@/components/home/NewsList';
import { PromoList } from '@/components/home/PromoList';
import { getPromotions } from '@/lib/server-data';

export const revalidate = 60;
import { ArticleCard } from '@/components/ui/ArticleCard';
import { EmergencyBox } from '@/components/ui/Notices';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { TrackedLink } from '@/components/ui/TrackedLink';
import { HoursTable } from '@/components/ui/HoursTable';
import { GoogleReviewCard } from '@/components/ui/GoogleReview';

export const metadata = pageMeta({
  title: `${CLINIC.name} – Klinik Keluarga di Taman Jernang Jaya, Kajang`,
  description:
    'Selamat datang ke Poliklinik Flooreka Teras Jernang, Kajang, Selangor. Info kesihatan Bahasa Melayu, permainan pendidikan kesihatan kanak-kanak, kuiz, kalkulator kesihatan dan WhatsApp klinik 011-5338 8984.',
  path: '/',
});

const QUICK = [
  { href: '/info-kesihatan', title: 'Info Kesihatan', desc: '40+ topik dalam bahasa mudah', icon: BookOpen, tone: 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300' },
  { href: '/permainan', title: 'Permainan Kesihatan', desc: '7 permainan mendidik', icon: Gamepad2, tone: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/50 dark:text-fuchsia-300' },
  { href: '/kuiz', title: 'Kuiz Kesihatan', desc: '150 soalan, 3 tahap', icon: Brain, tone: 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300' },
  { href: '/kalkulator', title: 'Kalkulator Kesihatan', desc: 'BMI, tekanan darah & lain-lain', icon: Calculator, tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' },
  { href: '/promosi', title: 'Promosi Klinik', desc: 'Pakej & pengumuman terkini', icon: Megaphone, tone: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' },
  { href: '/perkhidmatan', title: 'Perkhidmatan Klinik', desc: 'Rawatan & pemeriksaan', icon: Stethoscope, tone: 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300' },
  { href: '/tip-harian', title: 'Tip Kesihatan Harian', desc: '365 tip praktikal', icon: Lightbulb, tone: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' },
  { href: '/soalan-lazim', title: 'Soalan Lazim', desc: 'Jawapan kepada soalan biasa', icon: HelpCircle, tone: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' },
  { href: '/hubungi', title: 'Lokasi Klinik', desc: 'Peta, Waze & hubungi kami', icon: MapPin, tone: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300' },
];

const FEATURED = ['denggi', 'hipertensi', 'diabetes-mellitus', 'hfmd', 'demam', 'kesihatan-mental'];

export default async function HomePage() {
  const promos = await getPromotions();
  const featured = FEATURED.map((s) => ARTICLES.find((a) => a.slug === s)!).filter(Boolean);
  return (
    <>
      {/* ============================ HERO / SELAMAT DATANG ============================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-[rgb(var(--bg))] to-leaf-50 dark:from-brand-950 dark:via-[rgb(var(--bg))] dark:to-ink-950">
        <div className="dotted-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl dark:bg-brand-800/30" aria-hidden />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-leaf-200/50 blur-3xl dark:bg-leaf-800/20" aria-hidden />
        <div className="container-x relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.08fr_1fr] lg:py-20">
          <div className="animate-fadeup">
            <span className="mb-6 flex w-fit rounded-2xl bg-white p-2 shadow-soft ring-1 ring-brand-100 dark:ring-brand-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/poliklinik-flooreka.png"
                alt="Logo Poliklinik Flooreka – Kesihatan Anda, Keutamaan Kami"
                width={192}
                height={103}
                className="h-20 w-auto rounded-xl sm:h-24"
                fetchPriority="high"
              />
            </span>
            <p className="chip mb-5 bg-white/80 text-brand-800 shadow-soft ring-1 ring-brand-100 backdrop-blur dark:bg-brand-900/60 dark:text-brand-100 dark:ring-brand-800">
              <span aria-hidden>👋</span> <GreetingText /> · <span className="font-medium">Selamat datang!</span>
            </p>
            <h1>
              <span className="block text-lg font-semibold text-brand-700 dark:text-brand-300 sm:text-xl">
                <T k="home.welcome" /> {CLINIC.name}
              </span>
              <span className="mt-3 block text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.1rem]">
                Kesihatan Anda, <span className="bg-gradient-to-r from-brand-600 via-brand-500 to-leaf-500 bg-clip-text text-transparent">Keutamaan Kami.</span>
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted sm:text-xl">
              <T k="home.heroSub" />
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <TrackedLink href={waLink()} external event="whatsapp_click" target="hero" className="btn-wa">
                <WhatsAppIcon className="h-6 w-6" /> <T k="common.whatsapp" />
              </TrackedLink>
              <Link href="/info-kesihatan" className="btn-primary">
                <BookOpen className="h-5 w-5" aria-hidden /> <T k="home.btnExplore" />
              </Link>
              <Link href="/permainan" className="btn-accent">
                <Gamepad2 className="h-5 w-5" aria-hidden /> <T k="home.btnPlay" />
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-ink-600 dark:text-ink-200">
              <li className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-brand-600" aria-hidden /> Info daripada sumber rasmi</li>
              <li className="flex items-center gap-2"><Baby className="h-5 w-5 text-sunset-500" aria-hidden /> Mesra kanak-kanak & keluarga</li>
              <li className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-leaf-500" aria-hidden /> Tanpa pendaftaran</li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <HeroIllustration className="h-auto w-full drop-shadow-sm" />
            <div className="card absolute -left-2 top-6 hidden animate-floaty items-center gap-3 px-4 py-3 sm:flex">
              <span className="icon-tile h-10 w-10 bg-rose-100 text-rose-600 dark:bg-rose-900/50"><HeartHandshake className="h-5 w-5" aria-hidden /></span>
              <div className="text-sm leading-tight"><p className="font-bold">Mesra keluarga</p><p className="text-muted">Untuk semua peringkat umur</p></div>
            </div>
            <div className="card absolute -right-2 top-1/3 hidden animate-floaty items-center gap-3 px-4 py-3 [animation-delay:1.2s] sm:flex">
              <span className="icon-tile h-10 w-10 bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-900/50"><Gamepad2 className="h-5 w-5" aria-hidden /></span>
              <div className="text-sm leading-tight"><p className="font-bold">Main & Belajar</p><p className="text-muted">7 permainan</p></div>
            </div>
            <div className="relative -mt-6 sm:mx-8">
              <LiveClock />
            </div>
          </div>
        </div>
      </section>

      {/* ============================ AKSES PANTAS ============================ */}
      <section className="section pt-16 sm:pt-24" aria-labelledby="akses-pantas">
        <div className="container-x">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Flooreka Health Hub</p>
              <h2 id="akses-pantas" className="section-title mt-2"><T k="home.quick" /></h2>
              <p className="mt-2 text-muted"><T k="home.quickSub" /></p>
            </div>
            <div className="rounded-2xl border bg-[rgb(var(--surface))] px-4 py-3 text-sm border-line">
              <OpenStatusBadge />
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {QUICK.map((q, i) => (
              <li key={q.href} className="animate-fadeup" style={{ animationDelay: `${i * 40}ms` }}>
                <Link href={q.href} className="card card-hover group flex h-full flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                  <span className={`icon-tile h-14 w-14 ${q.tone}`}><q.icon className="h-7 w-7" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-bold leading-tight sm:text-lg">{q.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{q.desc}</span>
                  </span>
                  <ArrowRight className="hidden h-5 w-5 text-brand-600 transition group-hover:translate-x-1 sm:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============================ SELAMAT DATANG ============================ */}
      <section className="pb-14 sm:pb-20" aria-labelledby="tentang">
        <div className="container-x">
          <div className="card relative grid overflow-hidden lg:grid-cols-[1fr_1.3fr]">
            <div className="relative flex flex-col items-center justify-center gap-5 bg-gradient-to-br from-brand-600 to-brand-800 p-8 text-center text-white sm:p-10">
              <div className="dotted-bg pointer-events-none absolute inset-0 opacity-10" aria-hidden />
              <span className="relative rounded-3xl bg-white p-4 shadow-lift">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo/flooreka-teras-jernang.png" alt={`Logo rasmi ${CLINIC.name}`} width={312} height={153} className="h-28 w-auto sm:h-32" loading="lazy" />
              </span>
              <p className="relative text-xl font-bold">{CLINIC.tagline}</p>
              <p className="relative flex items-start gap-2 text-sm text-brand-50"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {FULL_ADDRESS}</p>
            </div>
            <div className="p-8 sm:p-10">
              <p className="eyebrow">Selamat Datang</p>
              <h2 id="tentang" className="section-title mt-2">Pusat pendidikan kesihatan digital untuk keluarga di Kajang</h2>
              <p className="mt-4 text-lg text-muted">
                Flooreka Health Hub ialah laman web rasmi {CLINIC.name}. Selain memudahkan anda menghubungi dan mencari klinik kami, platform ini
                menyediakan maklumat kesihatan yang mudah difahami, permainan pendidikan untuk kanak-kanak dan aktiviti bermanfaat semasa menunggu giliran.
              </p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: BookOpen, t: 'Belajar', d: 'Info kesihatan sahih dalam Bahasa Melayu', c: 'text-sky-600 bg-sky-50 dark:bg-sky-900/40' },
                  { icon: Gamepad2, t: 'Bermain', d: 'Permainan & kuiz untuk semua umur', c: 'text-fuchsia-600 bg-fuchsia-50 dark:bg-fuchsia-900/40' },
                  { icon: Users, t: 'Berhubung', d: 'WhatsApp klinik dengan satu sentuhan', c: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/40' },
                ].map((p) => (
                  <li key={p.t} className="rounded-2xl border p-4 border-line">
                    <span className={`icon-tile h-11 w-11 ${p.c}`}><p.icon className="h-5 w-5" aria-hidden /></span>
                    <p className="mt-3 font-bold">{p.t}</p>
                    <p className="text-sm text-muted">{p.d}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ TIP & KECEMASAN ============================ */}
      <section className="pb-14 sm:pb-20" aria-label="Tip kesihatan hari ini">
        <div className="container-x grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <TipOfDay />
          <div className="flex flex-col gap-5">
            <div className="card flex-1 p-6">
              <div className="flex items-center gap-3">
                <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-900"><MonitorPlay className="h-6 w-6" aria-hidden /></span>
                <div>
                  <h2 className="text-xl">Sedang menunggu giliran?</h2>
                  <p className="text-sm text-muted">Isi masa dengan aktiviti bermanfaat</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link href="/kuiz?harian=1" className="btn-soft justify-start"><Sparkles className="h-4 w-4" aria-hidden /> Cabaran Harian</Link>
                <Link href="/permainan/dam-ular" className="btn-soft justify-start"><Gamepad2 className="h-4 w-4" aria-hidden /> Dam Ular</Link>
                <Link href="/kalkulator" className="btn-soft justify-start"><Calculator className="h-4 w-4" aria-hidden /> Kira BMI</Link>
                <Link href="/permainan/mitos-atau-fakta" className="btn-soft justify-start"><Brain className="h-4 w-4" aria-hidden /> Mitos/Fakta</Link>
              </div>
            </div>
            <EmergencyBox />
          </div>
        </div>
      </section>

      {/* ============================ HEBAHAN ============================ */}
      <section className="section border-y bg-[rgb(var(--surface))] border-line" aria-labelledby="hebahan">
        <div className="container-x">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">KKM · MyHEALTH · WHO</p>
              <h2 id="hebahan" className="section-title mt-2"><T k="home.news" /></h2>
              <p className="mt-2 max-w-2xl text-muted">Nasihat kesihatan berdasarkan sumber rasmi. Hebahan semasa dikemas kini oleh pihak klinik.</p>
            </div>
            <Link href="/hebahan" className="btn-ghost shrink-0"><T k="common.viewAll" /> <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <NewsList limit={3} />
        </div>
      </section>

      {/* ============================ PROMOSI ============================ */}
      <section className="section" aria-labelledby="promosi">
        <div className="container-x">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Pengumuman Klinik</p>
              <h2 id="promosi" className="section-title mt-2"><T k="home.promos" /></h2>
            </div>
            <Link href="/promosi" className="btn-ghost shrink-0"><T k="common.viewAll" /> <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <PromoList initial={promos} />
        </div>
      </section>

      {/* ============================ PLAY & LEARN ============================ */}
      <section className="pb-14 sm:pb-20" aria-labelledby="play">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-sunset-400 via-fuchsia-500 to-violet-600 p-8 text-white shadow-lift sm:p-12">
            <div className="dotted-bg pointer-events-none absolute inset-0 opacity-20" aria-hidden />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="chip bg-white/20 text-white">🎮 Tanpa daftar · Percuma · Luar talian*</p>
                <h2 id="play" className="mt-4 text-4xl font-extrabold sm:text-5xl"><T k="home.play" /></h2>
                <p className="mt-3 max-w-xl text-lg text-white/90"><T k="home.playSub" /></p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/permainan" className="btn bg-white text-fuchsia-700 hover:bg-fuchsia-50">Lihat semua permainan <ArrowRight className="h-5 w-5" aria-hidden /></Link>
                  <Link href="/kuiz" className="btn bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25">Cuba kuiz</Link>
                </div>
              </div>
              <PlayIllustration className="mx-auto hidden w-full max-w-sm lg:block" />
            </div>
            <ul className="relative mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {GAMES.map((g) => (
                <li key={g.slug}>
                  <Link href={`/permainan/${g.slug}`} className="flex h-full flex-col items-center gap-2 rounded-3xl bg-white/15 p-4 text-center ring-1 ring-white/25 backdrop-blur transition hover:-translate-y-1 hover:bg-white/25">
                    <span className="text-4xl" aria-hidden>{g.emoji}</span>
                    <span className="text-sm font-bold leading-tight">{g.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="relative mt-4 text-xs text-white/75">*Permainan terpilih boleh dimainkan tanpa internet selepas aplikasi dipasang dan permainan dibuka sekali.</p>
          </div>
        </div>
      </section>

      {/* ============================ TOPIK PILIHAN ============================ */}
      <section className="section border-t bg-[rgb(var(--surface))] border-line" aria-labelledby="topik">
        <div className="container-x">
          <div className="mb-8 grid gap-5 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow">Perpustakaan Kesihatan</p>
              <h2 id="topik" className="section-title mt-2"><T k="home.topics" /></h2>
              <p className="mt-2 text-muted">Cari menggunakan istilah perubatan atau bahasa harian — contohnya “kencing manis”, “semput” atau “darah tinggi”.</p>
            </div>
            <form action="/info-kesihatan" method="get" role="search" className="flex gap-2">
              <label htmlFor="home-search" className="sr-only">Cari topik kesihatan</label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
                <input id="home-search" name="q" className="input pl-12" placeholder="Cari: demam, darah tinggi, denggi…" autoComplete="off" />
              </div>
              <button className="btn-primary" type="submit"><T k="common.search" /></button>
            </form>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((a) => <ArticleCard key={a.slug} a={a} />)}
          </div>
          <div className="mt-8 text-center">
            <Link href="/info-kesihatan" className="btn-primary">Lihat semua {ARTICLES.length} topik <ArrowRight className="h-5 w-5" aria-hidden /></Link>
          </div>
        </div>
      </section>

      {/* ============================ ULASAN GOOGLE ============================ */}
      <section className="pt-14 sm:pt-20" aria-labelledby="ulasan">
        <div className="container-x">
          <GoogleReviewCard source="home" headingId="ulasan" layout="wide" />
        </div>
      </section>

      {/* ============================ KUNJUNGI KAMI ============================ */}
      <section className="section" aria-labelledby="kunjungi">
        <div className="container-x grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Lokasi & Hubungi</p>
            <h2 id="kunjungi" className="section-title mt-2"><T k="home.visit" /></h2>
            <address className="mt-5 space-y-4 not-italic">
              <p className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden /><span><strong className="block">{CLINIC.name}</strong>{FULL_ADDRESS}</span></p>
              <p className="flex gap-3"><Phone className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden /><a href={`tel:${CLINIC.phoneIntl}`} className="font-semibold hover:underline">{CLINIC.phoneDisplay}</a></p>
              <div className="flex gap-3"><Clock className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden /><div className="flex-1"><HoursTable compact /></div></div>
            </address>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <TrackedLink href={MAP_LINKS.directions} external event="navigation_click" target="google-home" className="btn-primary"><Navigation className="h-5 w-5" aria-hidden /> <T k="common.directions" /></TrackedLink>
              <TrackedLink href={MAP_LINKS.waze} external event="navigation_click" target="waze-home" className="btn-ghost"><Navigation className="h-5 w-5" aria-hidden /> Waze</TrackedLink>
              <TrackedLink href={`tel:${CLINIC.phoneIntl}`} event="call_click" target="home" className="btn-ghost"><Phone className="h-5 w-5" aria-hidden /> <T k="common.call" /></TrackedLink>
              <TrackedLink href={waLink()} external event="whatsapp_click" target="home-visit" className="btn-wa"><WhatsAppIcon /> WhatsApp</TrackedLink>
            </div>
          </div>
          <div className="card min-h-[340px] overflow-hidden p-0">
            <iframe
              title={`Peta lokasi ${CLINIC.name}`}
              src={MAP_LINKS.embed}
              className="h-full min-h-[340px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
