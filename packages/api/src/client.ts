import createClient, { type Client } from 'openapi-fetch';
import { networkError, toApiError } from './errors';
import type { paths } from './schema';

export type ApiClient = Client<paths>;

export interface ApiClientOptions {
  /**
   * Backend manzili. `NEXT_PUBLIC_API_URL` (…/api/v1) berilsa ham bo‘ladi —
   * OpenAPI yo‘llari `/api/v1/...` bilan boshlangani uchun prefiks olib tashlanadi.
   */
  baseUrl: string;
  /** Joriy access token (faqat xotirada). */
  getAccessToken: () => string | null;
  /**
   * Yangi access token olish (@zavoddan/auth beradi). Bir vaqtda bitta refresh —
   * parallel 401'lar shu bitta Promise'ni kutadi. Sessiya tugagan bo‘lsa — null.
   */
  refreshAccessToken: () => Promise<string | null>;
  /** Refresh ham yordam bermadi → login sahifasi. */
  onUnauthorized: () => void;
  /** Mehmon savati tokeni (5.4). Faqat /cart so‘rovlariga qo‘shiladi. */
  getCartToken?: () => string | null;
  /** Test uchun. */
  fetch?: typeof globalThis.fetch;
}

/** "http://localhost:3000/api/v1/" → "http://localhost:3000". */
export const apiOrigin = (url: string): string => url.replace(/\/+$/, '').replace(/\/api\/v1$/, '');

/**
 * openapi-fetch klienti:
 * - `Authorization: Bearer`, `X-Cart-Token` qo‘shadi;
 * - 401 → refresh → so‘rovni BIR MARTA qayta yuboradi → yana 401 → onUnauthorized;
 * - 2xx bo‘lmagan har qanday javobni `ApiError` qilib otadi (shuning uchun `error` qaytmaydi).
 */
export function createApiClient(options: ApiClientOptions): ApiClient {
  const baseFetch = options.fetch ?? globalThis.fetch.bind(globalThis);

  const send = async (request: Request, token: string | null): Promise<Response> => {
    const headers = new Headers(request.headers);
    if (token) headers.set('Authorization', `Bearer ${token}`);
    else headers.delete('Authorization');

    const cartToken = options.getCartToken?.();
    if (cartToken && new URL(request.url).pathname.includes('/cart')) {
      headers.set('X-Cart-Token', cartToken);
    }

    try {
      return await baseFetch(new Request(request, { headers }));
    } catch (e) {
      throw networkError(e);
    }
  };

  const authFetch = async (request: Request): Promise<Response> => {
    // Qayta yuborish uchun tananing nusxasi oldindan olinadi.
    const retry = request.clone();
    let response = await send(request, options.getAccessToken());

    if (response.status === 401) {
      const fresh = await options.refreshAccessToken();
      if (!fresh) {
        options.onUnauthorized();
        throw await toApiError(response);
      }
      response = await send(retry, fresh);
      if (response.status === 401) options.onUnauthorized();
    }

    if (!response.ok) throw await toApiError(response);
    return response;
  };

  return createClient<paths>({ baseUrl: apiOrigin(options.baseUrl), fetch: authFetch });
}
