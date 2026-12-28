import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import Cover from '@/components/Cover';
import { AddToCart } from '@/components/Cart';
import { BookRow } from '@/components/BookCard';
import { getBooks, getBook, related } from '@/lib/books';
import { SITE } from '@/lib/site';

export const revalidate = 60;
const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.aldaralzahabia.com';
const abs = (u: string) => (u.startsWith('http') ? u : `${BASE}${u}`);
export const generateStaticParams = async () => (await getBooks()).map((b) => ({ slug: b.slug }));

// بيقص النص عند آخر كلمة كاملة (من غير ما يقطع كلمة في النص)
const cut = (t: string, n: number) => {
  const s = t.replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const c = s.slice(0, n);
  return `${c.slice(0, c.lastIndexOf(' ') > 40 ? c.lastIndexOf(' ') : n).trim()}…`;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = getBook(await getBooks(), (await params).slug);
  if (!b) return {};
  const price = b.price != null ? ` بسعر ${b.price} ${SITE.currency}` : '';
  const lead = `اشترِ كتاب ${b.title} تأليف ${b.author} من ${SITE.name} للنشر والتوزيع${price} — توصيل لكل المحافظات والدفع عند الاستلام.`;
  const room = 230 - lead.length;
  const description = room > 60 && b.description ? `${lead} ${cut(b.description, room)}` : lead;
  return {
    title: `كتاب ${b.title} - ${b.author}`,
    description,
    alternates: { canonical: `/book/${b.slug}` },
    openGraph: { images: b.cover ? [b.cover] : [] },
  };
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const books = await getBooks();
  const { slug } = await params;
  const book = getBook(books, slug);
  if (!book) {
    // رابط قديم برقم الكتاب (/book/6) → نحوّله للرابط الجديد
    const old = /^\d+$/.test(slug) ? books.find((b) => String(b.id) === slug) : undefined;
    if (old) permanentRedirect(`/book/${encodeURIComponent(old.slug)}`);
    notFound();
  }
  const bookUrl = `${BASE}/book/${encodeURIComponent(book.slug)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['Book', 'Product'],
    '@id': `${bookUrl}#book`,
    url: bookUrl,
    name: book.title,
    author: { '@type': 'Person', name: book.author },
    genre: book.category,
    inLanguage: 'ar',
    publisher: { '@type': 'Organization', name: `${SITE.name} للنشر والتوزيع`, url: BASE },
    brand: { '@type': 'Brand', name: SITE.name },
    description: book.description,
    ...(book.cover ? { image: abs(book.cover) } : {}),
    ...(book.price != null
      ? {
          offers: {
            '@type': 'Offer',
            url: bookUrl,
            priceCurrency: 'EGP',
            price: String(book.price),
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: `${SITE.name} للنشر والتوزيع`, url: BASE },
          },
        }
      : {}),
  };
  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="crumbs" aria-label="مسار التصفح">
        <Link href="/">الرئيسية</Link> / <Link href={`/category/${book.categorySlug}`}>{book.category}</Link> / <span>{book.title}</span>
      </nav>
      <div className="pdp">
        <div className="pdp-cover">
          {book.bestseller && <span className="badge">الأكثر مبيعًا</span>}
          {book.volumes && <span className={book.bestseller ? 'vol-badge below' : 'vol-badge'}>{book.volumes}</span>}
          <Cover src={book.cover} title={book.title} author={book.author} sizes="(max-width: 768px) 80vw, 420px" priority />
        </div>
        <div className="pdp-info">
          <h1>{book.title}</h1>
          <p className="pdp-author">تأليف: <Link href={`/search?q=${encodeURIComponent(book.author)}`}>{book.author}</Link></p>
          <dl className="pdp-meta" style={{ flexWrap: 'wrap' }}>
            <div><dt>التصنيف</dt><dd><Link href={`/category/${book.categorySlug}`}>{book.category}</Link></dd></div>
            <div><dt>الناشر</dt><dd>{SITE.name}</dd></div>
            {book.volumes && <div><dt>عدد الأجزاء</dt><dd>{book.volumes}</dd></div>}
          </dl>
          {book.price != null && (
            <p className="pdp-price">
              {book.price.toLocaleString('ar-EG')} {SITE.currency}
              {book.oldPrice != null && <del className="old-price">{book.oldPrice.toLocaleString('ar-EG')} {SITE.currency}</del>}
            </p>
          )}
          <div className="pdp-buy">
            <AddToCart book={book} big />
          </div>
          <ul className="pdp-perks">
            <li>💵 ادفع لما الكتاب يوصلك</li>
            <li>🚚 توصيل لكل محافظات مصر</li>
            {SITE.bundle && <li>📚 اشترِ {SITE.bundle.minQty.toLocaleString('ar-EG')} كتب وخد خصم {SITE.bundle.percent.toLocaleString('ar-EG')}٪</li>}
          </ul>
          {book.description && (
            <section className="pdp-desc">
              <h2>نبذة عن الكتاب</h2>
              <p>{book.description}</p>
            </section>
          )}
        </div>
      </div>
      <BookRow title="إصدارات أخرى قد تعجبك" books={related(books, book, 10)} />
    </div>
  );
}
