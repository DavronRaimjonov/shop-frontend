'use client';

import { useI18n } from '@zavoddan/i18n';
import { Badge, cx } from '@zavoddan/ui';
import type { ReactNode } from 'react';
import { TH } from './kit';

/*
 * Backend endpointi hali yo‘q bloklar: dizayndagi joyida turadi, lekin soxta raqamsiz —
 * «Tez orada» holatida. Endpoint tayyor bo‘lgach shu bloklar haqiqiy ma’lumot bilan almashtiriladi.
 */

export function SoonBadge({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <Badge color="yellow" className={className}>
      {t('ad.soon')}
    </Badge>
  );
}

/** Dizayndagi KPI kartasi. `value` berilmasa — «—» va «Tez orada». */
export function KpiCard({
  label,
  value,
  sub,
  tone = 'default',
}: {
  label: string;
  value?: ReactNode;
  sub?: ReactNode;
  tone?: 'default' | 'warning' | 'error';
}) {
  const soon = value === undefined;
  return (
    <div
      className={cx(
        'rounded-container flex min-w-0 flex-col gap-1.5 p-4 md:p-5',
        tone === 'warning' && 'bg-warning-muted text-on-warning-muted',
        tone === 'error' && 'bg-error-muted text-on-error-muted',
        tone === 'default' && 'bg-card',
      )}
    >
      <span
        className={cx(
          'text-[13px] font-semibold',
          tone === 'default' ? 'text-text-2' : 'text-inherit',
        )}
      >
        {label}
      </span>
      <span
        className={cx(
          'text-[22px] leading-[1.15] font-extrabold tracking-[-0.02em] md:text-[28px]',
          soon && 'opacity-40',
        )}
      >
        {soon ? '—' : value}
      </span>
      <span className="text-[12px] md:text-[13px]">{soon ? <SoonBadge /> : sub}</span>
    </div>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3 xl:grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
      {children}
    </div>
  );
}

/** Sarlavhali karta, ichi «Tez orada». */
export function SoonCard({
  title,
  action,
  className,
  height = 'h-40',
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  height?: string;
}) {
  const { t } = useI18n();
  return (
    <section
      className={cx('rounded-container bg-card flex flex-col gap-3.5 p-5 md:p-[22px]', className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-[18px] font-extrabold">{title}</h2>
        <SoonBadge />
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
      <div
        className={cx(
          'rounded-element bg-surface text-text-2 flex items-center justify-center px-4 text-center text-[14px]',
          height,
        )}
      >
        {t('ad.soonText')}
      </div>
    </section>
  );
}

/** Dizayndagi jadval ustunlari bilan, qatorlar o‘rnida «Tez orada» (xabar scroll’dan tashqarida). */
export function SoonTable({ columns, minWidth = 640 }: { columns: string[]; minWidth?: number }) {
  const { t } = useI18n();
  return (
    <section className="rounded-container bg-card px-2 py-2 md:px-4">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[14px]" style={{ minWidth }}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} className={TH}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>
      <div className="text-text-2 flex flex-col items-center gap-2 px-3 py-12 text-center text-[14px]">
        <SoonBadge />
        <span>{t('ad.soonSection')}</span>
      </div>
    </section>
  );
}

/** Faqat ko‘rinish uchun tablar (bosilmaydi): dizayndagi filtrlar, backend tayyor bo‘lguncha. */
export function SoonTabs({ tabs }: { tabs: string[] }) {
  return (
    <div
      role="tablist"
      aria-disabled="true"
      className="-mx-3 flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 md:mx-0 md:inline-flex md:flex-wrap md:self-start md:rounded-full md:bg-[#E4E7E1] md:p-1"
    >
      {tabs.map((tab, i) => (
        <span
          key={tab}
          role="tab"
          aria-selected={i === 0}
          aria-disabled="true"
          className={cx(
            'inline-flex h-9 shrink-0 cursor-not-allowed items-center rounded-full px-3.5 text-[14px] font-semibold whitespace-nowrap',
            i === 0 ? 'bg-card text-text-1 shadow-low' : 'text-text-3',
          )}
        >
          {tab}
        </span>
      ))}
    </div>
  );
}
