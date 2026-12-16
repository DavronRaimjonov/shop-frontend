import { type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '../cx';

export type InputSize = 'md' | 'lg';

const FIELD =
  'rounded-element bg-card text-text-1 shadow-[inset_0_0_0_1px_var(--color-border-emph)] transition-shadow';
const FIELD_FOCUS = 'focus-within:shadow-[inset_0_0_0_2px_var(--color-accent)]';
const FIELD_INVALID = 'shadow-[inset_0_0_0_2px_var(--color-on-error-muted)]';
const SIZES: Record<InputSize, string> = {
  md: 'h-11 text-[15px]',
  lg: 'h-[52px] text-[18px] font-semibold',
};

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  inputSize?: InputSize;
  invalid?: boolean;
  /** Maydon ichidagi chap qo‘shimcha (masalan "+998"). */
  prefix?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  inputSize = 'md',
  invalid = false,
  prefix,
  className,
  ...rest
}: InputProps) {
  return (
    <span
      className={cx(
        'flex w-full items-center gap-2 px-3.5',
        inputSize === 'lg' && 'px-4',
        FIELD,
        invalid ? FIELD_INVALID : FIELD_FOCUS,
        SIZES[inputSize],
        className,
      )}
    >
      {prefix ? <span className="shrink-0 select-none">{prefix}</span> : null}
      <input
        aria-invalid={invalid || undefined}
        className="placeholder:text-text-3 h-full min-w-0 flex-1 border-0 bg-transparent font-[inherit] text-[inherit] outline-none placeholder:font-normal"
        {...rest}
      />
    </span>
  );
}
