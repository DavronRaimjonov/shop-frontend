import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@zavoddan/ui';
import { OrderPlaced } from '@/components/orders/OrderPlaced';

export const metadata: Metadata = {
  title: 'Buyurtma qabul qilindi — Zavoddan',
  robots: { index: false },
};

export default function Page({ params }: PageProps<'/orders/[id]/placed'>) {
  return (
    <main className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-3 py-6 pb-24 md:px-6 md:pt-10 lg:pb-10">
      <Suspense fallback={<Skeleton className="rounded-page h-80" />}>
        <Placed params={params} />
      </Suspense>
    </main>
  );
}

async function Placed({ params }: Pick<PageProps<'/orders/[id]/placed'>, 'params'>) {
  const { id } = await params;
  return <OrderPlaced id={id} />;
}
