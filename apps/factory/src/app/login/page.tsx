'use client';

import { AppHeader, LoginFlow } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';

export default function LoginPage() {
  const { t } = useI18n();
  return (
    <>
      <AppHeader label={t('apps.factory')} />
      <LoginFlow title={t('auth.titleStaff')} />
    </>
  );
}
