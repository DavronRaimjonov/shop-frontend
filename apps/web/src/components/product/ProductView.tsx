'use client';

import {
  subscribeStock,
  type FactoryInfo,
  type ProductDetail,
  type ProductVariant,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Badge, Button, cx, FOCUS_RING, HIT_AREA, Icon, useToast } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { useFavoriteIds, useProductActions } from '@/components/catalog/useProductActions';
import { useLocalizedName } from '@/components/Localized';
import { routes } from '@/lib/links';
import { ProductGallery } from './ProductGallery';
import { ProductTabs } from './ProductTabs';
import { QtyStepper } from './QtyStepper';

const MAX_QTY = 999; // savat limiti (5.4)

/** Standart variant: birinchi mavjudi (bo‘lmasa — birinchisi). */
const defaultVariant = (variants: ProductVariant[]) =>
  variants.find((v) => v.available > 0) ?? variants[0];

const hasDiscount = (v: ProductVariant) =>
  v.marketPrice !== null && v.marketPrice > v.salePrice && (v.discountPercent ?? 0) > 0;

/** Mahsulot sahifasi (dizayn: «Mahsulot» va «Telefon: mahsulot»). */
export function ProductView({
  product: p,
  factory,
}: {
  product: ProductDetail;
  factory: FactoryInfo | null;
}) {
  const { t, lang } = useI18n();
  const name = useLocalizedName()(p);
  const localName = useLocalizedName();
  const { status, api } = useAuth();
  const toast = useToast();
  const actions = useProductActions();
  const favorites = useFavoriteIds();
  const [variantId, setVariantId] = useState(() => defaultVariant(p.variants)?.id);
  const [qty, setQty] = useState(1);

  const variant = p.variants.find((v) => v.id === variantId) ?? defaultVariant(p.variants);
  const inStock = (variant?.available ?? 0) > 0;
  const maxQty = Math.max(1, Math.min(variant?.available ?? 1, MAX_QTY));
  const isFavorite = variant ? favorites.has(variant.id) : false;

  const notify = useMutation({
    mutationFn: (vid: string) => subscribeStock(api, p.id, vid),
    onSuccess: () => toast({ message: t('product.notifyDone'), tone: 'success' }),
    onError: (e) => toast({ message: errorText(e, t), tone: 'error' }),
  });

  const selectVariant = (id: string) => {
    setVariantId(id);
    setQty(1);
  };

  const addToCart = () => variant && actions.addToCart(variant.id, Math.min(qty, maxQty));
  const notifyMe = () => {
    if (!variant) return;
    if (status !== 'authenticated') return actions.requireLogin();
    notify.mutate(variant.id);
  };

  const price = variant ? formatMoney(variant.salePrice, { lang }) : '';

  const overlay = (
    <>
      {variant && hasDiscount(variant) ? (
        <Badge color="red" className="absolute top-3.5 left-3.5 h-[26px] text-[13px]">
          −{variant.discountPercent}%
        </Badge>
      ) : null}
      {variant ? (
        <button
          type="button"
          aria-pressed={isFavorite}
          aria-label={isFavorite ? t('shop.removeFromFavorites') : t('shop.addToFavorites')}
          onClick={() => actions.toggleFavorite(variant.id, !isFavorite)}
          className={cx(
            'bg-card shadow-low absolute top-3 right-3 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-0',
            isFavorite ? 'text-on-error-muted' : 'text-text-1',
            FOCUS_RING,
          )}
        >
          <Icon name="heart" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      ) : null}
    </>
  );

  const buyButton = inStock ? (
    <Button size="lg" fullWidth onClick={addToCart} loading={actions.addingVariant === variant?.id}>
      {t('product.addToCart')}
    </Button>
  ) : (
    <Button size="lg" variant="outline" fullWidth onClick={notifyMe} loading={notify.isPending}>
      {t('product.notify')}
    </Button>
  );

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t('shop.home'), href: routes.home },
          ...p.breadcrumb.map((c) => ({ label: localName(c), href: routes.category(c.slug) })),
          { label: name },
        ]}
      />

      <section className="rounded-page bg-card flex flex-wrap items-start gap-x-8 gap-y-3 p-3 md:gap-y-6 md:p-6">
        <div className="min-w-0 flex-[1_1_100%] md:flex-[1_1_420px]">
          <ProductGallery images={p.images} alt={name} overlay={overlay} />
        </div>

        {/* Ma'lumot */}
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 md:gap-[18px]">
          <div className="flex flex-wrap gap-1.5">
            {variant ? (
              inStock ? (
                <Badge color="green">{t('product.inStockCount', { n: variant.available })}</Badge>
              ) : (
                <Badge color="red">{t('product.outOfStock')}</Badge>
              )
            ) : null}
            <Badge color="blue">{t('product.direct')}</Badge>
          </div>
          {/* Telefonda narx sarlavhadan yuqorida (dizayn) */}
          {variant ? (
            <div className="flex items-baseline gap-2 md:hidden">
              <strong className="text-[26px] font-extrabold">{price}</strong>
              {hasDiscount(variant) && variant.marketPrice !== null ? (
                <s className="text-text-2">
                  {formatMoney(variant.marketPrice, { currency: false })}
                </s>
              ) : null}
            </div>
          ) : null}
          <h1 className="m-0 text-[18px] leading-[1.3] font-bold md:text-[28px] md:leading-[1.2] md:font-extrabold md:tracking-[-0.015em]">
            {name}
          </h1>
          <div className="text-text-2 flex flex-wrap items-center gap-1.5 text-[13px] md:text-[14px]">
            {p.ratingCount > 0 && p.rating !== null ? (
              <>
                <Icon
                  name="star"
                  size={16}
                  fill="currentColor"
                  stroke="none"
                  className="text-brand-yellow"
                />
                <strong className="text-text-1">{p.rating.toFixed(1)}</strong>
                <span>{t('product.reviews', { n: p.ratingCount })}</span>
                {p.soldCount > 0 ? <span aria-hidden="true">·</span> : null}
              </>
            ) : null}
            {p.soldCount > 0 ? (
              <span>
                {t('product.sold', { n: formatMoney(p.soldCount * 100, { currency: false }) })}
              </span>
            ) : null}
          </div>

          {p.variants.length > 1 ? (
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 p-0 text-[14px] font-bold">{t('product.variant')}</legend>
              <div className="flex flex-wrap gap-2">
                {p.variants.map((v) => {
                  const on = v.id === variant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => selectVariant(v.id)}
                      className={cx(
                        'rounded-element flex min-w-24 cursor-pointer flex-col gap-0.5 border-0 px-3.5 py-2.5 text-left',
                        on
                          ? 'bg-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                          : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
                        v.available === 0 && 'opacity-60',
                        FOCUS_RING,
                      )}
                    >
                      <strong className={cx(v.available === 0 && 'line-through')}>{v.name}</strong>
                      <span
                        className={cx('text-[13px]', on ? 'text-on-accent-muted' : 'text-text-2')}
                      >
                        {formatMoney(v.salePrice, { lang })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          <dl className="m-0 hidden md:block">
            <Meta label={t('product.manufacturer')}>
              <Link
                href={routes.factory(p.factory.slug)}
                className={cx('underline-offset-2 hover:underline', FOCUS_RING)}
              >
                {p.factory.name}
              </Link>
            </Meta>
            {Object.entries(p.attributes ?? {}).map(([k, v]) => (
              <Meta key={k} label={k}>
                {v}
              </Meta>
            ))}
          </dl>

          {/* Telefon: zavod kartasi */}
          <FactoryLink product={p} className="md:hidden" />
        </div>

        {/* Kompyuter: xarid bloki */}
        {variant ? (
          <aside className="rounded-container bg-card hidden min-w-[280px] flex-[0_1_340px] flex-col gap-3.5 p-5 shadow-[var(--shadow-med),inset_0_0_0_1px_var(--color-border)] md:flex">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-[34px] leading-none font-extrabold tracking-[-0.02em]">
                {price}
              </span>
              {hasDiscount(variant) && variant.marketPrice !== null ? (
                <s className="text-text-3 text-[15px]">
                  {formatMoney(variant.marketPrice, { currency: false })}
                </s>
              ) : null}
            </div>
            {inStock ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-[14px] font-semibold">{t('product.quantity')}</span>
                <QtyStepper value={qty} max={maxQty} onChange={setQty} />
              </div>
            ) : null}
            {buyButton}
            <ul className="text-text-2 m-0 flex list-none flex-col gap-2 p-0 text-[13px]">
              <li className="flex items-center gap-2">
                <Icon name="card" size={16} className="text-accent" />
                {t('product.payment')}
              </li>
              <li className="flex items-center gap-2">
                <Icon name="shieldCheck" size={16} className="text-accent" />
                {t('product.returns')}
              </li>
            </ul>
            <FactoryLink product={p} />
          </aside>
        ) : null}
      </section>

      <ProductTabs product={p} factory={factory} variant={variant} />

      {/* Telefon: pastki xarid paneli (pastki menyu o‘rnida) */}
      {variant ? (
        <div className="border-border bg-card fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t px-3 pt-2.5 pb-[max(env(safe-area-inset-bottom),16px)] md:hidden">
          {inStock ? <QtyStepper value={qty} max={maxQty} onChange={setQty} /> : null}
          <div className="flex-1">
            {inStock ? (
              <Button
                size="lg"
                fullWidth
                onClick={addToCart}
                loading={actions.addingVariant === variant.id}
              >
                {t('product.addToCartPrice', { price })}
              </Button>
            ) : (
              buyButton
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-border flex justify-between gap-3 border-b py-2.5 text-[14px] last:border-b-0">
      <dt className="text-text-2">{label}</dt>
      <dd className="m-0 text-right font-semibold">{children}</dd>
    </div>
  );
}

function FactoryLink({ product: p, className }: { product: ProductDetail; className?: string }) {
  const { t } = useI18n();
  return (
    <Link
      href={routes.factory(p.factory.slug)}
      className={cx(
        'rounded-element bg-surface flex items-center gap-3 p-3',
        HIT_AREA,
        FOCUS_RING,
        className,
      )}
    >
      <span className="bg-card text-text-3 flex size-11 shrink-0 items-center justify-center rounded-[10px]">
        <Icon name="factory" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{p.factory.name}</span>
        <span className="text-text-2 block text-[12px]">
          {p.factory.region ?? t('product.goToFactory')}
        </span>
      </span>
      <Icon name="chevronRight" size={18} className="text-text-3" />
    </Link>
  );
}
