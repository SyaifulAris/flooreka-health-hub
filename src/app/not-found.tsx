import Link from 'next/link';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-7xl" aria-hidden>🩺</p>
      <h1 className="mt-4 text-4xl">Halaman tidak ditemui</h1>
      <p className="mt-2 max-w-md text-muted">Maaf, halaman yang anda cari tidak wujud atau telah dipindahkan.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary"><Home className="h-5 w-5" aria-hidden /> Laman utama</Link>
        <Link href="/info-kesihatan" className="btn-ghost"><Search className="h-5 w-5" aria-hidden /> Cari info kesihatan</Link>
      </div>
    </div>
  );
}
