'use client';

import { RequireAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { buttonClasses, Skeleton, StateCard } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import Link from 'next/link';
import { routes } from '@/lib/links';
import { useOrder } from './useOrder';

/** «Buyurtma qabul qilindi» (dizayn: «Buyurtma qabul qilindi»). */
export function OrderPlaced({ id }: { id: string }) {
  return (
    <RequireAuth fallback={<Skeleton className="rounded-page h-80" />}>
      <Placed id={id} />
    </RequireAuth>
  );
}

function Placed({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const { data: o, isPending, error } = useOrder(id);
  if (isPending) return <Skeleton className="rounded-page h-80" />;
  if (!o) return <StateCard icon="alert" tone="error" title={errorText(error, t)} />;

  const n = o.shipments.length;
  const steps = [
    { title: t('orders.next1Title'), text: t('orders.next1Text', { n }) },
    { title: t('orders.next2Title'), text: t('orders.next2Text', { n }) },
    { title: t('orders.next3Title'), text: t('orders.next3Text') },
  ];

  return (
    <>
      <section className="rounded-page bg-card flex flex-col items-center gap-3 px-6 py-10 text-center md:px-8">
        <span
          className="bg-accent flex size-20 items-center justify-center rounded-full text-white"
          aria-hidden="true"
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 5 5 9-10" />
          </svg>
        </span>
        <h1 className="m-0 mt-2 text-[26px] font-extrabold tracking-[-0.02em] md:text-[32px]">
          {t('orders.placedTitle')}
        </h1>
        <p className="text-text-2 m-0 text-[16px]">
          {t('orders.placedNumber', { number: `#${o.number}` })} · {t(`orders.status.${o.status}`)}
        </p>
        {o.totals.savingsTotal > 0 ? (
          <span className="bg-brand-yellow text-brand-ink mt-1 inline-flex h-[34px] items-center rounded-full px-4 text-[15px] font-bold">
            {t('orders.placedSaved', { sum: formatMoney(o.totals.savingsTotal, { lang }) })}
          </span>
        ) : null}
      </section>

      <section className="rounded-page bg-card flex flex-col gap-[18px] p-6">
        <h2 className="m-0 text-[20px] font-extrabold">{t('orders.nextTitle')}</h2>
        <ol className="m-0 flex list-none flex-col gap-[18px] p-0">
          {steps.map((s, i) => (
            <li key={s.title} className="flex items-start gap-3.5">
              <b className="bg-accent-muted text-on-accent-muted flex size-8 shrink-0 items-center justify-center rounded-full text-[14px]">
                {i + 1}
              </b>
              <div>
                <strong>{s.title}</strong>
                <div className="text-text-2 text-[14px]">{s.text}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap gap-2.5">
        <Link
          href={`/orders/${o.id}`}
          className={buttonClasses({ size: 'lg', className: 'flex-[1_1_220px]' })}
        >
          {t('orders.track')}
        </Link>
        <Link
          href={routes.home}
          className={buttonClasses({
            size: 'lg',
            variant: 'outline',
            className: 'flex-[1_1_220px]',
          })}
        >
          {t('orders.continueShopping')}
        </Link>
      </div>
    </>
  );
}
