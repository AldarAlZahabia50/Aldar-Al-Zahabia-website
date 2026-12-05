import type { Metadata, Viewport } from 'next';
import { Amiri, IBM_Plex_Sans_Arabic } from 'next/font/google';
import Link from 'next/link';
import Header from '@/components/Header';
import { CartProvider } from '@/components/Cart';
import { CATEGORIES } from '@/lib/books';
import { SITE } from '@/lib/site';
import './globals.css';

const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--f-display', display: 'swap' });
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '700'], variable: '--f-body', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aldar-alzahabia.vercel.app'),
  title: { default: `${SITE.name} | ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: 'اشترِ روايات عالمية، أدب عربي، تنمية ذاتية وكتب دينية من الدار الذهبية — توصيل لكل محافظات مصر والدفع عند الاستلام.',
  openGraph: { type: 'website', locale: 'ar_EG', siteName: SITE.name },
};

export const viewport: Viewport = { themeColor: '#7a1f2b' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${plex.variable}`}>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <footer className="footer">
            <div className="container footer-grid">
              <div>
                <div className="logo footer-logo"><span className="logo-mark">ذ</span><span className="logo-text">{SITE.name}<small>للنشر والتوزيع</small></span></div>
                <p className="muted">{SITE.tagline}. ترجمات مختارة وطبعات أنيقة لأمهات الكتب.</p>
              </div>
              <div>
                <h3>التصنيفات</h3>
                <ul>{CATEGORIES.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul>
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
