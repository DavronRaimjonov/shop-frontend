'use client';

import { QueryProvider } from '@zavoddan/api/react';
import { AuthProvider } from '@zavoddan/auth';
import { I18nProvider } from '@zavoddan/i18n';
import { ToastProvider } from '@zavoddan/ui';
import type { ReactNode } from 'react';
import { PUBLIC_API_URL } from '@/env';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <I18nProvider>
        <AuthProvider client="web" apiUrl={PUBLIC_API_URL} mergeGuestCart>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </I18nProvider>
    </QueryProvider>
  );
}
