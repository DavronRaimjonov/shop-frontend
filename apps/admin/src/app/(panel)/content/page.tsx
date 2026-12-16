import type { Metadata } from 'next';
import { BannersView } from '@/components/content/BannersView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Kontent — Zavoddan admin' };

export default function ContentPage() {
  return <BannersView />;
}
