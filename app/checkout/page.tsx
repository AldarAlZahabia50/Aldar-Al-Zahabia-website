'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useCart, money } from '@/components/Cart';
import Cover from '@/components/Cover';
import { GOVERNORATES, SITE } from '@/lib/site';

// بيحوّل الرقم لأرقام إنجليزي ويشيل كود مصر (+20) لو العميل كتبه
const cleanPhone = (v: string) =>
  v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '').replace(/^(0020|20)(?=1)/, '0');

type Form = { name: string; phone: string; phone2: string; gov: string; city: string; address: string; notes: string };

// ===== حفظ بيانات العميل على جهازه (عشان يختارها المرة الجاية) =====
const SAVED_KEY = 'dz-customer-v1';

function readSaved(): Partial<Form> {
  try {
    const d = JSON.parse(localStorage.getItem(SAVED_KEY) || '{}');
    return d && typeof d === 'object' ? d : {};
  } catch { return {}; }
}

// بيحفظ الخانات المكتوبة صح بس، ومش بيمسح القديم بخانة فاضية أو ناقصة
function writeSaved(f: Form) {
  const min: Record<keyof Form, number> = { name: 3, phone: 11, phone2: 11, gov: 1, city: 2, address: 6, notes: 2 };
  const data = readSaved();
  (Object.keys(min) as (keyof Form)[]).forEach((k) => {
    const v = f[k].trim();
    if (v.length >= min[k]) data[k] = v;
  });
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(data)); } catch {}
}

export default function Checkout() {
  const { items, count, subtotal, discount, clear } = useCart();
  const [f, setF] = useState<Form>({ name: '', phone: '', phone2: '', gov: '', city: '', address: '', notes: '' });
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const [saved, setSaved] = useState<Partial<Form>>({});
  const latest = useRef(f);
  latest.current = f;
  useEffect(() => {
    setSaved(readSaved());
    // لو قفل الصفحة أو التطبيق أو خرج منها، نحفظ اللي كتبه
    const save = () => writeSaved(latest.current);
    const onHide = () => { if (document.visibilityState === 'hidden') save(); };
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      save();
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  // نحفظ مع كل تغيير، لأن بعض المتصفحات مش بتبلغنا لما الصفحة تتقفل
  useEffect(() => { if (Object.values(f).some(Boolean)) writeSaved(f); }, [f]);

  // الاختيار اللي بيظهر تحت الخانة
  const hint = (k: keyof Form) => {
    const v = saved[k];
    if (!v || f[k] === v) return null;
    return (
      <button type="button" className="saved-chip" onClick={() => setF((p) => ({ ...p, [k]: v }))}>
        <small>سبق استخدامه:</small> <b dir="auto">{v}</b>
      </button>
    );
  };
  // نقرأ أحدث بيانات محفوظة وقت الضغط، مش اللي كانت موجودة وقت فتح الصفحة
  const fillAll = () => {
    const d = { ...saved, ...readSaved() };
    setSaved(d);
    setF((p) => ({ ...p, ...d }));
  };
  // بيفضّي الخانات بس، والبيانات المحفوظة بتفضل موجودة علشان تترجع بضغطة
  const clearFields = () => {
    const empty: Form = { name: '', phone: '', phone2: '', gov: '', city: '', address: '', notes: '' };
    latest.current = empty;
    setF(empty);
    setErr({});
    setSaved(readSaved());
  };

  const validate = () => {
    const e: typeof err = {};
    if (f.name.trim().length < 3) e.name = 'اكتب الاسم بالكامل';
    const digits = cleanPhone(f.phone);
    if (!/^01[0125]\d{8}$/.test(digits)) e.phone = 'رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01)';
    if (!f.gov) e.gov = 'اختار المحافظة';
    if (f.city.trim().length < 2) e.city = 'اكتب المدينة / المنطقة';
    if (f.address.trim().length < 6) e.address = 'اكتب العنوان بالتفصيل';
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    writeSaved(f);
    const lines = [
      `طلب جديد من موقع ${SITE.name}`,
      '',
      ...items.map((i) => `• ${i.title} - ${i.author} × ${i.qty}${i.price != null ? ` (${money(i.price * i.qty)})` : ''}`),
      '',
      `عدد الكتب: ${count}`,
      ...(subtotal != null ? [`الإجمالي: ${money(subtotal - discount)}${discount ? ` بعد خصم ${money(discount)}` : ''}`] : []),
      '',
      `الاسم: ${f.name}`,
      `الموبايل: ${cleanPhone(f.phone)}${f.phone2 ? ` / ${f.phone2}` : ''}`,
      `المحافظة: ${f.gov}${f.city ? ` - ${f.city}` : ''}`,
      `العنوان: ${f.address}`,
      ...(f.notes ? [`ملاحظات: ${f.notes}`] : []),
      'الدفع: عند الاستلام',
    ];
    const text = lines.join('\n');
    copyText(text);
    window.open(`https://m.me/${SITE.messenger}?text=${encodeURIComponent(text)}`, '_blank');
    setMsg(text);
    setSent(true);
    clear();
  };

  if (sent) {
    return (
      <div className="container narrow center">
        <div className="success">✓</div>
        <h1>شكرًا يا {f.name.split(' ')[0]}!</h1>
        <p><b>فاضل خطوة واحدة: اضغط «إرسال» في ماسنجر عشان طلبك يوصلنا، وهنرد عليك في أقرب وقت.</b></p>
        <p className="muted small">لو رسالة الطلب مش ظاهرة في ماسنجر، الصقها في المحادثة واضغط إرسال.</p>
        <textarea className="input" rows={8} readOnly value={msg} dir="rtl" style={{ margin: '12px 0' }} />
        <button type="button" className="btn btn-outline btn-lg block" onClick={() => { copyText(msg); setCopied(true); }}>{copied ? 'تم النسخ ✓' : 'انسخ الرسالة تاني'}</button>
        <a href={`https://m.me/${SITE.messenger}?text=${encodeURIComponent(msg)}`} onClick={() => copyText(msg)} target="_blank" rel="noopener" className="btn btn-primary btn-lg block" style={{ margin: '10px 0' }}>افتح ماسنجر</a>
        <Link href="/" className="btn btn-primary btn-lg">ارجع للرئيسية</Link>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="container narrow center">
        <h1>سلتك فاضية</h1>
        <p className="muted">اختار كتبك الأول وبعدين ارجع هنا.</p>
        <Link href="/" className="btn btn-primary btn-lg">تصفّح الكتب</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="page-head"><h1>إتمام الطلب</h1><p className="muted">الدفع عند الاستلام · هنتواصل معاك لتأكيد الطلب</p></header>
      <div className="checkout">
        <form className="co-form" onSubmit={submit} onBlur={() => writeSaved(latest.current)} noValidate>
          <div className="saved-bar">
            <button type="button" className="btn btn-outline btn-sm" onClick={fillAll}>استخدام بياناتي السابقة</button>
            <button type="button" className="saved-forget" onClick={clearFields}>مسح الخانات</button>
          </div>
          <Field hint={hint('name')} label="الاسم بالكامل" required error={err.name}><input className="input" value={f.name} onChange={set('name')} autoComplete="name" /></Field>
          <div className="two">
            <Field hint={hint('phone')} label="رقم الموبايل" required error={err.phone}><input className="input" value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" /></Field>
            <Field hint={hint('phone2')} label="رقم إضافي (اختياري)"><input className="input" value={f.phone2} onChange={set('phone2')} inputMode="tel" dir="ltr" /></Field>
          </div>
          <div className="two">
            <Field hint={hint('gov')} label="المحافظة" required error={err.gov}>
              <select className="input" value={f.gov} onChange={set('gov')}>
                <option value="">اختار المحافظة</option>
                {GOVERNORATES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
            <Field hint={hint('city')} label="المدينة / المنطقة" required error={err.city}><input className="input" value={f.city} onChange={set('city')} /></Field>
          </div>
          <Field hint={hint('address')} label="العنوان بالتفصيل" required error={err.address}><textarea className="input" rows={3} value={f.address} onChange={set('address')} placeholder="الشارع، رقم العمارة، الدور، علامة مميزة" /></Field>
          <Field hint={hint('notes')} label="ملاحظات (اختياري)"><textarea className="input" rows={2} value={f.notes} onChange={set('notes')} /></Field>
          {SITE.messenger ? (
            <button type="submit" className="btn btn-primary btn-lg block">تأكيد الطلب عبر ماسنجر</button>
          ) : (
            <p className="notice">استقبال الطلبات أونلاين هيتفعّل قريب جدًا.</p>
          )}
        </form>
        <aside className="co-summary">
          <h2>ملخص الطلب</h2>
          <ul>
            {items.map((i) => (
              <li key={i.id}>
                <div className="co-cover"><Cover src={i.cover} title={i.title} author={i.author} sizes="48px" /></div>
                <div><b>{i.title}</b><small>{i.author} · × {i.qty.toLocaleString('ar-EG')}</small></div>
              </li>
            ))}
          </ul>
          {subtotal != null ? (
            <>
              <div className="row"><span>الإجمالي</span><span>{money(subtotal)}</span></div>
              {discount > 0 && <div className="row discount"><span>خصم الباقة</span><span>− {money(discount)}</span></div>}
              <div className="row total"><span>المطلوب</span><span>{money(subtotal - discount)}</span></div>
            </>
          ) : (
            <p className="muted small">السعر النهائي ومصاريف الشحن بتتأكد معاك في رسالة التأكيد.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({ label, error, required, hint, children }: { label: string; error?: string; required?: boolean; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="field-box">
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}{required && <b style={{ color: '#e00000', marginInlineStart: 4 }} aria-hidden>*</b>}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
      {hint}
    </div>
  );
}

function copyText(text: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
      return;
    }
  } catch {}
  fallbackCopy(text);
}

function fallbackCopy(text: string) {
  const t = document.createElement('textarea');
  t.value = text;
  t.style.position = 'fixed';
  t.style.opacity = '0';
  document.body.appendChild(t);
  t.select();
  try { document.execCommand('copy'); } catch {}
  document.body.removeChild(t);
}
