'use client';

import { useI18n } from '@zavoddan/i18n';
import { Button, cx, FOCUS_RING } from '@zavoddan/ui';
import Link from 'next/link';
import { PageHeader, SearchBox } from '@/components/kit/kit';
import { KpiCard, KpiGrid, SoonCard, SoonTable, SoonTabs } from '@/components/kit/soon';

/*
 * Dizayndagi bo‘limlar, backend endpointi hali yo‘q: Moliya, Qaytarishlar, Mijozlar, Yordam.
 * Tuzilish dizayndagidek (sarlavha, KPI, filtrlar, jadval ustunlari), ma’lumot o‘rnida «Tez orada».
 */

const DisabledButton = ({ children }: { children: string }) => (
  <Button variant="outline" size="sm" disabled title={children}>
    {children}
  </Button>
);

export function FinanceView() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('ad.finTitle')}>
        <DisabledButton>{t('ad.finReport')}</DisabledButton>
      </PageHeader>
      <KpiGrid>
        <KpiCard label={t('ad.finKpi.revenue')} />
        <KpiCard label={t('ad.finKpi.payable')} />
        <KpiCard label={t('ad.finKpi.markup')} />
        <KpiCard label={t('ad.finKpi.returns')} tone="warning" />
      </KpiGrid>
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-3">
          <h2 className="m-0 text-[18px] font-extrabold">{t('ad.payoutsTitle')}</h2>
          <SoonTable
            columns={[
              t('ad.payoutCols.factory'),
              t('ad.payoutCols.delivered'),
              t('ad.payoutCols.sum'),
              t('ad.payoutCols.returns'),
              t('ad.payoutCols.payable'),
              t('ad.payoutCols.date'),
            ]}
          />
        </div>
        <section className="rounded-container bg-card flex min-w-[280px] flex-[1_1_300px] flex-col gap-2.5 p-5">
          <h2 className="m-0 text-[18px] font-extrabold">{t('ad.markupSettings')}</h2>
          <p className="text-text-2 m-0 text-[14px]">{t('ad.markupSettingsText')}</p>
          <Link
            href="/settings"
            className={cx('text-accent self-start text-[14px] font-semibold', FOCUS_RING)}
          >
            {t('ad.openSettings')}
          </Link>
        </section>
      </div>
    </>
  );
}

export function ReturnsView() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('ad.retTitle')} sub={t('ad.retSub')}>
        <DisabledButton>Excel</DisabledButton>
      </PageHeader>
      <KpiGrid>
        <KpiCard label={t('ad.retKpi.pending')} tone="warning" />
        <KpiCard label={t('ad.retKpi.month')} />
        <KpiCard label={t('ad.retKpi.factories')} />
        <KpiCard label={t('ad.retKpi.reason')} />
      </KpiGrid>
      <SoonTabs
        tabs={[
          t('ad.retTabs.new'),
          t('ad.retTabs.pickup'),
          t('ad.retTabs.factory'),
          t('ad.retTabs.closed'),
        ]}
      />
      <SoonTable
        minWidth={720}
        columns={[
          t('ad.retCols.request'),
          t('ad.retCols.buyer'),
          t('ad.retCols.product'),
          t('ad.retCols.factory'),
          t('ad.retCols.reason'),
          t('ad.retCols.sum'),
          t('ad.retCols.waiting'),
        ]}
      />
    </>
  );
}

export function BuyersView() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('ad.buyTitle')} sub={t('ad.buySub')}>
        <DisabledButton>{t('ad.export')}</DisabledButton>
      </PageHeader>
      <KpiGrid>
        <KpiCard label={t('ad.buyKpi.total')} />
        <KpiCard label={t('ad.buyKpi.new')} />
        <KpiCard label={t('ad.buyKpi.repeat')} />
        <KpiCard label={t('ad.buyKpi.avg')} />
      </KpiGrid>
      <SoonTabs
        tabs={[
          t('ad.buyTabs.all'),
          t('ad.buyTabs.new'),
          t('ad.buyTabs.regular'),
          t('ad.buyTabs.telegram'),
          t('ad.buyTabs.returned'),
          t('ad.buyTabs.blocked'),
        ]}
      />
      <SoonTable
        minWidth={820}
        columns={[
          t('ad.buyCols.buyer'),
          t('ad.buyCols.channel'),
          t('ad.buyCols.city'),
          t('ad.buyCols.orders'),
          t('ad.buyCols.total'),
          t('ad.buyCols.saved'),
          t('ad.buyCols.last'),
          t('ad.buyCols.status'),
        ]}
      />
    </>
  );
}

export function SupportView() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('ad.supTitle')} sub={t('ad.supSub')}>
        <SearchBox placeholder={t('ad.supSearch')} onSearch={() => {}} />
      </PageHeader>
      <SoonTabs
        tabs={[
          t('ad.supTabs.open'),
          t('ad.supTabs.mine'),
          t('ad.supTabs.factories'),
          t('ad.supTabs.closed'),
        ]}
      />
      <div className="flex flex-wrap items-start gap-3">
        <SoonCard title={t('ad.supTabs.open')} className="min-w-0 flex-[1_1_320px]" height="h-80" />
        <SoonCard title={t('ad.supPick')} className="min-w-0 flex-[2_1_480px]" height="h-80" />
      </div>
    </>
  );
}
