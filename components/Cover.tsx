import Image from 'next/image';

export default function Cover({ src, title, author, sizes, priority }: { src: string | null; title: string; author: string; sizes: string; priority?: boolean }) {
  if (!src) {
    return (
      <div className="cover-fallback" role="img" aria-label={title}>
        <span className="cf-title">{title}</span>
        <span className="cf-author">{author}</span>
        <span className="cf-brand">الذهبية</span>
      </div>
    );
  }
  return <Image src={src} alt={`غلاف كتاب ${title} - ${author}`} fill sizes={sizes} priority={priority} className="cover-img" />;
}
