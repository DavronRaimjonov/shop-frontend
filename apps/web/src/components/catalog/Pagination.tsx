'use client';

import { useI18n } from '@zavoddan/i18n';
import { cx, FOCUS_RING, Icon } from '@zavoddan/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { pageList, toSearch, type ListingParams } from '@/lib/listing';

const item =
  'inline-flex size-11 items-center justify-center rounded-full text-[15px] font-semibold';

/** Sahifalash (dizayn: dumaloq tugmalar). Havolalar — qidiruv tizimlari uchun ham. */
export function Pagination({ params, totalPages }: { params: ListingParams; totalPages: number }) {
  const { t } = useI18n();
  const pathname = usePathname();
  if (totalPages <= 1) return null;
  const href = (page: number) => `${pathname}${toSearch({ ...params, page })}`;
  const current = Math.min(params.page, totalPages);

  return (
    <nav
      aria-label={t('listing.pagination')}
      className="flex flex-wrap justify-center gap-1.5 pt-2"
    >
      {current > 1 ? (
        <Link
          href={href(current - 1)}
          aria-label={t('listing.prev')}
          className={cx(item, 'bg-card', FOCUS_RING)}
        >
          <Icon name="chevronLeft" size={18} />
        </Link>
      ) : null}
      {pageList(current, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className={cx(item, 'text-text-3')} aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-label={t('listing.page', { n: p })}
            aria-current={p === current ? 'page' : undefined}
            className={cx(
              item,
              FOCUS_RING,
              p === current ? 'bg-accent text-white' : 'bg-card hover:bg-surface',
            )}
          >
            {p}
          </Link>
        ),
      )}
      {current < totalPages ? (
        <Link
          href={href(current + 1)}
          aria-label={t('listing.next')}
          className={cx(item, 'bg-card', FOCUS_RING)}
        >
          <Icon name="chevronRight" size={18} />
        </Link>
      ) : null}
    </nav>
  );
}
