'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './RowScroller.module.css';

// شريط الكتب الأفقي + سهمين للكمبيوتر (كل ضغطة بتحرك كتاب واحد)
export default function RowScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canRight, setCanRight] = useState(false);
  const [canLeft, setCanLeft] = useState(true);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = el.scrollLeft;
    const rtl = getComputedStyle(el).direction === 'rtl';
    if (rtl) {
      // في العربي: scrollLeft بيبدأ من 0 (اليمين) وبيبقى سالب كل ما نروح شمال
      setCanRight(x < -1);
      setCanLeft(x > -(max - 1));
    } else {
      setCanRight(x < max - 1);
      setCanLeft(x > 1);
    }
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap || '16') || 16;
    const step = (first ? first.getBoundingClientRect().width : 180) + gap;
    // dir = 1 يمين ، dir = -1 شمال
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className={styles.wrap}>
      <button type="button" className={`${styles.arrow} ${styles.right}`} onClick={() => go(1)} disabled={!canRight} aria-label="السابق">
        <svg viewBox="0 0 24 24" aria-hidden>
          <defs>
            <linearGradient id="arr-r" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c9a05a" />
              <stop offset="1" stopColor="#6b5429" />
            </linearGradient>
          </defs>
          <path d="M6 3.5 L20.5 12 L6 20.5 Z" fill="url(#arr-r)" stroke="#4a3a1c" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="row-scroll" ref={ref}>
        {children}
      </div>
      <button type="button" className={`${styles.arrow} ${styles.left}`} onClick={() => go(-1)} disabled={!canLeft} aria-label="التالي">
        <svg viewBox="0 0 24 24" aria-hidden>
          <defs>
            <linearGradient id="arr-l" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c9a05a" />
              <stop offset="1" stopColor="#6b5429" />
            </linearGradient>
          </defs>
          <path d="M18 3.5 L3.5 12 L18 20.5 Z" fill="url(#arr-l)" stroke="#4a3a1c" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
