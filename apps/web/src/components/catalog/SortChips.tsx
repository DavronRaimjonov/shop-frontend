'use client';

import type { ProductSort } from '@zavoddan/api';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { cx, FOCUS_RING, HIT_AREA } from '@zavoddan/ui';

export const SORT_LABELS: Record<ProductSort, MessageKey> = {
  popular: 'listing.sortPopular',
  price: 'listing.sortPrice',
  '-price': 'listing.sortPriceDesc',
  new: 'listing.sortNew',
  rating: 'listing.sortRating',
};

/** Dizayndagi chiplar: Ommabop · Arzonroq · Yangi (+ Qimmatroq, Reyting — API bor). */
const CHIP_SORTS: ProductSort[] = ['popular', 'price', '-price', 'new', 'rating'];

export const chipClass = (on: boolean) =>
  cx(
    'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 text-[14px] font-semibold whitespace-nowrap',
    on
      ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
      : 'bg-card text-text-1 shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
    HIT_AREA,
    FOCUS_RING,
  );

export function SortChips({
  value,
  onChange,
}: {
  value: ProductSort;
  onChange: (s: ProductSort) => void;
}) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t('listing.sort')} className="flex flex-wrap items-center gap-2">
      <span className="text-text-2 mr-1 text-[14px]" aria-hidden="true">
        {t('listing.sort')}
      </span>
      {CHIP_SORTS.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={s === value}
          onClick={() => onChange(s)}
          className={chipClass(s === value)}
        >
          {t(SORT_LABELS[s])}
        </button>
      ))}
    </div>
  );
}

/** Telefonda: ixcham ro‘yxat. */
export function SortSelect({
  value,
  onChange,
}: {
  value: ProductSort;
  onChange: (s: ProductSort) => void;
}) {
  const { t } = useI18n();
  return (
    <label className="text-text-2 flex items-center gap-1 text-[13px]">
      {t('listing.sort')}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ProductSort)}
        className={cx(
          'text-text-1 h-11 cursor-pointer border-0 bg-transparent pr-1 text-[13px] font-semibold',
          FOCUS_RING,
        )}
      >
        {CHIP_SORTS.map((s) => (
          <option key={s} value={s}>
            {t(SORT_LABELS[s])}
          </option>
        ))}
      </select>
    </label>
  );
}
