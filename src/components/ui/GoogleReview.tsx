import { Star, ExternalLink, ShieldAlert } from 'lucide-react';
import { GOOGLE_LINKS } from '@/lib/clinic';
import { TrackedLink } from './TrackedLink';

/**
 * Jemputan menulis ulasan Google.
 * - Tiada ulasan, rating atau testimoni dipaparkan di laman web ini (elak kandungan rekaan).
 * - Jemputan dibuat kepada SEMUA pesakit secara neutral, tanpa ganjaran dan tanpa meminta
 *   bintang tertentu (selaras dengan dasar ulasan Google).
 */
export function GoogleReviewCard({
  source,
  headingId,
  layout = 'stack',
  className = '',
}: {
  /** Label sumber untuk analitik agregat, contoh 'home' atau 'contact'. */
  source: string;
  headingId?: string;
  layout?: 'stack' | 'wide';
  className?: string;
}) {
  const wide = layout === 'wide';
  return (
    <div className={`card p-6 sm:p-8 ${wide ? 'lg:flex lg:items-center lg:justify-between lg:gap-10' : ''} ${className}`}>
      <div className={wide ? 'lg:max-w-2xl' : ''}>
        <p className="eyebrow flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300" aria-hidden>
            <Star className="h-4 w-4 fill-current" />
          </span>
          Ulasan Google
        </p>
        <h2 id={headingId} className={wide ? 'section-title mt-3' : 'mt-3 text-2xl'}>Kongsi pengalaman anda bersama kami</h2>
        <p className="mt-3 text-muted">
          Ulasan anda membantu keluarga lain di Kajang mengenali klinik kami, dan membantu kami terus menambah baik perkhidmatan.
          Tulis terus di profil Google klinik – hanya perlukan akaun Google.
        </p>
        <p className="mt-4 flex gap-2 text-sm text-muted">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Ulasan dipaparkan secara umum. Jangan tulis nombor kad pengenalan, keputusan ujian atau butiran perubatan peribadi.
        </p>
      </div>
      <div className={`mt-6 grid gap-3 ${wide ? 'sm:grid-cols-2 lg:mt-0 lg:w-72 lg:shrink-0 lg:grid-cols-1' : 'sm:grid-cols-2'}`}>
        <TrackedLink href={GOOGLE_LINKS.writeReview} external event="review_click" target={`tulis-${source}`} className="btn-primary">
          <Star className="h-5 w-5" aria-hidden /> Tulis ulasan Google<span className="sr-only"> (dibuka dalam tab baharu)</span>
        </TrackedLink>
        <TrackedLink href={GOOGLE_LINKS.reviews} external event="review_click" target={`baca-${source}`} className="btn-ghost">
          <ExternalLink className="h-5 w-5" aria-hidden /> Baca ulasan di Google<span className="sr-only"> (dibuka dalam tab baharu)</span>
        </TrackedLink>
      </div>
    </div>
  );
}
