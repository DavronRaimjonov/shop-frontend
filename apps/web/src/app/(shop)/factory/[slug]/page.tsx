import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ListingSkeleton } from '@/components/catalog/ListingSkeleton';
import { FactoryView } from '@/components/factory/FactoryView';
import { getFactory, getFactoryProducts } from '@/lib/catalog';
import { parseListing, toApiQuery } from '@/lib/listing';

export async function generateMetadata({
  params,
}: PageProps<'/factory/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const f = await getFactory(decodeURIComponent(slug)).catch(() => null);
  return { title: f ? `${f.name} — Zavoddan` : 'Zavoddan' };
}

export default function FactoryPage({ params, searchParams }: PageProps<'/factory/[slug]'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-3 pt-3 pb-8 md:gap-5 md:p-6">
      <Suspense fallback={<ListingSkeleton />}>
        <FactoryContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function FactoryContent({
  params,
  searchParams,
}: Pick<PageProps<'/factory/[slug]'>, 'params' | 'searchParams'>) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const factory = await getFactory(decodeURIComponent(slug));
  if (!factory) notFound();
  const listing = parseListing(raw);
  const products = await getFactoryProducts(factory.slug, toApiQuery(listing));
  return <FactoryView factory={factory} products={products} params={listing} />;
}
