'use client';

import { useAuth } from '@zavoddan/auth';
import { AccountCard, AuthMain, errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, Card, Logo, Spinner } from '@zavoddan/ui';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

type TmaState = { kind: 'waiting' } | { kind: 'outside' } | { kind: 'error'; message: string };

/** Telegram Mini App: initData bilan avtomatik kirish (frontend-integration.md 3.4). */
export default function TmaPage() {
  const { t } = useI18n();
  const { status, login } = useAuth();
  const [sdkReady, setSdkReady] = useState(false);
  const [state, setState] = useState<TmaState>({ kind: 'waiting' });
  const started = useRef(false);

  const signIn = useCallback(async () => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp?.initData) {
      setState({ kind: 'outside' });
      return;
    }
    webApp.ready();
    webApp.expand();
    setState({ kind: 'waiting' });
    try {
      await login.telegram(webApp.initData);
    } catch (e) {
      setState({ kind: 'error', message: errorText(e, t) });
    }
  }, [login, t]);

  // Sessiya yo‘q bo‘lsa (refresh muvaffaqiyatsiz) — initData bilan kiramiz.
  useEffect(() => {
    if (!sdkReady || status !== 'unauthenticated' || started.current) return;
    started.current = true;
    void signIn();
  }, [sdkReady, status, signIn]);

  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={() => setSdkReady(true)}
      />
      <header className="border-border bg-card flex items-center border-b px-4 py-3">
        <Logo size={32} />
      </header>
      <AuthMain>
        {status === 'authenticated' ? (
          <AccountCard />
        ) : (
          <Card
            variant="section"
            className="flex w-full max-w-[440px] flex-col items-start gap-4 p-6"
          >
            {state.kind === 'outside' ? (
              <Alert tone="info">{t('auth.tmaOutside')}</Alert>
            ) : state.kind === 'error' ? (
              <>
                <Alert>{state.message}</Alert>
                <Button onClick={() => void signIn()}>{t('common.retry')}</Button>
              </>
            ) : (
              <span className="text-text-2 flex items-center gap-3">
                <Spinner className="text-accent" />
                {t('auth.tmaOpening')}
              </span>
            )}
          </Card>
        )}
      </AuthMain>
    </>
  );
}
