'use client';

import { listProducts, type Category, type Paginated, type ProductCard } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { useI18n } from '@zavoddan/i18n';
import { Badge, cx, FOCUS_RING, HIT_AREA } from '@zavoddan/ui';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { ProductGrid, ProductGridSkeleton } from '@/components/catalog/ProductGrid';
import { useLocalizedName } from '@/components/Localized';
import { routes } from '@/lib/links';

const LIMIT = 12;
const CHIP_CATEGORIES = 3;

/**
 * «Zavod narxida» bo‘limi: kategoriya chiplari + mahsulotlar.
 * «Hammasi» — serverdan kelgan ro‘yxat; chip tanlansa brauzerdan /products?category= so‘raladi.
 */
export function DealsSection({
  initial,
  categories,
}: {
  initial: Paginated<ProductCard>;
  categories: Category[];
}) {
  const { t } = useI18n();
  const name = useLocalizedName();
  const { api } = useAuth();
  const [category, setCategory] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['products', { category, limit: LIMIT }],
    queryFn: () => listProducts(api, { category: category ?? undefined, limit: LIMIT }),
    initialData: category === null ? initial : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const items = query.data?.items ?? [];
  // Eng katta chegirma — ro‘yxatdagi discountPercent'lardan (summa hisoblanmaydi).
  const maxDiscount = Math.max(0, ...items.map((p) => p.discountPercent ?? 0));
  const chips = [
    { slug: null, label: t('shop.all') },
    ...categories.slice(0, CHIP_CATEGORIES).map((c) => ({ slug: c.slug, label: name(c) })),
  ];

  return (
    <section className="md:rounded-page md:bg-card flex flex-col gap-2.5 md:gap-5 md:p-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h2 className="m-0 text-[20px] leading-tight font-extrabold md:text-[24px] md:font-bold md:tracking-[-0.01em]">
          {t('shop.factoryPrice')}
        </h2>
        {maxDiscount > 0 ? <Badge color="red">{t('shop.upTo', { n: maxDiscount })}</Badge> : null}
        <Link
          href={category ? routes.category(category) : routes.catalog}
          className={cx('text-accent ml-auto text-[14px] font-semibold md:hidden', FOCUS_RING)}
        >
          {t('shop.seeAll')}
        </Link>
        <div className="-mx-3 flex w-full [scrollbar-width:none] gap-2 overflow-x-auto px-3 md:mx-0 md:ml-auto md:w-auto md:flex-wrap md:px-0">
          {chips.map((c) => {
            const on = c.slug === category;
            return (
              <button
                key={c.slug ?? 'all'}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c.slug)}
                className={cx(
                  'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border-0 px-3.5 text-[14px] font-semibold whitespace-nowrap',
                  on
                    ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                    : 'bg-card text-text-1 shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
                  HIT_AREA,
                  FOCUS_RING,
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>
      <div
        aria-busy={query.isFetching}
        className={cx(
          'transition-opacity',
          query.isFetching && query.isPlaceholderData && 'opacity-60',
        )}
      >
        {query.isPending ? (
          <ProductGridSkeleton count={LIMIT} />
        ) : items.length > 0 ? (
          <ProductGrid products={items} priorityCount={category === null ? 4 : 0} />
        ) : (
          <p className="text-text-2 m-0 py-10 text-center">{t('shop.noProducts')}</p>
        )}
      </div>
    </section>
  );
}
