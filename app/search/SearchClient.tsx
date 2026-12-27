'use client';

import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import BookCard from '@/components/BookCard';
import { normalize, type Book, type Category } from '@/lib/books';

export default function SearchClient({ books, categories }: { books: Book[]; categories: Category[] }) {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [cat, setCat] = useState(sp.get('cat') ?? '');
  const [best, setBest] = useState(sp.get('best') === '1');

  useEffect(() => { setQ(sp.get('q') ?? ''); setBest(sp.get('best') === '1'); setCat(sp.get('cat') ?? ''); }, [sp]);

  const results = useMemo(() => {
    const terms = normalize(q).split(/\s+/).filter(Boolean);
    return books.filter((b) => {
      if (cat && b.categorySlug !== cat) return false;
      if (best && !b.bestseller) return false;
      if (!terms.length) return true;
      const hay = normalize(`${b.title} ${b.author} ${b.category}`);
      return terms.every((t) => hay.includes(t));
    });
  }, [q, cat, best, books]);

  const sync = (next: { q?: string; cat?: string; best?: boolean }) => {
    const p = new URLSearchParams();
    const nq = next.q ?? q, nc = next.cat ?? cat, nb = next.best ?? best;
    if (nq) p.set('q', nq);
    if (nc) p.set('cat', nc);
    if (nb) p.set('best', '1');
    // بنغيّر الرابط من غير ما نعيد تحميل الصفحة، عشان الحروف متضيعش وهو بيكتب
    window.history.replaceState(null, '', `/search?${p}`);
  };

  return (
    <>
      <header className="page-head">
        <h1>{best && !q ? 'الأكثر مبيعًا' : q ? `نتائج البحث عن «${q}»` : 'كل الكتب'}</h1>
        <p className="muted">{results.length.toLocaleString('ar-EG')} كتاب</p>
      </header>
      <div className="filters">
        <input className="input" value={q} onChange={(e) => { setQ(e.target.value); sync({ q: e.target.value }); }} placeholder="اسم الكتاب أو المؤلف" aria-label="بحث" />
        <select className="input" value={cat} onChange={(e) => { setCat(e.target.value); sync({ cat: e.target.value }); }} aria-label="التصنيف">
          <option value="">كل التصنيفات</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <label className="check">
          <input type="checkbox" checked={best} onChange={(e) => { setBest(e.target.checked); sync({ best: e.target.checked }); }} /> الأكثر مبيعًا فقط
        </label>
      </div>
      {results.length ? (
        <div className="grid">{results.map((b) => <BookCard key={b.id} book={b} />)}</div>
      ) : (
        <p className="empty">مفيش نتائج. جرّب اسم تاني أو امسح الفلاتر.</p>
      )}
    </>
  );
}
