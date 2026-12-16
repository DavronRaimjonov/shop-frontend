import { toApiError, networkError, type ClientRefreshResponse } from '@zavoddan/api';
import { AUTH_BASE_PATH } from '../shared';

let inflight: Promise<ClientRefreshResponse | null> | null = null;

async function doRefresh(): Promise<ClientRefreshResponse | null> {
  let res: Response;
  try {
    res = await fetch(`${AUTH_BASE_PATH}/refresh`, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch (e) {
    throw networkError(e);
  }
  if (res.ok) return (await res.json()) as ClientRefreshResponse;
  // 401/403 — sessiya tugagan (REFRESH_INVALID, REFRESH_REUSED, USER_BLOCKED).
  if (res.status === 401 || res.status === 403) return null;
  // Tarmoq/5xx — sessiyani yopmaymiz, xatoni chaqiruvchiga beramiz.
  throw await toApiError(res);
}

/** Bir nechta tab bir vaqtda refresh qilmasligi uchun (Web Locks; bo‘lmasa — oddiy chaqiruv). */
function withTabLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  return locks ? locks.request('zavoddan-auth-refresh', fn) : fn();
}

/**
 * Bir vaqtda faqat BITTA refresh: parallel chaqiruvlar bitta umumiy Promise'ni kutadi.
 * Ikkinchi refresh eski token bilan ketsa, backend REFRESH_REUSED deb butun sessiyani yopadi (3.5).
 * Modul darajasidagi o‘zgaruvchi — React StrictMode'dagi ikki marta mount ham bitta so‘rov beradi.
 */
export function refreshSession(): Promise<ClientRefreshResponse | null> {
  inflight ??= withTabLock(doRefresh).finally(() => {
    inflight = null;
  });
  return inflight;
}
