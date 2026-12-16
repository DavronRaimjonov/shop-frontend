import type { ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

const TONES = {
  error: 'bg-error-muted text-on-error-muted',
  warning: 'bg-warning-muted text-on-warning-muted',
  info: 'bg-info-muted text-on-info-muted',
  accent: 'bg-accent-muted text-on-accent-muted',
} as const;

export interface StateCardProps {
  /** Dumaloq ikonka yoki katta raqam ("404"). */
  icon?: IconName;
  code?: string;
  tone?: keyof typeof TONES;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  /** Sahifaning asosiy sarlavhasi bo‘lsa — h1. */
  headingLevel?: 1 | 2;
}

/** Holat ekrani (dizayn: «Holat ekranlari» — bo‘sh, xato, 404, internet yo‘q). */
export function StateCard({
  icon,
  code,
  tone = 'accent',
  title,
  description,
  actions,
  className,
  headingLevel = 2,
}: StateCardProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div
      className={cx(
        'rounded-container bg-card flex flex-col items-center justify-center gap-2.5 px-6 py-10 text-center',
        className,
      )}
    >
      {code ? (
        <span className="text-accent text-[64px] leading-none font-extrabold">{code}</span>
      ) : icon ? (
        <span
          className={cx('flex size-[88px] items-center justify-center rounded-full', TONES[tone])}
        >
          <Icon name={icon} size={40} />
        </span>
      ) : null}
      <Heading className="m-0 text-[20px] font-extrabold">{title}</Heading>
      {description ? (
        <p className="text-text-2 m-0 max-w-[300px] text-[14px]">{description}</p>
      ) : null}
      {actions ? <div className="mt-1 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  );
}
