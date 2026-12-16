import type { Metadata } from 'next';
import { Dashboard } from '@/components/dashboard/Dashboard';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Dashboard — Zavoddan admin' };

export default function DashboardPage() {
  return <Dashboard />;
}
