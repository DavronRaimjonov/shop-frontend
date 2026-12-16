'use client';

import type { Cart, CartItem } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Badge, buttonClasses, cx, FOCUS_RING, Icon, Skeleton, StateCard } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import Link from 'next/link';
import { ApiImg } from '@/components/ApiImg';
import { useLocalizedName } from '@/components/Localized';
import { QtyStepper } from '@/components/product/QtyStepper';
import { useCart } from '@/components/shell/useCartCount';
import { routes } from '@/lib/links';
import { useCartActions } from './useCartActions';

const MAX_QTY = 999;
const LOW_STOCK = 10;

const allItems = (cart: Cart) => cart.groups.flatMap((g) => g.items);

/** Savat (dizayn: «Savat», «Telefon: savat», bo‘sh holat — «Holat ekranlari»). */
export function CartView() {
  const { t, lang } = useI18n();
  const { data: cart, isPending, isError } = useCart();
  const actions = useCartActions();
  const money = (tiyin: number) => formatMoney(tiyin, { lang });

  if (isPending) return <CartSkeleton />;

  const items = cart && !isError ? allItems(cart) : [];
  if (!cart || items.length === 0) {
    return (
      <>
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[32px]">
          {t('cart.title')}
        </h1>
        <StateCard
          icon="cart"
          title={t('cart.emptyTitle')}
          description={t('cart.emptyText')}
          actions={
            <Link href={routes.catalog} className={buttonClasses()}>
              {t('cart.toCatalog')}
            </Link>
          }
        />
      </>
    );
  }

  const selected = items.filter((i) => i.isSelected);
  const allSelected = selected.length === items.length;
  const hasProblems = selected.some((i) => i.problem !== null);
  const totalQty = items.reduce((n, i) => n + i.qty, 0);
  const selectedQty = selected.reduce((n, i) => n + i.qty, 0);
  const shipments = cart.groups.filter((g) => g.items.some((i) => i.isSelected)).length;
  const s = cart.summary;
  const canCheckout = selected.length > 0 && !hasProblems;
  const blockReason =
    selected.length === 0 ? t('cart.nothingSelected') : hasProblems ? t('cart.hasProblems') : null;

  const checkoutLink = (label: string, className?: string) =>
    canCheckout ? (
      <Link href="/checkout" className={buttonClasses({ size: 'lg', fullWidth: true, className })}>
        {label}
      </Link>
    ) : (
      <button
        type="button"
        disabled
        className={buttonClasses({ size: 'lg', fullWidth: true, className })}
      >
        {label}
      </button>
    );

  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[32px]">
          {t('cart.title')}
        </h1>
        <span className="text-text-2 text-[13px] md:text-[16px]">
          {t('cart.counts', { lines: items.length, qty: totalQty })}
        </span>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_600px] flex-col gap-3 md:gap-4">
          <div className="rounded-container bg-card flex flex-wrap items-center gap-3 px-4 py-2 md:px-5">
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) =>
                  actions.setAllSelected(
                    items.map((i) => i.variantId),
                    e.target.checked,
                  )
                }
                className="accent-accent size-[22px]"
              />
              {t('cart.selectAll')}
            </label>
            {selected.length > 0 ? (
              <button
                type="button"
                onClick={() => actions.removeMany(selected.map((i) => i.variantId))}
                className={buttonClasses({
                  variant: 'ghost',
                  size: 'sm',
                  className: 'text-on-error-muted ml-auto',
                })}
              >
                {t('cart.deleteSelected')}
              </button>
            ) : null}
          </div>

          {cart.groups.map((g) => {
            const low = g.items.filter((i) => i.available > 0 && i.available < LOW_STOCK);
            const minLeft = low.length > 0 ? Math.min(...low.map((i) => i.available)) : null;
            return (
              <section
                key={g.factory.id}
                aria-label={g.factory.name}
                className="rounded-container bg-card md:rounded-page px-3.5 py-1 md:px-6 md:py-2"
              >
                <div className="flex items-center gap-3 py-2.5 md:py-3.5">
                  <span className="bg-surface text-text-3 hidden size-9 items-center justify-center rounded-[10px] md:flex">
                    <Icon name="factory" size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold md:text-[15px]">{g.factory.name}</div>
                    <div className="text-text-2 hidden text-[13px] md:block">
                      {t('cart.shipsFromFactory')}
                    </div>
                  </div>
                  {minLeft !== null ? (
                    <Badge color="yellow">{t('cart.left', { n: minLeft })}</Badge>
                  ) : g.items.every((i) => i.problem === null) ? (
                    <Badge color="green">{t('cart.inStock')}</Badge>
                  ) : null}
                </div>
                <ul className="m-0 list-none p-0">
                  {g.items.map((item) => (
                    <CartRow key={item.variantId} item={item} actions={actions} money={money} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {/* Jami (kompyuterda yon panel, telefonda kartochka + pastki panel) */}
        <aside className="flex min-w-[300px] flex-[1_1_100%] flex-col gap-3 md:flex-[0_1_380px]">
          <div className="rounded-container bg-card md:shadow-med flex flex-col gap-3.5 p-4 md:p-6">
            <h2 className="m-0 hidden text-[20px] font-extrabold md:block">{t('cart.summary')}</h2>
            <dl className="m-0 flex flex-col gap-2.5 text-[14px] md:gap-3.5 md:text-[15px]">
              <Row label={t('cart.items', { n: selectedQty })} value={money(s.marketTotal)} />
              {s.savingsTotal > 0 ? (
                <Row
                  label={t('cart.factoryDiff')}
                  value={
                    <span className="text-on-error-muted font-semibold">
                      −{money(s.savingsTotal)}
                    </span>
                  }
                />
              ) : null}
              <Row
                label={t('cart.delivery')}
                value={
                  s.deliveryTotal > 0 ? (
                    money(s.deliveryTotal)
                  ) : (
                    <span className="text-text-2">{t('cart.deliveryFree')}</span>
                  )
                }
              />
            </dl>
            <div className="bg-border hidden h-px md:block" />
            <div className="hidden items-baseline justify-between gap-3 md:flex">
              <strong className="text-[17px]">{t('cart.total')}</strong>
              <strong className="text-[28px] font-extrabold tracking-[-0.02em]">
                {money(s.grandTotal)}
              </strong>
            </div>
            {s.savingsTotal > 0 ? (
              <span className="bg-brand-yellow text-brand-ink hidden h-[30px] items-center self-start rounded-full px-3 text-[13px] font-bold md:inline-flex">
                {t('cart.savings', { sum: money(s.savingsTotal) })}
              </span>
            ) : null}
            <div className="hidden flex-col gap-2 md:flex">
              {checkoutLink(t('cart.checkout'))}
              {blockReason ? (
                <p className="text-on-error-muted m-0 text-[13px] font-semibold">{blockReason}</p>
              ) : null}
            </div>
            <div className="text-text-2 hidden items-center gap-2 text-[13px] md:flex">
              <Icon name="card" size={16} className="text-accent" />
              {t('product.payment')}
            </div>
          </div>
          {shipments > 1 ? (
            <div className="rounded-container bg-info-muted text-on-info-muted flex items-center gap-3 px-5 py-4 text-[14px]">
              <Icon name="box" size={22} className="shrink-0" />
              {t('cart.shipments', { n: shipments })}
            </div>
          ) : null}
        </aside>
      </div>

      {/* Telefon: pastki menyu ustidagi jami va «Rasmiylashtirish» */}
      <div className="border-border bg-card fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 flex items-center gap-2.5 border-t px-3 py-2.5 md:hidden">
        <div className="leading-[1.15]">
          <strong className="text-[20px]">{money(s.grandTotal)}</strong>
          {s.savingsTotal > 0 ? (
            <div className="text-on-accent-muted text-[12px] font-semibold">
              {t('cart.savingsShort', { sum: money(s.savingsTotal) })}
            </div>
          ) : null}
        </div>
        <div className="flex-1">{checkoutLink(t('cart.checkoutShort'))}</div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-text-2">{label}</dt>
      <dd className="m-0 text-right">{value}</dd>
    </div>
  );
}

function CartRow({
  item,
  actions,
  money,
}: {
  item: CartItem;
  actions: ReturnType<typeof useCartActions>;
  money: (tiyin: number) => string;
}) {
  const { t } = useI18n();
  const name = useLocalizedName()(item);
  const href = routes.product(item.slug);
  const max = Math.max(1, Math.min(item.available || 1, MAX_QTY));
  const problem =
    item.problem === 'not_enough_stock'
      ? t('cart.problem.not_enough_stock', { n: item.available })
      : item.problem
        ? t(`cart.problem.${item.problem}`)
        : null;

  return (
    <li className="border-border flex items-start gap-3 border-t py-3 md:gap-4 md:py-4">
      <input
        type="checkbox"
        checked={item.isSelected}
        onChange={(e) => actions.setSelected(item.variantId, e.target.checked)}
        aria-label={t('cart.select', { name })}
        className="accent-accent mt-6 size-[22px] shrink-0 cursor-pointer md:mt-9"
      />
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="rounded-element bg-surface flex size-[72px] shrink-0 items-center justify-center overflow-hidden md:size-24"
      >
        {item.image ? (
          <ApiImg image={item.image} sizes="96px" className="size-full object-cover" />
        ) : (
          <Icon name="box" className="text-text-3" />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-start md:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            href={href}
            className={cx('text-[14px] leading-[1.3] font-semibold md:text-[15px]', FOCUS_RING)}
          >
            {name}
          </Link>
          <span className="text-text-2 text-[12px] md:text-[13px]">{item.variantName}</span>
          {problem ? (
            <span className="text-on-error-muted text-[13px] font-semibold">{problem}</span>
          ) : null}
          <div className="hidden gap-1 md:flex">
            <button
              type="button"
              onClick={() => actions.moveToFavorites(item.variantId)}
              className={buttonClasses({
                variant: 'ghost',
                size: 'sm',
                className: 'text-text-2 px-2',
              })}
            >
              {t('cart.toFavorites')}
            </button>
            <button
              type="button"
              onClick={() => actions.remove(item.variantId)}
              className={buttonClasses({
                variant: 'ghost',
                size: 'sm',
                className: 'text-on-error-muted px-2',
              })}
            >
              {t('cart.remove')}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 md:contents">
          {item.problem !== 'out_of_stock' && item.problem !== 'unavailable' ? (
            <QtyStepper
              value={item.qty}
              max={max}
              onChange={(n) => actions.setQty(item.variantId, n)}
            />
          ) : null}
          <div className="ml-auto flex flex-col items-end gap-1 text-right md:w-[140px]">
            <strong className="text-[15px] font-extrabold md:text-[18px]">
              {money(item.lineTotal)}
            </strong>
            {item.qty > 1 || (item.marketPrice !== null && item.marketPrice > item.salePrice) ? (
              <span className="text-text-3 text-[12px]">
                {t('cart.perUnit', { price: formatMoney(item.salePrice, { currency: false }) })}
                {item.marketPrice !== null && item.marketPrice > item.salePrice ? (
                  <s className="ml-1">{formatMoney(item.marketPrice, { currency: false })}</s>
                ) : null}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex gap-1 md:hidden">
          <button
            type="button"
            onClick={() => actions.moveToFavorites(item.variantId)}
            className={buttonClasses({
              variant: 'ghost',
              size: 'sm',
              className: 'text-text-2 px-2',
            })}
          >
            {t('cart.toFavorites')}
          </button>
          <button
            type="button"
            onClick={() => actions.remove(item.variantId)}
            className={buttonClasses({
              variant: 'ghost',
              size: 'sm',
              className: 'text-on-error-muted px-2',
            })}
          >
            {t('cart.remove')}
          </button>
        </div>
      </div>
    </li>
  );
}

function CartSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-9 w-40" />
      <div className="flex flex-wrap gap-6">
        <Skeleton className="rounded-page h-[320px] min-w-0 flex-[1_1_600px]" />
        <Skeleton className="rounded-container h-[320px] flex-[0_1_380px]" />
      </div>
    </div>
  );
}
