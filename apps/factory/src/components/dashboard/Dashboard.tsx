'use client';

import { listFactoryProducts, listFactoryShipments } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { Badge, buttonClasses, Skeleton, StateCard } from '@zavoddan/ui';
import { formatDate, formatMoney } from '@zavoddan/utils';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { BADGE, isOverdue } from '@/components/orders/status';

/**
 * Ko‘rsatkichlar — faqat backend beradigan haqiqiy sonlar (daromad/foyda analitikasi
 * endpointi hali yo‘q, dizayndagi grafiklar qo‘yilmagan).
 */
export function Dashboard() {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const newQ = useQuery({
    queryKey: ['factory-shipments', { status: 'new', page: 1 }],
    queryFn: () => listFactoryShipments(api, { status: 'new', limit: 20 }),
  });
  const accQ = useQuery({
    queryKey: ['factory-shipments', { status: 'accepted', page: 1 }],
    queryFn: () => listFactoryShipments(api, { status: 'accepted', limit: 20 }),
  });
  const prodQ = useQuery({
    queryKey: ['fp-count', 'products'],
    queryFn: () => listFactoryProducts(api, { limit: 1 }),
  });
  const reviewQ = useQuery({
    queryKey: ['fp-count', 'review'],
    queryFn: () => listFactoryProducts(api, { status: 'review', limit: 1 }),
  });

  const kpis: { label: MessageKey; hint?: MessageKey; value: number | undefined; href: string }[] =
    [
      { label: 'fp.kpiNew', hint: 'fp.kpiNewHint', value: newQ.data?.total, href: '/orders' },
      {
        label: 'fp.kpiAccepted',
        hint: 'fp.kpiAcceptedHint',
        value: accQ.data?.total,
        href: '/orders',
      },
      { label: 'fp.kpiProducts', value: prodQ.data?.total, href: '/products' },
      {
        label: 'fp.kpiReview',
        hint: 'fp.kpiReviewHint',
        value: reviewQ.data?.total,
        href: '/products',
      },
    ];
  const todo = [...(newQ.data?.items ?? []), ...(accQ.data?.items ?? [])]
    .sort((a, b) => (a.readyDeadline ?? '').localeCompare(b.readyDeadline ?? ''))
    .slice(0, 6);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
          {t('fp.dashTitle')}
        </h1>
        <Link href="/products/new" className={buttonClasses({ className: 'ml-auto' })}>
          {t('fp.addProduct')}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className="rounded-container bg-card hover:shadow-med flex flex-col gap-1.5 p-4 transition-shadow md:p-5"
          >
            <span className="text-text-2 text-[13px] font-semibold">{t(k.label)}</span>
            {k.value === undefined ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <span className="text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em]">
                {k.value}
              </span>
            )}
            {k.hint ? <span className="text-text-2 text-[13px]">{t(k.hint)}</span> : null}
          </Link>
        ))}
      </div>
      <section className="rounded-container bg-card px-5 py-4 md:px-6">
        <div className="mb-2 flex items-center">
          <h2 className="m-0 text-[18px] font-extrabold">{t('fp.todayTitle')}</h2>
          <Link
            href="/orders"
            className={buttonClasses({
              variant: 'ghost',
              size: 'sm',
              className: 'text-accent ml-auto',
            })}
          >
            {t('fp.seeAll')}
          </Link>
        </div>
        {newQ.isPending || accQ.isPending ? (
          <Skeleton className="h-32" />
        ) : todo.length === 0 ? (
          <StateCard
            className="py-6"
            icon="box"
            title={t('fp.nothingToPrepare')}
            description={t('fp.nothingToPrepareText')}
            actions={
              <Link href="/stock" className={buttonClasses({ variant: 'secondary' })}>
                {t('fp.updateStock')}
              </Link>
            }
          />
        ) : (
          <ul className="m-0 list-none p-0">
            {todo.map((s) => {
              const late = isOverdue(s.readyDeadline, s.status);
              return (
                <li
                  key={s.id}
                  className="border-border flex flex-wrap items-center gap-3 border-t py-3"
                >
                  <strong className="w-24">#{s.number}</strong>
                  <span className="min-w-[160px] flex-1 truncate text-[14px]">
                    {s.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                  </span>
                  <span
                    className={
                      late
                        ? 'text-on-error-muted text-[13px] font-semibold'
                        : 'text-text-2 text-[13px]'
                    }
                  >
                    {s.readyDeadline ? formatDate(s.readyDeadline, lang, 'datetime') : ''}
                  </span>
                  <Badge color={late ? 'red' : BADGE[s.status]}>
                    {t(`orders.shipmentStatus.${s.status}`)}
                  </Badge>
                  <strong className="w-28 text-right tabular-nums">
                    {formatMoney(s.totals.factoryTotal, { lang })}
                  </strong>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
