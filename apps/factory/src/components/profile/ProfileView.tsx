'use client';

import { useAuth } from '@zavoddan/auth';
import { AccountCard, AccountRow } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { useRouter } from 'next/navigation';

export function ProfileView() {
  const { t } = useI18n();
  const { me } = useAuth();
  const router = useRouter();
  return (
    <AccountCard onLoggedOut={() => router.replace('/login')}>
      {me?.roles.factory ? (
        <AccountRow label={t('home.factory')}>{me.roles.factory.name}</AccountRow>
      ) : null}
    </AccountCard>
  );
}
