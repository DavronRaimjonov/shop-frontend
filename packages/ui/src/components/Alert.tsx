import { type HTMLAttributes } from 'react';
import { cx } from '../cx';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'error' | 'warning' | 'info';
}

const TONES = {
  error: 'bg-error-muted text-on-error-muted',
  warning: 'bg-warning-muted text-on-warning-muted',
  info: 'bg-info-muted text-on-info-muted',
} as const;

/** Forma darajasidagi xabar (masalan, backend xatosi). */
export function Alert({ tone = 'error', className, ...rest }: AlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'rounded-element px-3.5 py-2.5 text-[14px] font-semibold',
        TONES[tone],
        className,
      )}
      {...rest}
    />
  );
}
