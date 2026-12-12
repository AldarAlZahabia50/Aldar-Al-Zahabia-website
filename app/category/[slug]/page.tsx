import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import BookCard from '@/components/BookCard';
import { booksIn, getBooks, getCategories, getCategory } from '@/lib/books';

export const revalidate = 60;
export const generateStaticParams = async () => (await getCategories()).map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCategory(await getCategories(), (await params).slug);
  return c ? { title: c.name, description: c.blurb } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const CATEGORIES = await getCategories();
  const cat = getCategory(CATEGORIES, slug);
  if (!cat) notFound();
  const books = [...booksIn(await getBooks(), slug)].sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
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
    </div>
  );
}
