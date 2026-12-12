import { Suspense } from 'react';
import type { Metadata } from 'next';
import SearchClient from './SearchClient';
import { getBooks, getCategories, slim } from '@/lib/books';

export const metadata: Metadata = { title: 'البحث في الكتب' };

export const revalidate = 60;

export default async function SearchPage() {
  const [all, categories] = await Promise.all([getBooks(), getCategories()]);
  const books = slim(all);
  return (
    <div className="container">
      <Suspense fallback={<p className="muted">جاري التحميل…</p>}>
        <SearchClient books={books} categories={categories} />
      </Suspense>
    </div>
  );
}
