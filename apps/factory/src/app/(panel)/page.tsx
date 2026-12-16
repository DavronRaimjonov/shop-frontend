import type { Metadata } from 'next';
import { Dashboard } from '@/components/dashboard/Dashboard';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Zavod paneli — Zavoddan' };

export default function Page() {
  return <Dashboard />;
}
