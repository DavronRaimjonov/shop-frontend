import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@zavoddan/ui';
import { ProductFormPage } from '@/components/products/ProductForm';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Mahsulot — Zavoddan' };

export default function Page({ params }: PageProps<'/products/[id]'>) {
  return (
    <Suspense fallback={<Skeleton className="rounded-page h-96" />}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: Pick<PageProps<'/products/[id]'>, 'params'>) {
  const { id } = await params;
  return <ProductFormPage id={id} />;
}
