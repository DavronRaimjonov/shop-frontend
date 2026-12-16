'use client';

import { cartToken, getCart } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/** Savatdagi qatorlar soni. Mehmon savati faqat cartToken bo‘lsa so‘raladi. */
export function useCart() {
  const { status, api } = useAuth();
  const hasGuestCart = useSyncExternalStore(
    noop,
    () => cartToken.get() !== null,
    () => false,
  );
  return useQuery({
    queryKey: ['cart'],
    queryFn: () => getCart(api),
    enabled: status === 'authenticated' || (status === 'unauthenticated' && hasGuestCart),
  });
}

/** Hydration paytida false (server HTML'i bilan mos), keyin true. */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

export function useCartCount(): number {
  const { data } = useCart();
  const hydrated = useHydrated();
  // Server sonni bilmaydi (0) — keyinroq oqib keladigan qismlar ham shu qiymat bilan hydrate bo‘lishi kerak.
  if (!hydrated || !data) return 0;
  return data.groups.reduce((n, g) => n + g.items.length, 0);
}
