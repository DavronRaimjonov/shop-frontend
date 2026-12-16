import type { Lang } from './common';

export type SessionClient = 'web' | 'tma' | 'factory' | 'admin';

/** Login javobidagi foydalanuvchi (3.2). Telegram orqali kirganda telefon bo‘lmasligi mumkin. */
export interface AuthUser {
  id: string;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  lang: Lang;
}

/** POST /auth/otp/send (3.2). */
export interface OtpSentResponse {
  expiresIn: number;
  retryAfter: number;
}

/** Tokenlar bilan muvaffaqiyatli kirish (backend javobi). */
export interface LoginOkResponse {
  status: 'ok';
  accessToken: string;
  accessExpiresIn: number;
  refreshToken: string;
  refreshExpiresAt: string;
  user: AuthUser;
}

export type LoginResponse = LoginOkResponse;

/** POST /auth/refresh (3.5). */
export interface RefreshResponse {
  accessToken: string;
  accessExpiresIn: number;
  refreshToken: string;
  refreshExpiresAt: string;
}

/**
 * Brauzerga Next.js route handler qaytaradigan shakl: refreshToken YO‘Q (u httpOnly cookie'da).
 */
export interface ClientLoginOk {
  status: 'ok';
  accessToken: string;
  accessExpiresIn: number;
  user: AuthUser;
}

export type ClientLoginResponse = ClientLoginOk;

export interface ClientRefreshResponse {
  accessToken: string;
  accessExpiresIn: number;
}
