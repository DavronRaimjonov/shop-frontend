'use client';

import { cx } from '../cx';
import { FOCUS_RING, HIT_AREA } from './Button';

export interface SegmentedToggleProps<T extends string> {
  /** Guruh nomi, masalan "Til". */
  label: string;
  value: T;
  options: readonly { value: T; label: string; ariaLabel?: string }[];
  onChange: (value: T) => void;
  className?: string;
}

/** Kichik kapsula-tanlagich (til almashtirish uchun). */
export function SegmentedToggle<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cx('bg-surface inline-flex items-center gap-0.5 rounded-full p-1', className)}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            onClick={() => onChange(opt.value)}
            className={cx(
              'h-8 cursor-pointer rounded-full border-0 px-3 text-[13px] font-bold transition-colors',
              HIT_AREA,
              FOCUS_RING,
              active
                ? 'bg-card text-text-1 shadow-low'
                : 'text-text-2 hover:text-text-1 bg-transparent',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
