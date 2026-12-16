'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiClientProvider } from '@zavoddan/api/react';
import {
  cartToken,
  createApiClient,
  getMe,
  isApiError,
  mergeCart,
  type ApiClient,
  type AuthUser,
  type ClientLoginOk,
  type ClientLoginResponse,
  type Me,
  type OtpSentResponse,
} from '@zavoddan/api';
import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AppClient } from '../shared';
import { refreshSession } from './refresh';
import { loginTelegram, postAuth, sendOtp, verifyOtp } from './requests';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  status: AuthStatus;
  /** Login javobidagi foydalanuvchi; sahifa yangilangandan keyin — `me` dan. */
  user: AuthUser | null;
  /** GET /me (rollar bilan). */
  me: Me | undefined;
  meLoading: boolean;
  /** GET /me xatosi (tarmoq, CORS, 5xx) — panellar buni bo‘sh sahifa o‘rniga ko‘rsatadi. */
  meError: unknown;
  refetchMe: () => void;
  login: {
    sendCode: (phone: string) => Promise<OtpSentResponse>;
    verifyCode: (phone: string, code: string) => Promise<ClientLoginResponse>;
    telegram: (initData: string) => Promise<ClientLoginResponse>;
  };
  logout: () => Promise<void>;
  api: ApiClient;
}

/** Access token va «sessiya tugadi» ishlovchisi — render'dan tashqarida o‘qiladi. */
function createSessionStore() {
  let token: string | null = null;
  let onExpired: () => void = () => {};
  return {
    getToken: () => token,
    setToken: (next: string | null) => {
      token = next;
    },
    setOnExpired: (fn: () => void) => {
      onExpired = fn;
    },
    expire: () => onExpired(),
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  client: AppClient;
  /** Brauzerdagi API manzili (NEXT_PUBLIC_API_URL). */
  apiUrl: string;
  loginPath?: string;
  /** web: kirgandan keyin mehmon savatini birlashtirish (POST /cart/merge). */
  mergeGuestCart?: boolean;
  children: ReactNode;
}

export function AuthProvider({
  client,
  apiUrl,
  loginPath = '/login',
  mergeGuestCart = false,
  children,
}: AuthProviderProps) {
  const queryClient = useQueryClient();
  const router = useRouter();

  // Access token faqat xotirada (3.6) — React'dan tashqaridagi kichik ombor.
  const [session] = useState(createSessionStore);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [loginUser, setLoginUser] = useState<AuthUser | null>(null);

  const endSession = useCallback(() => {
    session.setToken(null);
    setLoginUser(null);
    setStatus('unauthenticated');
    queryClient.removeQueries();
  }, [queryClient, session]);

  const onSessionExpired = useCallback(() => {
    endSession();
    // Joriy yo‘l faqat shu onda kerak — usePathname() root layout'da statik qobiqni bloklardi.
    const current = window.location.pathname;
    if (current !== loginPath) {
      router.replace(`${loginPath}?next=${encodeURIComponent(current)}`);
    }
  }, [endSession, loginPath, router]);

  useEffect(() => session.setOnExpired(onSessionExpired), [session, onSessionExpired]);

  const api = useMemo(
    () =>
      createApiClient({
        baseUrl: apiUrl,
        getAccessToken: session.getToken,
        refreshAccessToken: async () => {
          const result = await refreshSession();
          session.setToken(result?.accessToken ?? null);
          return session.getToken();
        },
        onUnauthorized: session.expire,
        getCartToken: client === 'web' ? cartToken.get : undefined,
      }),
    [apiUrl, client, session],
  );

  // Sahifa yuklanganda: avval refresh (cookie → yangi access token).
  useEffect(() => {
    let cancelled = false;
    refreshSession()
      .then((result) => {
        if (cancelled) return;
        session.setToken(result?.accessToken ?? null);
        setStatus(result ? 'authenticated' : 'unauthenticated');
      })
      .catch(() => {
        if (!cancelled) setStatus('unauthenticated');
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const meQuery = useQuery({
    queryKey: ['me'],
    queryFn: () => getMe(api),
    enabled: status === 'authenticated',
  });

  const establish = useCallback(
    async (result: ClientLoginResponse): Promise<ClientLoginResponse> => {
      if (result.status !== 'ok') return result;
      const ok: ClientLoginOk = result;
      session.setToken(ok.accessToken);
      setLoginUser(ok.user);

      // Holat savat birlashtirilgandan keyin: login sahifasi `authenticated` da to‘liq qayta yuklaydi.
      if (mergeGuestCart) {
        const token = cartToken.get();
        if (token) {
          try {
            await mergeCart(api, token);
            cartToken.clear();
          } catch (e) {
            // Token yaroqsiz (4xx) — tashlab yuboramiz; tarmoq/5xx — keyingi safar urinamiz.
            if (isApiError(e) && e.status > 0 && e.status < 500) cartToken.clear();
            console.warn('[auth] savatni birlashtirib bo‘lmadi', e);
          }
        }
      }
      setStatus('authenticated');
      return result;
    },
    [api, mergeGuestCart, session],
  );

  const logout = useCallback(async () => {
    try {
      await postAuth<void>('logout', undefined, session.getToken());
    } finally {
      endSession();
    }
  }, [endSession, session]);

  const { data: meData, isLoading: meLoading, error: meError, refetch: refetchMeQuery } = meQuery;

  const value = useMemo<AuthContextValue>(() => {
    const me = meData;
    const user: AuthUser | null =
      loginUser ??
      (me
        ? {
            id: me.id,
            phone: me.phone,
            firstName: me.firstName,
            lastName: me.lastName,
            lang: me.lang,
          }
        : null);
    return {
      status,
      user,
      me,
      meLoading,
      meError,
      refetchMe: () => void refetchMeQuery(),
      login: {
        sendCode: sendOtp,
        verifyCode: async (phone, code) => establish(await verifyOtp(phone, code)),
        telegram: async (initData) => establish(await loginTelegram(initData)),
      },
      logout,
      api,
    };
  }, [status, loginUser, meData, meLoading, meError, refetchMeQuery, establish, logout, api]);

  return (
    <AuthContext.Provider value={value}>
      <ApiClientProvider client={api}>{children}</ApiClientProvider>
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth() AuthProvider ichida ishlatilishi kerak');
  return ctx;
}

/** Himoyalangan sahifa: sessiya yo‘q bo‘lsa login sahifasiga. */
export function RequireAuth({
  children,
  fallback = null,
  loginPath = '/login',
}: {
  children: ReactNode;
  fallback?: ReactNode;
  loginPath?: string;
}) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      const pathname = window.location.pathname;
      const next = pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(loginPath + next);
    }
  }, [status, router, loginPath]);

  return status === 'authenticated' ? children : fallback;
}
