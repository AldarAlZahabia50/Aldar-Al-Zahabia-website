import Link from 'next/link';
import Image from 'next/image';
import BookCard, { BookRow } from '@/components/BookCard';
import { BOOKS, CATEGORIES, bestsellers, booksIn } from '@/lib/books';
import { SITE } from '@/lib/site';

const HERO_IDS = [10, 1, 11, 6, 27];

export default function Home() {
  const hero = HERO_IDS.map((id) => BOOKS.find((b) => b.id === id)!).filter((b) => b?.cover);
  const best = bestsellers();
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <span className="eyebrow">مكتبة {SITE.name}</span>
            <h1>كل كتاب رحلة…<br />اختار رحلتك الجاية</h1>
            <p>{BOOKS.length.toLocaleString('ar-EG')} عنوان من روائع الأدب العالمي والعربي والتنمية الذاتية وأمهات الكتب، في طبعات أنيقة توصلك لحد باب البيت.</p>
            <div className="hero-cta">
              <Link href="/search?best=1" className="btn btn-gold btn-lg">تسوّق الأكثر مبيعًا</Link>
              <Link href="#categories" className="btn btn-ghost btn-lg">تصفّح التصنيفات</Link>
            </div>
            <ul className="trust">
              <li>💵 الدفع عند الاستلام</li>
              <li>🚚 شحن لكل المحافظات</li>
              <li>📦 تغليف آمن</li>
            </ul>
          </div>
          <div className="hero-books" aria-hidden>
            {hero.map((b, i) => (
              <div key={b.id} className={`hb hb-${i}`}>
                <Image src={b.cover!} alt="" fill sizes="180px" priority={i < 3} className="cover-img" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <section className="section" id="categories">
          <div className="section-head"><h2>تصفّح حسب التصنيف</h2></div>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="cat">
                <span className="cat-icon">{c.icon}</span>
                <b>{c.name}</b>
                <small>{booksIn(c.slug).length.toLocaleString('ar-EG')} كتاب</small>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>الأكثر مبيعًا</h2>
            <Link href="/search?best=1" className="see-all">عرض الكل ←</Link>
          </div>
          <div className="grid">
            {best.slice(0, 10).map((b, i) => <BookCard key={b.id} book={b} priority={i < 2} />)}
          </div>
        </section>

        {SITE.bundle && (
          <section className="offer">
            <div>
              <span className="eyebrow">عرض الباقة</span>
              <h2>اشترِ {SITE.bundle.minQty.toLocaleString('ar-EG')} كتب أو أكتر وخد خصم {SITE.bundle.percent.toLocaleString('ar-EG')}٪</h2>
              <p>كوّن مكتبتك: اختار أي {SITE.bundle.minQty.toLocaleString('ar-EG')} عناوين من أي تصنيف والخصم بيتطبق على الطلب كله.</p>
            </div>
            <Link href="/category/world-novels" className="btn btn-gold btn-lg">ابدأ الاختيار</Link>
          </section>
        )}

        {CATEGORIES.map((c) => (
          <BookRow key={c.slug} title={c.name} href={`/category/${c.slug}`} books={booksIn(c.slug).slice(0, 12)} />
        ))}

        <section className="section authors">
          <div className="section-head"><h2>كتّاب في مكتبتنا</h2></div>
          <div className="chips">
            {['دوستويفسكي', 'تولستوي', 'فيكتور هوجو', 'كافكا', 'جورج أورويل', 'وليم شكسبير', 'طه حسين', 'المنفلوطي', 'العقاد', 'نابليون هيل', 'لافكرافت', 'تشارلز ديكينز'].map((a) => (
              <Link key={a} href={`/search?q=${encodeURIComponent(a)}`} className="chip">{a}</Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
