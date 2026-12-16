'use client';

import type { Category } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { useLocalizedName } from '@/components/Localized';
import { routes } from '@/lib/links';
import { chipClass } from './SortChips';

/** Yo‘l, sarlavha, mahsulotlar soni va ichki bo‘limlar chiplari. */
export function CatalogHeader({
  path,
  total,
  subcategories,
}: {
  path: Category[];
  total: number;
  subcategories: Category[];
}) {
  const { t } = useI18n();
  const name = useLocalizedName();
  const current = path.at(-1);
  const parent = path.at(-2);
  const title = current ? name(current) : t('listing.catalogTitle');

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <Breadcrumbs
        items={[
          { label: t('shop.home'), href: routes.home },
          ...(current ? [{ label: t('listing.catalogTitle'), href: routes.catalog }] : []),
          ...path.slice(0, -1).map((c) => ({ label: name(c), href: routes.category(c.slug) })),
          { label: title },
        ]}
      />
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[32px]">
          {title}
        </h1>
        <span className="text-text-2 text-[13px] md:text-[15px]">
          {t('listing.productsCount', { n: total })}
        </span>
      </div>
      {subcategories.length > 0 ? (
        <nav aria-label={t('shop.categoriesNav')} className="hidden flex-wrap gap-2 md:flex">
          <Link
            href={current ? routes.category(current.slug) : routes.catalog}
            aria-current="page"
            className={chipClass(true)}
          >
            {t('shop.all')}
          </Link>
          {subcategories.map((c) => (
            <Link key={c.id} href={routes.category(c.slug)} className={chipClass(false)}>
              {name(c)}
            </Link>
          ))}
        </nav>
      ) : parent || current ? (
        <nav aria-label={t('shop.categoriesNav')} className="hidden flex-wrap gap-2 md:flex">
          {(parent ? parent.children : []).map((c) => (
            <Link
              key={c.id}
              href={routes.category(c.slug)}
              aria-current={c.slug === current?.slug ? 'page' : undefined}
              className={chipClass(c.slug === current?.slug)}
            >
              {name(c)}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

/** Telefondagi «Filtr» yonidagi chiplar. */
export function CategoryChipLinks({
  categories,
  currentSlug,
}: {
  categories: Category[];
  currentSlug?: string;
}) {
  const name = useLocalizedName();
  return (
    <>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={routes.category(c.slug)}
          aria-current={c.slug === currentSlug ? 'page' : undefined}
          className={chipClass(c.slug === currentSlug)}
        >
          {name(c)}
        </Link>
      ))}
    </>
  );
}
