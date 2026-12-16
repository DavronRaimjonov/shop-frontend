'use client';

import type { OrderDetail } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, Spinner } from '@zavoddan/ui';
import { useEffect, useState } from 'react';
import { awaitingPayment } from './useOrder';
import { usePayOrder } from './usePayOrder';

/** Faol bo‘lsa — har soniyada joriy vaqt (teskari sanoq va kutish oynasi uchun). */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * Karta buyurtmasining to‘lov holati (5.6.1): tekshirilmoqda → qabul qilindi / qayta to‘lash /
 * muddati o‘tdi. Naqd buyurtmada hech narsa ko‘rsatmaydi.
 */
export function PaymentPanel({ order: o, pollUntil }: { order: OrderDetail; pollUntil: number }) {
  const { t } = useI18n();
  const pay = usePayOrder();
  const card = o.paymentMethod !== 'cash';
  const unpaid = card && o.status === 'created';
  const now = useNow(unpaid);

  if (!card) return null;

  if (o.status === 'paid') {
    return (
      <div
        role="status"
        className="rounded-container bg-accent-muted text-on-accent-muted px-4 py-3 text-[15px] font-semibold"
      >
        {t('orders.payReceived')}
      </div>
    );
  }

  if (o.status === 'cancelled' && o.paymentStatus !== 'paid' && !o.cancelReason) {
    return <Alert tone="info">{t('orders.payExpired')}</Alert>;
  }

  if (!unpaid) return null;

  const checking = awaitingPayment(o) && now < pollUntil;
  const left = o.payment?.expiresAt ? new Date(o.payment.expiresAt).getTime() - now : null;

  return (
    <div className="rounded-container bg-warning-muted text-on-warning-muted flex flex-col gap-2.5 px-4 py-3.5">
      {checking ? (
        <div role="status" className="flex items-start gap-2.5">
          <Spinner size={20} label={t('orders.payChecking')} className="mt-0.5 shrink-0" />
          <div>
            <strong className="block">{t('orders.payChecking')}</strong>
            <span className="text-[14px]">{t('orders.payCheckingText')}</span>
          </div>
        </div>
      ) : (
        <strong>{t('orders.payNotDone')}</strong>
      )}
      {left !== null && left > 0 ? (
        <span className="text-[14px] tabular-nums">
          {t('orders.payTimeLeft', { time: mmss(left) })}
        </span>
      ) : null}
      <Button
        size="sm"
        className="self-start"
        loading={pay.isPending}
        onClick={() => pay.mutate({ id: o.id, redirectUrl: o.payment?.redirectUrl })}
      >
        {o.payment?.status === 'created' ? t('orders.payNow') : t('orders.payAgain')}
      </Button>
    </div>
  );
}
