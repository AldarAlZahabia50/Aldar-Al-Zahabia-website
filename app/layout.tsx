import type { Metadata, Viewport } from 'next';
import { Almarai, Amiri, IBM_Plex_Sans_Arabic } from 'next/font/google';
import Link from 'next/link';
import Header from '@/components/Header';
import { CartProvider } from '@/components/Cart';
import { getBooks, getCategories, getSaleOn, slim } from '@/lib/books';
import { SITE } from '@/lib/site';
import './globals.css';

const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--f-display', display: 'swap' });
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '700'], variable: '--f-body', display: 'swap' });

// خط الأسعار
const almarai = Almarai({ subsets: ['arabic'], weight: ['400', '700'], variable: '--f-price', display: 'swap' });

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.aldaralzahabia.com';
const LOGO = `${BASE}/logo-gold.png`;

// بيانات منظمة بتعرّف جوجل بالدار (الاسم، العنوان، التواصل، الحسابات)
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BookStore',
      '@id': `${BASE}/#organization`,
      name: `${SITE.name} للنشر والتوزيع`,
      alternateName: SITE.name,
      url: BASE,
      logo: LOGO,
      image: LOGO,
      description: 'دار نشر وتوزيع مصرية: روايات عالمية، أدب عربي، تنمية ذاتية وكتب دينية. توصيل لكل محافظات مصر والدفع عند الاستلام.',
      telephone: `+${SITE.whatsapp}`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '15 شارع الجمهورية',
        addressLocality: 'عابدين',
        addressRegion: 'القاهرة',
        addressCountry: 'EG',
      },
      areaServed: { '@type': 'Country', name: 'مصر' },
      paymentAccepted: 'الدفع عند الاستلام',
      currenciesAccepted: 'EGP',
      contactPoint: [{ '@type': 'ContactPoint', telephone: `+${SITE.whatsapp}`, contactType: 'customer service', availableLanguage: 'ar' }],
      sameAs: [`https://www.facebook.com/${SITE.messenger}`, 'https://www.instagram.com/aldar_alzahabia/'],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE}/#website`,
      url: BASE,
      name: SITE.name,
      alternateName: `${SITE.name} للنشر والتوزيع`,
      inLanguage: 'ar',
      publisher: { '@id': `${BASE}/#organization` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: { default: `${SITE.name} للنشر والتوزيع | شراء كتب وروايات أونلاين في مصر`, template: `%s | ${SITE.name}` },
  description: 'اشترِ روايات عالمية، أدب عربي، تنمية ذاتية وكتب دينية من الدار الذهبية — توصيل لكل محافظات مصر والدفع عند الاستلام.',
  openGraph: { type: 'website', locale: 'ar_EG', siteName: SITE.name, images: [{ url: LOGO }] },
};

export const viewport: Viewport = { themeColor: '#7a1f2b' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [books, categories, saleOn] = await Promise.all([getBooks(), getCategories(), getSaleOn()]);
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${plex.variable} ${almarai.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <CartProvider books={slim(books)}>
          <Header books={slim(books)} categories={categories} fair={saleOn} />
          <main>{children}</main>
          <footer className="footer">
            <div className="container footer-grid">
              <div>
                <div className="logo footer-logo"><span className="logo-text" style={{ fontSize: '2.43rem' }}>{SITE.name} للنشر والتوزيع</span></div>
                <p className="muted">15 شارع الجمهورية - عابدين - القاهرة</p>
              </div>
              <div>
                <h3>التصنيفات</h3>
                <ul>{categories.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul>
              </div>
              <div>
                <h3>خدمة العملاء</h3>
                <ul>
                  <li>الدفع عند الاستلام</li>
                  <li>توصيل لجميع المحافظات</li>
                  <li>تأكيد الطلب برسالة أو مكالمة</li>
                  {SITE.whatsapp && <li><a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener">تواصل واتساب</a></li>}
                </ul>
              </div>
            </div>
            <div className="container copy">© {new Date().getFullYear()} {SITE.name}. جميع الحقوق محفوظة.</div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
