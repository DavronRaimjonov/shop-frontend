'use client';

import { useI18n } from '@zavoddan/i18n';
import { buttonClasses, StateCard } from '@zavoddan/ui';
import Link from 'next/link';
import { routes } from '@/lib/links';

/** 404 (dizayn: «404 — sahifa yo‘q»). */
export function NotFoundState() {
  const { t } = useI18n();
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-start justify-center px-3 py-10 md:px-6">
      <StateCard
        className="w-full max-w-[480px]"
        code="404"
        title={t('shop.states.notFoundTitle')}
        description={t('shop.states.notFoundText')}
        headingLevel={1}
        actions={
          <>
            <Link href={routes.home} className={buttonClasses()}>
              {t('shop.home')}
            </Link>
            <Link href={routes.catalog} className={buttonClasses({ variant: 'outline' })}>
              {t('shop.catalog')}
            </Link>
          </>
        }
      />
    </main>
  );
}
