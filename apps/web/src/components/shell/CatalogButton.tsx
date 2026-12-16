'use client';

import { useI18n } from '@zavoddan/i18n';
import { buttonClasses, Icon } from '@zavoddan/ui';
import Link from 'next/link';
import { routes } from '@/lib/links';

export function CatalogButton() {
  const { t } = useI18n();
  return (
    <Link href={routes.catalog} className={buttonClasses({ variant: 'secondary' })}>
      <Icon name="grid" size={18} />
      {t('shop.catalog')}
    </Link>
  );
}
