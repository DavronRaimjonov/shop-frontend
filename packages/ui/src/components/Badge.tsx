import { type HTMLAttributes } from 'react';
import { cx } from '../cx';

export type BadgeColor = 'red' | 'yellow' | 'green' | 'blue';

const COLORS: Record<BadgeColor, string> = {
  red: 'bg-error-muted text-on-error-muted',
  yellow: 'bg-warning-muted text-on-warning-muted',
  green: 'bg-accent-muted text-on-accent-muted',
  blue: 'bg-info-muted text-on-info-muted',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: BadgeColor;
}

export function Badge({ color = 'green', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex h-[22px] items-center gap-1 rounded-full px-2 text-[12px] font-bold whitespace-nowrap',
        COLORS[color],
        className,
      )}
      {...rest}
    />
  );
}
