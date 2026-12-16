'use client';

import type { FactoryInfo, ProductDetail, ProductVariant } from '@zavoddan/api';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { cx, FOCUS_RING } from '@zavoddan/ui';
import { useId, useRef, useState, type KeyboardEvent } from 'react';

type Tab = 'description' | 'specs' | 'factory';

/** Tavsif · Xususiyatlar · Zavod haqida (sharhlar — backendda hali yo‘q). ARIA tabs, ← → bilan. */
export function ProductTabs({
  product: p,
  factory,
  variant,
}: {
  product: ProductDetail;
  factory: FactoryInfo | null;
  variant: ProductVariant | undefined;
}) {
  const { t, lang } = useI18n();
  const id = useId();
  const tabs: { key: Tab; label: MessageKey }[] = [
    { key: 'description', label: 'product.description' },
    { key: 'specs', label: 'product.specs' },
    ...(factory ? [{ key: 'factory' as const, label: 'product.aboutFactory' as const }] : []),
  ];
  const [active, setActive] = useState<Tab>('description');
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (e: KeyboardEvent) => {
    const i = tabs.findIndex((x) => x.key === active);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    if (!tab) return;
    setActive(tab.key);
    refs.current[tab.key]?.focus();
  };

  const description =
    (lang === 'ru' ? p.descriptionRu : p.descriptionUz) ?? p.descriptionUz ?? p.descriptionRu;
  const specs: [string, string][] = [
    ...Object.entries(p.attributes ?? {}),
    ...(variant?.sku ? [[t('product.sku'), variant.sku] as [string, string]] : []),
  ];

  return (
    <section aria-label={t('product.tabs')} className="flex flex-col gap-4">
      <div
        role="tablist"
        onKeyDown={onKeyDown}
        className="inline-flex flex-wrap gap-1 self-start rounded-full bg-[#E4E7E1] p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            ref={(el) => {
              refs.current[tab.key] = el;
            }}
            role="tab"
            id={`${id}-${tab.key}-tab`}
            aria-selected={active === tab.key}
            aria-controls={`${id}-${tab.key}-panel`}
            tabIndex={active === tab.key ? 0 : -1}
            onClick={() => setActive(tab.key)}
            className={cx(
              'h-10 cursor-pointer rounded-full border-0 px-4 text-[15px] font-semibold',
              active === tab.key ? 'bg-card text-text-1 shadow-low' : 'text-text-2 bg-transparent',
              FOCUS_RING,
            )}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={`${id}-${tab.key}-panel`}
          aria-labelledby={`${id}-${tab.key}-tab`}
          hidden={active !== tab.key}
          tabIndex={0}
          className={cx('rounded-page bg-card p-6', FOCUS_RING)}
        >
          {tab.key === 'description' ? (
            <p className="text-text-2 m-0 max-w-[760px] text-[15px] leading-[1.6] whitespace-pre-line">
              {description || t('product.noDescription')}
            </p>
          ) : tab.key === 'specs' ? (
            <dl className="m-0 max-w-[560px]">
              {specs.map(([k, v]) => (
                <div
                  key={k}
                  className="border-border flex justify-between gap-3 border-b py-2.5 text-[14px] last:border-b-0"
                >
                  <dt className="text-text-2">{k}</dt>
                  <dd className="m-0 text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          ) : factory ? (
            <div className="flex max-w-[760px] flex-col gap-3">
              <h2 className="m-0 text-[20px] font-extrabold">{factory.name}</h2>
              {factory.about ? (
                <p className="text-text-2 m-0 text-[15px] leading-[1.6]">{factory.about}</p>
              ) : null}
              <dl className="m-0">
                {factory.region ? (
                  <div className="flex gap-3 py-1 text-[14px]">
                    <dt className="text-text-2">{t('product.region')}:</dt>
                    <dd className="m-0 font-semibold">{factory.region}</dd>
                  </div>
                ) : null}
                {factory.foundedYear ? (
                  <div className="flex gap-3 py-1 text-[14px]">
                    <dt className="text-text-2">{t('product.founded')}:</dt>
                    <dd className="m-0 font-semibold">{factory.foundedYear}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null}
        </div>
      ))}
    </section>
  );
}
