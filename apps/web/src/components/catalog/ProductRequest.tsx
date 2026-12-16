'use client';

import { createProductRequest } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, FormField, Input } from '@zavoddan/ui';
import { formatLocalPhoneInput, normalizePhone } from '@zavoddan/utils';
import { useState, type FormEvent } from 'react';

/** «Shu mahsulot kerak» — POST /product-requests (mehmon uchun telefon majburiy). */
export function ProductRequestForm({
  initialQuery,
  onDone,
}: {
  initialQuery: string;
  onDone?: () => void;
}) {
  const { t } = useI18n();
  const { status, api } = useAuth();
  const guest = status !== 'authenticated';
  const [query, setQuery] = useState(initialQuery);
  const [comment, setComment] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const normalized = guest ? normalizePhone(phone) : null;
    if (guest && !normalized) {
      setPhoneError(t('auth.phoneInvalid'));
      return;
    }
    setPhoneError(null);
    setError(null);
    setPending(true);
    try {
      await createProductRequest(api, {
        query: query.trim(),
        comment: comment.trim() || undefined,
        phone: normalized ?? undefined,
      });
      setSent(true);
      onDone?.();
    } catch (err) {
      setError(errorText(err, t));
    } finally {
      setPending(false);
    }
  };

  if (sent) return <Alert tone="info">{t('listing.requestSent')}</Alert>;

  return (
    <form onSubmit={submit} className="text-text-1 flex flex-col gap-3.5" noValidate>
      <FormField label={t('listing.requestQuery')}>
        {(c) => (
          <Input
            {...c}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            required
            maxLength={200}
          />
        )}
      </FormField>
      <FormField label={t('listing.requestComment')}>
        {(c) => (
          <Input
            {...c}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
          />
        )}
      </FormField>
      {guest ? (
        <FormField label={t('listing.requestPhone')} error={phoneError}>
          {(c) => (
            <Input
              {...c}
              prefix="+998"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="90 123 45 67"
              invalid={Boolean(phoneError)}
              value={phone}
              onChange={(e) => setPhone(formatLocalPhoneInput(e.target.value))}
            />
          )}
        </FormField>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}
      <Button type="submit" loading={pending} disabled={!query.trim()} className="self-start">
        {t('listing.requestSend')}
      </Button>
    </form>
  );
}

/** Ro‘yxat ostidagi ko‘k blok (dizayn: «Kerakli tovarni topmadingizmi?»). */
export function ProductRequestBanner({ query }: { query: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-page bg-info-muted text-on-info-muted flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-[240px] flex-1">
          <h2 className="m-0 text-[18px] font-extrabold">{t('listing.requestTitle')}</h2>
          <p className="m-0 text-[14px]">{t('listing.requestText')}</p>
        </div>
        {open ? null : (
          <Button
            size="lg"
            variant="outline"
            onClick={() => setOpen(true)}
            className="text-on-info-muted shadow-none"
          >
            {t('listing.requestButton')}
          </Button>
        )}
      </div>
      {open ? (
        <div className="rounded-container bg-card max-w-[480px] p-5">
          <ProductRequestForm initialQuery={query} />
        </div>
      ) : null}
    </section>
  );
}
