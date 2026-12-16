'use client';

import { useI18n } from '@zavoddan/i18n';

export function MoreFromFactoryTitle() {
  const { t } = useI18n();
  return (
    <h2 className="m-0 text-[20px] font-bold tracking-[-0.01em] md:text-[24px]">
      {t('product.moreFromFactory')}
    </h2>
  );
}
