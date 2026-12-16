'use client';

import { useI18n } from '@zavoddan/i18n';
import { StateCard } from '@zavoddan/ui';
import { ProductRequestForm } from './ProductRequest';

export function SearchHeader({ query, total }: { query: string; total: number }) {
  const { t } = useI18n();
  return (
    <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
      <span className="md:hidden">{t('listing.searchTitleShort', { q: query, n: total })}</span>
      <span className="hidden md:inline">{t('listing.searchTitle', { q: query, n: total })}</span>
    </h1>
  );
}

/** Topilmadi (dizayn: «Qidiruvda topilmadi» holati) + so‘rov formasi. */
export function SearchEmpty({ query }: { query: string }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-4">
      <StateCard
        className="w-full"
        icon="search"
        tone="info"
        title={t('listing.searchEmptyTitle', { q: query })}
        description={t('listing.searchEmptyText')}
        headingLevel={1}
      />
      <div className="rounded-container bg-card w-full max-w-[480px] p-5">
        <ProductRequestForm initialQuery={query} />
      </div>
    </div>
  );
}

export function SearchPrompt() {
  const { t } = useI18n();
  return <StateCard icon="search" title={t('listing.searchPrompt')} headingLevel={1} />;
}
