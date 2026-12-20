'use client';
import { useEffect, useState } from 'react';
import { Download, CheckCircle2, Share, PlusSquare, MoreVertical, Monitor, Apple, Smartphone, WifiOff } from 'lucide-react';

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export function InstallClient() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('desktop');
  useEffect(() => {
    const ua = navigator.userAgent;
    setPlatform(/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document) ? 'ios' : /Android/i.test(ua) ? 'android' : 'desktop');
    setInstalled(window.matchMedia('(display-mode: standalone)').matches);
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener('beforeinstallprompt', h);
    window.addEventListener('appinstalled', () => setInstalled(true));
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    const r = await evt.userChoice;
    if (r.outcome === 'accepted') setInstalled(true);
    setEvt(null);
  };
  const guides = [
    { id: 'android', icon: Smartphone, title: 'Android (Chrome)', steps: [
      <>Buka <strong>flooreka-health-hub.vercel.app</strong> dalam <strong>Chrome</strong>.</>,
      <>Tekan menu <MoreVertical className="inline h-4 w-4" aria-label="tiga titik" /> di penjuru kanan atas.</>,
      <>Pilih <strong>“Tambah ke skrin utama”</strong> (Add to home screen), kemudian <strong>“Pasang”</strong> (Install). Jika muncul pilihan <strong>“Pasang aplikasi”</strong>, tekan itu terus.</>,
      <>Ikon Flooreka akan muncul di skrin utama.</>,
    ] },
    { id: 'ios', icon: Apple, title: 'iPhone & iPad (Safari)', steps: [
      <>Buka <strong>flooreka-health-hub.vercel.app</strong> dalam <strong>Safari</strong>.</>,
      <>Tekan butang <strong>⋯</strong> (tiga titik) di sebelah bar alamat, kemudian <strong>“Kongsi”</strong> <Share className="inline h-4 w-4" aria-hidden />. Pada iOS lama, butang Kongsi ada terus di bahagian bawah skrin.</>,
      <>Tatal ke bawah dan pilih <strong>“Tambah ke Skrin Utama”</strong> <PlusSquare className="inline h-4 w-4" aria-hidden /> (Add to Home Screen).</>,
      <>Pastikan <strong>“Buka sebagai Apl Web”</strong> dihidupkan (jika ada), kemudian tekan <strong>Tambah</strong>.</>,
    ] },
    { id: 'desktop', icon: Monitor, title: 'Komputer Windows & Mac', steps: [
      <>Buka <strong>flooreka-health-hub.vercel.app</strong> dalam <strong>Chrome</strong> atau <strong>Microsoft Edge</strong>.</>,
      <>Klik ikon <strong>Pasang</strong> <Download className="inline h-4 w-4" aria-hidden /> di hujung kanan bar alamat. Jika tiada: menu <strong>⋮ → Hantar, simpan & kongsi → Pasang halaman sebagai apl</strong> (Chrome), atau <strong>⋯ → Apl → Pasang tapak ini sebagai apl</strong> (Edge).</>,
      <>Klik <strong>Pasang</strong>. Aplikasi boleh dibuka dari menu Start (Windows) atau Launchpad/Dock (Mac).</>,
      <>Mac dengan Safari: menu <strong>Fail → Tambah ke Dock</strong>.</>,
    ] },
  ];
  return (
    <div className="space-y-8">
      <div className="card flex flex-col items-center gap-5 p-8 text-center sm:flex-row sm:text-left">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="Ikon aplikasi Flooreka Health Hub" width={96} height={96} className="h-24 w-24 rounded-3xl shadow-lift" />
        <div className="flex-1">
          <h2 className="text-2xl">Flooreka Health Hub</h2>
          <p className="text-muted">Akses pantas kepada info kesihatan, permainan, kuiz dan WhatsApp klinik dari skrin utama anda.</p>
          <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-300"><WifiOff className="h-4 w-4" aria-hidden /> Permainan dan artikel yang telah dibuka boleh digunakan tanpa internet.</p>
        </div>
        {installed ? (
          <span className="btn-soft"><CheckCircle2 className="h-5 w-5" aria-hidden /> Sudah dipasang</span>
        ) : evt ? (
          <button className="btn-primary text-lg" onClick={install}><Download className="h-5 w-5" aria-hidden /> Pasang sekarang</button>
        ) : null}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {guides.map((g) => (
          <section key={g.id} className={`card p-6 ${platform === g.id ? 'ring-2 ring-brand-500' : ''}`} aria-labelledby={`g-${g.id}`}>
            <div className="mb-4 flex items-center gap-3">
              <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-900"><g.icon className="h-6 w-6" aria-hidden /></span>
              <h2 id={`g-${g.id}`} className="text-xl">{g.title}</h2>
              {platform === g.id && <span className="chip bg-brand-600 text-xs text-white">Peranti anda</span>}
            </div>
            <ol className="space-y-3">
              {g.steps.map((s, i) => (
                <li key={i} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span><span>{s}</span></li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
