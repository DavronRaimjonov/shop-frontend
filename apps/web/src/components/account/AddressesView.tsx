'use client';

import { createAddress, deleteAddress, getAddresses, updateAddress } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
  Badge,
  Button,
  FormField,
  Input,
  Skeleton,
  StateCard,
  useToast,
} from '@zavoddan/ui';
import { formatLocalPhoneInput, formatPhone, normalizePhone } from '@zavoddan/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import {
  AddressFields,
  emptyAddress,
  toAddressInput,
  validateAddress,
  type AddressDraft,
  type AddressErrors,
} from '@/components/checkout/AddressFields';
import { addressLine } from '@/lib/regions';

/** Manzillarim: ro‘yxat, asosiy qilish, o‘chirish, yangi qo‘shish. */
export function AddressesView() {
  const { t } = useI18n();
  const { api, me } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const q = useQuery({ queryKey: ['addresses'], queryFn: () => getAddresses(api) });
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<AddressDraft>(emptyAddress);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rErr, setRErr] = useState<{ name?: string; phone?: string }>({});

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['addresses'] });
  const onError = (e: unknown) => toast({ message: errorText(e, t), tone: 'error' });

  const makeDefault = useMutation({
    mutationFn: (id: string) => updateAddress(api, id, { isDefault: true }),
    onSuccess: refresh,
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteAddress(api, id),
    onSuccess: refresh,
    onError,
  });
  const create = useMutation({
    mutationFn: (body: Parameters<typeof createAddress>[1]) => createAddress(api, body),
    onSuccess: () => {
      refresh();
      setAdding(false);
      setDraft(emptyAddress);
      toast({ message: t('account.saved'), tone: 'success' });
    },
  });

  const openForm = () => {
    setAdding(true);
    setName((v) => v || [me?.firstName, me?.lastName].filter(Boolean).join(' '));
    setPhone((v) => v || (me?.phone ? formatLocalPhoneInput(me.phone) : ''));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const a = validateAddress(draft, t('checkout.required'));
    const p = normalizePhone(phone);
    const r: typeof rErr = {};
    if (!name.trim()) r.name = t('checkout.required');
    if (!p) r.phone = t('auth.phoneInvalid');
    setErrors(a);
    setRErr(r);
    if (Object.keys(a).length || Object.keys(r).length || !p) return;
    create.mutate({ ...toAddressInput(draft, name, p), isDefault: (q.data?.length ?? 0) === 0 });
  };

  if (q.isPending) return <Skeleton className="rounded-page h-64" />;
  if (q.isError) return <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />;

  return (
    <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <h1 className="m-0 mr-auto text-[22px] font-extrabold">{t('account.addresses')}</h1>
        {adding ? null : (
          <Button variant="outline" size="sm" onClick={openForm}>
            {t('account.addAddress')}
          </Button>
        )}
      </div>
      {q.data.length === 0 && !adding ? (
        <p className="text-text-2 m-0">{t('account.noAddresses')}</p>
      ) : null}
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {q.data.map((a) => (
          <li
            key={a.id}
            className={`rounded-element bg-surface flex flex-wrap items-center gap-3 p-3.5 ${a.isDefault ? 'shadow-[inset_0_0_0_2px_var(--color-accent)]' : ''}`}
          >
            <div className="min-w-[200px] flex-1">
              <div className="flex items-center gap-2">
                <strong>{a.label || a.region}</strong>
                {a.isDefault ? <Badge color="green">{t('checkout.defaultBadge')}</Badge> : null}
              </div>
              <div className="text-text-2 text-[13px]">{addressLine(a)}</div>
              <div className="text-text-2 text-[13px]">
                {a.recipientName}, {formatPhone(a.recipientPhone)}
              </div>
            </div>
            <div className="flex gap-1">
              {a.isDefault ? null : (
                <Button
                  size="sm"
                  variant="ghost"
                  loading={makeDefault.isPending && makeDefault.variables === a.id}
                  onClick={() => makeDefault.mutate(a.id)}
                >
                  {t('account.makeDefault')}
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="text-on-error-muted"
                loading={remove.isPending && remove.variables === a.id}
                onClick={() => remove.mutate(a.id)}
              >
                {t('account.delete')}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {adding ? (
        <form
          onSubmit={submit}
          noValidate
          className="border-border flex flex-col gap-3 border-t pt-4"
        >
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
            <FormField label={t('checkout.fullName')} error={rErr.name}>
              {(c) => (
                <Input
                  {...c}
                  invalid={Boolean(rErr.name)}
                  value={name}
                  maxLength={150}
                  onChange={(e) => setName(e.target.value)}
                />
              )}
            </FormField>
            <FormField label={t('checkout.phone')} error={rErr.phone}>
              {(c) => (
                <Input
                  {...c}
                  prefix="+998"
                  type="tel"
                  inputMode="tel"
                  invalid={Boolean(rErr.phone)}
                  value={phone}
                  onChange={(e) => setPhone(formatLocalPhoneInput(e.target.value))}
                />
              )}
            </FormField>
          </div>
          <AddressFields value={draft} onChange={setDraft} errors={errors} />
          {create.error ? <Alert>{errorText(create.error, t)}</Alert> : null}
          <div className="flex gap-2">
            <Button type="submit" loading={create.isPending}>
              {t('account.save')}
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              {t('listing.close')}
            </Button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
