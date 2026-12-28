'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { SITE } from '@/lib/site';
import { normalize } from '@/lib/books';
import {
  AuthError, compressCover, configured, createBook, createCategory, deleteBook, deleteCategory, listBooks,
  listCategories, loadSession, refreshSite, getSaleOn, setSaleOn, clearAllSales, signIn, signOut, updateBook, updateCategory, uploadCover,
  type Cat, type CatDraft, type Draft, type Row,
} from './sb';
import './admin.css';

// بيقبل السعر بالأرقام العربي (١٥٠) زي الإنجليزي (150)
const toNumber = (v: string) =>
  Number(v.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace('٫', '.'));

type Guard = <T>(fn: () => Promise<T>) => Promise<T | undefined>;

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [tab, setTab] = useState<'books' | 'cats'>('books');
  const [books, setBooks] = useState<Row[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(false);
  const [saleOn, setSaleState] = useState(false);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [editing, setEditing] = useState<{ id: number | null; draft: Draft } | null>(null);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);

  const say = useCallback((text: string, bad = false) => {
    setToast({ text, bad });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const logout = useCallback(() => { signOut(); setEmail(null); setBooks([]); setCats([]); }, []);

  const guard: Guard = useCallback(async (fn) => {
    try {
      return await fn();
    } catch (e) {
      if (e instanceof AuthError) { logout(); say(e.message, true); }
      else say(e instanceof Error ? e.message : 'حصل خطأ غير متوقع', true);
    }
  }, [logout, say]);

  const reload = useCallback(async () => {
    setLoading(true);
    const data = await guard(async () => ({ b: await listBooks(), c: await listCategories() }));
    if (data) { setBooks(data.b); setCats(data.c); }
    const on = await guard(getSaleOn);
    if (on !== undefined) setSaleState(on);
    setLoading(false);
  }, [guard]);

  useEffect(() => {
    const s = loadSession();
    if (s) setEmail(s.email || 'admin');
    setReady(true);
  }, []);

  useEffect(() => { if (email) reload(); }, [email, reload]);

  const catName = useMemo(() => new Map(cats.map((c) => [c.id, c.name])), [cats]);

  const shown = useMemo(() => {
    const t = normalize(q);
    return books.filter((b) => (!catFilter || String(b.category_id) === catFilter) && (!t || normalize(`${b.title} ${b.author ?? ''}`).includes(t)));
  }, [books, q, catFilter]);

  if (!ready) return null;

  if (!configured) {
    return (
      <div className="adm adm-narrow">
        <h1>لوحة التحكم</h1>
        <p className="adm-note bad">الربط مع Supabase لسه ما اكتملش. لازم تضيف المتغيّرين NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY في إعدادات Vercel ثم تعمل Redeploy.</p>
      </div>
    );
  }

  if (!email) return <Login onDone={(e) => setEmail(e)} />;

  const toggleBest = (b: Row) => guard(async () => {
    setBooks((p) => p.map((x) => (x.id === b.id ? { ...x, is_bestseller: !b.is_bestseller } : x)));
    try { await updateBook(b.id, { is_bestseller: !b.is_bestseller }); }
    catch (e) { setBooks((p) => p.map((x) => (x.id === b.id ? { ...x, is_bestseller: b.is_bestseller } : x))); throw e; }
    await refreshSite();
    say(!b.is_bestseller ? 'اتضاف للأكثر مبيعًا' : 'اتشال من الأكثر مبيعًا');
  });

  const remove = (b: Row) => {
    if (!window.confirm(`متأكد إنك عايز تحذف كتاب «${b.title}»؟ مش هتقدر ترجعه.`)) return;
    guard(async () => {
      await deleteBook(b.id);
      setBooks((p) => p.filter((x) => x.id !== b.id));
      await refreshSite();
      say('اتحذف الكتاب');
    });
  };

  const saleCount = books.filter((b) => b.sale_price != null).length;

  const toggleSale = () => guard(async () => {
    await setSaleOn(!saleOn);
    setSaleState(!saleOn);
    await refreshSite();
    say(!saleOn ? 'خصم المعرض اشتغل على الموقع' : 'خصم المعرض اتقفل، والأسعار رجعت زي ما كانت');
  });

  const clearSales = () => {
    if (!window.confirm('متأكد إنك عايز تمسح «السعر بعد الخصم» من كل الكتب؟ مش هتقدر ترجعه. السعر الأصلي مش هيتغير.')) return;
    guard(async () => {
      await clearAllSales();
      await refreshSite();
      await reload();
      say('اتمسحت أسعار الخصم من كل الكتب');
    });
  };

  const newBook = () => {
    if (!cats.length) { say('ضيف تصنيف واحد على الأقل الأول من تاب التصنيفات', true); setTab('cats'); return; }
    setEditing({ id: null, draft: { title: '', author: '', price: null, sale_price: null, volumes: null, description: '', category_id: Number(catFilter) || cats[0].id, cover_url: null, is_bestseller: false } });
  };

  return (
    <div className="adm">
      <header className="adm-top">
        <div>
          <h1>لوحة التحكم</h1>
          <p className="muted small">{email} · {books.length.toLocaleString('ar-EG')} كتاب · {books.filter((b) => b.is_bestseller).length.toLocaleString('ar-EG')} في الأكثر مبيعًا</p>
        </div>
        <div className="adm-actions">
          <a className="btn btn-outline btn-sm" href="/" target="_blank" rel="noopener">فتح الموقع</a>
          <button className="btn btn-outline btn-sm" onClick={logout}>تسجيل خروج</button>
        </div>
      </header>

      <div className="adm-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'books'} className={tab === 'books' ? 'on' : ''} onClick={() => setTab('books')}>الكتب</button>
        <button role="tab" aria-selected={tab === 'cats'} className={tab === 'cats' ? 'on' : ''} onClick={() => setTab('cats')}>التصنيفات</button>
      </div>

      {tab === 'books' && (
        <>
          <div className="filters">
            <label className="check"><input type="checkbox" checked={saleOn} onChange={toggleSale} /> <b>تفعيل خصم المعرض</b></label>
            <span className="muted small">{saleCount.toLocaleString('ar-EG')} كتاب ليه سعر بعد الخصم</span>
            <button className="btn btn-sm adm-del" onClick={clearSales} disabled={!saleCount}>مسح كل أسعار الخصم</button>
          </div>
          <div className="filters">
            <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم الكتاب أو المؤلف" aria-label="بحث" />
            <select className="input" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="التصنيف">
              <option value="">كل التصنيفات</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="btn btn-gold" onClick={newBook}>+ إضافة كتاب</button>
          </div>

          {loading && !books.length ? <p className="empty">جاري التحميل…</p> : !shown.length ? <p className="empty">مفيش كتب مطابقة.</p> : (
            <ul className="adm-list">
              {shown.map((b) => (
                <li key={b.id} className="adm-row">
                  <div className="adm-thumb">{b.cover_url ? <img src={b.cover_url} alt="" loading="lazy" /> : <span>بدون غلاف</span>}</div>
                  <div className="adm-info">
                    <b>{b.title}</b>
                    <span className="muted small">{b.author} · {catName.get(b.category_id ?? -1) ?? 'بدون تصنيف'}</span>
                  </div>
                  <div className="adm-price">
                    {b.price != null ? `${Number(b.price).toLocaleString('ar-EG')} ${SITE.currency}` : 'بدون سعر'}
                    {b.sale_price != null && <div className="muted small">بعد الخصم: {Number(b.sale_price).toLocaleString('ar-EG')}</div>}
                  </div>
                  <label className="check adm-best">
                    <input type="checkbox" checked={b.is_bestseller} onChange={() => toggleBest(b)} /> الأكثر مبيعًا
                  </label>
                  <div className="adm-btns">
                    <button className="btn btn-outline btn-sm" onClick={() => setEditing({ id: b.id, draft: { title: b.title, author: b.author ?? '', price: b.price, sale_price: b.sale_price, volumes: b.volumes ?? null, description: b.description ?? '', category_id: b.category_id, cover_url: b.cover_url, is_bestseller: b.is_bestseller } })}>تعديل</button>
                    <button className="btn btn-sm adm-del" onClick={() => remove(b)}>حذف</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {tab === 'cats' && <Categories cats={cats} books={books} guard={guard} say={say} reload={reload} />}

      {editing && (
        <Editor
          id={editing.id}
          initial={editing.draft}
          cats={cats}
          onClose={() => setEditing(null)}
          onSaved={async (msg) => { setEditing(null); say(msg); await reload(); }}
          guard={guard}
        />
      )}
      {toast && <div className={`adm-toast ${toast.bad ? 'bad' : ''}`} role="status">{toast.text}</div>}
    </div>
  );
}

function Login({ onDone }: { onDone: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { const s = await signIn(email.trim(), pw); onDone(s.email || email); }
    catch (ex) { setErr(ex instanceof Error ? ex.message : 'تعذّر تسجيل الدخول'); }
    setBusy(false);
  };

  return (
    <div className="adm adm-narrow">
      <h1>لوحة التحكم</h1>
      <p className="muted">سجّل دخولك لإدارة الكتب والأسعار.</p>
      <form className="adm-form" onSubmit={submit}>
        <label>الإيميل<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required dir="ltr" /></label>
        <label>الباسورد<input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required dir="ltr" /></label>
        {err && <p className="adm-note bad">{err}</p>}
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'جاري الدخول…' : 'دخول'}</button>
      </form>
    </div>
  );
}

function Categories({ cats, books, guard, say, reload }: {
  cats: Cat[];
  books: Row[];
  guard: Guard;
  say: (t: string, bad?: boolean) => void;
  reload: () => Promise<void>;
}) {
  const [edit, setEdit] = useState<{ id: number | null; draft: CatDraft } | null>(null);
  const count = (id: number) => books.filter((b) => b.category_id === id).length;

  const move = (i: number, dir: -1 | 1) => guard(async () => {
    const next = [...cats];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    for (let k = 0; k < next.length; k++) {
      if (next[k].sort_order !== k + 1) await updateCategory(next[k].id, { sort_order: k + 1 });
    }
    await refreshSite();
    await reload();
  });

  const remove = (c: Cat) => {
    const n = count(c.id);
    if (n > 0) { say(`في ${n.toLocaleString('ar-EG')} كتاب تحت «${c.name}». انقلهم لتصنيف تاني الأول وبعدين احذفه.`, true); return; }
    if (!window.confirm(`حذف تصنيف «${c.name}»؟`)) return;
    guard(async () => { await deleteCategory(c.id); await refreshSite(); say('اتحذف التصنيف'); await reload(); });
  };

  return (
    <>
      <div className="filters">
        <p className="muted adm-hint">اسم التصنيف هنا هو اللي بيظهر في الموقع. لو غيّرته بيتغيّر عند كل كتبه تلقائيًا.</p>
        <button className="btn btn-gold" onClick={() => setEdit({ id: null, draft: { name: '', blurb: '', icon: '📚' } })}>+ إضافة تصنيف</button>
      </div>
      {!cats.length ? <p className="empty">مفيش تصنيفات. ضيف أول تصنيف.</p> : (
        <ul className="adm-list">
          {cats.map((c, i) => (
            <li key={c.id} className="adm-row adm-catrow">
              <div className="adm-cicon" aria-hidden>{c.icon || '📚'}</div>
              <div className="adm-info">
                <b>{c.name}</b>
                <span className="muted small">{c.blurb}</span>
              </div>
              <div className="adm-price">{count(c.id).toLocaleString('ar-EG')} كتاب</div>
              <div className="adm-btns">
                <button className="btn btn-outline btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="تحريك لأعلى">↑</button>
                <button className="btn btn-outline btn-sm" onClick={() => move(i, 1)} disabled={i === cats.length - 1} aria-label="تحريك لأسفل">↓</button>
                <button className="btn btn-outline btn-sm" onClick={() => setEdit({ id: c.id, draft: { name: c.name, blurb: c.blurb ?? '', icon: c.icon ?? '' } })}>تعديل</button>
                <button className="btn btn-sm adm-del" onClick={() => remove(c)}>حذف</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <CategoryEditor
          id={edit.id}
          initial={edit.draft}
          nextOrder={Math.max(0, ...cats.map((c) => c.sort_order)) + 1}
          guard={guard}
          onClose={() => setEdit(null)}
          onSaved={async (msg) => { setEdit(null); say(msg); await reload(); }}
        />
      )}
    </>
  );
}

function CategoryEditor({ id, initial, nextOrder, guard, onClose, onSaved }: {
  id: number | null;
  initial: CatDraft;
  nextOrder: number;
  guard: Guard;
  onClose: () => void;
  onSaved: (msg: string) => void | Promise<void>;
}) {
  const [d, setD] = useState<CatDraft>(initial);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const name = d.name.trim();
    if (!name) { setErr('اكتب اسم التصنيف'); return; }
    setErr(''); setBusy(true);
    const body = { name, blurb: d.blurb.trim(), icon: d.icon.trim() || '📚' };
    const ok = await guard(async () => {
      if (id === null) await createCategory(body, nextOrder); else await updateCategory(id, body);
      await refreshSite();
      return true;
    });
    setBusy(false);
    if (ok) await onSaved(id === null ? 'اتضاف التصنيف' : 'اتحفظت التعديلات');
  };

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label={id === null ? 'إضافة تصنيف' : 'تعديل تصنيف'}>
      <div className="adm-sheet adm-sheet-sm">
        <h2>{id === null ? 'إضافة تصنيف جديد' : 'تعديل التصنيف'}</h2>
        <div className="adm-fields">
          <label>اسم التصنيف<input className="input" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></label>
          <label>الأيقونة (إيموجي واحد)<input className="input" value={d.icon} onChange={(e) => setD({ ...d, icon: e.target.value })} maxLength={4} /></label>
          <label>وصف قصير (بيظهر في صفحة التصنيف)<textarea className="input" rows={3} value={d.blurb} onChange={(e) => setD({ ...d, blurb: e.target.value })} /></label>
        </div>
        {err && <p className="adm-note bad">{err}</p>}
        <div className="adm-foot">
          <button className="btn btn-outline" onClick={onClose} disabled={busy}>إلغاء</button>
          <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'جاري الحفظ…' : 'حفظ'}</button>
        </div>
      </div>
    </div>
  );
}

function Editor({ id, initial, cats, onClose, onSaved, guard }: {
  id: number | null;
  initial: Draft;
  cats: Cat[];
  onClose: () => void;
  onSaved: (msg: string) => void | Promise<void>;
  guard: Guard;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [price, setPrice] = useState(initial.price != null ? String(initial.price) : '');
  const [salePrice, setSalePrice] = useState(initial.sale_price != null ? String(initial.sale_price) : '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initial.cover_url);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  useEffect(() => () => { if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);

  const pick = (f: File | null) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setErr('اختار ملف صورة (JPG أو PNG أو WebP)'); return; }
    setErr('');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    if (!d.title.trim()) { setErr('اكتب اسم الكتاب'); return; }
    if (!d.category_id) { setErr('اختار التصنيف'); return; }
    const p = price.trim() === '' ? null : toNumber(price);
    if (p !== null && (!Number.isFinite(p) || p < 0)) { setErr('السعر لازم يكون رقم'); return; }
    const sp = salePrice.trim() === '' ? null : toNumber(salePrice);
    if (sp !== null && (!Number.isFinite(sp) || sp <= 0)) { setErr('السعر بعد الخصم لازم يكون رقم أكبر من صفر'); return; }
    if (sp !== null && (p === null || sp >= p)) { setErr('السعر بعد الخصم لازم يكون أقل من السعر الأصلي'); return; }
    setErr(''); setBusy(true);
    const ok = await guard(async () => {
      let cover = d.cover_url;
      if (file) cover = await uploadCover(await compressCover(file));
      const body: Draft = { ...d, title: d.title.trim(), author: (d.author ?? '').trim(), description: (d.description ?? '').trim(), price: p, sale_price: sp, volumes: (d.volumes ?? '').trim() || null, cover_url: cover };
      if (id === null) await createBook(body); else await updateBook(id, body);
      await refreshSite();
      return true;
    });
    setBusy(false);
    if (ok) await onSaved(id === null ? 'اتضاف الكتاب' : 'اتحفظت التعديلات');
  };

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label={id === null ? 'إضافة كتاب' : 'تعديل كتاب'}>
      <div className="adm-sheet">
        <h2>{id === null ? 'إضافة كتاب جديد' : 'تعديل الكتاب'}</h2>
        <div className="adm-grid">
          <div className="adm-cover">
            <div className="adm-cover-box">{preview ? <img src={preview} alt="معاينة الغلاف" /> : <span>لا يوجد غلاف</span>}</div>
            <label className="btn btn-outline btn-sm adm-file">
              {preview ? 'تغيير الغلاف' : 'اختيار غلاف'}
              <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0] ?? null)} />
            </label>
            {preview && <button type="button" className="adm-link" onClick={() => { setFile(null); setPreview(null); set('cover_url', null); }}>إزالة الغلاف</button>}
          </div>
          <div className="adm-fields">
            <label>اسم الكتاب<input className="input" value={d.title} onChange={(e) => set('title', e.target.value)} /></label>
            <label>المؤلف<input className="input" value={d.author ?? ''} onChange={(e) => set('author', e.target.value)} /></label>
            <div className="adm-two">
              <label>التصنيف
                <select className="input" value={d.category_id ?? ''} onChange={(e) => set('category_id', Number(e.target.value))}>
                  {d.category_id == null && <option value="">اختار التصنيف</option>}
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label>السعر ({SITE.currency})<input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} dir="ltr" /></label>
            </div>
            <label>السعر بعد الخصم ({SITE.currency}) - سيبها فاضية لو مفيش خصم<input className="input" inputMode="decimal" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} dir="ltr" /></label>
            <label>عدد الأجزاء - سيبها فاضية لو كتاب واحد<input className="input" value={d.volumes ?? ''} onChange={(e) => set('volumes', e.target.value)} placeholder="مثال: 5 مجلدات أو جزءان" maxLength={20} /></label>
            <label>نبذة عن الكتاب<textarea className="input" rows={6} value={d.description ?? ''} onChange={(e) => set('description', e.target.value)} /></label>
            <label className="check"><input type="checkbox" checked={d.is_bestseller} onChange={(e) => set('is_bestseller', e.target.checked)} /> من الأكثر مبيعًا</label>
          </div>
        </div>
        {err && <p className="adm-note bad">{err}</p>}
        <div className="adm-foot">
          <button className="btn btn-outline" onClick={onClose} disabled={busy}>إلغاء</button>
          <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'جاري الحفظ…' : 'حفظ'}</button>
        </div>
      </div>
    </div>
  );
}
