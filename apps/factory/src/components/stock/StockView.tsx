'use client';

import {
  getFactoryProduct,
  listFactoryProducts,
  listStockMovements,
  moveStock,
  type FactoryProduct,
  type FactoryVariant,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import {
  Alert,
  Badge,
  Button,
  cx,
  FOCUS_RING,
  HIT_AREA,
  Skeleton,
  StateCard,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { formatDate, formatMoney } from '@zavoddan/utils';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { PRODUCT_BADGE } from '@/components/products/status';

interface Row {
  product: FactoryProduct;
  variant: FactoryVariant;
  available: number;
  level: 'ok' | 'low' | 'out';
}

type Filter = 'all' | 'low' | 'out';
const FILTERS: { value: Filter; label: MessageKey }[] = [
  { value: 'all', label: 'fp.stockAll' },
  { value: 'low', label: 'fp.stockLow' },
  { value: 'out', label: 'fp.stockOut' },
];

/**
 * Qoldiqlar (dizayn: «Zavod: qoldiqlar»). Backendda umumiy jadval endpointi yo‘q —
 * mahsulotlar ro‘yxati + har birining tafsilotidan yig‘iladi (100 tagacha mahsulot).
 */
export function StockView() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');
  const [history, setHistory] = useState<Row | null>(null);

  const list = useQuery({
    queryKey: ['factory-products', { all: true }],
    queryFn: () => listFactoryProducts(api, { limit: 100 }),
  });
  const details = useQueries({
    queries: (list.data?.items ?? []).map((p) => ({
      queryKey: ['factory-product', p.id],
      queryFn: () => getFactoryProduct(api, p.id),
    })),
  });
  const loading = list.isPending || details.some((d) => d.isPending);

  const rows: Row[] = details
    .flatMap((d) =>
      d.data ? d.data.variants.map((variant) => ({ product: d.data, variant })) : [],
    )
    .map(({ product, variant }) => {
      // Maydon kelmasa ham NaN chiqmasin.
      const available = Math.max(
        0,
        (Number(variant.stockQty) || 0) - (Number(variant.reservedQty) || 0),
      );
      const level: Row['level'] =
        available === 0 ? 'out' : available <= variant.lowStockThreshold ? 'low' : 'ok';
      return { product, variant, available, level };
    });
  const low = rows.filter((r) => r.level === 'low').length;
  const out = rows.filter((r) => r.level === 'out').length;
  const shown = filter === 'all' ? rows : rows.filter((r) => r.level === filter);

  return (
    <>
      <div>
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
          {t('fp.stockTitle')}
        </h1>
        <p className="text-text-2 m-0 mt-1 text-[14px]">{t('fp.stockHint')}</p>
      </div>
      {out > 0 || low > 0 ? (
        <div className="flex flex-wrap gap-3">
          {out > 0 ? (
            <div className="rounded-container bg-error-muted text-on-error-muted flex-[1_1_240px] px-4 py-3 text-[14px] font-semibold">
              {t('fp.outCount', { n: out })}
            </div>
          ) : null}
          {low > 0 ? (
            <div className="rounded-container bg-warning-muted text-on-warning-muted flex-[1_1_240px] px-4 py-3 text-[14px] font-semibold">
              {t('fp.lowCount', { n: low })}
            </div>
          ) : null}
        </div>
      ) : null}

      <div role="tablist" className="inline-flex gap-1 self-start rounded-full bg-[#E4E7E1] p-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cx(
              'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 text-[14px] font-semibold',
              filter === f.value ? 'bg-card text-text-1 shadow-low' : 'text-text-2 bg-transparent',
              FOCUS_RING,
            )}
          >
            {t(f.label)}
            {f.value === 'low' && low > 0 ? <Badge color="yellow">{low}</Badge> : null}
            {f.value === 'out' && out > 0 ? <Badge color="red">{out}</Badge> : null}
          </button>
        ))}
      </div>

      <section className="rounded-container bg-card overflow-x-auto px-2 py-2 md:px-4">
        {loading ? (
          <Skeleton className="h-60" />
        ) : list.isError ? (
          <StateCard icon="alert" tone="error" title={errorText(list.error, t)} />
        ) : shown.length === 0 ? (
          <p className="text-text-2 m-0 py-10 text-center">{t('fp.noVariants')}</p>
        ) : (
          <table className="w-full min-w-[900px] border-collapse text-[14px]">
            <thead>
              <tr className="text-text-3 text-left text-[12px]">
                <th className="border-border border-b px-3 py-2.5 font-bold">
                  {t('fp.colProduct')}
                </th>
                <th className="border-border border-b px-3 py-2.5 text-right font-bold">
                  {t('fp.factoryPrice')}
                </th>
                <th className="border-border border-b px-3 py-2.5 text-right font-bold">
                  {t('fp.colStock')}
                </th>
                <th className="border-border border-b px-3 py-2.5 text-right font-bold">
                  {t('fp.colReserved')}
                </th>
                <th className="border-border border-b px-3 py-2.5 text-right font-bold">
                  {t('fp.colAvailable')}
                </th>
                <th className="border-border border-b px-3 py-2.5 font-bold">
                  {t('fp.colChange')}
                </th>
                <th className="border-border border-b px-3 py-2.5 font-bold">
                  {t('fp.colStatus')}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <StockRow key={r.variant.id} row={r} onHistory={() => setHistory(r)} />
              ))}
            </tbody>
          </table>
        )}
      </section>
      <p className="text-text-2 m-0 text-[13px]">{t('fp.stockFormula')}</p>

      <HistoryDialog row={history} onClose={() => setHistory(null)} lang={lang} />
    </>
  );
}

function StockRow({ row: r, onHistory }: { row: Row; onHistory: () => void }) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [delta, setDelta] = useState('');
  const [note, setNote] = useState('');
  const n = Number(delta.replace(/[^\d-]/g, ''));
  const valid = Number.isInteger(n) && n !== 0 && /^-?\d+$/.test(delta.trim());

  const m = useMutation({
    mutationFn: () =>
      moveStock(api, { variantId: r.variant.id, delta: n, note: note.trim() || undefined }),
    onSuccess: (res) => {
      setDelta('');
      setNote('');
      void queryClient.invalidateQueries({ queryKey: ['factory-product', r.product.id] });
      toast({ message: t('fp.stockSaved', { n: res.available }), tone: 'success' });
    },
    onError: (e) => toast({ message: errorText(e, t), tone: 'error' }),
  });
  useReportProgress(m.isPending);
  const name = `${lang === 'ru' ? r.product.nameRu : r.product.nameUz}, ${r.variant.name}`;

  return (
    <tr className="border-border border-b align-middle last:border-b-0">
      <td className="px-3 py-3">
        <div className="font-semibold">{name}</div>
        {r.variant.sku ? (
          <div className="text-text-2 text-[12px]">
            {t('fp.sku')}: {r.variant.sku}
          </div>
        ) : null}
        {r.product.status !== 'active' ? (
          <Badge color={PRODUCT_BADGE[r.product.status]} className="mt-1">
            {t(`fp.status.${r.product.status}`)}
          </Badge>
        ) : null}
      </td>
      <td className="px-3 py-3 text-right tabular-nums">
        {formatMoney(r.variant.factoryPrice, { currency: false })}
      </td>
      <td className="px-3 py-3 text-right font-semibold tabular-nums">{r.variant.stockQty}</td>
      <td className="text-text-2 px-3 py-3 text-right tabular-nums">{r.variant.reservedQty}</td>
      <td className="px-3 py-3 text-right font-bold tabular-nums">{r.available}</td>
      <td className="px-3 py-3">
        <form
          className="flex flex-wrap items-center gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) m.mutate();
          }}
        >
          <input
            aria-label={`${t('fp.delta')}: ${name}`}
            placeholder="+50 / −10"
            inputMode="numeric"
            value={delta}
            onChange={(e) =>
              setDelta(
                e.target.value
                  .replace(/[^\d+-]/g, '')
                  .replace(/^\+/, '')
                  .slice(0, 8),
              )
            }
            className="bg-surface h-9 w-24 rounded-full border-0 px-3 text-[14px] font-semibold shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]"
          />
          <input
            aria-label={`${t('fp.note')}: ${name}`}
            placeholder={t('fp.note')}
            value={note}
            maxLength={200}
            onChange={(e) => setNote(e.target.value)}
            className="bg-surface h-9 w-32 rounded-full border-0 px-3 text-[14px] shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]"
          />
          <Button type="submit" size="sm" disabled={!valid} loading={m.isPending}>
            {t('fp.apply')}
          </Button>
          <button
            type="button"
            onClick={onHistory}
            className={cx(
              'text-accent cursor-pointer border-0 bg-transparent px-1 text-[13px] font-semibold',
              HIT_AREA,
              FOCUS_RING,
            )}
          >
            {t('fp.history')}
          </button>
        </form>
      </td>
      <td className="px-3 py-3">
        {r.level === 'out' ? (
          <Badge color="red">{t('fp.stockOut')}</Badge>
        ) : r.level === 'low' ? (
          <Badge color="yellow">{t('fp.stockLow')}</Badge>
        ) : (
          <Badge color="green">{t('cart.inStock')}</Badge>
        )}
      </td>
    </tr>
  );
}

function HistoryDialog({
  row,
  onClose,
  lang,
}: {
  row: Row | null;
  onClose: () => void;
  lang: 'uz' | 'ru';
}) {
  const { t } = useI18n();
  const { api } = useAuth();
  const ref = useRef<HTMLDialogElement>(null);
  const q = useQuery({
    queryKey: ['stock-movements', row?.variant.id],
    queryFn: () => listStockMovements(api, { variantId: row!.variant.id, limit: 50 }),
    enabled: row !== null,
  });

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (row && !d.open) d.showModal();
    if (!row && d.open) d.close();
  }, [row]);

  const name = row
    ? `${lang === 'ru' ? row.product.nameRu : row.product.nameUz}, ${row.variant.name}`
    : '';

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={t('fp.historyTitle', { name })}
      className="rounded-page bg-card m-auto w-[min(560px,92vw)] border-0 p-5 backdrop:bg-black/40"
    >
      <div className="flex items-center gap-3 pb-3">
        <h2 className="m-0 flex-1 text-[18px] font-extrabold">{t('fp.historyTitle', { name })}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('listing.close')}
          className={cx(
            'bg-surface inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-0 text-[20px]',
            FOCUS_RING,
          )}
        >
          ×
        </button>
      </div>
      {q.isPending ? (
        <Skeleton className="h-40" />
      ) : q.isError ? (
        <Alert>{errorText(q.error, t)}</Alert>
      ) : (
        <ul className="m-0 flex max-h-[60vh] list-none flex-col overflow-y-auto p-0 text-[14px]">
          {q.data.items.map((m) => (
            <li
              key={m.id}
              className="border-border flex items-center gap-3 border-t py-2.5 first:border-t-0"
            >
              <strong
                className={cx(
                  'w-16 text-right tabular-nums',
                  m.delta > 0 ? 'text-on-accent-muted' : 'text-on-error-muted',
                )}
              >
                {m.delta > 0 ? `+${m.delta}` : m.delta}
              </strong>
              <span className="flex-1">
                → {m.qtyAfter}
                <span className="text-text-2 ml-2">{m.note || m.reason}</span>
              </span>
              <span className="text-text-2 text-[12px]">
                {formatDate(m.createdAt, lang, 'datetime')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
