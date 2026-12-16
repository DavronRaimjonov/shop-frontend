import type { Metadata } from 'next';
import { ShipmentsView } from '@/components/orders/ShipmentsView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Buyurtmalar — Zavoddan' };

export default function Page() {
  return <ShipmentsView />;
}
