'use client';

import { useAuth } from '@zavoddan/auth';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { cx, FOCUS_RING, Icon, type IconName } from '@zavoddan/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { routes } from '@/lib/links';
import { CartCount } from './HeaderActions';
import { useCartCount } from './useCartCount';

const TABS: { href: string; icon: IconName; label: MessageKey; match: (p: string) => boolean }[] = [
  { href: routes.home, icon: 'home', label: 'shop.home', match: (p) => p === '/' },
  {
    href: routes.catalog,
    icon: 'grid',
    label: 'shop.catalog',
    match: (p) => p.startsWith('/catalog') || p.startsWith('/search') || p.startsWith('/product'),
  },
  { href: routes.cart, icon: 'cart', label: 'shop.cart', match: (p) => p.startsWith('/cart') },
  {
    href: routes.favorites,
    icon: 'heart',
    label: 'shop.favorites',
    match: (p) => p.startsWith('/favorites'),
  },
  {
    href: routes.account,
    icon: 'user',
    label: 'shop.account',
    match: (p) => p.startsWith('/account') || p.startsWith('/login'),
  },
];

/** Telefon va planshet (<1024px): pastki menyu, 5 ta bo‘lim (dizayn: gamburger menyu yo‘q). */
export function TabBar() {
  const pathname = usePathname();
  // Telefonda mahsulot sahifasining pastida o‘z xarid paneli bor (dizayn: «Telefon: mahsulot»).
  // Planshetda u panel yo‘q — menyu ko‘rinadi.
  if (pathname?.startsWith('/product/'))
    return <TabBarView pathname={pathname} className="hidden md:flex lg:hidden" />;
  return <TabBarView pathname={pathname} />;
}

/** Suspense fallback uchun — faol bo‘limsiz. */
export function TabBarView({
  pathname,
  className = 'flex lg:hidden',
}: {
  pathname: string | null;
  className?: string;
}) {
  const { t } = useI18n();
  const { status } = useAuth();
  const count = useCartCount();

  return (
    <nav
      aria-label={t('shop.mainMenu')}
      className={cx(
        'border-border bg-card fixed inset-x-0 bottom-0 z-40 border-t px-1 pt-2 pb-[max(env(safe-area-inset-bottom),12px)]',
        className,
      )}
    >
      {TABS.map((tab) => {
        const active = pathname ? tab.match(pathname) : false;
        const href =
          tab.href === routes.account && status !== 'authenticated' ? routes.login : tab.href;
        return (
          <Link
            key={tab.href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cx(
              'rounded-element flex min-h-11 min-w-0 flex-1 flex-col items-center gap-1 text-[11px] font-semibold whitespace-nowrap',
              FOCUS_RING,
              active ? 'text-text-1' : 'text-text-2',
            )}
          >
            <span
              className={cx(
                'relative flex h-[30px] w-14 items-center justify-center rounded-full',
                active && 'bg-accent-muted text-on-accent-muted',
              )}
            >
              <Icon name={tab.icon} size={22} />
              {tab.icon === 'cart' ? (
                <CartCount
                  count={count}
                  className="bg-accent absolute -top-1 right-1 h-[18px] min-w-[18px] text-[11px] text-white"
                />
              ) : null}
            </span>
            {t(tab.label)}
          </Link>
        );
      })}
    </nav>
  );
}
