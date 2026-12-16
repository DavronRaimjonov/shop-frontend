'use client';

import {
  cancelAdminOrder,
  getAdminOrder,
  getAdminOrderCounts,
  listAdminOrders,
  updateAdminShipment,
  type AdminOrder,
  type OrderStatus,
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
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  PageHeader,
  Pager,
  RowButton,
  SearchBox,
  TabBar,
  TD,
  TEXTAREA,
  TH,
} from '@/components/kit/kit';
import { SoonBadge } from '@/components/kit/soon';
import { maskPhone } from '@/lib/money';
import {
  ORDER_BADGE,
  ORDER_TABS,
  type OrderTab,
  PAYMENT_LABEL,
  SHIPMENT_BADGE,
  SHIPMENT_NEXT,
} from './status';

const LIMIT = 20;

/**
 * Dizayn: «Admin: buyurtmalar». Jadvaldagi «Xaridor» va «Ustama» ustunlari ro‘yxat javobida yo‘q
 * (faqat buyurtma tafsilotida) — ular o‘ng panelda ko‘rsatiladi. «Kechikmoqda», «Qaytarish» tablari
 * va eksport uchun endpoint yo‘q.
 */
export function OrdersView() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const params = useSearchParams();
  const initialStatus = params.get('status') as OrderTab | null;
  const [status, setStatus] = useState<OrderTab>(
    initialStatus && ORDER_TABS.includes(initialStatus) ? initialStatus : 'all',
  );
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(params.get('id'));

  const list = useQuery({
    queryKey: ['admin-orders', { status, page, q }],
    queryFn: () =>
      listAdminOrders(api, {
        status: status === 'all' || status === 'overdue' ? undefined : status,
        overdue: status === 'overdue' ? true : undefined,
        q: q || undefined,
        page,
        limit: LIMIT,
      }),
    placeholderData: keepPreviousData,
  });
  // Tab sonlari — ro‘yxat bilan bir xil q (kalit 'admin-orders' bilan boshlanadi: o‘zgarishlardan keyin yangilanadi).
  const counts = useQuery({
    queryKey: ['admin-orders', 'counts', { q }],
    queryFn: () => getAdminOrderCounts(api, { q: q || undefined }),
    placeholderData: keepPreviousData,
  });
  useReportProgress(list.isFetching && !list.isPending);
  const items = list.data?.items ?? [];

  return (
    <>
      <PageHeader title={t('ad.ordersTitle')}>
        <SearchBox
          placeholder={t('ad.ordersSearch')}
          onSearch={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
        <Button
          variant="outline"
          size="sm"
          disabled
          title={t('ad.soonText')}
          className="hidden md:inline-flex"
        >
          {t('ad.export')}
        </Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <TabBar
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          tabs={ORDER_TABS.map((s) => ({
            value: s,
            label: (
              <>
                {s === 'all'
                  ? t('ad.tabAll')
                  : s === 'overdue'
                    ? t('ad.tabOverdue')
                    : t(`orders.status.${s}`)}
                {counts.data ? (
                  s === 'overdue' && counts.data.overdue > 0 ? (
                    <Badge color="red">{counts.data.overdue}</Badge>
                  ) : (
                    <span className="text-text-3">· {counts.data[s]}</span>
                  )
                ) : null}
              </>
            ),
          }))}
        />
        {/* Dizayndagi «Qaytarish» tabi — qaytarishlar endpointi hali yo‘q */}
        <span
          aria-disabled="true"
          title={t('ad.soonText')}
          className="text-text-3 inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold"
        >
          {t('ad.tabReturns')} <SoonBadge />
        </span>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <section
          className={cx(
            'rounded-container bg-card min-w-0 flex-[1_1_560px] overflow-x-auto px-2 py-2 md:px-4',
            selectedId && 'hidden md:block',
          )}
        >
          {list.isPending ? (
            <Skeleton className="h-72" />
          ) : list.isError ? (
            <StateCard icon="alert" tone="error" title={errorText(list.error, t)} />
          ) : items.length === 0 ? (
            <p className="text-text-2 m-0 py-10 text-center">{t('ad.noOrders')}</p>
          ) : (
            <>
              {/* Telefon: kartochkalar (dizayn: MAdminOrders) */}
              <ul className="m-0 flex list-none flex-col gap-2 p-0 md:hidden">
                {items.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(o.id)}
                      className={cx(
                        'rounded-element bg-surface flex w-full cursor-pointer flex-col gap-1 border-0 px-3.5 py-2.5 text-left',
                        FOCUS_RING,
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <strong>#{o.number}</strong>
                        <span className="text-text-2 text-[12px]">
                          {formatDate(o.createdAt, lang, 'datetime')}
                        </span>
                        <Badge color={ORDER_BADGE[o.status]} className="ml-auto">
                          {t(`orders.status.${o.status}`)}
                        </Badge>
                      </span>
                      <span className="flex items-baseline gap-2 text-[13px]">
                        <span className="text-text-2 min-w-0 flex-1 truncate">
                          {o.shipments.map((s) => s.factory).join(', ')} ·{' '}
                          {t(PAYMENT_LABEL[o.paymentMethod])}
                        </span>
                        <strong className="text-[15px] tabular-nums">
                          {formatMoney(o.grandTotal, { currency: false })}
                        </strong>
                      </span>
                      <span className="flex items-center gap-2 text-[12px]">
                        <span className="text-on-accent-muted">
                          {t('ad.colMarkupShort')} {formatMoney(o.markupTotal, { currency: false })}
                        </span>
                        {o.buyer.name || o.buyer.phone ? (
                          <span className="text-text-2 min-w-0 truncate">
                            · {o.buyer.name || maskPhone(o.buyer.phone)}
                          </span>
                        ) : null}
                        {o.overdue ? (
                          <Badge color="red" className="ml-auto">
                            {t('ad.tabOverdue')}
                          </Badge>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <table className="hidden w-full min-w-[720px] border-collapse text-[14px] md:table">
                <thead>
                  <tr>
                    <th className={TH}>{t('ad.colNumber')}</th>
                    <th className={TH}>{t('ad.colTime')}</th>
                    <th className={TH}>{t('ad.colBuyer')}</th>
                    <th className={TH}>{t('ad.colFactories')}</th>
                    <th className={cx(TH, 'text-right')}>{t('ad.colSum')}</th>
                    <th className={cx(TH, 'text-right')}>{t('ad.colMarkupShort')}</th>
                    <th className={TH}>{t('ad.colPayment')}</th>
                    <th className={TH}>{t('ad.colStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => (
                    <tr
                      key={o.id}
                      className={cx(
                        'border-border border-b last:border-b-0',
                        o.id === selectedId && 'bg-accent-muted',
                      )}
                    >
                      <td className={cx(TD, 'whitespace-nowrap')}>
                        <RowButton on={o.id === selectedId} onClick={() => setSelectedId(o.id)}>
                          #{o.number}
                        </RowButton>
                      </td>
                      <td className={cx(TD, 'text-text-2 whitespace-nowrap')}>
                        {formatDate(o.createdAt, lang, 'datetime')}
                      </td>
                      <td className={cx(TD, 'whitespace-nowrap')}>
                        <span className="block">{o.buyer.name || '—'}</span>
                        <span className="text-text-2 text-[12px]">
                          {o.buyer.phone ? maskPhone(o.buyer.phone) : ''}
                        </span>
                      </td>
                      <td className={cx(TD, 'max-w-[240px] truncate')}>
                        {o.shipments.map((s) => s.factory).join(', ')}
                      </td>
                      <td className={cx(TD, 'text-right font-bold whitespace-nowrap tabular-nums')}>
                        {formatMoney(o.grandTotal, { currency: false })}
                      </td>
                      <td
                        className={cx(
                          TD,
                          'text-on-accent-muted text-right whitespace-nowrap tabular-nums',
                        )}
                      >
                        {formatMoney(o.markupTotal, { currency: false })}
                      </td>
                      <td className={cx(TD, 'whitespace-nowrap')}>
                        {t(PAYMENT_LABEL[o.paymentMethod])}
                      </td>
                      <td className={TD}>
                        <span className="flex flex-wrap gap-1">
                          <Badge color={ORDER_BADGE[o.status]}>
                            {t(`orders.status.${o.status}`)}
                          </Badge>
                          {o.overdue ? <Badge color="red">{t('ad.tabOverdue')}</Badge> : null}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {list.data ? (
            <Pager page={page} total={list.data.total} limit={LIMIT} onPage={setPage} />
          ) : null}
        </section>

        <aside
          className={cx(
            'min-w-[300px] flex-[1_1_100%] md:flex-[0_1_400px]',
            !selectedId && 'hidden md:block',
          )}
        >
          {selectedId ? (
            <OrderPanel key={selectedId} id={selectedId} onBack={() => setSelectedId(null)} />
          ) : (
            <div className="rounded-container bg-card text-text-2 p-6 text-center text-[14px]">
              {t('ad.pickOrder')}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function OrderPanel({ id, onBack }: { id: string; onBack: () => void }) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const q = useQuery({ queryKey: ['admin-order', id], queryFn: () => getAdminOrder(api, id) });
  useReportProgress(q.isFetching && !q.isPending);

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
        ‹ {t('ad.back')}
      </button>
      {q.isPending ? (
        <Skeleton className="h-80" />
      ) : q.isError ? (
        <Alert>{errorText(q.error, t)}</Alert>
      ) : (
        <OrderDetail order={q.data} lang={lang} />
      )}
    </section>
  );
}

const PAY_STATUS = { pending: 1, paid: 1, refunded: 1, partially_refunded: 1, failed: 1 };
type PayStatus = keyof typeof PAY_STATUS;
const ACTOR = { buyer: 1, factory: 1, admin: 1, system: 1 };
type Actor = keyof typeof ACTOR;
const ORDER_ST = new Set<string>(ORDER_TABS);
const SHIP_ST = new Set<string>(Object.keys(SHIPMENT_NEXT));

function OrderDetail({ order: o, lang }: { order: AdminOrder; lang: 'uz' | 'ru' }) {
  const { t } = useI18n();
  // Tarixdagi holat kodlari: buyurtma yoki yuk holati sifatida tarjima.
  const statusText = (entity: string, v: string) =>
    entity === 'order'
      ? ORDER_ST.has(v) && v !== 'all'
        ? t(`orders.status.${v as OrderStatus}`)
        : v
      : SHIP_ST.has(v)
        ? t(`orders.shipmentStatus.${v as ShipmentStatus}`)
        : v;
  const address = o.address
    ? [o.address.region, o.address.district, o.address.street, o.address.house, o.address.apartment]
        .filter(Boolean)
        .join(', ')
    : null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-[20px] font-extrabold">#{o.number}</h2>
        <Badge color={ORDER_BADGE[o.status]}>{t(`orders.status.${o.status}`)}</Badge>
        <span className="text-text-2 ml-auto text-[13px]">
          {formatDate(o.createdAt, lang, 'datetime')}
        </span>
      </div>

      <div className="rounded-element bg-surface flex flex-col gap-1 p-3 text-[14px]">
        <strong className="text-text-2 text-[13px]">{t('ad.buyer')}</strong>
        <span>{o.buyer.name || '—'}</span>
        {o.buyer.phone ? (
          <a href={`tel:${o.buyer.phone}`} className="text-accent font-semibold">
            {formatPhone(o.buyer.phone)}
          </a>
        ) : null}
        {o.address?.recipientName ? (
          <span className="text-text-2">
            {t('ad.recipient')}: {o.address.recipientName}
            {o.address.recipientPhone ? `, ${formatPhone(o.address.recipientPhone)}` : ''}
          </span>
        ) : null}
        {address ? <span className="text-text-2">{address}</span> : null}
        {o.comment ? (
          <span className="text-text-2 text-[13px]">
            {t('orders.comment')}: {o.comment}
          </span>
        ) : null}
      </div>

      <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-[14px]">
        <dt className="text-text-2">{t('ad.colPayment')}</dt>
        <dd className="m-0 font-semibold">
          {t(PAYMENT_LABEL[o.paymentMethod])} ·{' '}
          {o.paymentStatus in PAY_STATUS
            ? t(`ad.paymentStatus.${o.paymentStatus as PayStatus}`)
            : o.paymentStatus}
        </dd>
        <dt className="text-text-2">{t('orders.items')}</dt>
        <dd className="m-0 tabular-nums">{formatMoney(o.totals.itemsTotal, { lang })}</dd>
        <dt className="text-text-2">{t('orders.delivery')}</dt>
        <dd className="m-0 tabular-nums">{formatMoney(o.totals.deliveryTotal, { lang })}</dd>
        <dt className="font-bold">{t('ad.grandTotal')}</dt>
        <dd className="m-0 text-[17px] font-extrabold tabular-nums">
          {formatMoney(o.totals.grandTotal, { lang })}
        </dd>
      </dl>
      {o.cancelReason ? (
        <Alert tone="info">{t('orders.cancelReasonShown', { reason: o.cancelReason })}</Alert>
      ) : null}

      {o.shipments.map((s) => (
        <ShipmentCard key={s.id} orderId={o.id} shipment={s} lang={lang} />
      ))}

      {o.canCancel ? <CancelOrder orderId={o.id} /> : null}

      {o.history.length > 0 ? (
        <details className="text-[14px]">
          <summary className="cursor-pointer font-bold">{t('ad.history')}</summary>
          <ol className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
            {o.history.map((h, i) => (
              <li key={i} className="border-border border-l-2 pl-3">
                <span className="text-text-2 text-[12px]">
                  {formatDate(h.at, lang, 'datetime')} ·{' '}
                  {h.entity === 'order' ? `#${o.number}` : h.entity} ·{' '}
                  {h.by in ACTOR ? t(`ad.actor.${h.by as Actor}`) : h.by}
                </span>
                <span className="block">
                  {h.from ? `${statusText(h.entity, h.from)} → ` : ''}
                  <strong>{statusText(h.entity, h.to)}</strong>
                </span>
                {h.note ? <span className="text-text-2 block">{h.note}</span> : null}
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </>
  );
}

type AdminShipmentView = AdminOrder['shipments'][number];

function ShipmentCard({
  orderId,
  shipment: s,
  lang,
}: {
  orderId: string;
  shipment: AdminShipmentView;
  lang: 'uz' | 'ru';
}) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [cancelling, setCancelling] = useState(false);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const next = SHIPMENT_NEXT[s.status];

  const move = useMutation({
    mutationFn: (body: { status: ShipmentStatus; note?: string }) =>
      updateAdminShipment(api, s.id, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-order', orderId] });
      void qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast({ message: t('ad.statusChanged'), tone: 'success' });
      setCancelling(false);
    },
  });
  useReportProgress(move.isPending);

  return (
    <div className="border-border flex flex-col gap-2.5 rounded-[14px] border p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <strong>{t('ad.shipment', { number: s.number })}</strong>
        <Badge color={SHIPMENT_BADGE[s.status]}>{t(`orders.shipmentStatus.${s.status}`)}</Badge>
      </div>
      <span className="text-text-2 text-[13px]">{s.factory.name}</span>
      {s.readyDeadline && (s.status === 'new' || s.status === 'accepted') ? (
        <span className="text-on-warning-muted text-[13px] font-semibold">
          {t('ad.readyBy', { time: formatDate(s.readyDeadline, lang, 'datetime') })}
        </span>
      ) : null}
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[14px]">
        {s.items.map((i) => (
          <li key={i.id} className="flex gap-2">
            <span className="min-w-0 flex-1">
              {i.name} <span className="text-text-2">× {i.qty}</span>
              {i.factoryPrice !== undefined ? (
                <span className="text-text-3 block text-[12px]">
                  {t('ad.factoryTotal')}: {formatMoney(i.factoryPrice, { currency: false })} ·{' '}
                  {t('ad.colSalePrice')}: {formatMoney(i.salePrice, { currency: false })}
                </span>
              ) : null}
            </span>
            <span className="tabular-nums">{formatMoney(i.lineTotal, { currency: false })}</span>
          </li>
        ))}
      </ul>
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-[13px]">
        <dt className="text-text-2">{t('ad.factoryTotal')}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatMoney(s.factoryTotal, { lang })}</dd>
        <dt className="text-text-2">{t('ad.markupTotal')}</dt>
        <dd className="text-on-accent-muted m-0 font-semibold tabular-nums">
          {formatMoney(s.markupTotal, { lang })}
        </dd>
      </dl>
      {s.cancelReason ? (
        <span className="text-text-2 text-[13px]">
          {t('orders.cancelReasonShown', { reason: s.cancelReason })}
        </span>
      ) : null}
      {move.error ? <Alert>{errorText(move.error, t)}</Alert> : null}

      {cancelling ? (
        <div className="flex flex-col gap-2">
          <label className="text-text-2 flex flex-col gap-1.5 text-[13px] font-bold">
            {t('ad.note')}
            <textarea
              value={note}
              maxLength={500}
              onChange={(e) => setNote(e.target.value)}
              aria-invalid={noteError ? true : undefined}
              className={cx(TEXTAREA, 'min-h-16 font-normal')}
            />
          </label>
          {noteError ? (
            <span role="alert" className="text-on-error-muted text-[13px] font-semibold">
              {noteError}
            </span>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-on-error-muted"
              loading={move.isPending}
              onClick={() => {
                if (!note.trim()) return setNoteError(t('ad.noteRequired'));
                setNoteError(null);
                move.mutate({ status: 'cancelled', note: note.trim() });
              }}
            >
              {t('ad.cancelShipment')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setCancelling(false)}>
              {t('ad.keep')}
            </Button>
          </div>
        </div>
      ) : next.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {next
            .filter((n) => n !== 'cancelled')
            .map((n) => (
              <Button
                key={n}
                size="sm"
                variant="secondary"
                loading={move.isPending && move.variables?.status === n}
                onClick={() => move.mutate({ status: n })}
              >
                {t('ad.moveTo', { status: t(`orders.shipmentStatus.${n}`) })}
              </Button>
            ))}
          {next.includes('cancelled') ? (
            <Button
              size="sm"
              variant="ghost"
              className="text-on-error-muted"
              onClick={() => setCancelling(true)}
            >
              {t('ad.cancelShipment')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CancelOrder({ orderId }: { orderId: string }) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () => cancelAdminOrder(api, orderId, reason.trim()),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-order', orderId] });
      void qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast({ message: t('ad.orderCancelled'), tone: 'success' });
      setOpen(false);
    },
  });
  useReportProgress(m.isPending);

  if (!open) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="text-on-error-muted self-start"
        onClick={() => setOpen(true)}
      >
        {t('ad.cancelOrder')}
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <label className="text-text-2 flex flex-col gap-1.5 text-[13px] font-bold">
        {t('ad.reason')}
        <textarea
          value={reason}
          maxLength={500}
          onChange={(e) => setReason(e.target.value)}
          aria-invalid={err ? true : undefined}
          className={cx(TEXTAREA, 'min-h-16 font-normal')}
        />
      </label>
      {err ? (
        <span role="alert" className="text-on-error-muted text-[13px] font-semibold">
          {err}
        </span>
      ) : null}
      {m.error ? <Alert>{errorText(m.error, t)}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="text-on-error-muted"
          loading={m.isPending}
          onClick={() => {
            if (!reason.trim()) return setErr(t('ad.reasonRequired'));
            setErr(null);
            m.mutate();
          }}
        >
          {t('ad.cancelOrderConfirm')}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {t('ad.keep')}
        </Button>
      </div>
    </div>
  );
}
