export const dynamic = 'force-static';
import type { MetadataRoute } from 'next';
const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.aldaralzahabia.com';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/checkout', '/admin'] }, sitemap: `${base}/sitemap.xml` };
}
