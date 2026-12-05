export const dynamic = 'force-static';
import type { MetadataRoute } from 'next';
import { BOOKS, CATEGORIES } from '@/lib/books';
const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aldar-alzahabia.vercel.app';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, priority: 1 },
    ...CATEGORIES.map((c) => ({ url: `${base}/category/${c.slug}`, priority: 0.8 })),
    ...BOOKS.map((b) => ({ url: `${base}/book/${b.slug}`, priority: 0.6 })),
  ];
}
