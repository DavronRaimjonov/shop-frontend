import { type HTMLAttributes } from 'react';
import { cx } from '../cx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** section — sahifa bo‘limi (28px radius, 24px padding); card — kichik kartochka (16px). */
  variant?: 'section' | 'card';
}

export function Card({ variant = 'card', className, ...rest }: CardProps) {
  return (
    <div
      className={cx(
        'bg-card',
        variant === 'section' ? 'rounded-page p-6' : 'rounded-container',
        className,
      )}
      {...rest}
    />
  );
}
