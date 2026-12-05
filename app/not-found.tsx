import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container narrow center">
      <h1>الصفحة مش موجودة</h1>
      <p className="muted">يمكن الرابط اتغيّر. جرّب تدوّر على الكتاب من البحث.</p>
      <Link href="/" className="btn btn-primary btn-lg">الرئيسية</Link>
    </div>
  );
}
