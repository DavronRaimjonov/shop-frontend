import { cx } from '../cx';

/** Yuklanish skeleti (dizayn: spinner o‘rniga). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'animate-pulse rounded-lg bg-[linear-gradient(90deg,var(--color-surface)_0%,#E9ECE7_50%,var(--color-surface)_100%)]',
        className,
      )}
    />
  );
}
