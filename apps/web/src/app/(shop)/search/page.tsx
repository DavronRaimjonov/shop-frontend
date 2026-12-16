import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingSkeleton } from '@/components/catalog/ListingSkeleton';
import { SearchContent } from '@/components/catalog/SearchContent';

export const metadata: Metadata = { title: 'Qidiruv — Zavoddan', robots: { index: false } };

export default function SearchPage({ searchParams }: PageProps<'/search'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-3 pt-3 pb-8 md:gap-5 md:p-6">
      <Suspense fallback={<ListingSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
