import type { MetadataRoute } from 'next';
import { getBooks, getCategories } from '@/lib/books';

export const revalidate = 3600;
const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aldar-alzahabia.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [books, categories] = await Promise.all([getBooks(), getCategories()]);
  return [
    { url: base, priority: 1 },
    ...categories.map((c) => ({ url: `${base}/category/${c.slug}`, priority: 0.8 })),
    ...books.map((b) => ({ url: `${base}/book/${encodeURIComponent(b.slug)}`, priority: 0.6 })),
  ];
}
