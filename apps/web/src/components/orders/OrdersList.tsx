'use client';

import { listOrders, type OrderStatus, type OrderSummary } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Badge,
  Button,
  buttonClasses,
  cx,
  FOCUS_RING,
  HIT_AREA,
  Skeleton,
  StateCard,
} from '@zavoddan/ui';
import { formatDate, formatMoney } from '@zavoddan/utils';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { routes } from '@/lib/links';
import { OrderSteps } from './OrderSteps';
import { ORDER_BADGE, orderStep } from './status';
import { usePayOrder } from './usePayOrder';

/** To‘lanmagan karta buyurtmasi — «To‘lash» (POST /orders/{id}/pay). */
const payable = (o: OrderSummary) => o.status === 'created' && o.paymentMethod !== 'cash';

const FILTERS: {
  value: OrderStatus | undefined;
  key: 'orders.all' | 'orders.status.completed' | 'orders.status.cancelled';
}[] = [
  { value: undefined, key: 'orders.all' },
  { value: 'completed', key: 'orders.status.completed' },
  { value: 'cancelled', key: 'orders.status.cancelled' },
];

/** Buyurtmalarim (dizayn: «Shaxsiy kabinet» — faol buyurtma kartasi + tarix). */
export function OrdersList() {
  const { t, lang } = useI18n();
  const pay = usePayOrder();
  const { api } = useAuth();
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [page, setPage] = useState(1);
  const q = useQuery({
    queryKey: ['orders', { status, page }],
    queryFn: () => listOrders(api, { status, page, limit: 10 }),
    placeholderData: keepPreviousData,
  });

  if (q.isPending) return <Skeleton className="rounded-page h-64" />;
  if (q.isError) return <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />;

  const { items, total } = q.data;
  const active =
    status === undefined && page === 1
      ? items.find((o) => !['completed', 'cancelled'].includes(o.status))
      : undefined;

  if (total === 0 && status === undefined) {
    return (
      <StateCard
        icon="box"
        title={t('orders.empty')}
        description={t('orders.emptyText')}
        actions={
          <Link href={routes.catalog} className={buttonClasses()}>
            {t('cart.toCatalog')}
          </Link>
        }
      />
    );
  }

  return (
    <>
      {active ? (
        <section className="rounded-page bg-card flex flex-col gap-5 p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-[20px] font-extrabold">
              {t('orders.title', { number: `#${active.number}` })}
            </h2>
            <Badge color={ORDER_BADGE[active.status]}>{t(`orders.status.${active.status}`)}</Badge>
            <span className="text-text-2 text-[14px] md:ml-auto">
              {formatDate(active.createdAt, lang)} · {formatMoney(active.grandTotal, { lang })}
            </span>
          </div>
          <OrderSteps step={orderStep(active.shipments)} />
          <div className="border-border flex flex-wrap items-center gap-2.5 border-t pt-4">
            {active.savingsTotal > 0 ? (
              <Badge color="yellow">
                {t('cart.savingsShort', { sum: formatMoney(active.savingsTotal, { lang }) })}
              </Badge>
            ) : null}
            <Link
              href={`/orders/${active.id}`}
              className={buttonClasses({ variant: 'outline', size: 'sm', className: 'ml-auto' })}
            >
              {t('orders.details')}
            </Link>
            {payable(active) ? (
              <Button
                size="sm"
                loading={pay.isPending && pay.variables?.id === active.id}
                onClick={() => pay.mutate({ id: active.id })}
              >
                {t('orders.payNow')}
              </Button>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="rounded-page bg-card px-5 py-3 md:px-6">
        <div className="flex flex-wrap items-center gap-2 py-3">
          <h2 className="m-0 mr-auto text-[20px] font-extrabold">{t('orders.history')}</h2>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={cx(
                'inline-flex h-9 cursor-pointer items-center rounded-full border-0 px-3.5 text-[14px] font-semibold',
                status === f.value
                  ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                  : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
                HIT_AREA,
                FOCUS_RING,
              )}
            >
              {t(f.key)}
            </button>
          ))}
        </div>
        {items.length === 0 ? (
          <p className="border-border text-text-2 m-0 border-t py-6 text-center">
            {t('orders.empty')}
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {items.map((o) => (
              <li
                key={o.id}
                className="border-border flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3.5"
              >
                <div className="w-[120px]">
                  <div className="font-bold">#{o.number}</div>
                  <div className="text-text-2 text-[13px]">{formatDate(o.createdAt, lang)}</div>
                </div>
                <div className="text-text-2 min-w-[140px] flex-1 truncate text-[13px]">
                  {o.shipments.map((s) => s.factory).join(', ')}
                </div>
                <Badge color={ORDER_BADGE[o.status]}>{t(`orders.status.${o.status}`)}</Badge>
                <strong className="w-[120px] text-right">
                  {formatMoney(o.grandTotal, { lang })}
                </strong>
                <Link
                  href={`/orders/${o.id}`}
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  {t('orders.details')}
                </Link>
                {payable(o) ? (
                  <Button
                    size="sm"
                    loading={pay.isPending && pay.variables?.id === o.id}
                    onClick={() => pay.mutate({ id: o.id })}
                  >
                    {t('orders.payNow')}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {total > page * 10 || page > 1 ? (
          <div className="border-border flex justify-center gap-2 border-t py-3">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              {t('listing.prev')}
            </button>
            <button
              type="button"
              disabled={total <= page * 10}
              onClick={() => setPage((p) => p + 1)}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              {t('listing.next')}
            </button>
          </div>
        ) : null}
      </section>
    </>
  );
}
