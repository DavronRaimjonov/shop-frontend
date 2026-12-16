'use client';

import { getOrder, type OrderDetail } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { useQuery } from '@tanstack/react-query';

/** Karta buyurtmasi to‘lov natijasini kutyaptimi (5.6.1). */
export const awaitingPayment = (o: OrderDetail) =>
  o.paymentMethod !== 'cash' &&
  o.status === 'created' &&
  o.paymentStatus === 'pending' &&
  (o.payment?.status === 'created' || o.payment?.status === 'pending');

/**
 * `pollUntil` berilsa — to‘lov kutilayotgan paytda shu vaqtgacha (ms) har 4 soniyada qayta so‘raydi.
 */
export function useOrder(id: string, pollUntil?: number) {
  const { api, status } = useAuth();
  return useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(api, id),
    enabled: status === 'authenticated',
    refetchInterval: (q) =>
      pollUntil && q.state.data && awaitingPayment(q.state.data) && Date.now() < pollUntil
        ? 4000
        : false,
  });
}
