import type { Metadata } from 'next';
import { AddressesView } from '@/components/account/AddressesView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Manzillarim — Zavoddan', robots: { index: false } };

export default function Page() {
  return <AddressesView />;
}
