'use client';

import { useI18n } from '@zavoddan/i18n';

/** Ikki tilli maydon (nameUz / nameRu) — interfeys tiliga qarab (2.2). */
export function Localized({ uz, ru }: { uz: string; ru: string }) {
  const { lang } = useI18n();
  return <>{lang === 'ru' ? ru : uz}</>;
}

export function useLocalizedName() {
  const { lang } = useI18n();
  return (item: { nameUz: string; nameRu: string }) => (lang === 'ru' ? item.nameRu : item.nameUz);
}
