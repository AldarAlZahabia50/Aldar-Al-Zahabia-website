import localData from '@/data/books.json';

export type Book = {
  id: number;
  slug: string;
  title: string;
  author: string;
  category: string;
  categorySlug: string;
  bestseller: boolean;
  description: string;
  cover: string | null;
  price: number | null;
  /** السعر الأصلي: موجود بس لو فيه خصم شغّال، وساعتها price بيبقى السعر بعد الخصم. */
  oldPrice?: number | null;
  /** عدد الأجزاء: الكلام اللي بيظهر في الشارة الصفرا على الغلاف. فاضي = مفيش شارة. */
  volumes?: string | null;
};

export type Category = { id: number; slug: string; name: string; blurb: string; icon: string };

// التصنيفات الافتراضية: بتتستخدم بس لو Supabase مش متاح. التصنيفات الفعلية بتتدار من لوحة التحكم.
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 1, slug: 'world-novels', name: 'روايات عالمية', blurb: 'دوستويفسكي وتولستوي وهوجو وكافكا وأورويل… كلاسيكيات غيّرت الأدب.', icon: '🌍' },
  { id: 2, slug: 'bilingual-novels', name: 'روايات (عربي-إنجليزي)', blurb: 'اقرأ وتعلّم: النص العربي والإنجليزي جنبًا إلى جنب.', icon: '🔤' },
  { id: 3, slug: 'arabic-literature', name: 'أدب عربي', blurb: 'المنفلوطي وطه حسين والعقاد وابن حزم… جمال اللغة العربية.', icon: '🖋️' },
  { id: 4, slug: 'self-development', name: 'تنمية ذاتية وعلم نفس', blurb: 'نابليون هيل، غوستاف لوبون، أدلر… افهم نفسك وطوّرها.', icon: '🧠' },
  { id: 5, slug: 'religious', name: 'كتب دينية', blurb: 'أمهات الكتب: الصحيحان، الموطأ، السيرة، الإحياء.', icon: '📿' },
];

export const getCategory = (categories: Category[], slug: string) => categories.find((c) => c.slug === slug);
export const booksIn = (books: Book[], slug: string) => books.filter((b) => b.categorySlug === slug);
export const getBook = (books: Book[], slug: string) => {
  let s = slug;
  try { s = decodeURIComponent(slug); } catch {}
  return books.find((b) => b.slug === s);
};
export const bestsellers = (books: Book[]) => books.filter((b) => b.bestseller);

/** نسخة خفيفة من الكتب (من غير النبذة) تتبعت للمتصفح في البحث والهيدر. */
export const slim = (books: Book[]): Book[] => books.map((b) => ({ ...b, description: '' }));

/** Arabic-insensitive normalisation for search (hamza/alef forms, ta marbuta, ya, tashkeel). */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىی]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim();
}

/** بيحوّل اسم الكتاب لرابط: يشيل التشكيل والرموز ويحط شرطة بين الكلمات. */
export function slugify(title: string) {
  return title
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** بيحط لكل كتاب رابط من اسمه. لو اسمين متطابقين بيضيف رقم الكتاب عشان الرابط ميتكررش. */
function withSlugs(list: Book[]): Book[] {
  const count = new Map<string, number>();
  list.forEach((b) => {
    const s = slugify(b.title);
    count.set(s, (count.get(s) || 0) + 1);
  });
  return list.map((b) => {
    const s = slugify(b.title);
    return { ...b, slug: !s ? String(b.id) : count.get(s)! > 1 ? `${s}-${b.id}` : s };
  });
}

export function related(books: Book[], book: Book, n = 6) {
  const sameAuthor = books.filter((b) => b.id !== book.id && normalize(b.author) === normalize(book.author));
  const sameCat = books.filter((b) => b.id !== book.id && b.categorySlug === book.categorySlug && !sameAuthor.includes(b));
  return [...sameAuthor, ...sameCat].slice(0, n);
}

// ───────── مصدر البيانات: Supabase (لوحة التحكم) ─────────
// لو الربط مش مظبوط أو Supabase مش بيرد، الموقع بيرجع تلقائيًا لملف data/books.json والتصنيفات الافتراضية.
type Row = {
  id: number;
  title: string;
  author: string | null;
  price: number | string | null;
  sale_price?: number | string | null;
  volumes?: string | null;
  description: string | null;
  cover_url: string | null;
  is_bestseller: boolean | null;
  categories: { slug: string; name: string } | null;
};

type CatRow = { id: number; slug: string; name: string; blurb: string | null; icon: string | null };

const LOCAL = localData as Book[];

const num = (v: number | string | null | undefined) => (v === null || v === undefined || v === '' ? null : Number(v));

function fromRow(r: Row, saleOn: boolean): Book {
  const price = num(r.price);
  const sale = saleOn ? num(r.sale_price) : null;
  // الخصم بيظهر بس لو السعر الجديد أقل من القديم
  const hasSale = price !== null && sale !== null && sale > 0 && sale < price;
  return {
    id: r.id,
    slug: String(r.id),
    title: r.title,
    author: r.author ?? '',
    category: r.categories?.name ?? '',
    categorySlug: r.categories?.slug ?? '',
    bestseller: !!r.is_bestseller,
    description: r.description ?? '',
    cover: r.cover_url || null,
    price: hasSale ? sale : price,
    oldPrice: hasSale ? price : null,
    volumes: r.volumes?.trim() || null,
  };
}

async function sb<T>(path: string): Promise<T | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key }, next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** هل خصم المعرض متفعّل من لوحة التحكم؟ لو حصل أي خطأ بنعتبره مقفول. */
export async function getSaleOn(): Promise<boolean> {
  const rows = await sb<{ sale_on: boolean }[]>('store_settings?select=sale_on&id=eq.1');
  return Array.isArray(rows) && rows[0]?.sale_on === true;
}

export async function getBooks(): Promise<Book[]> {
  const [rows, saleOn] = await Promise.all([
    sb<Row[]>('books?select=*,categories(slug,name)&order=id.asc&limit=5000'),
    getSaleOn(),
  ]);
  if (!Array.isArray(rows) || rows.length === 0) return withSlugs(LOCAL);
  return withSlugs(rows.map((r) => fromRow(r, saleOn)));
}

export async function getCategories(): Promise<Category[]> {
  const rows = await sb<CatRow[]>('categories?select=*&order=sort_order.asc,id.asc');
  if (!Array.isArray(rows) || rows.length === 0) return DEFAULT_CATEGORIES;
  return rows.map((r) => ({ id: r.id, slug: r.slug, name: r.name, blurb: r.blurb ?? '', icon: r.icon || '📚' }));
}
