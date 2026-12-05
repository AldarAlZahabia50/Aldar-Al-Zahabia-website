'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CATEGORIES } from '@/lib/books';
import { SITE } from '@/lib/site';
import { CartButton } from './Cart';

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <header className="header">
      <div className="topbar">🚚 توصيل لكل محافظات مصر · 💵 الدفع عند الاستلام{SITE.bundle && <> · 📚 اشترِ {SITE.bundle.minQty.toLocaleString('ar-EG')} كتب وخد خصم {SITE.bundle.percent.toLocaleString('ar-EG')}٪</>}</div>
      <div className="container header-main">
        <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-label="القائمة" aria-expanded={menu}>☰</button>
        <Link href="/" className="logo" aria-label={SITE.name}>
          <span className="logo-mark">ذ</span>
          <span className="logo-text">{SITE.name}<small>للنشر والتوزيع</small></span>
        </Link>
        <form className="search" onSubmit={submit} role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم الكتاب أو المؤلف…" aria-label="بحث" />
          <button type="submit" aria-label="بحث">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </button>
        </form>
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
