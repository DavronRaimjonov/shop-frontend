'use client';

import { useI18n } from '@zavoddan/i18n';
import { Logo, TopProgress } from '@zavoddan/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LanguageSwitch } from './LanguageSwitch';

/** Dizayndagi sarlavha: oq fon, pastki chiziq, 1280px konteyner. */
export function AppHeader({ label, children }: { label?: string; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <header className="border-border bg-card border-b">
      <TopProgress label={t('common.loading')} />
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-3 px-6 py-3.5">
        <Link
          href="/"
          className="rounded-element mr-1 flex items-center gap-3"
          aria-label="zavoddan"
        >
          <Logo size={40} />
          {label ? (
            <span className="text-text-2 hidden text-[13px] font-bold sm:inline">{label}</span>
          ) : null}
        </Link>
        <div className="ml-auto flex items-center gap-3">
          {children}
          <LanguageSwitch />
        </div>
      </div>
    </header>
  );
}
