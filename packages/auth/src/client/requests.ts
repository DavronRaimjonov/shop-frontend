import {
  networkError,
  toApiError,
  type ClientLoginResponse,
  type OtpSentResponse,
} from '@zavoddan/api';
import { AUTH_BASE_PATH, type AuthAction } from '../shared';

/** Brauzer → o‘z ilovamizning /api/auth/* route handler'lari. */
export async function postAuth<T>(
  action: AuthAction,
  body?: unknown,
  accessToken?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let res: Response;
  try {
    res = await fetch(`${AUTH_BASE_PATH}/${action}`, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw networkError(e);
  }
  if (!res.ok) throw await toApiError(res);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const sendOtp = (phone: string) => postAuth<OtpSentResponse>('send', { phone });

export const verifyOtp = (phone: string, code: string) =>
  postAuth<ClientLoginResponse>('verify', { phone, code });

export const loginTelegram = (initData: string) =>
  postAuth<ClientLoginResponse>('telegram', { initData });
