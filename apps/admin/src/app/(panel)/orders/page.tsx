import { Skeleton } from '@zavoddan/ui';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrdersView } from '@/components/orders/OrdersView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Buyurtmalar — Zavoddan admin' };

export default function OrdersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <OrdersView />
    </Suspense>
  );
}
