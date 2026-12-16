import type { Metadata } from 'next';
import { FinanceView } from '@/components/soon/SoonSections';

export const metadata: Metadata = { title: 'Moliya — Zavoddan admin' };

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export default function Page() {
  return <FinanceView />;
}
