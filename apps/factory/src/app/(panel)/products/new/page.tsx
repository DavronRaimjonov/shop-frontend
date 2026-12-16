import type { Metadata } from 'next';
import { ProductFormPage } from '@/components/products/ProductForm';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Yangi mahsulot — Zavoddan' };

export default function Page() {
  return <ProductFormPage />;
}
