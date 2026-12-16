import type { Metadata } from 'next';
import { SettingsView } from '@/components/settings/SettingsView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = { title: 'Sozlamalar — Zavoddan admin' };

export default function SettingsPage() {
  return <SettingsView />;
}
