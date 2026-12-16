'use client';

import type { ProductCard as ProductCardData } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Badge, Button, cx, FOCUS_RING, HIT_AREA, HIT_EXPAND, Icon } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import Link from 'next/link';
import { ApiImg } from '@/components/ApiImg';
import { useLocalizedName } from '@/components/Localized';
import { routes } from '@/lib/links';

export interface ProductCardProps {
  product: ProductCardData;
  isFavorite: boolean;
  adding: boolean;
  onAddToCart: (variantId: string) => void;
  onToggleFavorite: (variantId: string, on: boolean) => void;
  priority?: boolean;
}

/**
 * Mahsulot kartochkasi (dizayn: «Mahsulot kartochkasi»): rasm, chegirma, narx, bozor narxi,
 * nomi (2 qator), reyting, «Savatga». Narx — eng arzon variant narxi (5.2).
 */
export function ProductCard({
  product: p,
  isFavorite,
  adding,
  onAddToCart,
  onToggleFavorite,
  priority,
}: ProductCardProps) {
  const { t, lang } = useI18n();
  const name = useLocalizedName()(p);
  const href = routes.product(p.slug);
  const hasDiscount =
    p.marketPrice !== null && p.marketPrice > p.salePrice && (p.discountPercent ?? 0) > 0;

  return (
    <article className="rounded-container bg-card hover:shadow-med flex min-w-0 flex-col p-1.5 pb-2.5 transition-shadow md:p-2 md:pb-3">
      <div className="relative">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="rounded-element bg-surface flex aspect-square items-center justify-center overflow-hidden"
        >
          {p.image ? (
            <ApiImg
              image={p.image}
              sizes="(min-width: 768px) 200px, 45vw"
              className={cx('size-full object-cover', !p.inStock && 'opacity-60')}
              priority={priority}
            />
          ) : (
            <Icon name="box" size={40} className="text-text-3" />
          )}
        </Link>
        {!p.inStock ? (
          <Badge color="red" className="absolute top-2 left-2">
            {t('shop.outOfStock')}
          </Badge>
        ) : hasDiscount ? (
          <Badge color="red" className="absolute top-2 left-2">
            −{p.discountPercent}%
          </Badge>
        ) : null}
        <button
          type="button"
          aria-pressed={isFavorite}
          aria-label={isFavorite ? t('shop.removeFromFavorites') : t('shop.addToFavorites')}
          onClick={() => onToggleFavorite(p.variantId, !isFavorite)}
          className={cx(
            'bg-card shadow-low absolute top-1.5 right-1.5 inline-flex size-[34px] cursor-pointer items-center justify-center rounded-full border-0',
            isFavorite ? 'text-on-error-muted' : 'text-text-1',
            HIT_EXPAND,
            FOCUS_RING,
          )}
        >
          <Icon name="heart" size={16} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-0.5 pt-2.5 md:px-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <strong className="text-[16px] font-extrabold md:text-[18px]">
            {formatMoney(p.salePrice, { lang })}
          </strong>
          {hasDiscount && p.marketPrice !== null ? (
            <s className="text-text-3 text-[12px] md:text-[13px]">
              {formatMoney(p.marketPrice, { currency: false })}
            </s>
          ) : null}
        </div>
        <Link
          href={href}
          className={cx(
            'line-clamp-2 min-h-[2.7em] text-[13px] leading-[1.35] md:text-[14px]',
            FOCUS_RING,
          )}
        >
          {name}
        </Link>
        <div className="text-text-3 flex min-w-0 items-center gap-1 text-[11px] md:text-[12px]">
          {p.ratingCount > 0 && p.rating !== null ? (
            <>
              <Icon
                name="star"
                size={13}
                className="text-brand-yellow shrink-0"
                fill="currentColor"
                stroke="none"
              />
              <span className="text-text-1 font-semibold">{p.rating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}
          <span className="truncate">{p.factory.name}</span>
        </div>
        {p.inStock ? (
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            className="mt-auto"
            loading={adding}
            onClick={() => onAddToCart(p.variantId)}
          >
            {t('shop.addToCart')}
          </Button>
        ) : (
          <Link
            href={href}
            className={cx(
              'mt-auto inline-flex h-8 items-center justify-center rounded-full text-[13px] font-semibold shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
              HIT_AREA,
              FOCUS_RING,
            )}
          >
            {t('shop.notifyWhenAvailable')}
          </Link>
        )}
      </div>
    </article>
  );
}
