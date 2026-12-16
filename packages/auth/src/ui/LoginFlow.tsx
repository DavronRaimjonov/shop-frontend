'use client';

import type { OtpSentResponse } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Spinner } from '@zavoddan/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '../client/provider';
import { AuthMain } from './AuthCard';
import { CodeStep } from './CodeStep';
import { PhoneStep } from './PhoneStep';
import { nextPath } from './redirect';

export interface LoginFlowProps {
  title: string;
  phoneFooter?: ReactNode;
}

type State =
  { step: 'phone'; phone?: string } | { step: 'code'; phone: string; sent: OtpSentResponse };

/** Telefon → SMS kod → `?next=` yoki bosh sahifa (admin ham, 3.2). */
export function LoginFlow({ title, phoneFooter }: LoginFlowProps) {
  const { status } = useAuth();
  const { t } = useI18n();
  const [state, setState] = useState<State>({ step: 'phone' });

  // Allaqachon kirgan (yoki hozirgina kirdi) — yo‘naltiramiz.
  useEffect(() => {
    if (status !== 'authenticated') return;
    // To‘liq o‘tish: kirishdan oldin router keshida maqsad sahifa «/login ga yo‘naltirish» bo‘lib
    // qolgan (proxy sessiya belgisi yo‘q deb qaytargan) — client navigatsiya unga yopishib qoladi.
    window.location.replace(nextPath());
  }, [status]);

  if (status !== 'unauthenticated') {
    return (
      <AuthMain>
        <Spinner size={28} label={t('common.loading')} className="text-accent mt-10" />
      </AuthMain>
    );
  }

  return (
    <AuthMain>
      {state.step === 'phone' ? (
        <PhoneStep
          title={title}
          initialPhone={state.phone}
          footer={phoneFooter}
          onSent={(phone, sent) => setState({ step: 'code', phone, sent })}
        />
      ) : (
        <CodeStep
          phone={state.phone}
          sent={state.sent}
          onChangePhone={() => setState({ step: 'phone', phone: state.phone })}
        />
      )}
    </AuthMain>
  );
}
