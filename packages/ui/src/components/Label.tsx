import { type LabelHTMLAttributes } from 'react';
import { cx } from '../cx';

export function Label({ className, ...rest }: LabelHTMLAttributes<HTMLLabelElement>) {
  // eslint-disable-next-line jsx-a11y/label-has-associated-control -- htmlFor chaqiruvchi tomonidan beriladi
  return <label className={cx('text-text-2 text-[13px] font-bold', className)} {...rest} />;
}
