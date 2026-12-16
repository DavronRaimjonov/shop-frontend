'use client';

import type { FactoryInfo, Paginated, ProductCard } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Badge, cx, FOCUS_RING, Icon, StateCard } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ApiImg } from '@/components/ApiImg';
import { Pagination } from '@/components/catalog/Pagination';
import { ProductGrid } from '@/components/catalog/ProductGrid';
import { PAGE_SIZE, type ListingParams } from '@/lib/listing';

type Tab = 'products' | 'about';

/** Zavod do‘koni (dizayn: «Zavod sahifasi (xaridor uchun)» va «Telefon: zavod do‘koni»). */
export function FactoryView({
  factory: f,
  products,
  params,
}: {
  factory: FactoryInfo;
  products: Paginated<ProductCard>;
  params: ListingParams;
}) {
  const { t } = useI18n();
  const id = useId();
  const [tab, setTab] = useState<Tab>('products');
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ products: null, about: null });
  const tabs: { key: Tab; label: string }[] = [
    { key: 'products', label: t('factory.tabProducts', { n: products.total }) },
    { key: 'about', label: t('factory.tabAbout') },
  ];

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next: Tab = tab === 'products' ? 'about' : 'products';
    setTab(next);
    refs.current[next]?.focus();
  };

  const subtitle = [f.region, f.foundedYear ? t('factory.since', { year: f.foundedYear }) : null]
    .filter(Boolean)
    .join(' · ');

  // Faqat backend bergan ko‘rsatkichlar (bo‘sh/0 bo‘lsa ko‘rsatilmaydi).
  const stats: { value: ReactNode; label: string }[] = [
    ...(f.ratingCount > 0 && f.rating
      ? [
          {
            value: `★ ${f.rating.toFixed(1)}`,
            label: t('factory.reviews', {
              n: formatMoney(f.ratingCount * 100, { currency: false }),
            }),
          },
        ]
      : []),
    { value: products.total, label: t('factory.products') },
    ...(f.onTimeRate !== null
      ? [{ value: `${Math.round(f.onTimeRate)}%`, label: t('factory.onTime') }]
      : []),
  ];

  const about = (
    <p className="text-text-2 m-0 text-[14px] leading-[1.55] whitespace-pre-line">
      {f.about || t('factory.noAbout')}
    </p>
  );

  return (
    <>
      {/* Muqova, logotip, nom */}
      <section className="bg-card md:rounded-page -mx-3 -mt-3 overflow-hidden md:mx-0 md:mt-0">
        <div className="bg-accent relative h-[150px] md:h-[220px]">
          {f.cover ? (
            <ApiImg
              image={f.cover}
              sizes="(min-width: 1280px) 1232px, 100vw"
              priority
              className="absolute inset-0 size-full object-cover object-[center_40%]"
            />
          ) : null}
          <span
            className="absolute inset-0 bg-[linear-gradient(0deg,#0B3A2299_0%,#0B3A2200_60%)]"
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3 px-4 pb-4 md:px-7 md:pb-6">
          <div className="bg-card text-text-3 -mt-10 flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] shadow-[0_0_0_4px_var(--color-card),var(--shadow-med)] md:-mt-12 md:size-28 md:rounded-[24px]">
            {f.logo ? (
              <ApiImg
                image={f.logo}
                sizes="112px"
                alt={t('factory.logoAlt', { name: f.name })}
                className="size-full object-cover"
              />
            ) : (
              <Icon name="factory" size={40} />
            )}
          </div>
          <div className="min-w-[220px] flex-1 md:pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="m-0 text-[20px] font-extrabold tracking-[-0.02em] md:text-[30px]">
                {f.name}
              </h1>
              <Badge color="green">{t('factory.verified')}</Badge>
            </div>
            {subtitle ? (
              <div className="text-text-2 mt-1 text-[12px] md:text-[15px]">{subtitle}</div>
            ) : null}
          </div>
        </div>
        <dl className="border-border m-0 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] border-t">
          {stats.map((s, i) => (
            <div
              key={i}
              className={cx('px-4 py-3 md:px-7 md:py-4', i > 0 && 'border-border border-l')}
            >
              <dd className="m-0 text-[20px] font-extrabold md:text-[22px]">{s.value}</dd>
              <dt className="text-text-2 text-[13px]">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div
        role="tablist"
        onKeyDown={onKeyDown}
        className="flex gap-1 self-stretch rounded-full bg-[#E4E7E1] p-1 md:inline-flex md:self-start"
      >
        {tabs.map((x) => (
          <button
            key={x.key}
            ref={(el) => {
              refs.current[x.key] = el;
            }}
            role="tab"
            id={`${id}-${x.key}-tab`}
            aria-selected={tab === x.key}
            aria-controls={`${id}-${x.key}-panel`}
            tabIndex={tab === x.key ? 0 : -1}
            onClick={() => setTab(x.key)}
            className={cx(
              'h-10 flex-1 cursor-pointer rounded-full border-0 px-4 text-[14px] font-semibold whitespace-nowrap md:flex-none md:text-[15px]',
              tab === x.key ? 'bg-card text-text-1 shadow-low' : 'text-text-2 bg-transparent',
              FOCUS_RING,
            )}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="min-w-0 flex-[1_1_640px]">
          <div
            role="tabpanel"
            id={`${id}-products-panel`}
            aria-labelledby={`${id}-products-tab`}
            hidden={tab !== 'products'}
            className="flex flex-col gap-3.5"
          >
            {products.items.length > 0 ? (
              <ProductGrid products={products.items} priorityCount={4} />
            ) : (
              <StateCard icon="box" title={t('factory.noProducts')} />
            )}
            <Pagination
              params={params}
              totalPages={Math.max(1, Math.ceil(products.total / PAGE_SIZE))}
            />
          </div>
          <div
            role="tabpanel"
            id={`${id}-about-panel`}
            aria-labelledby={`${id}-about-tab`}
            hidden={tab !== 'about'}
            className="rounded-page bg-card p-6"
          >
            <h2 className="m-0 mb-2.5 text-[18px] font-extrabold">{t('factory.about')}</h2>
            {about}
          </div>
        </div>

        <aside className="flex min-w-[280px] flex-[0_1_320px] flex-col gap-3">
          <div className="rounded-container bg-card hidden flex-col gap-2.5 p-5 md:flex">
            <h2 className="m-0 text-[18px] font-extrabold">{t('factory.about')}</h2>
            {about}
          </div>
          <div className="rounded-container bg-accent-muted text-on-accent-muted flex flex-col gap-1.5 p-5 text-[14px]">
            <strong className="text-[16px]">{t('factory.whyCheap')}</strong>
            {t('factory.whyCheapText')}
          </div>
        </aside>
      </div>
    </>
  );
}
