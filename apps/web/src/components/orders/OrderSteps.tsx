'use client';

import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { cx } from '@zavoddan/ui';

const STEPS: MessageKey[] = [
  'orders.steps.placed',
  'orders.steps.prepared',
  'orders.steps.shipped',
  'orders.steps.delivered',
];

/** Buyurtma bosqichlari chizig‘i (dizayn: kabinetdagi «Qabul qilindi → … → Yetkazildi»). */
export function OrderSteps({ step }: { step: number }) {
  const { t } = useI18n();
  return (
    <ol className="relative m-0 flex list-none items-start gap-1 p-0">
      <span
        className="bg-border-emph absolute top-[13px] right-[12.5%] left-[12.5%] h-0.5"
        aria-hidden="true"
      />
      <span
        className="bg-accent absolute top-[13px] left-[12.5%] h-0.5 transition-all"
        style={{ width: `${(Math.min(step, 3) / 3) * 75}%` }}
        aria-hidden="true"
      />
      {STEPS.map((key, i) => {
        const done = i < step || step === 3;
        const on = i === step && step < 3;
        return (
          <li
            key={key}
            aria-current={on ? 'step' : undefined}
            className={cx(
              'relative flex flex-1 flex-col items-center gap-1.5 text-center text-[12px] font-semibold',
              done || on ? 'text-text-1' : 'text-text-3',
            )}
          >
            <b
              className={cx(
                'flex size-7 items-center justify-center rounded-full text-[12px]',
                done
                  ? 'bg-accent text-white'
                  : on
                    ? 'bg-card text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                    : 'bg-surface text-text-2 shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
              )}
            >
              {done ? '✓' : i + 1}
            </b>
            {t(key)}
          </li>
        );
      })}
    </ol>
  );
}
