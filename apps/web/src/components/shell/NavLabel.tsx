'use client';

import { useI18n } from '@zavoddan/i18n';
import type { ReactNode } from 'react';

export function NavLabel({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <nav
      aria-label={t('shop.categoriesNav')}
      className="mx-auto hidden max-w-[1280px] [scrollbar-width:none] gap-6 overflow-x-auto px-6 pb-1.5 lg:flex"
    >
      {children}
    </nav>
  );
}
