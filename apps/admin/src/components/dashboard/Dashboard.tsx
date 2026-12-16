'use client';

import { getAdminOrderCounts, listAdminOrders, listAdminProducts } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Badge, cx, FOCUS_RING, Skeleton, StateCard, type BadgeColor } from '@zavoddan/ui';
import { formatDate, formatMoney } from '@zavoddan/utils';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { PageHeader, TD, TH } from '@/components/kit/kit';
import { KpiCard, KpiGrid, SoonBadge, SoonCard } from '@/components/kit/soon';
import { ORDER_BADGE } from '@/components/orders/status';
import { BellButton } from '@/components/shell/AdminShell';
import { maskPhone } from '@/lib/money';
import { can } from '@/lib/permissions';

/**
 * Dizayn: «Admin: dashboard» (planshet va telefon variantlari bilan). Statistika endpointi
 * (GET /admin/stats) hali yo‘q — KPI, grafik va zavodlar bo‘yicha savdo «Tez orada» holatida.
 * Haqiqiy ma’lumot: oxirgi buyurtmalar va tekshiruvdagi mahsulotlar soni.
 */
export function Dashboard() {
  const { t, lang } = useI18n();
  const { api, me } = useAuth();
  const canOrders = can(me, 'orders');
  const canProducts = can(me, 'products');

  const review = useQuery({
    queryKey: ['admin-products', { status: 'review', page: 1, q: '' }],
    queryFn: () => listAdminProducts(api, { status: 'review', page: 1, limit: 20 }),
    enabled: canProducts,
  });
  const counts = useQuery({
    queryKey: ['admin-orders', 'counts', { q: '' }],
    queryFn: () => getAdminOrderCounts(api),
    enabled: canOrders,
  });
  const recent = useQuery({
    queryKey: ['admin-orders', { status: 'all', page: 1, q: '' }],
    queryFn: () => listAdminOrders(api, { page: 1, limit: 20 }),
    enabled: canOrders,
  });

  // `real` — backendda son bor; qolganlari «Tez orada».
  const attention: {
    href: string;
    n?: number;
    label: string;
    color: BadgeColor;
    real?: boolean;
  }[] = [
    { href: '/factories', label: t('ad.attnApplications'), color: 'blue' },
    ...(canOrders
      ? [
          {
            href: '/orders?status=overdue',
            n: counts.data?.overdue,
            label: t('ad.attnOverdue'),
            color: 'red' as const,
            real: true,
          },
        ]
      : []),
    { href: '/returns', label: t('ad.attnReturns'), color: 'yellow' },
    ...(canProducts
      ? [
          {
            href: '/products',
            n: review.data?.total,
            label: t('ad.attnReview'),
            color: 'blue' as const,
            real: true,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader title={t('ad.dashTitle')} sub={formatDate(new Date().toISOString(), lang)}>
        <div
          role="tablist"
          aria-disabled="true"
          title={t('ad.soonText')}
          className="hidden gap-1 rounded-full bg-[#E4E7E1] p-1 md:inline-flex"
        >
          {(['today', 'week', 'month'] as const).map((p, i) => (
            <span
              key={p}
              role="tab"
              aria-selected={i === 0}
              aria-disabled="true"
              className={cx(
                'inline-flex h-8 cursor-not-allowed items-center rounded-full px-3.5 text-[14px] font-semibold',
                i === 0 ? 'bg-card shadow-low' : 'text-text-3',
              )}
            >
              {t(`ad.period.${p}`)}
            </span>
          ))}
        </div>
        {/* Planshet: sarlavha yonida (telefonda yuqori panelda bor) */}
        <BellButton className="hidden md:inline-flex xl:hidden" />
      </PageHeader>

      <KpiGrid>
        <KpiCard label={t('ad.kpiSales')} />
        <KpiCard label={t('ad.kpiMarkup')} />
        <KpiCard label={t('ad.kpiPayable')} />
        <KpiCard label={t('ad.kpiSaved')} tone="warning" />
      </KpiGrid>

      <div className="flex flex-wrap gap-3">
        <SoonCard
          title={t('ad.chartTitle')}
          className="min-w-0 flex-[2_1_520px]"
          height="h-[180px]"
        />
        <SoonCard
          title={t('ad.byFactory')}
          className="min-w-[280px] flex-[1_1_300px]"
          height="h-[180px]"
          action={
            can(me, 'factories') ? (
              <Link
                href="/factories"
                className={cx('text-accent text-[14px] font-semibold', FOCUS_RING)}
              >
                {t('ad.allFactories')}
              </Link>
            ) : undefined
          }
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {canOrders ? (
          <section className="rounded-container bg-card min-w-0 flex-[2_1_560px] overflow-x-auto px-4 py-2 md:px-5">
            <div className="flex items-center pt-3.5 pb-1.5">
              <h2 className="m-0 text-[18px] font-extrabold">{t('ad.recentOrders')}</h2>
              <Link
                href="/orders"
                className={cx('text-accent ml-auto text-[14px] font-semibold', FOCUS_RING)}
              >
                {t('ad.seeAll')}
              </Link>
            </div>
            {recent.isPending ? (
              <Skeleton className="my-3 h-48" />
            ) : recent.isError ? (
              <StateCard icon="alert" tone="error" title={errorText(recent.error, t)} />
            ) : recent.data.items.length === 0 ? (
              <p className="text-text-2 m-0 py-8 text-center">{t('ad.noOrders')}</p>
            ) : (
              <table className="w-full min-w-[560px] border-collapse text-[14px]">
                <thead>
                  <tr>
                    <th className={TH}>{t('ad.colNumber')}</th>
                    <th className={TH}>{t('ad.colBuyer')}</th>
                    <th className={TH}>{t('ad.colFactory')}</th>
                    <th className={cx(TH, 'text-right')}>{t('ad.colSum')}</th>
                    <th className={cx(TH, 'text-right')}>{t('ad.colMarkupShort')}</th>
                    <th className={TH}>{t('ad.colStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.data.items.slice(0, 5).map((o) => (
                    <tr key={o.id} className="border-border border-b last:border-b-0">
                      <td className={cx(TD, 'font-bold whitespace-nowrap')}>
                        <Link
                          href={`/orders?id=${o.id}`}
                          className={cx('hover:text-accent hover:underline', FOCUS_RING)}
                        >
                          #{o.number}
                        </Link>
                      </td>
                      <td className={cx(TD, 'whitespace-nowrap')}>
                        {o.buyer?.phone ? maskPhone(o.buyer.phone) : '—'}
                      </td>
                      <td className={cx(TD, 'max-w-[200px] truncate')}>
                        {o.shipments.map((s) => s.factory).join(', ')}
                      </td>
                      <td className={cx(TD, 'text-right whitespace-nowrap tabular-nums')}>
                        {formatMoney(o.grandTotal, { currency: false })}
                      </td>
                      <td
                        className={cx(
                          TD,
                          'text-on-accent-muted text-right whitespace-nowrap tabular-nums',
                        )}
                      >
                        {o.markupTotal !== undefined
                          ? formatMoney(o.markupTotal, { currency: false })
                          : '—'}
                      </td>
                      <td className={TD}>
                        <Badge color={ORDER_BADGE[o.status]}>
                          {t(`orders.status.${o.status}`)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ) : null}

        <section className="rounded-container bg-card flex min-w-[280px] flex-[1_1_300px] flex-col gap-2.5 p-5">
          <h2 className="m-0 text-[18px] font-extrabold">{t('ad.attention')}</h2>
          {attention.map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className={cx(
                'rounded-element bg-surface hover:bg-accent-muted flex items-center gap-2.5 p-3',
                FOCUS_RING,
              )}
            >
              {a.real ? (
                a.n === undefined ? (
                  <Skeleton className="h-[22px] w-8 rounded-full" />
                ) : (
                  <Badge color={a.n > 0 ? a.color : 'green'}>{a.n}</Badge>
                )
              ) : (
                <SoonBadge />
              )}
              <span className="flex-1">{a.label}</span>›
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
