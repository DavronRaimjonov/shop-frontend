'use client';

import { useAuth } from '@zavoddan/auth';
import { LanguageSwitch } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { cx, FOCUS_RING, Icon } from '@zavoddan/ui';
import { formatPhone } from '@zavoddan/utils';
import Link from 'next/link';
import { MORE_HREFS, NAV, useSignOut } from '@/components/shell/AdminShell';
import { can } from '@/lib/permissions';

/** Telefon: «Yana» (dizayn: MAdminMore) — pastki menyuga sig‘magan bo‘limlar, admin va chiqish. */
export function MoreView() {
  const { t } = useI18n();
  const { me } = useAuth();
  const signOut = useSignOut();
  const items = MORE_HREFS.map((h) => NAV.find((n) => n.href === h)!).filter((n) =>
    can(me, n.perm),
  );
  const staff = me?.roles.staff;
  const name = [me?.firstName, me?.lastName].filter(Boolean).join(' ');

  return (
    <>
      <p className="text-text-2 m-0 text-[14px]">{t('ad.moreHint')}</p>
      <ul className="rounded-container bg-card m-0 flex list-none flex-col px-4 py-1">
        {items.map((n) => (
          <li key={n.href} className="border-border border-t first:border-t-0">
            <Link
              href={n.href}
              className={cx('flex min-h-14 items-center gap-3 py-2.5 text-[15px]', FOCUS_RING)}
            >
              <span className="bg-surface flex size-10 shrink-0 items-center justify-center rounded-full">
                <Icon name={n.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block font-semibold">{t(n.label)}</strong>
                {n.sub ? <span className="text-text-2 block text-[13px]">{t(n.sub)}</span> : null}
              </span>
              <span aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
      {staff ? (
        <section className="rounded-container bg-card flex items-center gap-3 p-4">
          <span className="bg-accent-muted text-on-accent-muted flex size-11 shrink-0 items-center justify-center rounded-full text-[17px] font-extrabold">
            {(name || 'A').slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block truncate">
              {name || (me?.phone ? formatPhone(me.phone) : '')}
            </strong>
            <span className="text-text-2 text-[13px]">{t(`ad.role.${staff.role}`)}</span>
          </span>
          <button
            type="button"
            onClick={() => void signOut()}
            className={cx(
              'text-on-error-muted cursor-pointer border-0 bg-transparent p-0 text-[14px] font-semibold',
              FOCUS_RING,
            )}
          >
            {t('common.logout')}
          </button>
        </section>
      ) : null}
      <LanguageSwitch />
    </>
  );
}
