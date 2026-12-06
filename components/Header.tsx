'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOKS, CATEGORIES, normalize } from '@/lib/books';
import { SITE } from '@/lib/site';
import { CartButton } from './Cart';
import Cover from './Cover';

const LOGO_SRC = encodeURI('/لوجو الذهبية حديث.png');

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const nq = normalize(q);
    if (!nq) return [];
    return BOOKS.filter((b) => normalize(b.title).includes(nq) || normalize(b.author).includes(nq)).slice(0, 6);
  }, [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="header">
      <div className="container header-main">
        <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-label="القائمة" aria-expanded={menu}>☰</button>
        <Link href="/" className="logo" aria-label={SITE.name}>
          <Image src={LOGO_SRC} alt={SITE.name} width={578} height={432} quality={100} priority className="logo-img" />
        </Link>
        <div className="search-wrap" ref={wrapRef}>
          <form className="search" onSubmit={submit} role="search">
            <input
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
              placeholder="ابحث باسم الكتاب أو المؤلف…"
              aria-label="بحث"
              autoComplete="off"
            />
            <button type="submit" aria-label="بحث">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </button>
          </form>
          {open && q.trim() && (
            <div className="suggest">
              <p className="suggest-title">نتائج البحث</p>
              {results.length > 0 ? (
                results.map((b) => (
                  <Link key={b.id} href={`/book/${b.slug}`} className="suggest-item" onClick={() => setOpen(false)}>
                    <span className="suggest-info">
                      <span className="suggest-name">{b.title}</span>
                      <span className="suggest-author">{b.author}</span>
                    </span>
                    <span className="suggest-cover">
                      <Cover src={b.cover} title={b.title} author={b.author} sizes="44px" />
                    </span>
                  </Link>
                ))
              ) : (
                <p className="suggest-empty">لا توجد نتائج مطابقة، من فضلك تأكد من اسم الكتاب أو المؤلف</p>
              )}
            </div>
          )}
        </div>
        <CartButton />
      </div>
      <nav className={`nav ${menu ? 'open' : ''}`} aria-label="التصنيفات">
        <div className="container nav-inner">
          <Link href="/" onClick={() => setMenu(false)}>الرئيسية</Link>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setMenu(false)}>{c.name}</Link>
          ))}
          <Link href="/search?best=1" onClick={() => setMenu(false)}>الأكثر مبيعًا</Link>
        </div>
      </nav>
    </header>
  );
}
