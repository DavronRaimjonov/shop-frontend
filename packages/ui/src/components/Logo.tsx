import { cx } from '../cx';

/** Belgi: sariq narx yorlig‘i ichida zavod tomi (dizayn: «Brend» doskasi). */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('bg-brand-yellow inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.29) }}
    >
      <svg width={Math.round(size * 0.675)} height={Math.round(size * 0.675)} viewBox="0 0 24 24">
        <path
          d="M2.5 12 9 4.5h11.5a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H9z"
          fill="#1B211C"
        />
        <circle cx="8" cy="12" r="1.6" fill="#F5B400" />
        <path d="M11.5 16.5v-4l3-2v2l3-2v2l2-1.3v5.3z" fill="#F5B400" />
      </svg>
    </span>
  );
}

export interface LogoProps {
  /** Belgi o‘lchami; yozuv shunga mos kattalashadi. Sayt sarlavhasida — 40. */
  size?: number;
  className?: string;
  /** Belgisiz, faqat so‘z (masalan, footer). */
  wordmarkOnly?: boolean;
}

/** «zavoddan» so‘z belgisi: logotipda kichik harf, Figtree 800, harf oralig‘i −3%. */
export function Logo({ size = 40, className, wordmarkOnly = false }: LogoProps) {
  return (
    <span className={cx('text-text-1 inline-flex items-center gap-2.5', className)}>
      {wordmarkOnly ? null : <LogoMark size={size} />}
      <span
        className="leading-none font-extrabold tracking-[-0.03em]"
        style={{ fontSize: Math.round(size * 0.55) }}
      >
        zavoddan
      </span>
    </span>
  );
}
