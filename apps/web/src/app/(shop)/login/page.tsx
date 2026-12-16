'use client';

import { LoginFlow } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';

export default function LoginPage() {
  const { t, rich } = useI18n();
  return (
    <LoginFlow
      title={t('auth.title')}
      phoneFooter={
        <span className="text-text-2 text-[12px]">
          {/* Shartlar sahifalari hali yo‘q — havolalar keyingi bosqichda ulanadi. */}
          {rich('common.terms', {
            terms: <span className="underline">{t('common.termsLink')}</span>,
            privacy: <span className="underline">{t('common.privacyLink')}</span>,
          })}
        </span>
      }
    />
  );
}
