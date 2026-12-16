import { type ButtonHTMLAttributes, type Ref } from 'react';
import { cx } from '../cx';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'bg-accent-muted text-on-accent-muted hover:bg-accent-muted-hover',
  outline: 'bg-card text-text-1 shadow-[inset_0_0_0_1px_var(--color-border-emph)] hover:bg-surface',
  ghost: 'bg-transparent text-text-1 hover:bg-surface',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-[14px]',
  md: 'h-10 px-[18px] text-[15px]',
  lg: 'h-12 px-6 text-[16px]',
};

/**
 * Bosiladigan joyni kamida 44px qiladi (ko‘rinadigan balandlik 32/40px bo‘lsa ham).
 * Elementning o‘zi `position` bilan bo‘lishi kerak — `absolute` elementlarda shu klassni ishlating.
 */
export const HIT_EXPAND =
  "after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:min-h-full after:min-w-11 after:-translate-y-1/2 after:content-['']";

/** HIT_EXPAND + `relative` (oddiy oqimdagi elementlar uchun). */
export const HIT_AREA = `relative ${HIT_EXPAND}`;

export const FOCUS_RING =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return cx(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 font-semibold whitespace-nowrap no-underline transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait',
    HIT_AREA,
    FOCUS_RING,
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Yuklanish: tugma bloklanadi, spinner ko‘rinadi. */
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {loading ? <Spinner size={size === 'sm' ? 14 : 18} /> : null}
      {children}
    </button>
  );
}
