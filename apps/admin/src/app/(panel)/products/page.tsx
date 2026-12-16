import type { Metadata } from 'next';
import { ProductsList } from '@/components/products/ProductsList';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Mahsulotlar — Zavoddan admin' };

export default function ProductsPage() {
  return <ProductsList />;
}
