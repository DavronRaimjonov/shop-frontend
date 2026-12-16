'use client';

import { listAdminOrders, type StaffPermission } from '@zavoddan/api';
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
import { formatPhone } from '@zavoddan/utils';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { can } from '@/lib/permissions';

export interface NavItem {
  href: string;
  icon: IconName;
  label: MessageKey;
  /** Planshet panelidagi qisqa nom. */
  short?: MessageKey;
  perm: StaffPermission;
  /** Telefonda «Yana» sahifasidagi izoh. */
  sub?: MessageKey;
}

/** Dizayndagi menyu tartibi (Admin: dashboard). */
export const NAV: NavItem[] = [
  { href: '/', icon: 'pulse', label: 'ad.navDashboard', perm: 'dashboard' },
  {
    href: '/orders',
    icon: 'orders',
    label: 'ad.navOrders',
    short: 'ad.rail.orders',
    perm: 'orders',
  },
  {
    href: '/products',
    icon: 'product',
    label: 'ad.navProducts',
    short: 'ad.rail.products',
    perm: 'products',
    sub: 'ad.moreSub.products',
  },
  { href: '/factories', icon: 'factory', label: 'ad.navFactories', perm: 'factories' },
  { href: '/finance', icon: 'finance', label: 'ad.navFinance', perm: 'payouts' },
  {
    href: '/returns',
    icon: 'returns',
    label: 'ad.navReturns',
    short: 'ad.rail.returns',
    perm: 'returns',
    sub: 'ad.moreSub.returns',
  },
  {
    href: '/buyers',
    icon: 'buyers',
    label: 'ad.navBuyers',
    perm: 'buyers',
    sub: 'ad.moreSub.buyers',
  },
  {
    href: '/content',
    icon: 'image',
    label: 'ad.navContent',
    perm: 'content',
    sub: 'ad.moreSub.content',
  },
  {
    href: '/support',
    icon: 'support',
    label: 'ad.navSupport',
    perm: 'support',
    sub: 'ad.moreSub.support',
  },
  {
    href: '/settings',
    icon: 'settings',
    label: 'ad.navSettings',
    short: 'ad.rail.settings',
    perm: 'catalog',
    sub: 'ad.moreSub.settings',
  },
];

/** Telefon pastki menyusi (dizayn: «Telefon: admin»): 4 bo‘lim + «Yana». */
const TAB_HREFS = ['/', '/orders', '/factories', '/finance'];
export const MORE_HREFS = ['/support', '/products', '/returns', '/buyers', '/content', '/settings'];

const isOn = (href: string, path: string) =>
  href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);

/** Yangi (to‘lov kutayotgan) buyurtmalar soni — menyudagi qizil belgi. */
function useNewOrders(enabled: boolean) {
  const { api, status } = useAuth();
  const q = useQuery({
    queryKey: ['admin-orders', { status: 'created', page: 1, q: '' }],
    queryFn: () => listAdminOrders(api, { status: 'created', page: 1, limit: 20 }),
    enabled: enabled && status === 'authenticated',
    refetchInterval: 60_000,
  });
  return q.data?.total ?? 0;
}

/** Admin qobig‘i. Kompyuter — 248px menyu, planshet — 88px panel, telefon — pastki menyu. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth fallback={<Skeleton className="rounded-page m-6 h-96" />}>
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { me, meLoading, meError, refetchMe } = useAuth();
  const signOut = useSignOut();
  const pathname = usePathname() ?? '/';
  const staff = me?.roles.staff;
  const nav = NAV.filter((n) => can(me, n.perm));
  const newOrders = useNewOrders(can(me, 'orders'));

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

  if (!meLoading && me && !staff) {
    return (
      <main className="p-6">
        <StateCard icon="alert" tone="error" title={t('auth.errors.NOT_STAFF')} headingLevel={1} />
      </main>
    );
  }

  const current = NAV.find((n) => isOn(n.href, pathname));
  const allowed = !current || !me || can(me, current.perm);
  const name = [me?.firstName, me?.lastName].filter(Boolean).join(' ');
  const badge = (href: string) => (href === '/orders' && newOrders > 0 ? newOrders : null);
  const tabs = nav.filter((n) => TAB_HREFS.includes(n.href));
  const moreOn = pathname === '/more' || MORE_HREFS.some((h) => isOn(h, pathname));

  return (
    <div className="flex min-h-dvh">
      <TopProgress label={t('common.loading')} />

      {/* Planshet (88px panel) va kompyuter (248px menyu) */}
      <nav
        aria-label={t('ad.nav')}
        className="border-border bg-card sticky top-0 hidden h-dvh w-[88px] shrink-0 flex-col gap-1 overflow-y-auto border-r px-1 py-3.5 md:flex xl:w-[248px] xl:px-3.5 xl:py-5"
      >
        <Link
          href="/"
          className={cx(
            'rounded-element mb-3 flex items-center justify-center gap-2.5 px-2 xl:mb-5 xl:justify-start',
            FOCUS_RING,
          )}
          aria-label="zavoddan"
        >
          <span className="xl:hidden">
            <LogoMark size={34} />
          </span>
          <span className="hidden xl:block">
            <LogoMark size={40} />
          </span>
          <span className="hidden leading-[1.2] xl:block">
            <span className="block text-[17px] font-extrabold tracking-[-0.03em]">zavoddan</span>
            <span className="text-text-2 block text-[12px]">{t('ad.panel')}</span>
          </span>
        </Link>
        {nav.map((n) => {
          const on = isOn(n.href, pathname);
          const b = badge(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={on ? 'page' : undefined}
              className={cx(
                'group flex flex-col items-center gap-1 py-1.5 text-center text-[11px] leading-[1.15] font-semibold xl:h-[42px] xl:flex-row xl:gap-3 xl:rounded-full xl:px-3.5 xl:py-0 xl:text-left xl:text-[15px]',
                on
                  ? 'text-text-1 xl:bg-accent-muted xl:text-on-accent-muted'
                  : 'text-text-2 xl:hover:bg-surface xl:hover:text-text-1',
                FOCUS_RING,
              )}
            >
              <span
                className={cx(
                  'relative flex h-8 w-[52px] items-center justify-center rounded-full xl:h-auto xl:w-auto',
                  on && 'bg-accent-muted text-on-accent-muted xl:bg-transparent',
                )}
              >
                <Icon name={n.icon} />
                {b ? (
                  <Badge
                    color="red"
                    className="absolute -top-1 right-0.5 h-[18px] px-1.5 text-[11px] xl:hidden"
                  >
                    {b}
                  </Badge>
                ) : null}
              </span>
              <span className="max-w-full truncate xl:hidden">{t(n.short ?? n.label)}</span>
              <span className="hidden truncate xl:inline">{t(n.label)}</span>
              {b ? (
                <Badge color="red" className="ml-auto hidden xl:inline-flex">
                  {b}
                </Badge>
              ) : null}
            </Link>
          );
        })}
        <div className="mt-auto hidden flex-col gap-3 pt-4 xl:flex">
          {staff ? (
            <div className="rounded-container bg-surface flex flex-col gap-0.5 px-3.5 py-3 text-[13px]">
              <strong className="truncate">
                {name || (me?.phone ? formatPhone(me.phone) : '')}
              </strong>
              <span className="text-text-2">{t(`ad.role.${staff.role}`)}</span>
              <button
                type="button"
                onClick={() => void signOut()}
                className={cx(
                  'text-on-error-muted mt-1.5 cursor-pointer self-start border-0 bg-transparent p-0 text-[13px] font-semibold',
                  FOCUS_RING,
                )}
              >
                {t('common.logout')}
              </button>
            </div>
          ) : null}
          <LanguageSwitch />
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Telefon: yuqori panel — sahifa nomi va bildirishnomalar */}
        <header className="border-border bg-card sticky top-0 z-30 flex items-center gap-2.5 border-b px-3.5 py-3 md:hidden">
          <Link
            href="/"
            aria-label="zavoddan"
            className={cx('rounded-element shrink-0', FOCUS_RING)}
          >
            <LogoMark size={34} />
          </Link>
          <strong className="min-w-0 flex-1 truncate text-[18px] font-extrabold tracking-[-0.01em]">
            {current ? t(current.label) : pathname === '/more' ? t('ad.moreTitle') : 'zavoddan'}
          </strong>
          <BellButton />
        </header>
        <main className="flex min-w-0 flex-1 flex-col gap-3 px-3 pt-3 pb-28 md:gap-4 md:px-[22px] md:pt-[22px] md:pb-8 xl:px-8 xl:pt-7 xl:pb-10">
          {allowed ? (
            children
          ) : (
            <StateCard
              icon="alert"
              tone="error"
              title={t('ad.noAccess')}
              description={t('ad.noAccessText')}
              headingLevel={1}
            />
          )}
        </main>
      </div>

      {/* Telefon: pastki menyu */}
      <nav
        aria-label={t('ad.nav')}
        className="border-border bg-card fixed inset-x-0 bottom-0 z-40 flex border-t px-1 pt-2 pb-[max(env(safe-area-inset-bottom),14px)] md:hidden"
      >
        {[
          ...tabs.map((n) => ({ ...n, on: isOn(n.href, pathname) })),
          {
            href: '/more',
            icon: 'more' as const,
            label: 'ad.navMore' as const,
            on: moreOn,
          },
        ].map((n) => {
          const b = badge(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={n.on ? 'page' : undefined}
              className={cx(
                'flex min-h-11 min-w-0 flex-1 flex-col items-center gap-1 text-[11px] font-semibold whitespace-nowrap',
                n.on ? 'text-text-1' : 'text-text-2',
                FOCUS_RING,
              )}
            >
              <span
                className={cx(
                  'relative flex h-[30px] w-14 items-center justify-center rounded-full',
                  n.on && 'bg-accent-muted text-on-accent-muted',
                )}
              >
                <Icon name={n.icon} size={22} />
                {b ? (
                  <span className="absolute -top-1 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#D93025] px-1 text-[11px] font-bold text-white">
                    {b}
                  </span>
                ) : null}
              </span>
              <span className="max-w-full truncate">{t(n.label)}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Dizayndagi qo‘ng‘iroqcha — bildirishnomalar endpointi hali yo‘q. */
export function BellButton({ className = 'inline-flex' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      disabled
      aria-label={`${t('ad.notifications')} — ${t('ad.soon')}`}
      title={`${t('ad.notifications')} — ${t('ad.soon')}`}
      className={cx(
        'bg-surface text-text-2 size-[38px] shrink-0 cursor-not-allowed items-center justify-center rounded-full border-0',
        className,
      )}
    >
      <Icon name="bell" />
    </button>
  );
}

/** Chiqish: avval login sahifasiga, keyin logout — aks holda ?next= bilan qaytib qoladi. */
export function useSignOut() {
  const router = useRouter();
  const { logout } = useAuth();
  return async () => {
    router.replace('/login');
    await logout();
  };
}
