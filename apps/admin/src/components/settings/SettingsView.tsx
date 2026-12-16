'use client';

import { useI18n } from '@zavoddan/i18n';
import { useState } from 'react';
import { PageHeader, TabBar } from '@/components/kit/kit';
import { SoonBadge, SoonCard } from '@/components/kit/soon';
import { CategoriesSettings } from './CategoriesSettings';
import { MarkupSettings } from './MarkupSettings';

type Tab = 'markup' | 'categories' | 'payment' | 'factoryTerms' | 'delivery' | 'admins' | 'audit';

const SOON_TABS = ['payment', 'factoryTerms', 'delivery', 'admins', 'audit'] as const;

/**
 * Dizayn: «Admin: sozlamalar». Backendda bor bo‘limlar: ustama qoidalari va kategoriyalar.
 * «To‘lov», «Zavod shartlari», «Yetkazib berish», «Adminlar va ruxsatlar», «Jurnal», himoya
 * qoidalari (bozor farqi, ustama chegarasi) uchun endpoint yo‘q.
 */
const TAB_LABEL = {
  payment: 'ad.tabPayment',
  factoryTerms: 'ad.tabFactoryTerms',
  delivery: 'ad.tabDelivery',
  admins: 'ad.tabAdmins',
  audit: 'ad.tabAudit',
} as const;

export function SettingsView() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('markup');
  return (
    <>
      <PageHeader title={t('ad.settingsTitle')} sub={t('ad.settingsHint')} />
      <TabBar
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'markup', label: t('ad.tabMarkup') },
          { value: 'categories', label: t('ad.tabCategories') },
          ...SOON_TABS.map((s) => ({
            value: s,
            label: (
              <>
                {t(TAB_LABEL[s])} <SoonBadge />
              </>
            ),
          })),
        ]}
      />
      {tab === 'markup' ? (
        <MarkupSettings />
      ) : tab === 'categories' ? (
        <CategoriesSettings />
      ) : (
        <SoonCard title={t(TAB_LABEL[tab])} height="h-60" />
      )}
    </>
  );
}
