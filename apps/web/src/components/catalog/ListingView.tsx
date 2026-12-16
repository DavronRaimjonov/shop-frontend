'use client';

import type { Paginated, ProductCard } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Badge, cx, FOCUS_RING, HIT_AREA, Icon, StateCard } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import { useState, type ReactNode } from 'react';
import type { PriceBounds } from '@/lib/catalog';
import { hasFilters, PAGE_SIZE, toSearch, type ListingParams } from '@/lib/listing';
import { FiltersDialog } from './FiltersDialog';
import { FiltersForm } from './FiltersForm';
import { Pagination } from './Pagination';
import { ProductGrid } from './ProductGrid';
import { chipClass, SortChips, SortSelect } from './SortChips';
import { useListingNav } from './useListingNav';

export interface ListingViewProps {
  params: ListingParams;
  data: Paginated<ProductCard>;
  /** Mahsulot yo‘q bo‘lganda (filtrsiz) — masalan, qidiruvda «so‘rov qoldirish». */
  empty?: ReactNode;
  /** Telefonda filtr tugmasi yonidagi chiplar (ichki kategoriyalar). */
  mobileChips?: ReactNode;
  /** Narx slayderi chegaralari (so‘m); null — slayder ko‘rsatilmaydi. */
  priceBounds?: PriceBounds | null;
}

/**
 * Katalog/qidiruv ro‘yxati (dizayn: «Katalog / kategoriya»): chapda filtrlar, o‘ngda saralash,
 * faol filtrlar, mahsulotlar va sahifalash. Telefonda filtrlar — dialog oynada.
 */
export function ListingView({
  params,
  data,
  empty,
  mobileChips,
  priceBounds = null,
}: ListingViewProps) {
  const { t } = useI18n();
  const { go, pending } = useListingNav(params);
  const [dialogOpen, setDialogOpen] = useState(false);
  const totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const filtersKey = toSearch({ min: params.min, max: params.max, inStock: params.inStock });
  const activeCount = (params.min ? 1 : 0) + (params.max ? 1 : 0) + (params.inStock ? 1 : 0);

  const clear = () => go({ min: undefined, max: undefined, inStock: false });

  const pills: { key: string; label: string; remove: () => void }[] = [
    ...(params.min
      ? [
          {
            key: 'min',
            label: t('listing.priceFromPill', {
              n: formatMoney(params.min * 100, { currency: false }),
            }),
            remove: () => go({ min: undefined }),
          },
        ]
      : []),
    ...(params.max
      ? [
          {
            key: 'max',
            label: t('listing.priceToPill', {
              n: formatMoney(params.max * 100, { currency: false }),
            }),
            remove: () => go({ max: undefined }),
          },
        ]
      : []),
    ...(params.inStock
      ? [{ key: 'stock', label: t('listing.inStock'), remove: () => go({ inStock: false }) }]
      : []),
  ];

  const filtersPanel = (idPrefix: string, onDone?: () => void) => (
    <FiltersForm
      key={filtersKey}
      idPrefix={idPrefix}
      params={params}
      bounds={priceBounds}
      onApply={(patch) => {
        go(patch);
        onDone?.();
      }}
      onClear={() => {
        clear();
        onDone?.();
      }}
    />
  );

  return (
    <div className="flex items-start gap-5">
      {/* Kompyuter: yon panel */}
      <aside
        aria-label={t('listing.filters')}
        className="rounded-container bg-card hidden w-[264px] shrink-0 px-5 pt-1 pb-4 md:block"
      >
        <h2 className="m-0 py-3.5 text-[18px] font-extrabold">{t('listing.filters')}</h2>
        {filtersPanel('desktop')}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        {/* Telefon: filtr tugmasi, chiplar, saralash */}
        <div className="flex flex-col gap-2 md:hidden">
          <div className="-mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3">
            <button type="button" className={chipClass(false)} onClick={() => setDialogOpen(true)}>
              <Icon name="grid" size={16} />
              {t('listing.filter')}
              {activeCount > 0 ? <Badge color="green">{activeCount}</Badge> : null}
            </button>
            {mobileChips}
          </div>
          <div className="flex items-center">
            <SortSelect value={params.sort} onChange={(sort) => go({ sort })} />
          </div>
        </div>

        {/* Kompyuter: saralash va faol filtrlar */}
        <div className="rounded-container bg-card hidden flex-wrap items-center gap-2 px-3.5 py-2.5 md:flex">
          <SortChips value={params.sort} onChange={(sort) => go({ sort })} />
        </div>

        {pills.length > 0 ? (
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {pills.map((p) => (
              <li key={p.key}>
                <button
                  type="button"
                  onClick={p.remove}
                  aria-label={t('listing.removeFilter', { name: p.label })}
                  className={cx(
                    'bg-accent-muted text-on-accent-muted inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 text-[12px] font-bold',
                    HIT_AREA,
                    FOCUS_RING,
                  )}
                >
                  {p.label} <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div aria-busy={pending} className={cx('transition-opacity', pending && 'opacity-60')}>
          {data.items.length > 0 ? (
            <ProductGrid products={data.items} priorityCount={4} />
          ) : hasFilters(params) || !empty ? (
            <StateCard
              icon="search"
              title={t('listing.empty')}
              description={t('listing.emptyHint')}
            />
          ) : (
            empty
          )}
        </div>

        <Pagination params={params} totalPages={totalPages} />
      </div>

      {/* Telefon: filtrlar dialogi */}
      <FiltersDialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        {filtersPanel('mobile', () => setDialogOpen(false))}
      </FiltersDialog>
    </div>
  );
}
