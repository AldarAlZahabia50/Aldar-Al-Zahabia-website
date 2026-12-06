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

const WA_NUMBER = '201055693501';
const WA_TEXT = encodeURIComponent('مرحبًا، عندي استفسار بخصوص الكتب');

const CONTACTS = [
  {
    key: 'facebook',
    name: 'Facebook',
    href: 'https://www.facebook.com/AlZahabiabookstore',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    name: 'Instagram',
    href: 'https://www.instagram.com/aldar_alzahabia/',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: 'whatsapp',
    name: 'Whatsapp',
    href: `https://wa.me/${WA_NUMBER}?text=${WA_TEXT}`,
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12.04 2a9.93 9.93 0 0 0-8.5 15.04L2 22l5.1-1.5A9.94 9.94 0 1 0 12.04 2zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.03.89.9-2.95-.2-.31a8.2 8.2 0 1 1 6.81 3.69zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.24-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.84-.86 2.05 0 1.2.88 2.37 1 2.54.12.16 1.73 2.64 4.2 3.7.59.25 1.05.4 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.1-.23-.16-.48-.29z" />
      </svg>
    ),
  },
];

const HEADER_CSS = `
.header-actions{display:flex;align-items:center;gap:12px;flex-shrink:0}
.contact-wrap{position:relative}
.contact-pop{position:absolute;top:calc(100% + 12px);left:0;z-index:90;width:210px;padding:12px;background:#fff;border:1px solid #eadfce;border-radius:22px;box-shadow:0 18px 44px rgba(36,26,22,.22);display:grid;gap:10px;transform-origin:top left;animation:cPop .25s cubic-bezier(.2,.9,.3,1.15)}
.contact-pop::before{content:"";position:absolute;top:-7px;left:34px;width:12px;height:12px;background:#fff;border-top:1px solid #eadfce;border-left:1px solid #eadfce;transform:rotate(45deg)}
.contact-link{direction:ltr;display:flex;align-items:center;justify-content:center;gap:10px;padding:11px 16px;border-radius:999px;color:#fff;font-weight:700;font-size:1rem;line-height:1.2;transition:transform .15s,filter .15s;animation:cUp .35s ease backwards}
.contact-link:nth-child(1){animation-delay:.05s}
.contact-link:nth-child(2){animation-delay:.12s}
.contact-link:nth-child(3){animation-delay:.19s}
.contact-link:hover{transform:translateY(-2px);filter:brightness(1.08)}
.contact-link.facebook{background:#1877f2}
.contact-link.instagram{background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)}
.contact-link.whatsapp{background:#25d366}
@keyframes cPop{from{opacity:0;transform:translateY(-8px) scale(.94)}to{opacity:1;transform:none}}
@keyframes cUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.contact-pop,.contact-link{animation:none}}

.nav-head,.nav-overlay{display:none}

@media (max-width:640px){
  html,body{overflow-x:clip}
  .header-main{gap:8px 10px!important}
  .header-main .logo{order:1!important;margin-inline-end:auto}
  .header-actions{order:2!important;gap:8px}
  .menu-btn{order:3!important;display:flex!important;align-items:center;justify-content:center;padding:6px;color:var(--maroon)}
  .search-wrap{order:4!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important}
  .search{width:100%;max-width:100%;height:36px}
  .search input{padding:0 14px;font-size:.9rem;line-height:1.2;min-width:0;width:100%}
  .search button{padding:0 14px;display:flex;align-items:center}
  .contact-pop{width:190px}

  .nav{display:block!important;position:fixed;top:0;bottom:0;left:0;width:min(300px,82vw);background:#fff;border:0;z-index:75;transform:translateX(-100%);visibility:hidden;transition:transform .28s ease,visibility 0s .28s;overflow-y:auto;box-shadow:none}
  .nav.open{transform:none;visibility:visible;transition:transform .28s ease;box-shadow:10px 0 40px rgba(0,0,0,.25)}
  .nav-head{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:var(--maroon);color:#fff;font-weight:700;font-size:1.05rem}
  .nav-close{background:none;border:0;color:#fff;font-size:1.7rem;line-height:1;cursor:pointer;padding:0 4px}
  .nav .container{width:100%!important;margin:0!important}
  .nav-inner{flex-direction:column;gap:0;padding:4px 0;overflow:visible}
  .nav-inner a{padding:14px 20px;font-size:1rem;border-bottom:1px solid var(--line)}
  .nav-overlay{display:block;position:fixed;inset:0;background:rgba(20,12,10,.5);opacity:0;pointer-events:none;transition:opacity .25s;z-index:74}
  .nav-overlay.show{opacity:1;pointer-events:auto}
  .nav{overscroll-behavior:contain}
  .nav-overlay{touch-action:none}
}
`;

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const nq = normalize(q);
    if (!nq) return [];
    return BOOKS.filter((b) => normalize(b.title).includes(nq) || normalize(b.author).includes(nq)).slice(0, 6);
  }, [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
      if (contactRef.current && !contactRef.current.contains(e.target as Node)) setContact(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setContact(false); setMenu(false); }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = menu ? 'hidden' : '';
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => {
      html.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [menu]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="header">
      <style>{HEADER_CSS}</style>
      <div className="container header-main">
        <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-label="القائمة" aria-expanded={menu}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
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
        <div className="header-actions">
          <div className="contact-wrap" ref={contactRef}>
            <button type="button" className="btn btn-primary btn-sm contact-btn" onClick={() => setContact(!contact)} aria-expanded={contact} aria-haspopup="true">تواصل معنا</button>
            {contact && (
              <div className="contact-pop" role="menu">
                {CONTACTS.map((c) => (
                  <a key={c.key} role="menuitem" href={c.href} target="_blank" rel="noopener noreferrer" className={`contact-link ${c.key}`} onClick={() => setContact(false)}>
                    {c.icon}
                    <span>{c.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
          <CartButton />
        </div>
      </div>

      <div className={`nav-overlay ${menu ? 'show' : ''}`} onClick={() => setMenu(false)} aria-hidden="true" />
      <nav className={`nav ${menu ? 'open' : ''}`} aria-label="التصنيفات">
        <div className="nav-head">
          <span></span>
          <button type="button" className="nav-close" onClick={() => setMenu(false)} aria-label="إغلاق">×</button>
        </div>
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
