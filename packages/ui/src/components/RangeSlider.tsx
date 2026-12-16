'use client';

import { cx } from '../cx';

export interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  /** Ekran o‘quvchilar uchun: chap va o‘ng tutqich nomlari. */
  labels: [string, string];
  /** Tutqich qiymatini o‘qish uchun (aria-valuetext), masalan "18 500 so‘m". */
  formatValue?: (n: number) => string;
  className?: string;
}

/*
 * Ikki tomonli diapazon: ikkita ustma-ust <input type="range">. Trek bosilmaydi (pointer-events: none),
 * faqat tutqichlar — shuning uchun ikkala tutqichni ham sichqoncha/barmoq/klaviatura bilan surish mumkin.
 */
const THUMB =
  'pointer-events-none absolute inset-x-0 top-0 m-0 h-5 w-full appearance-none bg-transparent outline-none ' +
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[inset_0_0_0_2px_var(--color-accent),var(--shadow-low)] ' +
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[inset_0_0_0_2px_var(--color-accent),var(--shadow-low)] ' +
  'focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-accent ' +
  'focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-accent';

export function RangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  labels,
  formatValue,
  className,
}: RangeSliderProps) {
  const span = Math.max(1, max - min);
  const [lo, hi] = value;
  const left = ((lo - min) / span) * 100;
  const right = 100 - ((hi - min) / span) * 100;

  return (
    <div className={cx('relative h-5', className)}>
      <div
        className="bg-border-emph absolute inset-x-0 top-[9px] h-[3px] rounded-full"
        aria-hidden="true"
      />
      <div
        className="bg-accent absolute top-[9px] h-[3px] rounded-full"
        style={{ left: `${left}%`, right: `${right}%` }}
        aria-hidden="true"
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={lo}
        aria-label={labels[0]}
        aria-valuetext={formatValue?.(lo)}
        onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])}
        // Ikkala tutqich bir joyda bo‘lsa, chapdagisi ustida turadi (aks holda uni surib bo‘lmaydi).
        className={cx(THUMB, lo >= max - step && 'z-10')}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={hi}
        aria-label={labels[1]}
        aria-valuetext={formatValue?.(hi)}
        onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])}
        className={THUMB}
      />
    </div>
  );
}
