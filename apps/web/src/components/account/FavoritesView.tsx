'use client';

import { getFavorites } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Badge,
  Button,
  buttonClasses,
  cx,
  FOCUS_RING,
  Icon,
  Skeleton,
  StateCard,
} from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useLocalizedName } from '@/components/Localized';
import { useProductActions } from '@/components/catalog/useProductActions';
import { routes } from '@/lib/links';

/** Saralanganlar (GET /me/favorites). Backend rasm bermaydi — ro‘yxat ko‘rinishida. */
export function FavoritesView() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const name = useLocalizedName();
  const actions = useProductActions();
  const q = useQuery({ queryKey: ['favorites'], queryFn: () => getFavorites(api) });

  if (q.isPending) return <Skeleton className="rounded-page h-64" />;
  if (q.isError) return <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />;
  if (q.data.length === 0) {
    return (
      <StateCard
        icon="heart"
        title={t('account.favoritesEmpty')}
        description={t('account.favoritesEmptyText')}
        actions={
          <Link href={routes.catalog} className={buttonClasses()}>
            {t('cart.toCatalog')}
          </Link>
        }
      />
    );
  }

  return (
    <section className="rounded-page bg-card px-5 py-3 md:px-6">
      <h1 className="m-0 py-3 text-[22px] font-extrabold">{t('account.favorites')}</h1>
      <ul className="m-0 list-none p-0">
        {q.data.map((f) => (
          <li
            key={f.variantId}
            className="border-border flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3.5"
          >
            <div className="min-w-[200px] flex-1">
              <Link
                href={routes.product(f.slug)}
                className={cx('font-semibold hover:underline', FOCUS_RING)}
              >
                {name(f)}
              </Link>
              <div className="text-text-2 text-[13px]">{f.variantName}</div>
            </div>
            {f.priceDropped ? <Badge color="red">{t('account.priceDropped')}</Badge> : null}
            {f.available === 0 ? <Badge color="yellow">{t('account.outOfStock')}</Badge> : null}
            <div className="text-right">
              <strong>{formatMoney(f.salePrice, { lang })}</strong>
              {f.marketPrice !== null && f.marketPrice > f.salePrice ? (
                <s className="text-text-3 ml-2 text-[13px]">
                  {formatMoney(f.marketPrice, { currency: false })}
                </s>
              ) : null}
            </div>
            <div className="flex gap-1">
              {f.available > 0 ? (
                <Button
                  size="sm"
                  variant="secondary"
                  loading={actions.addingVariant === f.variantId}
                  onClick={() => actions.addToCart(f.variantId)}
                >
                  {t('shop.addToCart')}
                </Button>
              ) : null}
              <button
                type="button"
                aria-label={t('shop.removeFromFavorites')}
                onClick={() => actions.toggleFavorite(f.variantId, false)}
                className={cx(
                  'bg-surface text-on-error-muted inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0',
                  FOCUS_RING,
                )}
              >
                <Icon name="heart" size={16} fill="currentColor" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
