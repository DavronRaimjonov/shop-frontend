import type { Metadata } from 'next';
import { StockView } from '@/components/stock/StockView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Qoldiqlar — Zavoddan' };

export default function Page() {
  return <StockView />;
}
