'use client';

import { listFactoryShipments } from '@zavoddan/api';
import { RequireAuth, useAuth } from '@zavoddan/auth';
import { errorText, LanguageSwitch } from '@zavoddan/auth/ui';
import { useI18n, type MessageKey } from '@zavoddan/i18n';
import {
  Badge,
  Button,
  cx,
  FOCUS_RING,
  Icon,
  LogoMark,
  Skeleton,
  StateCard,
  TopProgress,
  type IconName,
} from '@zavoddan/ui';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const NAV: { href: string; icon: IconName; label: MessageKey; match: (p: string) => boolean }[] = [
  { href: '/', icon: 'grid', label: 'fp.navDashboard', match: (p) => p === '/' },
  { href: '/orders', icon: 'box', label: 'fp.navOrders', match: (p) => p.startsWith('/orders') },
  { href: '/stock', icon: 'boxCheck', label: 'fp.navStock', match: (p) => p.startsWith('/stock') },
  {
    href: '/products',
    icon: 'factory',
    label: 'fp.navProducts',
    match: (p) => p.startsWith('/products'),
  },
  {
    href: '/profile',
    icon: 'user',
    label: 'fp.navProfile',
    match: (p) => p.startsWith('/profile'),
  },
];

/** Yangi buyurtmalar soni — menyudagi qizil belgi uchun. */
function useNewCount() {
  const { api, status } = useAuth();
  const q = useQuery({
    queryKey: ['factory-shipments', { status: 'new', page: 1 }],
    queryFn: () => listFactoryShipments(api, { status: 'new', page: 1, limit: 20 }),
    enabled: status === 'authenticated',
    refetchInterval: 60_000,
  });
  return q.data?.total ?? 0;
}

/**
 * Zavod paneli qobig‘i (dizayn: «Zavod: ko‘rsatkichlar», planshet va telefon variantlari):
 * kompyuter — 248px yon menyu, planshet (768–1199) — 88px ikonali panel, telefon — pastki menyu.
 */
export function PanelShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth fallback={<Skeleton className="rounded-page m-6 h-96" />}>
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { me, meLoading, meError, refetchMe } = useAuth();
  const pathname = usePathname() ?? '/';
  const newCount = useNewCount();
  const factory = me?.roles.factory;

  if (!me && meError) {
    return (
      <main className="p-6">
        <StateCard
          icon="alert"
          tone="error"
          title={errorText(meError, t)}
          headingLevel={1}
          actions={<Button onClick={refetchMe}>{t('common.retry')}</Button>}
        />
      </main>
    );
  }

  if (!meLoading && me && !factory) {
    return (
      <main className="p-6">
        <StateCard
          icon="alert"
          tone="error"
          title={t('auth.errors.NOT_FACTORY_MEMBER')}
          headingLevel={1}
        />
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh">
      <TopProgress label={t('common.loading')} />
      {/* Planshet + kompyuter: yon panel */}
      <nav
        aria-label={t('fp.nav')}
        className="border-border bg-card sticky top-0 hidden h-dvh w-[88px] shrink-0 flex-col gap-1 border-r px-1 py-5 md:flex xl:w-[248px] xl:px-3.5"
      >
        <Link
          href="/"
          className={cx('rounded-element mb-5 flex items-center gap-2.5 px-2', FOCUS_RING)}
          aria-label="zavoddan"
        >
          <LogoMark size={40} />
          <span className="hidden leading-[1.2] xl:block">
            <span className="block text-[17px] font-extrabold tracking-[-0.03em]">zavoddan</span>
            <span className="text-text-2 block text-[12px]">{t('fp.panel')}</span>
          </span>
        </Link>
        {NAV.map((n) => {
          const on = n.match(pathname);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={on ? 'page' : undefined}
              className={cx(
                'rounded-element relative flex min-h-11 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold xl:h-11 xl:flex-row xl:justify-start xl:gap-3 xl:rounded-full xl:px-3.5 xl:py-0 xl:text-[15px]',
                on
                  ? 'bg-accent-muted text-on-accent-muted'
                  : 'text-text-2 hover:bg-surface hover:text-text-1',
                FOCUS_RING,
              )}
            >
              <Icon name={n.icon} />
              <span className="truncate">{t(n.label)}</span>
              {n.href === '/orders' && newCount > 0 ? (
                <Badge
                  color="red"
                  className="absolute top-0 right-1 h-[18px] px-1.5 text-[11px] xl:static xl:ml-auto xl:h-[22px] xl:px-2 xl:text-[12px]"
                >
                  {newCount}
                </Badge>
              ) : null}
            </Link>
          );
        })}
        <div className="mt-auto hidden flex-col gap-3 xl:flex">
          {factory ? (
            <div className="rounded-container bg-surface px-3.5 py-3 text-[13px]">
              <strong>{factory.name}</strong>
            </div>
          ) : null}
          <LanguageSwitch />
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Telefon: yuqori panel */}
        <header className="border-border bg-card flex items-center gap-2.5 border-b px-3.5 py-3 md:hidden">
          <LogoMark size={34} />
          <strong className="min-w-0 flex-1 truncate">{factory?.name ?? 'zavoddan'}</strong>
          <LanguageSwitch />
        </header>
        <main className="flex min-w-0 flex-1 flex-col gap-4 px-3 pt-3 pb-28 md:gap-5 md:px-8 md:pt-7 md:pb-10">
          {children}
        </main>
      </div>

      {/* Telefon: pastki menyu */}
      <nav
        aria-label={t('fp.nav')}
        className="border-border bg-card fixed inset-x-0 bottom-0 z-40 flex border-t px-1 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden"
      >
        {NAV.map((n) => {
          const on = n.match(pathname);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={on ? 'page' : undefined}
              className={cx(
                'flex min-h-11 min-w-0 flex-1 flex-col items-center gap-1 text-[11px] font-semibold whitespace-nowrap',
                on ? 'text-text-1' : 'text-text-2',
                FOCUS_RING,
              )}
            >
              <span
                className={cx(
                  'relative flex h-[30px] w-14 items-center justify-center rounded-full',
                  on && 'bg-accent-muted text-on-accent-muted',
                )}
              >
                <Icon name={n.icon} size={22} />
                {n.href === '/orders' && newCount > 0 ? (
                  <span className="absolute -top-1 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#D93025] px-1 text-[11px] font-bold text-white">
                    {newCount}
                  </span>
                ) : null}
              </span>
              {t(n.label)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
