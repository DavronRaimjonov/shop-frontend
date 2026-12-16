import { describe, expect, it, vi } from 'vitest';
import { createApiClient } from './client';
import { ApiError } from './errors';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const unauthorized = () => json(401, { code: 'UNAUTHORIZED', message: 'Unauthorized' });

function setup(responses: Response[], fresh: string | null = 'new-token') {
  const seen: Request[] = [];
  const fetch = vi.fn(async (req: Request) => {
    seen.push(req);
    const next = responses.shift();
    if (!next) throw new Error('kutilmagan so‘rov');
    return next;
  });
  let token: string | null = 'old-token';
  const refreshAccessToken = vi.fn(async () => {
    token = fresh;
    return fresh;
  });
  const onUnauthorized = vi.fn();
  const api = createApiClient({
    baseUrl: 'http://api.test/api/v1',
    getAccessToken: () => token,
    refreshAccessToken,
    onUnauthorized,
    getCartToken: () => 'cart-123',
    fetch: fetch as unknown as typeof globalThis.fetch,
  });
  return { api, seen, refreshAccessToken, onUnauthorized };
}

describe('createApiClient', () => {
  it('Authorization qo‘shadi, /api/v1 prefiksi takrorlanmaydi', async () => {
    const { api, seen } = setup([json(200, { id: 'u1' })]);
    const { data } = await api.GET('/api/v1/me');
    expect(data).toEqual({ id: 'u1' });
    expect(seen[0]?.url).toBe('http://api.test/api/v1/me');
    expect(seen[0]?.headers.get('Authorization')).toBe('Bearer old-token');
    expect(seen[0]?.headers.get('X-Cart-Token')).toBeNull();
  });

  it('X-Cart-Token faqat /cart so‘rovlariga', async () => {
    const { api, seen } = setup([new Response(null, { status: 204 })]);
    await api.POST('/api/v1/cart/merge', { body: { cartToken: 'cart-123' } });
    expect(seen[0]?.headers.get('X-Cart-Token')).toBe('cart-123');
  });

  it('401 → refresh → bir marta qayta yuboradi (tana bilan)', async () => {
    const { api, seen, refreshAccessToken, onUnauthorized } = setup([
      unauthorized(),
      new Response(null, { status: 204 }),
    ]);
    await api.POST('/api/v1/cart/merge', { body: { cartToken: 'abc' } });
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(seen).toHaveLength(2);
    expect(seen[1]?.headers.get('Authorization')).toBe('Bearer new-token');
    expect(await seen[1]?.json()).toEqual({ cartToken: 'abc' });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('qayta yuborishda yana 401 → onUnauthorized, uchinchi urinish yo‘q', async () => {
    const { api, seen, onUnauthorized } = setup([unauthorized(), unauthorized()]);
    await expect(api.GET('/api/v1/me')).rejects.toBeInstanceOf(ApiError);
    expect(seen).toHaveLength(2);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('refresh muvaffaqiyatsiz → qayta yubormaydi', async () => {
    const { api, seen, onUnauthorized } = setup([unauthorized()], null);
    await expect(api.GET('/api/v1/me')).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
    expect(seen).toHaveLength(1);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('backend xatosini ApiError ga aylantiradi', async () => {
    const { api } = setup([
      json(403, {
        code: 'PERMISSION_DENIED',
        message: 'Ruxsat yo‘q',
        details: { required: 'orders' },
      }),
    ]);
    const err = await api.GET('/api/v1/me').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 403,
      code: 'PERMISSION_DENIED',
      details: { required: 'orders' },
    });
  });
});
