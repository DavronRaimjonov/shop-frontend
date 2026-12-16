import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@zavoddan/ui';
import { OrderDetailPage } from '@/components/orders/OrderDetailView';

export const metadata: Metadata = { title: 'Buyurtma — Zavoddan', robots: { index: false } };

export default function Page({ params }: PageProps<'/orders/[id]'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pt-3 pb-24 md:gap-5 md:px-6 md:pt-6 lg:pb-6">
      <Suspense fallback={<Skeleton className="rounded-page h-96" />}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}

async function Detail({ params }: Pick<PageProps<'/orders/[id]'>, 'params'>) {
  const { id } = await params;
  return <OrderDetailPage id={id} />;
}
