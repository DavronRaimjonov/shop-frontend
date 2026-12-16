'use client';

import { useI18n } from '@zavoddan/i18n';
import { cx, FOCUS_RING, HIT_AREA } from '@zavoddan/ui';

const btn = cx(
  'inline-flex size-[34px] cursor-pointer items-center justify-center rounded-full border-0 bg-card text-[18px] font-bold text-text-1 disabled:cursor-not-allowed disabled:opacity-40',
  HIT_AREA,
  FOCUS_RING,
);

/** Miqdor: − 1 + (1 … max). */
export function QtyStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="bg-surface flex items-center gap-1 rounded-full p-1">
      <button
        type="button"
        className={btn}
        aria-label={t('product.decrease')}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <label>
        <span className="sr-only">{t('product.quantity')}</span>
        <input
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, '')) || 1;
            onChange(Math.min(Math.max(n, 1), max));
          }}
          className="w-9 border-0 bg-transparent text-center text-[15px] font-bold outline-none"
        />
      </label>
      <button
        type="button"
        className={btn}
        aria-label={t('product.increase')}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
