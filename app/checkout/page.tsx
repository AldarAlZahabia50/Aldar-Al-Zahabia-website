'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart, money } from '@/components/Cart';
import Cover from '@/components/Cover';
import { GOVERNORATES, SITE } from '@/lib/site';

type Form = { name: string; phone: string; phone2: string; gov: string; city: string; address: string; notes: string };

export default function Checkout() {
  const { items, count, subtotal, discount, clear } = useCart();
  const [f, setF] = useState<Form>({ name: '', phone: '', phone2: '', gov: '', city: '', address: '', notes: '' });
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const validate = () => {
    const e: typeof err = {};
    if (f.name.trim().length < 3) e.name = 'اكتب الاسم بالكامل';
    const digits = f.phone.replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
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
    const lines = [
      `طلب جديد من موقع ${SITE.name}`,
      '',
      ...items.map((i) => `• ${i.title} - ${i.author} × ${i.qty}${i.price != null ? ` (${money(i.price * i.qty)})` : ''}`),
      '',
      `عدد الكتب: ${count}`,
      ...(subtotal != null ? [`الإجمالي: ${money(subtotal - discount)}${discount ? ` بعد خصم ${money(discount)}` : ''}`] : []),
      '',
      `الاسم: ${f.name}`,
      `الموبايل: ${f.phone}${f.phone2 ? ` / ${f.phone2}` : ''}`,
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
        <p>اتفتح معاك ماسنجر صفحة الدار. رسالة طلبك اتنسخت تلقائي — <b>الصقها في المحادثة وابعتها</b> عشان نأكد معاك الطلب ومعاد التوصيل.</p>
        <textarea className="input" rows={8} readOnly value={msg} dir="rtl" style={{ margin: '12px 0' }} />
        <button type="button" className="btn btn-outline btn-lg block" onClick={() => { copyText(msg); setCopied(true); }}>{copied ? 'تم النسخ ✓' : 'انسخ الرسالة تاني'}</button>
        <a href={`https://m.me/${SITE.messenger}`} target="_blank" rel="noopener" className="btn btn-primary btn-lg block" style={{ margin: '10px 0' }}>افتح ماسنجر</a>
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
        <form className="co-form" onSubmit={submit} noValidate>
          <Field label="الاسم بالكامل" required error={err.name}><input className="input" value={f.name} onChange={set('name')} autoComplete="name" /></Field>
          <div className="two">
            <Field label="رقم الموبايل" required error={err.phone}><input className="input" value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" /></Field>
            <Field label="رقم إضافي (اختياري)"><input className="input" value={f.phone2} onChange={set('phone2')} inputMode="tel" dir="ltr" /></Field>
          </div>
          <div className="two">
            <Field label="المحافظة" required error={err.gov}>
              <select className="input" value={f.gov} onChange={set('gov')}>
                <option value="">اختار المحافظة</option>
                {GOVERNORATES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="المدينة / المنطقة" required error={err.city}><input className="input" value={f.city} onChange={set('city')} /></Field>
          </div>
          <Field label="العنوان بالتفصيل" required error={err.address}><textarea className="input" rows={3} value={f.address} onChange={set('address')} placeholder="الشارع، رقم العمارة، الدور، علامة مميزة" /></Field>
          <Field label="ملاحظات (اختياري)"><textarea className="input" rows={2} value={f.notes} onChange={set('notes')} /></Field>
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

function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}{required && <b style={{ color: '#e00000', marginInlineStart: 4 }} aria-hidden>*</b>}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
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
