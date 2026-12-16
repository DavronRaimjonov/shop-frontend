import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogContent } from '@/components/catalog/CatalogContent';
import { ListingSkeleton } from '@/components/catalog/ListingSkeleton';
import { getCategories } from '@/lib/catalog';
import { findCategoryPath } from '@/lib/listing';

export async function generateMetadata({
  params,
}: PageProps<'/catalog/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const path = findCategoryPath(await getCategories().catch(() => []), slug);
  const current = path?.at(-1);
  return { title: current ? `${current.nameUz} — Zavoddan` : 'Katalog — Zavoddan' };
}

export default function CategoryPage({ params, searchParams }: PageProps<'/catalog/[slug]'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-3 pt-3 pb-8 md:gap-4 md:px-6 md:pt-4">
      <Suspense fallback={<ListingSkeleton />}>
        <Category params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Category({
  params,
  searchParams,
}: Pick<PageProps<'/catalog/[slug]'>, 'params' | 'searchParams'>) {
  const { slug } = await params;
  return <CatalogContent slug={decodeURIComponent(slug)} searchParams={searchParams} />;
}
