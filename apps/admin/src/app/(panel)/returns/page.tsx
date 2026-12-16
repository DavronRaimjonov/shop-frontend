import type { Metadata } from 'next';
import { ReturnsView } from '@/components/soon/SoonSections';

export const metadata: Metadata = { title: 'Qaytarishlar — Zavoddan admin' };

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export default function Page() {
  return <ReturnsView />;
}
