'use client';

import type { Category } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { FOCUS_RING, Icon, Skeleton, cx } from '@zavoddan/ui';
import Link from 'next/link';
import { useLocalizedName } from '@/components/Localized';
import { routes } from '@/lib/links';

function CategoryIcon({ category, size }: { category: Category | null; size: number }) {
  if (category?.icon) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- admin yuklagan kichik ikonka
      <img
        src={category.icon}
        alt=""
        width={size}
        height={size}
        className="size-full object-cover"
      />
    );
  }
  return <Icon name={category ? 'box' : 'grid'} size={Math.round(size * 0.46)} />;
}

/**
 * Yuqori darajadagi kategoriyalar: kompyuterda kartochkalar to‘ri, telefonda dumaloq belgilar qatori.
 * Backend ikonka bermasa — umumiy belgi (admin keyin yuklaydi).
 */
export function CategoryTiles({ categories }: { categories: Category[] }) {
  const { t } = useI18n();
  const name = useLocalizedName();
  const items: { key: string; href: string; label: string; category: Category | null }[] = [
    ...categories.map((c) => ({
      key: c.id,
      href: routes.category(c.slug),
      label: name(c),
      category: c,
    })),
    { key: 'all', href: routes.catalog, label: t('shop.allCategories'), category: null },
  ];

  return (
    <>
      <div className="-mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 md:hidden">
        {items.map((i) => (
          <Link
            key={i.key}
            href={i.href}
            className={cx(
              'flex w-[76px] shrink-0 flex-col items-center gap-1.5 text-center text-[12px] font-semibold',
              FOCUS_RING,
            )}
          >
            <span className="bg-card text-on-accent-muted flex size-[60px] items-center justify-center overflow-hidden rounded-full">
              <CategoryIcon category={i.category} size={60} />
            </span>
            {i.label}
          </Link>
        ))}
      </div>
      <div className="hidden grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-3 md:grid">
        {items.map((i) => (
          <Link
            key={i.key}
            href={i.href}
            className={cx(
              'rounded-container bg-card hover:shadow-med flex flex-col items-center gap-2.5 px-2 py-4 text-center text-[14px] font-semibold transition-shadow',
              FOCUS_RING,
            )}
          >
            <span className="bg-accent-muted text-on-accent-muted flex size-[52px] items-center justify-center overflow-hidden rounded-full">
              <CategoryIcon category={i.category} size={52} />
            </span>
            {i.label}
          </Link>
        ))}
      </div>
    </>
  );
}

export function CategoryTilesSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton
          key={i}
          className="md:rounded-container h-[60px] w-[60px] shrink-0 rounded-full md:h-[120px] md:w-auto md:flex-1"
        />
      ))}
    </div>
  );
}
