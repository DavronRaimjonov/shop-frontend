import type { Metadata } from 'next';
import { MoreView } from '@/components/more/MoreView';

export const metadata: Metadata = { title: 'Yana — Zavoddan admin' };

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export default function Page() {
  return <MoreView />;
}
