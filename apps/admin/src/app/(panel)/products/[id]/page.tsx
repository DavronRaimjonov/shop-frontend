import { Skeleton } from '@zavoddan/ui';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductReview } from '@/components/products/ProductReview';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Mahsulot — Zavoddan admin' };

async function Review({ params }: { params: PageProps<'/products/[id]'>['params'] }) {
  const { id } = await params;
  return <ProductReview id={id} />;
}

export default function ProductPage({ params }: PageProps<'/products/[id]'>) {
  return (
    <Suspense fallback={<Skeleton className="rounded-page h-[480px]" />}>
      <Review params={params} />
    </Suspense>
  );
}
