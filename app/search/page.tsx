import { Suspense } from 'react';
import type { Metadata } from 'next';
import SearchClient from './SearchClient';

export const metadata: Metadata = { title: 'البحث في الكتب' };

export default function SearchPage() {
  return (
    <div className="container">
      <Suspense fallback={<p className="muted">جاري التحميل…</p>}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
