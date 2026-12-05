import data from '@/data/books.json';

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
};

export const BOOKS = data as Book[];

export const CATEGORIES = [
  { slug: 'world-novels', name: 'روايات عالمية', blurb: 'دوستويفسكي وتولستوي وهوجو وكافكا وأورويل… كلاسيكيات غيّرت الأدب.', icon: '🌍' },
  { slug: 'bilingual-novels', name: 'روايات (عربي-إنجليزي)', blurb: 'اقرأ وتعلّم: النص العربي والإنجليزي جنبًا إلى جنب.', icon: '🔤' },
  { slug: 'arabic-literature', name: 'أدب عربي', blurb: 'المنفلوطي وطه حسين والعقاد وابن حزم… جمال اللغة العربية.', icon: '🖋️' },
  { slug: 'self-development', name: 'تنمية ذاتية وعلم نفس', blurb: 'نابليون هيل، غوستاف لوبون، أدلر… افهم نفسك وطوّرها.', icon: '🧠' },
  { slug: 'religious', name: 'كتب دينية', blurb: 'أمهات الكتب: الصحيحان، الموطأ، السيرة، الإحياء.', icon: '📿' },
] as const;

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const booksIn = (slug: string) => BOOKS.filter((b) => b.categorySlug === slug);
export const getBook = (slug: string) => BOOKS.find((b) => b.slug === slug);
export const bestsellers = () => BOOKS.filter((b) => b.bestseller);

/** Arabic-insensitive normalisation for search (hamza/alef forms, ta marbuta, ya, tashkeel). */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىی]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim();
}

export function related(book: Book, n = 6) {
  const sameAuthor = BOOKS.filter((b) => b.id !== book.id && normalize(b.author) === normalize(book.author));
  const sameCat = BOOKS.filter((b) => b.id !== book.id && b.categorySlug === book.categorySlug && !sameAuthor.includes(b));
  return [...sameAuthor, ...sameCat].slice(0, n);
}
