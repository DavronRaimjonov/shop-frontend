'use client';

import { type OtpSentResponse } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, FormField, Input } from '@zavoddan/ui';
import { formatLocalPhoneInput, normalizePhone } from '@zavoddan/utils';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useAuth } from '../client/provider';
import { AuthCard } from './AuthCard';
import { errorText } from './errors';

export interface PhoneStepProps {
  title: string;
  initialPhone?: string;
  onSent: (phone: string, sent: OtpSentResponse) => void;
  /** Tugma ostidagi qo‘shimcha (masalan, shartlar matni). */
  footer?: ReactNode;
}

export function PhoneStep({ title, initialPhone = '', onSent, footer }: PhoneStepProps) {
  const { t } = useI18n();
  const { login } = useAuth();
  const [value, setValue] = useState(formatLocalPhoneInput(initialPhone));
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const phone = normalizePhone(value);
    if (!phone) {
      setFieldError(t('auth.phoneInvalid'));
      return;
    }
    setFieldError(null);
    setError(null);
    setPending(true);
    try {
      onSent(phone, await login.sendCode(phone));
    } catch (err) {
      setError(errorText(err, t));
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthCard step={t('auth.step', { n: 1 })} title={title} description={t('auth.phoneHint')}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <FormField label={t('auth.phoneLabel')} error={fieldError}>
          {(control) => (
            <Input
              {...control}
              inputSize="lg"
              invalid={Boolean(fieldError)}
              prefix="+998"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="90 123 45 67"
              value={value}
              onChange={(e) => setValue(formatLocalPhoneInput(e.target.value))}
              // eslint-disable-next-line jsx-a11y/no-autofocus -- login sahifasining yagona maydoni
              autoFocus
            />
          )}
        </FormField>
        {error ? <Alert>{error}</Alert> : null}
        <Button type="submit" size="lg" fullWidth loading={pending}>
          {t('auth.getCode')}
        </Button>
        {footer}
      </form>
    </AuthCard>
  );
}
