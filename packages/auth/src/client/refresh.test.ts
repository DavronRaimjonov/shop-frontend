import { afterEach, describe, expect, it, vi } from 'vitest';
import { refreshSession } from './refresh';

afterEach(() => vi.unstubAllGlobals());

const ok = () =>
  new Response(JSON.stringify({ accessToken: 'a1', accessExpiresIn: 900 }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });

describe('refreshSession', () => {
  it('parallel chaqiruvlar bitta so‘rovni bo‘lishadi', async () => {
    let resolve: (r: Response) => void = () => {};
    const fetch = vi.fn(() => new Promise<Response>((r) => (resolve = r)));
    vi.stubGlobal('fetch', fetch);

    const all = Promise.all([refreshSession(), refreshSession(), refreshSession()]);
    resolve(ok());
    const results = await all;

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(results.every((r) => r?.accessToken === 'a1')).toBe(true);
  });

  it('tugagandan keyin keyingi chaqiruv yangi so‘rov yuboradi', async () => {
    const fetch = vi.fn(async () => ok());
    vi.stubGlobal('fetch', fetch);
    await refreshSession();
    await refreshSession();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('401 → null (sessiya tugagan)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ code: 'REFRESH_REUSED', message: 'x' }), { status: 401 }),
      ),
    );
    await expect(refreshSession()).resolves.toBeNull();
  });

  it('5xx → xato (sessiya yopilmaydi)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('oops', { status: 502 })),
    );
    await expect(refreshSession()).rejects.toMatchObject({ status: 502 });
  });
});
