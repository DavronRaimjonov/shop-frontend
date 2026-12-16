import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogContent } from '@/components/catalog/CatalogContent';
import { ListingSkeleton } from '@/components/catalog/ListingSkeleton';

export const metadata: Metadata = { title: 'Katalog — Zavoddan' };

export default function CatalogPage({ searchParams }: PageProps<'/catalog'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-3 pt-3 pb-8 md:gap-4 md:px-6 md:pt-4">
      <Suspense fallback={<ListingSkeleton />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
