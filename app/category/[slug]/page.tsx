import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import BookCard from '@/components/BookCard';
import { booksIn, getBooks, getCategories, getCategory } from '@/lib/books';

export const revalidate = 60;
export const generateStaticParams = async () => (await getCategories()).map((c) => ({ slug: c.slug }));

const lowestPrice = (list: { price: number | null }[]) => {
  const prices = list.map((b) => b.price).filter((p): p is number => p != null);
  return prices.length ? Math.min(...prices) : null;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const c = getCategory(await getCategories(), slug);
  if (!c) return {};
  const list = booksIn(await getBooks(), slug);
  const from = lowestPrice(list);
  return {
    title: `شراء ${c.name} أونلاين`,
    description: `تسوّق ${c.name} من الدار الذهبية للنشر والتوزيع: ${list.length} كتاب${from != null ? ` تبدأ من ${from} جنيه` : ''} — توصيل لكل محافظات مصر والدفع عند الاستلام. ${c.blurb}`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const CATEGORIES = await getCategories();
  const cat = getCategory(CATEGORIES, slug);
  if (!cat) notFound();
  const books = [...booksIn(await getBooks(), slug)].sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
  const authors = Array.from(new Set(books.map((b) => b.author))).slice(0, 8);
  return (
    <div className="container">
      <nav className="crumbs" aria-label="مسار التصفح"><Link href="/">الرئيسية</Link> / <span>{cat.name}</span></nav>
      <header className="page-head">
        <h1>{cat.icon} {cat.name}</h1>
        <p className="muted">{cat.blurb} · {books.length.toLocaleString('ar-EG')} كتاب</p>
      </header>
      <div className="chips cat-switch">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className={`chip ${c.slug === slug ? 'active' : ''}`}>{c.name}</Link>
        ))}
      </div>
      <div className="grid">{books.map((b, i) => <BookCard key={b.id} book={b} priority={i < 4} />)}</div>
      <section className="muted" style={{ marginTop: '2.5rem', lineHeight: 2 }}>
        <h2 style={{ fontSize: '1.25rem' }}>{`${cat.name} من الدار الذهبية للنشر والتوزيع`}</h2>
        <p>
          {`تتسوّق في هذه الصفحة ${books.length.toLocaleString('ar-EG')} كتاب في قسم ${cat.name}، ${cat.blurb} `}
          {authors.length > 0 && `من الأسماء الموجودة في هذا القسم: ${authors.join('، ')}. `}
          {'نوصّل لكل محافظات مصر والدفع عند الاستلام، وتأكيد الطلب برسالة أو مكالمة قبل الشحن.'}
        </p>
      </section>
    </div>
  );
}
