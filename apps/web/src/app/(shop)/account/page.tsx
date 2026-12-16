import type { Metadata } from 'next';
import { OrdersList } from '@/components/orders/OrdersList';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Buyurtmalarim — Zavoddan', robots: { index: false } };

export default function AccountPage() {
  return <OrdersList />;
}
