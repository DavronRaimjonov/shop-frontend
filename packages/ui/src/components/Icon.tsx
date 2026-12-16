import type { SVGProps } from 'react';

/** Dizayndagi chiziqli ikonkalar (24×24, stroke 2). */
const PATHS = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  heart: (
    <path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.4 11h11l2-8H6.2" />
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
    </>
  ),
  home: <path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  factory: <path d="M3 21V10l6 4V10l6 4V6l6 4v11z" />,
  boxCheck: (
    <>
      <path d="m12 3 8 4v10l-8 4-8-4V7z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  box: <path d="m12 3 8 4v10l-8 4-8-4V7z" />,
  wifiOff: (
    <>
      <path d="M2 8.8a15 15 0 0 1 4.2-2.6M9 5.2A15 15 0 0 1 22 8.8M5 12.5a10 10 0 0 1 3-1.9M16.5 11a10 10 0 0 1 2.5 1.5M8.5 16.1a5 5 0 0 1 7 0" />
      <path d="M12 20h.01M3 3l18 18" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3 2 20h20z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  chevronRight: <path d="m9 6 6 6-6 6" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  pause: <path d="M9 5v14M15 5v14" />,
  pulse: <path d="M3 12h4l3 8 4-16 3 8h4" />,
  finance: <path d="M3 6h18v13H3zM3 10h18" />,
  returns: <path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />,
  buyers: (
    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c1-4 4-6 7-6s6 2 7 6M17 11a3 3 0 0 0 0-6M22 21c-.5-2.5-2-4.2-4-5" />
  ),
  support: <path d="M4 4h16v12H8l-4 4z" />,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  product: <path d="m12 3 8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10" />,
  orders: <path d="M6 2h12l2 5H4zM4 7h16v13H4z" />,
  image: <path d="M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01" />,
  settings: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3" />,
  play: <path d="M7 4.5v15l12-7.5z" />,
} as const;

export type IconName = keyof typeof PATHS;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  /** Ma'noli ikonka uchun (yolg‘iz turgan bo‘lsa). Berilmasa — bezak. */
  label?: string;
}

export function Icon({ name, size = 20, label, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
