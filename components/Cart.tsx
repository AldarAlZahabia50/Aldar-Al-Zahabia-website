'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Book } from '@/lib/books';
import { SITE } from '@/lib/site';
import Cover from './Cover';

export type CartItem = { id: number; slug: string; title: string; author: string; cover: string | null; price: number | null; oldPrice?: number | null; qty: number };

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number | null;
  discount: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (b: Book) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = 'dz-cart-v1';

export function CartProvider({ children, books }: { children: ReactNode; books: Book[] }) {
  const [saved, setItems] = useState<CartItem[]>([]);
  // السعر دايمًا من بيانات الموقع الحالية، مش من اللي اتحفظ في السلة (عشان الخصم يبدأ وينتهي صح)
  const items = useMemo(() => {
    const now = new Map(books.map((b) => [b.id, b]));
    // الكتاب المحذوف من الموقع مبيظهرش في السلة، والباقي بياخد أحدث اسم وسعر وغلاف
    return saved.flatMap((i) => {
      const b = now.get(i.id);
      return b ? [{ id: b.id, slug: b.slug, title: b.title, author: b.author, cover: b.cover, price: b.price, oldPrice: b.oldPrice ?? null, qty: i.qty }] : [];
    });
  }, [saved, books]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(d)) setItems(d.filter((i) => i && typeof i.id === 'number' && i.qty > 0));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (!ready) return; try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} }, [saved, ready]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const value = useMemo<Ctx>(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const priced = items.every((i) => i.price != null);
    const subtotal = priced && items.length ? items.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0) : null;
    const b = SITE.bundle;
    const discount = b && subtotal != null && count >= b.minQty ? Math.round((subtotal * b.percent) / 100) : 0;
    return {
      items, count, subtotal, discount, open, setOpen,
      add: (b) => {
        setItems((prev) => {
          const ex = prev.find((i) => i.id === b.id);
          if (ex) return prev.map((i) => (i.id === b.id ? { ...i, qty: i.qty + 1 } : i));
          return [...prev, { id: b.id, slug: b.slug, title: b.title, author: b.author, cover: b.cover, price: b.price, oldPrice: b.oldPrice, qty: 1 }];
        });
      },
      setQty: (id, qty) => setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i)))),
      clear: () => setItems([]),
    };
  }, [items, open]);

  return (
    <CartCtx.Provider value={value}>
      {children}
      <CartDrawer />
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart outside provider');
  return c;
}

export const money = (n: number) => `${n.toLocaleString('ar-EG')} ${SITE.currency}`;

export function AddToCart({ book, big = false }: { book: Book; big?: boolean }) {
  const { add, items } = useCart();
  const router = useRouter();
  const size = big ? 'btn-lg' : 'btn-sm';

  // "اشتري الآن": يحط الكتاب في السلة (لو مش موجود) ويفتح صفحة إتمام الطلب على طول
  const buyNow = () => {
    if (!items.some((i) => i.id === book.id)) add(book);
    router.push('/checkout');
  };

  return (
    <div className="buy-actions">
      <button type="button" className={`btn btn-primary ${size}`} onClick={buyNow}>
        اشتري الآن
      </button>
      <button type="button" className={`btn btn-primary ${size}`} onClick={() => add(book)}>
        أضف للسلة
      </button>
    </div>
  );
}

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button type="button" className="cart-btn" onClick={() => setOpen(true)} aria-label={`السلة (${count})`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && <span className="cart-count">{count.toLocaleString('ar-EG')}</span>}
    </button>
  );
}

function CartDrawer() {
  const { items, open, setOpen, setQty, count, subtotal, discount } = useCart();
  const bundle = SITE.bundle;
  const left = bundle ? bundle.minQty - count : 0;
  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? 'show' : ''}`} aria-hidden={!open} aria-label="سلة المشتريات">
        <div className="drawer-head">
          <strong>سلة المشتريات ({count.toLocaleString('ar-EG')})</strong>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
        </div>
        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>سلتك فاضية</p>
            <Link href="/category/world-novels" className="btn btn-outline" onClick={() => setOpen(false)}>تصفّح الكتب</Link>
          </div>
        ) : (
          <>
            {bundle && (
              <div className={`bundle-bar ${left <= 0 ? 'done' : ''}`}>
                {left > 0
                  ? <>أضف {left.toLocaleString('ar-EG')} {left === 1 ? 'كتاب' : 'كتب'} كمان وخد خصم {bundle.percent.toLocaleString('ar-EG')}٪</>
                  : <>🎉 مبروك! خصم {bundle.percent.toLocaleString('ar-EG')}٪ على طلبك</>}
                <div className="bar"><span style={{ width: `${Math.min(100, (count / bundle.minQty) * 100)}%` }} /></div>
              </div>
            )}
            <ul className="drawer-list">
              {items.map((i) => (
                <li key={i.id}>
                  <Link href={`/book/${i.slug}`} onClick={() => setOpen(false)} className="drawer-cover">
                    <Cover src={i.cover} title={i.title} author={i.author} sizes="60px" />
                  </Link>
                  <div className="drawer-info">
                    <Link href={`/book/${i.slug}`} onClick={() => setOpen(false)}><b>{i.title}</b></Link>
                    <small>{i.author}</small>
                    {i.price != null && (
                      <small className="price">
                        {money(i.price)}
                        {i.oldPrice != null && <del className="old-price">{money(i.oldPrice)}</del>}
                      </small>
                    )}
                    <div className="qty">
                      <button type="button" onClick={() => setQty(i.id, i.qty + 1)} aria-label="زيادة">+</button>
                      <span>{i.qty.toLocaleString('ar-EG')}</span>
                      <button type="button" onClick={() => setQty(i.id, i.qty - 1)} aria-label="تقليل">−</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              {subtotal != null ? (
                <>
                  <div className="row"><span>الإجمالي</span><span>{money(subtotal)}</span></div>
                  {discount > 0 && <div className="row discount"><span>خصم الباقة</span><span>− {money(discount)}</span></div>}
                </>
              ) : (
                <p className="muted small">السعر النهائي ومصاريف الشحن هتوصلك في رسالة التأكيد.</p>
              )}
              <Link href="/checkout" className="btn btn-primary btn-lg block" onClick={() => setOpen(false)}>إتمام الطلب</Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
