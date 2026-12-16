'use client';

import { trackBannerClick, type Banner } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { bannerHref, isExternal } from '@/lib/links';

/** Banner havolasi + bosilganini qayd qilish (POST /banners/{id}/click). */
export function BannerLink({
  banner,
  className,
  style,
  children,
}: {
  banner: Banner;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const { api } = useAuth();
  const href = bannerHref(banner.link);
  const onClick = () => void trackBannerClick(api, banner.id);
  return isExternal(href) ? (
    <a href={href} className={className} style={style} onClick={onClick} rel="noopener">
      {children}
    </a>
  ) : (
    <Link href={href} className={className} style={style} onClick={onClick}>
      {children}
    </Link>
  );
}
