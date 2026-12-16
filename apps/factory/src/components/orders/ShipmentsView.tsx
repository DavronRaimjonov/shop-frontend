'use client';

import {
  cancelFactoryShipment,
  factoryShipmentAction,
  listFactoryShipments,
  type FactoryShipment,
  type ShipmentStatus,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
  Badge,
  Button,
  cx,
  FOCUS_RING,
  Skeleton,
  StateCard,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { formatDate, formatMoney, formatPhone } from '@zavoddan/utils';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { BADGE, CANCELLABLE, isOverdue, NEXT, TABS } from './status';

const PAGE = 20;

/** Zavod buyurtmalari (dizayn: «Zavod: buyurtmalar»). */
export function ShipmentsView() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const [status, setStatus] = useState<ShipmentStatus>('new');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ['factory-shipments', { status, page }],
    queryFn: () => listFactoryShipments(api, { status, page, limit: PAGE }),
    placeholderData: keepPreviousData,
  });
  useReportProgress(q.isFetching && !q.isPending);

  const items = q.data?.items ?? [];
  const selected = items.find((s) => s.id === selectedId) ?? null;
  const overdue = items.filter((s) => isOverdue(s.readyDeadline, s.status)).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
          {t('fp.ordersTitle')}
        </h1>
        {overdue > 0 ? <Badge color="red">{t('fp.overdueCount', { n: overdue })}</Badge> : null}
      </div>

      <div
        role="tablist"
        className="-mx-3 flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 md:mx-0 md:inline-flex md:self-start md:rounded-full md:bg-[#E4E7E1] md:p-1 md:px-1"
      >
        {TABS.map((tab) => (
          <button
            key={tab.status}
            role="tab"
            aria-selected={status === tab.status}
            onClick={() => {
              setStatus(tab.status);
              setPage(1);
              setSelectedId(null);
            }}
            className={cx(
              'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 text-[14px] font-semibold whitespace-nowrap',
              status === tab.status
                ? 'bg-card text-text-1 shadow-low'
                : 'text-text-2 bg-transparent',
              FOCUS_RING,
            )}
          >
            {t(tab.label)}
            {status === tab.status && q.data ? (
              <span className="text-text-3">· {q.data.total}</span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <section
          className={cx(
            'rounded-container bg-card min-w-0 flex-[1_1_560px] overflow-x-auto px-2 py-2 md:px-4',
            selected && 'hidden md:block',
          )}
        >
          {q.isPending ? (
            <Skeleton className="h-60" />
          ) : q.isError ? (
            <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />
          ) : items.length === 0 ? (
            <p className="text-text-2 m-0 py-10 text-center">{t('fp.noShipments')}</p>
          ) : (
            <table className="w-full min-w-[560px] border-collapse text-[14px]">
              <thead>
                <tr className="text-text-3 text-left text-[12px]">
                  <th className="border-border border-b px-3 py-2.5 font-bold">
                    {t('fp.colOrder')}
                  </th>
                  <th className="border-border border-b px-3 py-2.5 font-bold">
                    {t('fp.colItems')}
                  </th>
                  <th className="border-border border-b px-3 py-2.5 text-right font-bold">
                    {t('fp.colFactoryTotal')}
                  </th>
                  <th className="border-border border-b px-3 py-2.5 font-bold">
                    {t('fp.colDeadline')}
                  </th>
                  <th className="border-border border-b px-3 py-2.5 font-bold">
                    {t('fp.colStatus')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => {
                  const late = isOverdue(s.readyDeadline, s.status);
                  const on = s.id === selectedId;
                  return (
                    <tr
                      key={s.id}
                      className={cx(
                        'border-border border-b last:border-b-0',
                        on && 'bg-accent-muted',
                      )}
                    >
                      <td className="px-3 py-3 font-bold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedId(s.id)}
                          aria-pressed={on}
                          className={cx(
                            'text-accent cursor-pointer border-0 bg-transparent p-0 font-bold underline-offset-2 hover:underline',
                            FOCUS_RING,
                          )}
                        >
                          #{s.number}
                        </button>
                      </td>
                      <td className="max-w-[260px] truncate px-3 py-3">
                        {s.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                      </td>
                      <td className="px-3 py-3 text-right font-bold whitespace-nowrap tabular-nums">
                        {formatMoney(s.totals.factoryTotal, { currency: false })}
                      </td>
                      <td
                        className={cx(
                          'px-3 py-3 whitespace-nowrap',
                          late && 'text-on-error-muted font-semibold',
                        )}
                      >
                        {s.readyDeadline ? formatDate(s.readyDeadline, lang, 'datetime') : '—'}
                      </td>
                      <td className="px-3 py-3">
                        <Badge color={late ? 'red' : BADGE[s.status]}>
                          {t(`orders.shipmentStatus.${s.status}`)}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {q.data && q.data.total > PAGE ? (
            <div className="border-border flex justify-center gap-2 border-t py-3">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {t('listing.prev')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page * PAGE >= q.data.total}
                onClick={() => setPage((p) => p + 1)}
              >
                {t('listing.next')}
              </Button>
            </div>
          ) : null}
        </section>

        <aside
          className={cx(
            'min-w-[300px] flex-[1_1_100%] md:flex-[0_1_380px]',
            !selected && 'hidden md:block',
          )}
        >
          {selected ? (
            <ShipmentDetail
              key={selected.id}
              shipment={selected}
              onBack={() => setSelectedId(null)}
              onChanged={(s) => {
                // Holat o‘zgardi — o‘sha tabga o‘tib, tanlovni saqlaymiz.
                setStatus(s.status);
                setPage(1);
                setSelectedId(s.id);
              }}
            />
          ) : (
            <div className="rounded-container bg-card text-text-2 p-6 text-center text-[14px]">
              {t('fp.pickShipment')}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function ShipmentDetail({
  shipment: s,
  onBack,
  onChanged,
}: {
  shipment: FactoryShipment;
  onBack: () => void;
  onChanged: (s: FactoryShipment) => void;
}) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);
  const late = isOverdue(s.readyDeadline, s.status);
  const next = NEXT[s.status];

  const done = (updated: FactoryShipment) => {
    void queryClient.invalidateQueries({ queryKey: ['factory-shipments'] });
    toast({ message: t('fp.done'), tone: 'success' });
    onChanged(updated);
  };

  const act = useMutation({
    mutationFn: () => factoryShipmentAction(api, s.id, next!.action),
    onSuccess: done,
  });
  const cancel = useMutation({
    mutationFn: () => cancelFactoryShipment(api, s.id, reason.trim()),
    onSuccess: done,
  });
  useReportProgress(act.isPending || cancel.isPending);
  const error = act.error ?? cancel.error;

  const address = s.buyer.address
    ? ['region', 'district', 'street', 'house', 'apartment', 'landmark']
        .map((k) => s.buyer.address?.[k])
        .filter((v): v is string => typeof v === 'string' && v.length > 0)
        .join(', ')
    : null;

  return (
    <section className="rounded-container bg-card shadow-med flex flex-col gap-3.5 p-5 md:p-[22px]">
      <button
        type="button"
        onClick={onBack}
        className={cx(
          'text-accent cursor-pointer self-start border-0 bg-transparent p-0 text-[14px] font-semibold md:hidden',
          FOCUS_RING,
        )}
      >
        ‹ {t('fp.back')}
      </button>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-[20px] font-extrabold">#{s.number}</h2>
        <Badge color={late ? 'red' : BADGE[s.status]}>
          {t(`orders.shipmentStatus.${s.status}`)}
        </Badge>
        <span className="text-text-2 ml-auto text-[13px]">
          {formatDate(s.createdAt, lang, 'datetime')}
        </span>
      </div>
      {s.readyDeadline && (s.status === 'new' || s.status === 'accepted') ? (
        <div
          className={cx(
            'rounded-container px-3.5 py-3 text-[14px] font-semibold',
            late ? 'bg-error-muted text-on-error-muted' : 'bg-warning-muted text-on-warning-muted',
          )}
        >
          {late
            ? t('fp.overdue', { time: formatDate(s.readyDeadline, lang, 'datetime') })
            : t('fp.deadline', { time: formatDate(s.readyDeadline, lang, 'datetime') })}
        </div>
      ) : null}
      {s.cancelReason ? (
        <Alert tone="info">{t('orders.cancelReasonShown', { reason: s.cancelReason })}</Alert>
      ) : null}

      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {s.items.map((i) => (
          <li key={i.id} className="flex items-center gap-3 text-[14px]">
            <span className="min-w-0 flex-1">
              <strong className="block">{i.name}</strong>
              {i.factoryPrice !== undefined ? (
                <span className="text-text-2 text-[13px]">
                  {formatMoney(i.factoryPrice, { currency: false })} × {i.qty}
                </span>
              ) : null}
            </span>
            <strong>× {i.qty}</strong>
          </li>
        ))}
      </ul>
      <div className="bg-border h-px" />
      <div className="flex justify-between">
        <span className="text-text-2">{t('fp.factoryTotal')}</span>
        <strong className="text-[18px]">{formatMoney(s.totals.factoryTotal, { lang })}</strong>
      </div>

      <div className="rounded-element bg-surface flex flex-col gap-1 p-3 text-[14px]">
        <strong className="text-text-2 text-[13px]">{t('fp.buyer')}</strong>
        <span>{s.buyer.name ?? '—'}</span>
        {s.buyer.phone ? (
          <a href={`tel:${s.buyer.phone}`} className="text-accent font-semibold">
            {formatPhone(s.buyer.phone)}
          </a>
        ) : null}
        {address ? <span className="text-text-2">{address}</span> : null}
        {!s.buyer.phone && s.status === 'new' ? (
          <span className="text-text-2 text-[13px]">{t('fp.buyerHidden')}</span>
        ) : null}
        {s.comment ? (
          <span className="text-text-2 text-[13px]">
            {t('orders.comment')}: {s.comment}
          </span>
        ) : null}
      </div>
      {s.paymentMethod === 'cash' && s.status !== 'delivered' && s.status !== 'cancelled' ? (
        <p className="text-text-2 m-0 text-[13px]">{t('fp.cashNote')}</p>
      ) : null}

      {error ? <Alert>{errorText(error, t)}</Alert> : null}

      {cancelling ? (
        <div className="flex flex-col gap-2.5">
          <label className="text-text-2 flex flex-col gap-1.5 text-[13px] font-bold">
            {t('fp.cancelReason')}
            <textarea
              value={reason}
              maxLength={500}
              onChange={(e) => setReason(e.target.value)}
              aria-invalid={reasonError ? true : undefined}
              className="rounded-element bg-card text-text-1 min-h-16 resize-y border-0 px-3 py-2.5 text-[15px] font-normal shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]"
            />
          </label>
          {reasonError ? (
            <span role="alert" className="text-on-error-muted text-[13px] font-semibold">
              {reasonError}
            </span>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="text-on-error-muted"
              loading={cancel.isPending}
              onClick={() => {
                if (!reason.trim()) return setReasonError(t('fp.cancelReasonRequired'));
                setReasonError(null);
                cancel.mutate();
              }}
            >
              {t('fp.cancelConfirm')}
            </Button>
            <Button variant="ghost" onClick={() => setCancelling(false)}>
              {t('orders.cancelKeep')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {next ? (
            <Button size="lg" fullWidth loading={act.isPending} onClick={() => act.mutate()}>
              {t(next.label)}
            </Button>
          ) : null}
          {CANCELLABLE.includes(s.status) ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-on-error-muted self-start"
              onClick={() => setCancelling(true)}
            >
              {t('fp.actCancel')}
            </Button>
          ) : null}
        </div>
      )}
    </section>
  );
}
