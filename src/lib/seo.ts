import type { Metadata } from 'next';
import { CLINIC, SITE_URL } from './clinic';

export function pageMeta(opts: { title: string; description: string; path: string; image?: string; imageWidth?: number; imageHeight?: number; imageAlt?: string; type?: 'website' | 'article'; noindex?: boolean; keywords?: string[] }): Metadata {
  const url = `${SITE_URL}${opts.path === '/' ? '' : opts.path}`;
  const image = opts.image || '/images/og-image.png';
  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: opts.type || 'website',
      url,
      title: opts.title,
      description: opts.description,
      siteName: `${CLINIC.platform} – ${CLINIC.name}`,
      locale: 'ms_MY',
      images: [{ url: image, width: opts.imageWidth || 1200, height: opts.imageHeight || 630, alt: opts.imageAlt || `${CLINIC.name} – ${CLINIC.tagline}` }],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, images: [image] },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
  };
}

/** JSON-LD yang selamat (elak penutupan tag skrip). */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path === '/' ? '' : it.path}`,
    })),
  };
}
