'use client';

import { isApiError, type OtpSentResponse } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, OtpInput } from '@zavoddan/ui';
import { formatPhone } from '@zavoddan/utils';
import { useId, useState, type FormEvent } from 'react';
import { useAuth } from '../client/provider';
import { AuthCard } from './AuthCard';
import { errorText } from './errors';
import { mmss, useCountdown } from './useCountdown';

const CODE_LENGTH = 4;

export interface CodeStepProps {
  phone: string;
  sent: OtpSentResponse;
  onChangePhone: () => void;
}

export function CodeStep({ phone, sent, onChangePhone }: CodeStepProps) {
  const { t, rich } = useI18n();
  const { login } = useAuth();
  const statusId = useId();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const { left, start } = useCountdown(sent.retryAfter);

  const verify = async (value: string) => {
    if (value.length !== CODE_LENGTH || pending) return;
    setPending(true);
    setError(null);
    try {
      // Muvaffaqiyatda sessiya o‘rnatiladi — LoginFlow `authenticated` da yo‘naltiradi.
      await login.verifyCode(phone, value);
    } catch (err) {
      setError(errorText(err, t));
      setAttemptsLeft(isApiError(err) ? (err.detailNumber('attemptsLeft') ?? null) : null);
      setCode('');
    } finally {
      setPending(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError(null);
    try {
      const next = await login.sendCode(phone);
      start(next.retryAfter);
      setAttemptsLeft(null);
      setCode('');
    } catch (err) {
      setError(errorText(err, t));
      const retryAfter = isApiError(err) ? err.detailNumber('retryAfter') : undefined;
      if (retryAfter) start(retryAfter);
    } finally {
      setResending(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void verify(code);
  };

  return (
    <AuthCard
      step={t('auth.step', { n: 2 })}
      title={t('auth.codeTitle')}
      description={
        <>
          {rich('auth.codeSentTo', {
            phone: <strong className="text-text-1">{formatPhone(phone)}</strong>,
          })}{' '}
          <button
            type="button"
            onClick={onChangePhone}
            className="text-accent cursor-pointer border-0 bg-transparent p-0 font-semibold underline-offset-2 hover:underline"
          >
            {t('auth.changePhone')}
          </button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <OtpInput
          length={CODE_LENGTH}
          value={code}
          onChange={setCode}
          onComplete={(v) => void verify(v)}
          label={t('auth.codeLabel')}
          digitLabel={(n) => t('auth.codeDigit', { n })}
          invalid={Boolean(error)}
          disabled={pending}
          describedBy={statusId}
          focusOnMount
        />
        <div id={statusId} className="flex flex-col gap-2">
          {error ? <Alert>{error}</Alert> : null}
          {attemptsLeft !== null ? (
            <span className="text-on-error-muted text-[14px] font-semibold">
              {t('auth.attemptsLeft', { n: attemptsLeft })}
            </span>
          ) : null}
        </div>
        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={pending}
          disabled={code.length !== CODE_LENGTH}
        >
          {t('auth.confirm')}
        </Button>
        {left > 0 ? (
          <span className="text-text-2 text-[14px]" aria-live="off">
            {rich('auth.resendIn', { time: <strong className="text-text-1">{mmss(left)}</strong> })}
          </span>
        ) : (
          <Button
            variant="ghost"
            className="text-accent self-start px-0 hover:bg-transparent"
            onClick={resend}
            loading={resending}
          >
            {t('auth.resend')}
          </Button>
        )}
      </form>
    </AuthCard>
  );
}
