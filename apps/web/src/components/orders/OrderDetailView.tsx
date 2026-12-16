'use client';

import { cancelOrder } from '@zavoddan/api';
import { RequireAuth, useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Badge, Button, cx, FOCUS_RING, Skeleton, StateCard, useToast } from '@zavoddan/ui';
import { formatDate, formatMoney, formatPhone } from '@zavoddan/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { addressLine } from '@/lib/regions';
import { routes } from '@/lib/links';
import { OrderSteps } from './OrderSteps';
import { PaymentPanel } from './PaymentPanel';
import { ORDER_BADGE, orderStep, SHIPMENT_BADGE } from './status';
import { useOrder } from './useOrder';

export function OrderDetailPage({ id }: { id: string }) {
  return (
    <RequireAuth fallback={<Skeleton className="rounded-page h-96" />}>
      <OrderDetailView id={id} />
    </RequireAuth>
  );
}

/** Buyurtma kuzatuvi (dizayn: «Buyurtma kuzatuvi»). */
function OrderDetailView({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  // Provayderdan qaytilganda to‘lov natijasini 2 daqiqagacha kutamiz (5.6.1).
  const [pollUntil] = useState(() => Date.now() + 2 * 60_000);
  const { data: o, isPending, error } = useOrder(id, pollUntil);
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const money = (n: number) => formatMoney(n, { lang });

  const cancel = useMutation({
    mutationFn: () => cancelOrder(api, id, reason.trim() || undefined),
    onSuccess: (order) => {
      if (order && 'id' in order) queryClient.setQueryData(['order', id], order);
      else void queryClient.invalidateQueries({ queryKey: ['order', id] });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      setConfirming(false);
      toast({ message: t('orders.cancelled'), tone: 'success' });
    },
  });

  if (isPending) return <Skeleton className="rounded-page h-96" />;
  if (!o)
    return <StateCard icon="alert" tone="error" title={errorText(error, t)} headingLevel={1} />;

  const itemsCount = o.shipments.reduce((n, s) => n + s.items.length, 0);
  const a = o.address ?? {};

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t('account.title'), href: routes.account },
          { label: t('orders.myOrders'), href: routes.account },
          { label: `#${o.number}` },
        ]}
      />
      <section className="rounded-page bg-card flex flex-col gap-5 p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
            {t('orders.title', { number: `#${o.number}` })}
          </h1>
          <Badge color={ORDER_BADGE[o.status]}>{t(`orders.status.${o.status}`)}</Badge>
          <span className="text-text-2 w-full text-[14px] md:ml-auto md:w-auto">
            {formatDate(o.createdAt, lang, 'datetime')} ·{' '}
            {t('orders.itemsCount', { n: itemsCount })} ·{' '}
            {t('orders.fromFactories', { n: o.shipments.length })}
          </span>
        </div>
        {o.status !== 'cancelled' ? <OrderSteps step={orderStep(o.shipments)} /> : null}
        <PaymentPanel order={o} pollUntil={pollUntil} />
        {o.cancelReason ? (
          <Alert tone="info">{t('orders.cancelReasonShown', { reason: o.cancelReason })}</Alert>
        ) : null}
      </section>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_600px] flex-col gap-4">
          {o.shipments.map((s) => (
            <section key={s.id} className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-[17px] font-extrabold">
                  {t('orders.shipment', { number: s.number })} ·{' '}
                  <Link
                    href={routes.factory(s.factory.slug)}
                    className={cx('hover:underline', FOCUS_RING)}
                  >
                    {s.factory.name}
                  </Link>
                </h2>
                <Badge color={SHIPMENT_BADGE[s.status]} className="ml-auto">
                  {t(`orders.shipmentStatus.${s.status}`)}
                </Badge>
              </div>
              <ul className="m-0 list-none p-0">
                {s.items.map((i) => (
                  <li
                    key={i.id}
                    className="border-border flex justify-between gap-3 border-t py-2.5 text-[14px]"
                  >
                    <span>
                      {i.name} <span className="text-text-2">× {i.qty}</span>
                    </span>
                    <strong>{formatMoney(i.lineTotal, { currency: false })}</strong>
                  </li>
                ))}
              </ul>
              {s.cancelReason ? (
                <p className="text-on-error-muted m-0 text-[13px]">
                  {t('orders.cancelReasonShown', { reason: s.cancelReason })}
                </p>
              ) : null}
            </section>
          ))}

          {o.history.length > 0 ? (
            <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
              <h2 className="m-0 text-[17px] font-extrabold">{t('orders.timeline')}</h2>
              <ol className="m-0 flex list-none flex-col gap-2 p-0 text-[14px]">
                {[...o.history].reverse().map((h, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      className="bg-accent mt-1.5 size-2 shrink-0 rounded-full"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>{h.entity === 'order' ? '' : `${h.entity} · `}</strong>
                      {statusLabel(t, h.entity === 'order', h.to)}
                      <span className="text-text-2"> · {formatDate(h.at, lang, 'datetime')}</span>
                      {h.note ? <span className="text-text-2 block">{h.note}</span> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>

        <aside className="flex min-w-[280px] flex-[1_1_100%] flex-col gap-3 md:flex-[0_1_360px]">
          <Card title={t('orders.payment')}>
            <dl className="m-0 flex flex-col gap-2 text-[14px]">
              <Row label={t('orders.items')} value={money(o.totals.marketTotal)} />
              {o.totals.savingsTotal > 0 ? (
                <Row
                  label={t('orders.factoryDiff')}
                  value={
                    <span className="text-on-error-muted font-semibold">
                      −{money(o.totals.savingsTotal)}
                    </span>
                  }
                />
              ) : null}
              <Row
                label={t('orders.delivery')}
                value={
                  o.totals.deliveryTotal > 0 ? money(o.totals.deliveryTotal) : t('orders.free')
                }
              />
            </dl>
            <div className="border-border flex items-baseline justify-between border-t pt-3">
              <strong>{t('orders.total')}</strong>
              <strong className="text-[22px] font-extrabold">{money(o.totals.grandTotal)}</strong>
            </div>
            <p className="text-text-2 m-0 text-[13px]">
              {t('orders.paidBy', {
                method:
                  o.paymentMethod === 'cash'
                    ? t('checkout.cash')
                    : t(`checkout.${o.paymentMethod}`),
              })}
              {o.payment ? (
                <span className="block">
                  {t('orders.payStatusLabel', {
                    status: t(`orders.paymentStatus.${o.payment.status}`),
                  })}
                </span>
              ) : null}
            </p>
          </Card>
          <Card title={t('orders.address')}>
            <p className="m-0 text-[14px]">
              {a.label ? <strong className="block">{a.label}</strong> : null}
              {addressLine(a)}
            </p>
            {a.recipientName ? (
              <p className="text-text-2 m-0 text-[13px]">
                {t('orders.recipient', {
                  name: a.recipientName,
                  phone: a.recipientPhone ? formatPhone(a.recipientPhone) : '',
                })}
              </p>
            ) : null}
            {o.comment ? (
              <p className="text-text-2 m-0 text-[13px]">
                {t('orders.comment')}: {o.comment}
              </p>
            ) : null}
          </Card>
          <div className="rounded-container bg-accent-muted text-on-accent-muted p-4 text-[13px]">
            {t('orders.returnsNote')}
          </div>
          {o.canCancel ? (
            <Card>
              {confirming ? (
                <div className="flex flex-col gap-3">
                  <label className="text-text-2 flex flex-col gap-1.5 text-[13px] font-bold">
                    {t('orders.cancelReason')}
                    <textarea
                      value={reason}
                      maxLength={500}
                      onChange={(e) => setReason(e.target.value)}
                      className="rounded-element bg-card text-text-1 min-h-16 resize-y border-0 px-3 py-2.5 text-[15px] font-normal shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]"
                    />
                  </label>
                  {cancel.error ? <Alert>{errorText(cancel.error, t)}</Alert> : null}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      className="text-on-error-muted"
                      loading={cancel.isPending}
                      onClick={() => cancel.mutate()}
                    >
                      {t('orders.cancelConfirm')}
                    </Button>
                    <Button variant="ghost" onClick={() => setConfirming(false)}>
                      {t('orders.cancelKeep')}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  className="text-on-error-muted self-start px-0 hover:bg-transparent"
                  onClick={() => setConfirming(true)}
                >
                  {t('orders.cancel')}
                </Button>
              )}
            </Card>
          ) : null}
        </aside>
      </div>
    </>
  );
}

function statusLabel(t: ReturnType<typeof useI18n>['t'], isOrder: boolean, to: string) {
  const orderKeys = [
    'created',
    'confirmed',
    'paid',
    'in_progress',
    'completed',
    'cancelled',
  ] as const;
  const shipKeys = ['new', 'accepted', 'ready', 'shipped', 'delivered', 'cancelled'] as const;
  if (isOrder && (orderKeys as readonly string[]).includes(to))
    return t(`orders.status.${to as (typeof orderKeys)[number]}`);
  if (!isOrder && (shipKeys as readonly string[]).includes(to))
    return t(`orders.shipmentStatus.${to as (typeof shipKeys)[number]}`);
  return to;
}

function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-container bg-card flex flex-col gap-3 p-5">
      {title ? <h2 className="m-0 text-[17px] font-extrabold">{title}</h2> : null}
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-text-2">{label}</dt>
      <dd className="m-0 text-right">{value}</dd>
    </div>
  );
}
