'use client';

import { useI18n } from '@zavoddan/i18n';
import { Button, cx, Icon } from '@zavoddan/ui';
import Form from 'next/form';
import { usePathname, useSearchParams } from 'next/navigation';
import { routes } from '@/lib/links';

export interface SearchFormProps {
  compact?: boolean;
  className?: string;
  defaultQuery?: string;
}

/** /search sahifasida joriy so‘rovni maydonga qo‘yadi (useSearchParams — Suspense ichida). */
export function SearchFormWithQuery(props: Omit<SearchFormProps, 'defaultQuery'>) {
  const pathname = usePathname();
  const q = useSearchParams().get('q') ?? '';
  const defaultQuery = pathname === routes.search ? q : '';
  // key — so‘rov o‘zgarsa maydon yangilanadi.
  return <SearchForm key={defaultQuery} {...props} defaultQuery={defaultQuery} />;
}

/** Qidiruv: GET /search?q= (next/form — sahifani qayta yuklamasdan). */
export function SearchForm({ compact = false, className, defaultQuery = '' }: SearchFormProps) {
  const { t } = useI18n();
  return (
    <Form
      action={routes.search}
      role="search"
      className={cx(
        'bg-surface flex items-center gap-2 rounded-full shadow-[inset_0_0_0_1px_var(--color-border-emph)] focus-within:shadow-[inset_0_0_0_2px_var(--color-accent)]',
        compact ? 'h-11 px-3' : 'h-11 pr-1 pl-4',
        className,
      )}
    >
      <Icon name="search" size={18} className="text-text-3 shrink-0" />
      <input
        type="search"
        name="q"
        required
        defaultValue={defaultQuery}
        aria-label={t('shop.searchLabel')}
        placeholder={compact ? t('shop.searchPlaceholderShort') : t('shop.searchPlaceholder')}
        className="placeholder:text-text-3 h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none"
      />
      {compact ? null : (
        <Button type="submit" size="sm">
          {t('shop.searchSubmit')}
        </Button>
      )}
    </Form>
  );
}
