'use client';

import { RequireAuth, useAuth } from '@zavoddan/auth';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { cx, FOCUS_RING, Icon, Skeleton, type IconName } from '@zavoddan/ui';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { routes } from '@/lib/links';

const NAV: { href: string; icon: IconName; label: MessageKey }[] = [
  { href: routes.account, icon: 'box', label: 'account.orders' },
  { href: routes.favorites, icon: 'heart', label: 'account.favorites' },
  { href: '/account/addresses', icon: 'home', label: 'account.addresses' },
  { href: '/account/profile', icon: 'user', label: 'account.profile' },
];

/** Telefon raqamini qisman yashirish: +998 90 ••• •• 67. */
const maskPhone = (p: string | null | undefined) =>
  p && p.length >= 13 ? `${p.slice(0, 4)} ${p.slice(4, 6)} ••• •• ${p.slice(11, 13)}` : '';

/** Kabinet qobig‘i (dizayn: «Shaxsiy kabinet» — chapda menyu). */
export function AccountShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth fallback={<Skeleton className="rounded-page h-96" />}>
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { me, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const person = me ?? user;
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(' ');
  const initial = (name || person?.phone?.slice(-2) || '?').slice(0, 1).toUpperCase();

  return (
    <div className="flex flex-wrap items-start gap-6">
      <nav
        aria-label={t('account.nav')}
        className="rounded-container bg-card flex w-full flex-col gap-1 p-3 md:w-[260px] md:shrink-0 md:p-4"
      >
        <div className="flex items-center gap-3 px-1.5 pt-1 pb-3 md:pb-4">
          <span
            className="bg-accent-muted text-on-accent-muted flex size-12 items-center justify-center rounded-full text-[18px] font-extrabold"
            aria-hidden="true"
          >
            {initial}
          </span>
          <div className="leading-[1.3]">
            <div className="font-bold">{name || t('account.title')}</div>
            <div className="text-text-2 text-[13px]">{maskPhone(person?.phone)}</div>
          </div>
        </div>
        <ul className="m-0 flex [scrollbar-width:none] list-none gap-1 overflow-x-auto p-0 md:flex-col">
          {NAV.map((n) => {
            const on = pathname === n.href;
            return (
              <li key={n.href} className="shrink-0">
                <Link
                  href={n.href}
                  aria-current={on ? 'page' : undefined}
                  className={cx(
                    'flex h-11 items-center gap-3 rounded-full px-3.5 text-[15px] font-semibold whitespace-nowrap',
                    on
                      ? 'bg-accent-muted text-on-accent-muted'
                      : 'text-text-2 hover:bg-surface hover:text-text-1',
                    FOCUS_RING,
                  )}
                >
                  <Icon name={n.icon} />
                  {t(n.label)}
                </Link>
              </li>
            );
          })}
          <li className="shrink-0">
            <button
              type="button"
              onClick={() => {
                // Avval bosh sahifaga — aks holda himoyalangan sahifa sessiya tugashi bilan login'ga yo‘naltiradi.
                router.replace(routes.home);
                void logout();
              }}
              className={cx(
                'text-on-error-muted hover:bg-error-muted flex h-11 w-full cursor-pointer items-center gap-3 rounded-full border-0 bg-transparent px-3.5 text-[15px] font-semibold whitespace-nowrap',
                FOCUS_RING,
              )}
            >
              <Icon name="chevronLeft" />
              {t('account.logout')}
            </button>
          </li>
        </ul>
      </nav>
      <div className="flex min-w-0 flex-[1_1_640px] flex-col gap-4">{children}</div>
    </div>
  );
}
