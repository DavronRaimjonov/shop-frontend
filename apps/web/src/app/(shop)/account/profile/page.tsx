import type { Metadata } from 'next';
import { ProfileView } from '@/components/account/ProfileView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export const metadata: Metadata = {
  title: 'Shaxsiy ma’lumotlar — Zavoddan',
  robots: { index: false },
};

export default function Page() {
  return <ProfileView />;
}
