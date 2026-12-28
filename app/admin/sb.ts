// اتصال لوحة التحكم بـ Supabase (تسجيل الدخول + إدارة الكتب + رفع الأغلفة).
// من غير أي مكتبات إضافية.

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const configured = Boolean(URL_ && KEY);

const STORE = 'aldar-admin-session';

export type Session = { access_token: string; refresh_token: string; expires_at: number; email: string };

export type Row = {
  id: number;
  title: string;
  author: string | null;
  price: number | null;
  sale_price: number | null;
  volumes: string | null;
  description: string | null;
  category_id: number | null;
  cover_url: string | null;
  is_bestseller: boolean;
};
export type Draft = Omit<Row, 'id'>;

export class AuthError extends Error {
  constructor(message = 'انتهت الجلسة، سجّل دخولك من جديد') {
    super(message);
  }
}

let current: Session | null = null;

function persist(s: Session | null) {
  current = s;
  try {
    if (s) localStorage.setItem(STORE, JSON.stringify(s));
    else localStorage.removeItem(STORE);
  } catch {}
}

export function loadSession(): Session | null {
  if (current) return current;
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) current = JSON.parse(raw) as Session;
  } catch {}
  return current;
}

async function tokenCall(grant: 'password' | 'refresh_token', body: Record<string, string>): Promise<Session> {
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (j?.error_code === 'invalid_credentials') throw new Error('الإيميل أو الباسورد غير صحيح');
    if (r.status === 429) throw new Error('محاولات كتير، استنى شوية وحاول تاني');
    throw new Error(j?.msg || j?.error_description || 'تعذّر تسجيل الدخول');
  }
  const s: Session = {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (j.expires_in ?? 3600),
    email: j.user?.email ?? '',
  };
  persist(s);
  return s;
}

export const signIn = (email: string, password: string) => tokenCall('password', { email, password });
export const signOut = () => persist(null);

async function freshToken(): Promise<string> {
  const s = loadSession();
  if (!s) throw new AuthError();
  if (s.expires_at - 60 > Math.floor(Date.now() / 1000)) return s.access_token;
  try {
    return (await tokenCall('refresh_token', { refresh_token: s.refresh_token })).access_token;
  } catch {
    persist(null);
    throw new AuthError();
  }
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await freshToken();
  const r = await fetch(`${URL_}${path}`, {
    ...init,
    headers: { apikey: KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers as Record<string, string>) },
  });
  if (r.status === 401) {
    persist(null);
    throw new AuthError();
  }
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    if (j?.code === '23505') throw new Error('فيه تصنيف بنفس الاسم ده بالفعل');
    if (j?.code === '23503') throw new Error('لسه فيه كتب تحت التصنيف ده. انقلها لتصنيف تاني الأول');
    throw new Error(j?.message || `حصل خطأ (${r.status})`);
  }
  return r;
}

export async function listBooks(): Promise<Row[]> {
  const r = await call('/rest/v1/books?select=*&order=id.desc&limit=5000');
  return r.json();
}

export async function createBook(d: Draft): Promise<Row> {
  const r = await call('/rest/v1/books', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(d) });
  const rows = (await r.json()) as Row[];
  if (!rows.length) throw new Error('الكتاب ما اتحفظش');
  return rows[0];
}

export async function updateBook(id: number, d: Partial<Draft>): Promise<void> {
  const r = await call(`/rest/v1/books?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(d) });
  const rows = (await r.json()) as Row[];
  if (!rows.length) throw new Error('التعديل ما اتحفظش (تأكد إنك مسجّل دخول بحساب الأدمن)');
}

export async function deleteBook(id: number): Promise<void> {
  const r = await call(`/rest/v1/books?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=representation' } });
  const rows = (await r.json()) as Row[];
  if (!rows.length) throw new Error('الحذف ما تمّش (تأكد إنك مسجّل دخول بحساب الأدمن)');
}

// ───────── خصم المعرض ─────────
export async function getSaleOn(): Promise<boolean> {
  const r = await call('/rest/v1/store_settings?select=sale_on&id=eq.1');
  return ((await r.json()) as { sale_on: boolean }[])[0]?.sale_on === true;
}

export async function setSaleOn(on: boolean): Promise<void> {
  const r = await call('/rest/v1/store_settings?id=eq.1', { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ sale_on: on }) });
  if (!((await r.json()) as unknown[]).length) throw new Error('الإعداد ما اتحفظش (تأكد إن إيميل الأدمن مكتوب صح في كود SQL)');
}

/** بيمسح السعر بعد الخصم من كل الكتب مرة واحدة. السعر الأصلي مبيتغيّرش. */
export async function clearAllSales(): Promise<void> {
  await call('/rest/v1/books?sale_price=not.is.null', { method: 'PATCH', body: JSON.stringify({ sale_price: null }) });
}

export type Cat = { id: number; slug: string; name: string; blurb: string | null; icon: string | null; sort_order: number };
export type CatDraft = { name: string; blurb: string; icon: string };

export async function listCategories(): Promise<Cat[]> {
  const r = await call('/rest/v1/categories?select=*&order=sort_order.asc,id.asc');
  return r.json();
}

export async function createCategory(d: CatDraft, sort_order: number): Promise<void> {
  // الرابط (slug) بيتولّد تلقائي ومبيتغيّرش لو غيّرت الاسم بعد كده
  const slug = `cat-${Date.now().toString(36)}`;
  const r = await call('/rest/v1/categories', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ ...d, slug, sort_order }) });
  if (!((await r.json()) as Cat[]).length) throw new Error('التصنيف ما اتحفظش');
}

export async function updateCategory(id: number, d: Partial<CatDraft & { sort_order: number }>): Promise<void> {
  const r = await call(`/rest/v1/categories?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(d) });
  if (!((await r.json()) as Cat[]).length) throw new Error('التعديل ما اتحفظش (تأكد إنك مسجّل دخول بحساب الأدمن)');
}

export async function deleteCategory(id: number): Promise<void> {
  const r = await call(`/rest/v1/categories?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=representation' } });
  if (!((await r.json()) as Cat[]).length) throw new Error('الحذف ما تمّش (تأكد إنك مسجّل دخول بحساب الأدمن)');
}

/** بيصغّر الصورة لعرض 600px وبيحوّلها WebP عشان الموقع يفضل سريع والمساحة المجانية تكفي. */
export async function compressCover(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 600 / bmp.width, 1000 / bmp.height);
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('المتصفح ما قدرش يجهّز الصورة');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('تعذّر تحويل الصورة'))), 'image/webp', 0.82));
}

export async function uploadCover(blob: Blob): Promise<string> {
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await call(`/storage/v1/object/covers/${name}`, { method: 'POST', headers: { 'Content-Type': blob.type || 'image/webp' }, body: blob });
  return `${URL_}/storage/v1/object/public/covers/${name}`;
}

/** بيخلّي الموقع يتحدّث فورًا بعد أي تعديل. لو فشل، الموقع هيتحدّث لوحده خلال دقيقة. */
export async function refreshSite(): Promise<void> {
  try {
    const token = await freshToken();
    await fetch('/api/revalidate', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  } catch {}
}
