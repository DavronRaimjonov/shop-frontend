import { ProfileView } from '@/components/profile/ProfileView';

/** Sessiya brauzerda tekshiriladi (RequireAuth) — instant-navigation tekshiruvi bu segmentga qo‘llanmaydi. */
export const instant = false;

export default function ProfilePage() {
  return <ProfileView />;
}
