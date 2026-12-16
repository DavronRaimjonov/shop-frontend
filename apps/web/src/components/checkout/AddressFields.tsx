'use client';

import { useI18n } from '@zavoddan/i18n';
import { cx, FormField, Input } from '@zavoddan/ui';
import { REGIONS } from '@/lib/regions';

export interface AddressDraft {
  label: string;
  region: string;
  district: string;
  street: string;
  house: string;
  apartment: string;
  landmark: string;
}

export const emptyAddress: AddressDraft = {
  label: '',
  region: '',
  district: '',
  street: '',
  house: '',
  apartment: '',
  landmark: '',
};

export type AddressErrors = Partial<Record<'region' | 'district' | 'street', string>>;

export function validateAddress(a: AddressDraft, required: string): AddressErrors {
  const e: AddressErrors = {};
  if (!a.region) e.region = required;
  if (!a.district.trim()) e.district = required;
  if (!a.street.trim()) e.street = required;
  return e;
}

/** Manzil maydonlari (viloyat ro‘yxatdan, qolgani matn). Xarita — keyingi bosqichda. */
export function AddressFields({
  value,
  onChange,
  errors,
}: {
  value: AddressDraft;
  onChange: (v: AddressDraft) => void;
  errors: AddressErrors;
}) {
  const { t, lang } = useI18n();
  const set = (k: keyof AddressDraft) => (v: string) => onChange({ ...value, [k]: v });

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
      <FormField label={t('checkout.region')} error={errors.region}>
        {(c) => (
          <select
            {...c}
            value={value.region}
            onChange={(e) => set('region')(e.target.value)}
            className={cx(
              'rounded-element bg-card h-11 w-full cursor-pointer border-0 px-3 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]',
              errors.region && 'shadow-[inset_0_0_0_2px_var(--color-on-error-muted)]',
            )}
          >
            <option value="">{t('checkout.regionPick')}</option>
            {REGIONS.map((r) => (
              <option key={r.uz} value={r.uz}>
                {lang === 'ru' ? r.ru : r.uz}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField label={t('checkout.district')} error={errors.district}>
        {(c) => (
          <Input
            {...c}
            invalid={Boolean(errors.district)}
            value={value.district}
            maxLength={100}
            onChange={(e) => set('district')(e.target.value)}
          />
        )}
      </FormField>
      <FormField label={t('checkout.street')} error={errors.street} className="sm:col-span-2">
        {(c) => (
          <Input
            {...c}
            invalid={Boolean(errors.street)}
            value={value.street}
            maxLength={255}
            autoComplete="address-line1"
            onChange={(e) => set('street')(e.target.value)}
          />
        )}
      </FormField>
      <FormField label={t('checkout.house')}>
        {(c) => (
          <Input
            {...c}
            value={value.house}
            maxLength={50}
            onChange={(e) => set('house')(e.target.value)}
          />
        )}
      </FormField>
      <FormField label={t('checkout.apartment')}>
        {(c) => (
          <Input
            {...c}
            value={value.apartment}
            maxLength={50}
            onChange={(e) => set('apartment')(e.target.value)}
          />
        )}
      </FormField>
      <FormField label={t('checkout.landmark')}>
        {(c) => (
          <Input
            {...c}
            value={value.landmark}
            maxLength={255}
            onChange={(e) => set('landmark')(e.target.value)}
          />
        )}
      </FormField>
      <FormField label={t('checkout.label')}>
        {(c) => (
          <Input
            {...c}
            value={value.label}
            maxLength={50}
            onChange={(e) => set('label')(e.target.value)}
          />
        )}
      </FormField>
    </div>
  );
}

/** Bo‘sh satrlarni yubormaymiz (backend ixtiyoriy maydonlarda bo‘sh satrni saqlamasin). */
export const toAddressInput = (a: AddressDraft, recipientName: string, recipientPhone: string) => ({
  region: a.region,
  district: a.district.trim(),
  street: a.street.trim(),
  house: a.house.trim() || undefined,
  apartment: a.apartment.trim() || undefined,
  landmark: a.landmark.trim() || undefined,
  label: a.label.trim() || undefined,
  recipientName: recipientName.trim(),
  recipientPhone,
});
