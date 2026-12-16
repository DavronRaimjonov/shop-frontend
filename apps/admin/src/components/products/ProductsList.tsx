'use client';

import { listAdminProducts, type ProductStatus } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Badge, cx, FOCUS_RING, Skeleton, StateCard, useReportProgress } from '@zavoddan/ui';
import { formatDate } from '@zavoddan/utils';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { PageHeader, Pager, SearchBox, TabBar, TD, TH } from '@/components/kit/kit';
import { PRODUCT_BADGE, PRODUCT_TABS } from './status';

const LIMIT = 20;

/** Mahsulotlar navbati (7.1). «Tekshiruvda» — o‘zgarish kutayotgan faol mahsulotlar ham. */
export function ProductsList() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const [status, setStatus] = useState<ProductStatus>('review');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const list = useQuery({
    queryKey: ['admin-products', { status, page, q }],
    queryFn: () => listAdminProducts(api, { status, q: q || undefined, page, limit: LIMIT }),
    placeholderData: keepPreviousData,
  });
  useReportProgress(list.isFetching && !list.isPending);
  const items = list.data?.items ?? [];

  return (
    <>
      <PageHeader
        title={t('ad.productsTitle')}
        sub={status === 'review' ? t('ad.queueHint') : undefined}
      >
        <SearchBox
          placeholder={t('ad.productsSearch')}
          onSearch={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
      </PageHeader>
      <TabBar
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        tabs={PRODUCT_TABS.map((s) => ({
          value: s,
          label: (
            <>
              {t(`fp.status.${s}`)}
              {s === status && list.data ? (
                <span className="text-text-3">· {list.data.total}</span>
              ) : null}
            </>
          ),
        }))}
      />
      <section className="rounded-container bg-card overflow-x-auto px-2 py-2 md:px-4">
        {list.isPending ? (
          <Skeleton className="h-72" />
        ) : list.isError ? (
          <StateCard icon="alert" tone="error" title={errorText(list.error, t)} />
        ) : items.length === 0 ? (
          <p className="text-text-2 m-0 py-10 text-center">{t('ad.noProducts')}</p>
        ) : (
          <table className="w-full min-w-[620px] border-collapse text-[14px]">
            <thead>
              <tr>
                <th className={TH}>{t('ad.colProduct')}</th>
                <th className={TH}>{t('ad.colFactory')}</th>
                <th className={TH}>{t('ad.colStatus')}</th>
                <th className={TH}>{t('ad.colUpdated')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-border border-b last:border-b-0">
                  <td className={TD}>
                    <Link
                      href={`/products/${p.id}`}
                      className={cx('text-accent font-bold hover:underline', FOCUS_RING)}
                    >
                      {lang === 'ru' ? p.nameRu || p.nameUz : p.nameUz}
                    </Link>
                  </td>
                  <td className={TD}>{p.factory?.name ?? '—'}</td>
                  <td className={TD}>
                    <span className="flex flex-wrap gap-1.5">
                      <Badge color={PRODUCT_BADGE[p.status]}>{t(`fp.status.${p.status}`)}</Badge>
                      {p.pendingChanges ? (
                        <Badge color={p.pendingChanges === 'review' ? 'blue' : 'yellow'}>
                          {p.pendingChanges === 'review'
                            ? t('fp.pendingReview')
                            : t('fp.pendingDraft')}
                        </Badge>
                      ) : null}
                    </span>
                  </td>
                  <td className={cx(TD, 'text-text-2 whitespace-nowrap')}>
                    {formatDate(p.updatedAt, lang, 'datetime')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {list.data ? (
          <Pager page={page} total={list.data.total} limit={LIMIT} onPage={setPage} />
        ) : null}
      </section>
    </>
  );
}
