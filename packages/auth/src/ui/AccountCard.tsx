'use client';

import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, Card, Spinner } from '@zavoddan/ui';
import { formatPhone } from '@zavoddan/utils';
import { useState, type ReactNode } from 'react';
import { useAuth } from '../client/provider';
import { errorText } from './errors';

/** Kirgandan keyingi oddiy bosh sahifa: ism/telefon (GET /me) va «Chiqish». */
export function AccountCard({
  children,
  onLoggedOut,
}: {
  children?: ReactNode;
  onLoggedOut?: () => void;
}) {
  const { t } = useI18n();
  const { user, me, meLoading, logout } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const person = me ?? user;
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(' ');
  const phone = person?.phone ? formatPhone(person.phone) : null;

  const onLogout = async () => {
    setPending(true);
    setError(null);
    try {
      // Avval yo‘naltiramiz — aks holda himoyalangan sahifa sessiya tugashi bilan
      // `/login?next=…` ga o‘tib ketadi va qayta kirganda o‘sha sahifaga qaytadi.
      onLoggedOut?.();
      await logout();
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card variant="section" className="flex w-full max-w-[560px] flex-col gap-5 p-6 sm:p-9">
      <h1 className="m-0 text-[28px] leading-tight font-extrabold tracking-[-0.02em]">
        {t('home.greeting', { name: name || phone || '' })}
      </h1>
      <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3">
        <dt className="text-text-2 text-[13px] font-bold">{t('home.phone')}</dt>
        <dd className="m-0 font-semibold">{phone ?? t('home.noPhone')}</dd>
        {children}
      </dl>
      {meLoading ? <Spinner label={t('common.loading')} className="text-accent" /> : null}
      {error ? <Alert>{error}</Alert> : null}
      <Button
        variant="outline"
        size="lg"
        onClick={onLogout}
        loading={pending}
        className="self-start"
      >
        {t('common.logout')}
      </Button>
    </Card>
  );
}

/** AccountCard ichidagi qo‘shimcha qator. */
export function AccountRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-text-2 text-[13px] font-bold">{label}</dt>
      <dd className="m-0 font-semibold">{children}</dd>
    </>
  );
}
