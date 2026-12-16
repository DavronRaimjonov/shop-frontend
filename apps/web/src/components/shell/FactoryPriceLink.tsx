'use client';

import { useI18n } from '@zavoddan/i18n';
import Link from 'next/link';
import { routes } from '@/lib/links';

export function FactoryPriceLink() {
  const { t } = useI18n();
  return (
    <Link
      href={routes.catalog}
      className="bg-brand-yellow text-brand-ink relative inline-flex h-[30px] shrink-0 items-center self-center rounded-full px-3 text-[14px] leading-none font-bold after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-['']"
    >
      {t('shop.factoryPrice')}
    </Link>
  );
}
