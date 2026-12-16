'use client';

import { useReportProgress } from '@zavoddan/ui';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useTransition } from 'react';
import { toSearch, type ListingParams } from '@/lib/listing';

/** Filtr/saralash o‘zgarsa — URL yangilanadi (sahifa 1 ga qaytadi), natijalar serverdan keladi. */
export function useListingNav(current: ListingParams) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  useReportProgress(pending);

  const go = useCallback(
    (patch: Partial<ListingParams>, keepPage = false) => {
      const next = { ...current, ...patch, page: keepPage ? (patch.page ?? current.page) : 1 };
      startTransition(() => router.push(`${pathname}${toSearch(next)}`, { scroll: false }));
    },
    [current, pathname, router],
  );

  return { go, pending };
}
