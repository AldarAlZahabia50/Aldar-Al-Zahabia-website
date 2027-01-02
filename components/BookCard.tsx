import Link from 'next/link';
import type { Book } from '@/lib/books';
import { SITE } from '@/lib/site';
import Cover from './Cover';
import { AddToCart } from './Cart';
import RowScroller from './RowScroller';

export default function BookCard({ book, priority }: { book: Book; priority?: boolean }) {
  return (
    <article className="card">
      <Link href={`/book/${book.slug}`} className="card-cover">
        {book.bestseller && <span className="badge">الأكثر مبيعًا</span>}
        <Cover src={book.cover} title={book.title} author={book.author} sizes="(max-width: 640px) 45vw, 200px" priority={priority} />
      </Link>
      <div className="card-body">
        <Link href={`/book/${book.slug}`} className="card-title">{book.title}</Link>
        <span className="card-author">{book.author}</span>
        <div className="card-foot">
          {/* سطر السعر: السعر ناحية وعدد الأجزاء ناحية */}
          <div className="price-line">
            <span className="card-price">
              {book.oldPrice != null && <del className="old-price">{book.oldPrice.toLocaleString('ar-EG')} {SITE.currency}</del>}
              {book.price != null && <span>{book.price.toLocaleString('ar-EG')} {SITE.currency}</span>}
            </span>
            {book.volumes && <span className="vol-chip">{book.volumes}</span>}
          </div>
          <AddToCart book={book} />
        </div>
      </div>
    </article>
  );
}

export function BookRow({ title, href, books }: { title: string; href?: string; books: Book[] }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {href && <Link href={href} className="see-all">عرض الكل ←</Link>}
      </div>
      <RowScroller>
        {books.map((b) => <BookCard key={b.id} book={b} />)}
      </RowScroller>
    </section>
  );
}
