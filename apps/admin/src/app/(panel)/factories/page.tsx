import { Skeleton } from '@zavoddan/ui';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FactoriesView } from '@/components/factories/FactoriesView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Zavodlar — Zavoddan admin' };

export default function FactoriesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <FactoriesView />
    </Suspense>
  );
}
