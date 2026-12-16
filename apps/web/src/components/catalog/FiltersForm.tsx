'use client';

import { useI18n } from '@zavoddan/i18n';
import { Button, cx, RangeSlider } from '@zavoddan/ui';
import { formatMoney } from '@zavoddan/utils';
import { useState, type FormEvent } from 'react';
import type { PriceBounds } from '@/lib/catalog';
import type { ListingParams } from '@/lib/listing';

const priceInput =
  'h-10 w-full min-w-0 rounded-[10px] border-0 bg-surface px-3 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]';

const digits = (s: string) => s.replace(/\D/g, '').slice(0, 10);
const clamp = (n: number, b: PriceBounds) => Math.min(Math.max(n, b.min), b.max);
const show = (n: number | undefined) => (n ? formatMoney(n * 100, { currency: false }) : '');

/**
 * Filtrlar (dizayn: «Filtrlar» paneli). API'da bor filtrlar: narx oralig‘i va «faqat omborda».
 * Zavod, reyting, chegirma filtrlari backendda hali yo‘q.
 */
export function FiltersForm({
  params,
  onApply,
  onClear,
  idPrefix,
  bounds,
}: {
  bounds: PriceBounds | null;
  params: ListingParams;
  onApply: (patch: Pick<ListingParams, 'min' | 'max' | 'inStock'>) => void;
  onClear: () => void;
  idPrefix: string;
}) {
  const { t, lang } = useI18n();
  const [min, setMin] = useState(show(params.min));
  const [max, setMax] = useState(show(params.max));
  const [inStock, setInStock] = useState(params.inStock);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const minN = Number(digits(min)) || undefined;
    const maxN = Number(digits(max)) || undefined;
    if (minN && maxN && minN > maxN) {
      setError(t('listing.priceInvalid'));
      return;
    }
    setError(null);
    onApply({ min: minN, max: maxN, inStock });
  };

  const errorId = `${idPrefix}-price-error`;

  return (
    <form onSubmit={submit} className="flex flex-col">
      <fieldset className="border-border m-0 flex flex-col gap-2.5 border-0 border-t p-0 py-4">
        <legend className="float-left mb-2.5 w-full p-0 text-[15px] font-bold">
          {t('listing.price')}
        </legend>
        <div className="flex gap-2">
          <label className="flex-1">
            <span className="sr-only">{t('listing.priceFromLabel')}</span>
            <input
              inputMode="numeric"
              placeholder={t('listing.priceFrom')}
              value={min}
              onChange={(e) => setMin(show(Number(digits(e.target.value)) || undefined))}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className={priceInput}
            />
          </label>
          <label className="flex-1">
            <span className="sr-only">{t('listing.priceToLabel')}</span>
            <input
              inputMode="numeric"
              placeholder={t('listing.priceTo')}
              value={max}
              onChange={(e) => setMax(show(Number(digits(e.target.value)) || undefined))}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className={priceInput}
            />
          </label>
        </div>
        {bounds ? (
          <RangeSlider
            className="mt-1"
            min={bounds.min}
            max={bounds.max}
            step={500}
            value={[
              clamp(Number(digits(min)) || bounds.min, bounds),
              clamp(Number(digits(max)) || bounds.max, bounds),
            ]}
            onChange={([lo, hi]) => {
              // Chekkaga surilsa — chegara olib tashlanadi (filtrsiz).
              setMin(lo <= bounds.min ? '' : show(lo));
              setMax(hi >= bounds.max ? '' : show(hi));
              setError(null);
            }}
            labels={[t('listing.priceFromLabel'), t('listing.priceToLabel')]}
            formatValue={(n) => formatMoney(n * 100, { lang })}
          />
        ) : null}
        {error ? (
          <span id={errorId} role="alert" className="text-on-error-muted text-[13px] font-semibold">
            {error}
          </span>
        ) : null}
      </fieldset>
      <div className="border-border flex flex-col gap-2.5 border-t py-4">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[14px]">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="accent-accent size-5"
          />
          {t('listing.inStock')}
        </label>
      </div>
      <div className="border-border flex gap-2 border-t pt-4">
        <Button type="submit" className="flex-1">
          {t('listing.apply')}
        </Button>
        <Button
          variant="ghost"
          className={cx('text-accent')}
          onClick={() => {
            setMin('');
            setMax('');
            setInStock(false);
            setError(null);
            onClear();
          }}
        >
          {t('listing.clear')}
        </Button>
      </div>
    </form>
  );
}
