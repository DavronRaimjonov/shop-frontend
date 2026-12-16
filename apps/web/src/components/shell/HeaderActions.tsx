'use client';

import { useAuth } from '@zavoddan/auth';
import { LanguageSwitch } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { buttonClasses, FOCUS_RING, HIT_AREA, Icon, cx } from '@zavoddan/ui';
import Link from 'next/link';
import { routes } from '@/lib/links';
import { useCartCount } from './useCartCount';

const iconBtn = cx(
  'inline-flex size-10 items-center justify-center rounded-full bg-surface text-text-1 transition-colors hover:bg-border',
  HIT_AREA,
  FOCUS_RING,
);

export function CartCount({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={cx(
        'inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[12px] font-extrabold',
        className,
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

/** Header o‘ng tomoni (kompyuter): saralangan, kabinet/kirish, savat, til. */
export function HeaderActions() {
  const { t } = useI18n();
  const { status } = useAuth();
  const count = useCartCount();
  const authed = status === 'authenticated';

  return (
    <div className="flex items-center gap-2">
      <Link href={routes.favorites} className={iconBtn} aria-label={t('shop.favorites')}>
        <Icon name="heart" />
      </Link>
      <Link
        href={authed ? routes.account : routes.login}
        className={iconBtn}
        aria-label={authed ? t('shop.account') : t('shop.login')}
      >
        <Icon name="user" />
      </Link>
      <Link
        href={routes.cart}
        className={buttonClasses()}
        aria-label={
          count > 0 ? `${t('shop.cart')}. ${t('shop.cartCount', { n: count })}` : undefined
        }
      >
        <Icon name="cart" />
        {t('shop.cart')}
        <CartCount count={count} className="text-accent bg-white" />
      </Link>
      <LanguageSwitch />
    </div>
  );
}
