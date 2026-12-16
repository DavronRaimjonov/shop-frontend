'use client';

import { useI18n } from '@zavoddan/i18n';
import { TopProgress } from '@zavoddan/ui';

export function SiteProgress() {
  const { t } = useI18n();
  return <TopProgress label={t('common.loading')} />;
}
