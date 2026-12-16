'use client';

import {
  isApiError,
  listFactoryProducts,
  requestProductPermission,
  submitFactoryProduct,
  withdrawFactoryProduct,
  type FactoryProductRow,
  type ProductStatus,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import {
  Badge,
  Button,
  buttonClasses,
  cx,
  FOCUS_RING,
  Skeleton,
  StateCard,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { formatDate } from '@zavoddan/utils';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { PRODUCT_BADGE } from './status';

const FILTERS: { value: ProductStatus | undefined; label: MessageKey }[] = [
  { value: undefined, label: 'fp.stockAll' },
  { value: 'draft', label: 'fp.status.draft' },
  { value: 'review', label: 'fp.status.review' },
  { value: 'active', label: 'fp.status.active' },
  { value: 'rejected', label: 'fp.status.rejected' },
];

/** Zavod mahsulotlari ro‘yxati: holat, tahrirlash, adminga yuborish / qaytarib olish. */
export function ProductsList() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ProductStatus | undefined>(undefined);
  const [page, setPage] = useState(1);

  const q = useQuery({
    queryKey: ['factory-products', { status, page }],
    queryFn: () => listFactoryProducts(api, { status, page, limit: 20 }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['factory-products'] });
  const onError = (e: unknown) => toast({ message: errorText(e, t), tone: 'error' });
  const submit = useMutation({
    mutationFn: (id: string) => submitFactoryProduct(api, id),
    onSuccess: () => {
      refresh();
      toast({ message: t('fp.submitted'), tone: 'success' });
    },
    onError,
  });
  const withdraw = useMutation({
    mutationFn: (id: string) => withdrawFactoryProduct(api, id),
    onSuccess: () => {
      refresh();
      toast({ message: t('fp.withdrawn') });
    },
    onError,
  });
  useReportProgress(submit.isPending || withdraw.isPending);

  const pendingLabel = (p: FactoryProductRow) =>
    p.pendingChanges === 'draft'
      ? t('fp.pendingDraft')
      : p.pendingChanges === 'review'
        ? t('fp.pendingReview')
        : null;

  const submitError = submit.error;
  const missing =
    isApiError(submitError) && submitError.code === 'PRODUCT_INCOMPLETE'
      ? ((submitError.details as { missing?: string[] } | undefined)?.missing ?? [])
      : [];

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
          {t('fp.productsTitle')}
        </h1>
        <Link href="/products/new" className={buttonClasses({ className: 'ml-auto' })}>
          {t('fp.addProduct')}
        </Link>
      </div>
      <div className="-mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 md:mx-0 md:flex-wrap md:px-0">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={status === f.value}
            onClick={() => {
              setStatus(f.value);
              setPage(1);
            }}
            className={cx(
              'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border-0 px-3.5 text-[14px] font-semibold',
              status === f.value
                ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
              FOCUS_RING,
            )}
          >
            {t(f.label)}
          </button>
        ))}
      </div>
      {missing.length > 0 ? (
        <StateCard
          className="py-5"
          icon="alert"
          tone="warning"
          title={t('fp.missing', { list: missing.join(', ') })}
        />
      ) : null}
      <section className="rounded-container bg-card overflow-x-auto px-2 py-2 md:px-4">
        {q.isPending ? (
          <Skeleton className="h-60" />
        ) : q.isError ? (
          <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />
        ) : q.data.items.length === 0 ? (
          <p className="text-text-2 m-0 py-10 text-center">{t('fp.noProducts')}</p>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead>
              <tr className="text-text-3 text-left text-[12px]">
                <th className="border-border border-b px-3 py-2.5 font-bold">
                  {t('fp.colProduct')}
                </th>
                <th className="border-border border-b px-3 py-2.5 font-bold">
                  {t('fp.colStatus')}
                </th>
                <th className="border-border border-b px-3 py-2.5 font-bold">
                  {t('fp.colUpdated')}
                </th>
                <th className="border-border border-b px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {q.data.items.map((p) => (
                <tr key={p.id} className="border-border border-b last:border-b-0">
                  <td className="px-3 py-3">
                    <Link
                      href={`/products/${p.id}`}
                      className={cx('font-semibold hover:underline', FOCUS_RING)}
                    >
                      {lang === 'ru' ? p.nameRu : p.nameUz}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge color={PRODUCT_BADGE[p.status]}>{t(`fp.status.${p.status}`)}</Badge>
                      {pendingLabel(p) ? (
                        <span className="text-text-2 text-[12px]">{pendingLabel(p)}</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="text-text-2 px-3 py-3 whitespace-nowrap">
                    {formatDate(p.updatedAt, lang)}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/products/${p.id}`}
                        className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                      >
                        {t('fp.edit')}
                      </Link>
                      {p.status === 'review' || p.pendingChanges === 'review' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={withdraw.isPending && withdraw.variables === p.id}
                          onClick={() => withdraw.mutate(p.id)}
                        >
                          {t('fp.withdraw')}
                        </Button>
                      ) : p.status === 'draft' || p.pendingChanges === 'draft' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={submit.isPending && submit.variables === p.id}
                          onClick={() => submit.mutate(p.id)}
                        >
                          {t('fp.submit')}
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {q.data && q.data.total > 20 ? (
          <div className="border-border flex justify-center gap-2 border-t py-3">
            <Button
              size="sm"
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage((x) => x - 1)}
            >
              {t('listing.prev')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page * 20 >= q.data.total}
              onClick={() => setPage((x) => x + 1)}
            >
              {t('listing.next')}
            </Button>
          </div>
        ) : null}
      </section>
    </>
  );
}

/** PRODUCT_SUBMIT_DISABLED bo‘lsa — «Ruxsat so‘rash». */
export function PermissionRequestCard() {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const m = useMutation({
    mutationFn: () => requestProductPermission(api),
    onSuccess: () => toast({ message: t('fp.permissionSent'), tone: 'success' }),
    onError: (e) => toast({ message: errorText(e, t), tone: 'error' }),
  });
  return (
    <StateCard
      icon="alert"
      tone="warning"
      title={t('fp.permissionTitle')}
      description={t('fp.permissionText')}
      actions={
        <Button loading={m.isPending} disabled={m.isSuccess} onClick={() => m.mutate()}>
          {t('fp.permissionRequest')}
        </Button>
      }
    />
  );
}
