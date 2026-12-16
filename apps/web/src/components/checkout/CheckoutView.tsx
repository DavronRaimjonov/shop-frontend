'use client';

import {
  checkoutPreview,
  createAddress,
  createOrder,
  getAddresses,
  isApiError,
  NETWORK_ERROR,
  updateAddress,
  type Address,
  type PaymentMethod,
} from '@zavoddan/api';
import { RequireAuth, useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
  Badge,
  Button,
  buttonClasses,
  cx,
  FOCUS_RING,
  FormField,
  Icon,
  Input,
  Skeleton,
  StateCard,
  useReportProgress,
} from '@zavoddan/ui';
import { formatLocalPhoneInput, formatMoney, normalizePhone } from '@zavoddan/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ApiImg } from '@/components/ApiImg';
import { useLocalizedName } from '@/components/Localized';
import { openPaymentUrl } from '@/lib/payment';
import { addressLine } from '@/lib/regions';
import { routes } from '@/lib/links';
import {
  AddressFields,
  emptyAddress,
  toAddressInput,
  validateAddress,
  type AddressDraft,
  type AddressErrors,
} from './AddressFields';

const NEW = 'new';

/** Kirgan foydalanuvchi uchun (proxy ham /checkout ni himoyalaydi). */
export function CheckoutPage() {
  return (
    <RequireAuth fallback={<CheckoutSkeleton />}>
      <CheckoutView />
    </RequireAuth>
  );
}

/** Rasmiylashtirish (dizayn: «Buyurtmani rasmiylashtirish», «Telefon: rasmiylashtirish»). */
function CheckoutView() {
  const { t, lang } = useI18n();
  const name = useLocalizedName();
  const { api, me } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const money = (n: number) => formatMoney(n, { lang });

  const preview = useQuery({
    queryKey: ['checkout-preview'],
    queryFn: () => checkoutPreview(api),
    staleTime: 0,
  });
  const addresses = useQuery({ queryKey: ['addresses'], queryFn: () => getAddresses(api) });

  const [addressId, setAddressId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AddressDraft>(emptyAddress);
  const [addrErrors, setAddrErrors] = useState<AddressErrors>({});
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientErrors, setRecipientErrors] = useState<{ name?: string; phone?: string }>({});
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [redirecting, setRedirecting] = useState(false);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useReportProgress(submitting);

  // Idempotency-Key: «Buyurtma berish» bosilganda bir marta; tarmoq uzilib qayta urinilsa — o‘shasi (5.5).
  const idemKey = useRef<string | null>(null);

  const list = useMemo(() => addresses.data ?? [], [addresses.data]);
  const selected: Address | undefined = list.find((a) => a.id === addressId);
  const isNew = addressId === NEW || (addresses.isSuccess && list.length === 0);

  // Boshlang‘ich tanlov: asosiy manzil (yo‘q bo‘lsa — birinchisi yoki yangi).
  useEffect(() => {
    if (!addresses.isSuccess || addressId !== null) return;
    const def = list.find((a) => a.isDefault) ?? list[0];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- server ma'lumoti kelganda bir marta
    setAddressId(def?.id ?? NEW);
  }, [addresses.isSuccess, addressId, list]);

  // Qabul qiluvchi: tanlangan manzildan, yangi manzilda — profildan.
  useEffect(() => {
    if (selected) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tanlov o‘zgarganda forma qiymatlari
      setRecipientName(selected.recipientName);
      setRecipientPhone(formatLocalPhoneInput(selected.recipientPhone));
    } else if (isNew && me) {
      setRecipientName((v) => v || [me.firstName, me.lastName].filter(Boolean).join(' '));
      setRecipientPhone((v) => v || (me.phone ? formatLocalPhoneInput(me.phone) : ''));
    }
  }, [selected, isNew, me]);

  if (preview.isPending || addresses.isPending) return <CheckoutSkeleton />;
  if (preview.isError) {
    return (
      <StateCard
        icon="alert"
        tone="error"
        title={errorText(preview.error, t)}
        actions={<Button onClick={() => void preview.refetch()}>{t('common.retry')}</Button>}
      />
    );
  }
  const p = preview.data;
  if (p.shipments.length === 0) {
    return (
      <StateCard
        icon="cart"
        title={t('checkout.empty')}
        actions={
          <Link href={routes.cart} className={buttonClasses()}>
            {t('shop.goToCart')}
          </Link>
        }
        headingLevel={1}
      />
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const rErr: typeof recipientErrors = {};
    if (!recipientName.trim()) rErr.name = t('checkout.required');
    const phone = normalizePhone(recipientPhone);
    if (!phone) rErr.phone = t('auth.phoneInvalid');
    const aErr = isNew ? validateAddress(draft, t('checkout.required')) : {};
    setRecipientErrors(rErr);
    setAddrErrors(aErr);
    if (Object.keys(rErr).length || Object.keys(aErr).length || !phone) return;

    setSubmitting(true);
    idemKey.current ??= crypto.randomUUID();
    try {
      let id = selected?.id;
      if (isNew) {
        const created = await createAddress(api, {
          ...toAddressInput(draft, recipientName, phone),
          isDefault: list.length === 0,
        });
        id = created.id;
        void queryClient.invalidateQueries({ queryKey: ['addresses'] });
      } else if (
        selected &&
        (selected.recipientName !== recipientName.trim() || selected.recipientPhone !== phone)
      ) {
        await updateAddress(api, selected.id, {
          recipientName: recipientName.trim(),
          recipientPhone: phone,
        });
      }
      if (!id) return;
      const order = await createOrder(
        api,
        { addressId: id, paymentMethod: payment, comment: comment.trim() || undefined },
        idemKey.current,
      );
      idemKey.current = null;
      void queryClient.invalidateQueries({ queryKey: ['cart'] });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      // Karta: to‘lov sahifasiga (5.6.1). Provayder xaridorni /orders/{id} ga qaytaradi.
      const payUrl = payment !== 'cash' ? order.payment?.redirectUrl : null;
      if (payUrl) {
        setRedirecting(true);
        if (openPaymentUrl(payUrl)) return;
        router.replace(`/orders/${order.id}`);
        return;
      }
      router.replace(payment === 'cash' ? `/orders/${order.id}/placed` : `/orders/${order.id}`);
    } catch (err) {
      // Tarmoq/server xatosida kalit saqlanadi (qayta urinish — o‘sha buyurtma); biznes xatosida yangilanadi.
      if (isApiError(err) && err.code !== NETWORK_ERROR && err.status < 500) idemKey.current = null;
      setError(errorText(err, t));
      if (isApiError(err) && err.code === 'CART_HAS_PROBLEMS') void preview.refetch();
    } finally {
      setSubmitting(false);
    }
  };

  const s = p.summary;
  const payOptions: { value: PaymentMethod; label: string; disabled?: boolean }[] = [
    { value: 'cash', label: t('checkout.cash') },
    { value: 'payme', label: t('checkout.payme') },
    { value: 'click', label: t('checkout.click') },
  ];

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Steps />
        <Link
          href={routes.cart}
          className={cx('text-accent ml-auto text-[15px] font-semibold', FOCUS_RING)}
        >
          {t('checkout.backToCart')}
        </Link>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_620px] flex-col gap-4">
          <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[30px]">
            {t('checkout.title')}
          </h1>

          <Section title={t('checkout.recipient')}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              <FormField label={t('checkout.fullName')} error={recipientErrors.name}>
                {(c) => (
                  <Input
                    {...c}
                    invalid={Boolean(recipientErrors.name)}
                    value={recipientName}
                    maxLength={150}
                    autoComplete="name"
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                )}
              </FormField>
              <FormField label={t('checkout.phone')} error={recipientErrors.phone}>
                {(c) => (
                  <Input
                    {...c}
                    prefix="+998"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    invalid={Boolean(recipientErrors.phone)}
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(formatLocalPhoneInput(e.target.value))}
                  />
                )}
              </FormField>
            </div>
          </Section>

          <Section title={t('checkout.address')}>
            <div
              role="radiogroup"
              aria-label={t('checkout.address')}
              className="flex flex-wrap gap-2.5"
            >
              {list.map((a) => (
                <Option
                  key={a.id}
                  name="address"
                  checked={addressId === a.id}
                  onChange={() => setAddressId(a.id)}
                >
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2">
                      {a.label || addressLine({ region: a.region })}
                      {a.isDefault ? (
                        <Badge color="green">{t('checkout.defaultBadge')}</Badge>
                      ) : null}
                    </span>
                    <span className="text-text-2 text-[13px] font-normal">{addressLine(a)}</span>
                  </span>
                </Option>
              ))}
              <Option name="address" checked={isNew} onChange={() => setAddressId(NEW)}>
                {t('checkout.newAddress')}
              </Option>
            </div>
            {isNew ? <AddressFields value={draft} onChange={setDraft} errors={addrErrors} /> : null}
            <div className="rounded-container bg-info-muted text-on-info-muted px-4 py-3 text-[14px]">
              {t('checkout.deliveryNote')}
            </div>
          </Section>

          <Section title={t('checkout.payment')}>
            <div
              role="radiogroup"
              aria-label={t('checkout.payment')}
              className="flex flex-wrap gap-2.5"
            >
              {payOptions.map((o) => (
                <Option
                  key={o.value}
                  name="payment"
                  checked={payment === o.value}
                  disabled={o.disabled}
                  onChange={() => setPayment(o.value)}
                >
                  {o.label}
                  {o.disabled ? (
                    <Badge color="yellow" className="ml-auto">
                      {t('checkout.soon')}
                    </Badge>
                  ) : null}
                </Option>
              ))}
            </div>
            <label className="text-text-2 flex flex-col gap-1.5 text-[13px] font-bold">
              {t('checkout.comment')}
              <textarea
                value={comment}
                maxLength={500}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('checkout.commentPlaceholder')}
                className="rounded-element bg-card text-text-1 min-h-20 resize-y border-0 px-3.5 py-3 text-[15px] font-normal shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]"
              />
            </label>
          </Section>
        </div>

        <aside className="rounded-container bg-card shadow-med flex min-w-[300px] flex-[1_1_100%] flex-col gap-3.5 p-5 md:flex-[0_1_380px] md:p-6">
          <h2 className="m-0 text-[20px] font-extrabold">{t('cart.summary')}</h2>
          {p.shipments.map((g, gi) => (
            <div key={g.factory.id} className="flex flex-col gap-2.5">
              <div className="text-text-2 text-[13px] font-bold uppercase">
                {t('checkout.shipmentN', { factory: g.factory.name, n: gi + 1 })}
              </div>
              {g.items.map((i) => (
                <div key={i.variantId} className="flex items-center gap-3">
                  <span className="bg-surface flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px]">
                    {i.image ? (
                      <ApiImg image={i.image} sizes="48px" className="size-full object-cover" />
                    ) : (
                      <Icon name="box" size={20} className="text-text-3" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 text-[14px]">
                    <div className="truncate">
                      {name(i)}, {i.variantName}
                    </div>
                    <div className="text-text-2 text-[13px]">
                      {t('checkout.qtyTimes', {
                        qty: i.qty,
                        price: formatMoney(i.salePrice, { currency: false }),
                      })}
                    </div>
                  </div>
                  <strong className="text-[14px]">
                    {formatMoney(i.lineTotal, { currency: false })}
                  </strong>
                </div>
              ))}
            </div>
          ))}
          <div className="bg-border h-px" />
          {s.savingsTotal > 0 ? (
            <div className="flex justify-between text-[15px]">
              <span className="text-text-2">{t('checkout.marketTotal')}</span>
              <s className="text-text-2">{formatMoney(s.marketTotal, { currency: false })}</s>
            </div>
          ) : null}
          <div className="flex justify-between text-[15px]">
            <span className="text-text-2">{t('cart.delivery')}</span>
            <span className="text-text-2">
              {s.deliveryTotal > 0 ? money(s.deliveryTotal) : t('cart.deliveryFree')}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <strong className="text-[17px]">{t('cart.total')}</strong>
            <strong className="text-[28px] font-extrabold tracking-[-0.02em]">
              {money(s.grandTotal)}
            </strong>
          </div>
          {s.savingsTotal > 0 ? (
            <span className="bg-brand-yellow text-brand-ink inline-flex h-[30px] items-center self-start rounded-full px-3 text-[13px] font-bold">
              {t('cart.savingsShort', { sum: money(s.savingsTotal) })}
            </span>
          ) : null}
          {!p.canOrder ? <Alert>{t('checkout.cannotOrder')}</Alert> : null}
          {error ? <Alert>{error}</Alert> : null}
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={submitting || redirecting}
            disabled={!p.canOrder}
          >
            {t('checkout.placeOrder')}
          </Button>
          {redirecting ? (
            <span role="status" className="text-text-2 text-center text-[13px]">
              {t('orders.payRedirecting')}
            </span>
          ) : null}
          <span className="text-text-2 text-[12px]">{t('checkout.offer')}</span>
        </aside>
      </div>
    </form>
  );
}

function Steps() {
  const { t } = useI18n();
  const items = [t('checkout.stepCart'), t('checkout.stepDetails'), t('checkout.stepPayment')];
  return (
    <ol className="m-0 flex list-none flex-wrap items-center gap-3 p-0">
      {items.map((label, i) => (
        <li
          key={label}
          aria-current={i === 1 ? 'step' : undefined}
          className={cx(
            'flex items-center gap-2 text-[14px] font-semibold',
            i <= 1 ? 'text-text-1' : 'text-text-3',
          )}
        >
          {i > 0 ? (
            <span
              className={cx('h-0.5 w-8 md:w-12', i <= 1 ? 'bg-accent' : 'bg-border-emph')}
              aria-hidden="true"
            />
          ) : null}
          <b
            className={cx(
              'flex size-7 items-center justify-center rounded-full text-[13px]',
              i <= 1
                ? 'bg-accent text-white'
                : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
            )}
          >
            {i === 0 ? '✓' : i + 1}
          </b>
          {label}
        </li>
      ))}
    </ol>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-page bg-card flex flex-col gap-4 p-4 md:p-6">
      <h2 className="m-0 text-[18px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Option({
  name,
  checked,
  disabled,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={cx(
        'rounded-element flex min-h-12 flex-[1_1_180px] items-center gap-3 px-4 py-3 font-semibold',
        checked
          ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
          : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="accent-accent size-5 shrink-0"
      />
      {children}
    </label>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="flex flex-wrap gap-6" aria-hidden="true">
      <div className="flex min-w-0 flex-[1_1_620px] flex-col gap-4">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="rounded-page h-40" />
        <Skeleton className="rounded-page h-56" />
      </div>
      <Skeleton className="rounded-container h-[420px] flex-[0_1_380px]" />
    </div>
  );
}
