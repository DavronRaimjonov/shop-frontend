'use client';

import { useI18n, type Lang } from '@zavoddan/i18n';
import { SegmentedToggle, useReportProgress } from '@zavoddan/ui';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

const OPTIONS: readonly { value: Lang; label: string; ariaLabel: string }[] = [
  { value: 'uz', label: 'UZ', ariaLabel: 'O‘zbekcha' },
  { value: 'ru', label: 'RU', ariaLabel: 'Русский' },
];

/**
 * Til almashtirish: matnlar darhol almashadi, sahifa ma'lumotlari serverdan qayta olinadi
 * (router.refresh). Yangilanish davomida sahifa tepasida yuklanish chizig‘i ko‘rinadi.
 */
export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useReportProgress(pending);

  const change = (next: Lang) => {
    if (next === lang) return;
    setLang(next);
    startTransition(() => router.refresh());
  };

  return (
    <SegmentedToggle
      label={t('common.language')}
      value={lang}
      options={OPTIONS}
      onChange={change}
    />
  );
}
