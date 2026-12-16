import { NextResponse, type NextRequest } from 'next/server';
import type { ApiErrorBody, LoginOkResponse, LoginResponse, RefreshResponse } from '@zavoddan/api';
import {
  AUTH_BASE_PATH,
  refreshCookieName,
  sessionCookieName,
  type AppClient,
  type AuthAction,
} from '../shared';

export interface AuthHandlerConfig {
  /** Ilova: web / factory / admin. `otp/verify` ga shu `client` qo‘shiladi. */
  client: AppClient;
  /** Backend manzili (server tomoni). Standart: process.env.API_URL yoki http://localhost:3000. */
  apiUrl?: string;
}

const ALLOWED: Record<AppClient, readonly AuthAction[]> = {
  web: ['send', 'verify', 'telegram', 'refresh', 'logout'],
  factory: ['send', 'verify', 'refresh', 'logout'],
  admin: ['send', 'verify', 'refresh', 'logout'],
};

const BACKEND_PATH: Record<AuthAction, string> = {
  send: '/auth/otp/send',
  verify: '/auth/otp/verify',
  telegram: '/auth/telegram',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
};

type Json = Record<string, unknown>;

const errorJson = (status: number, code: string, message: string) =>
  NextResponse.json<ApiErrorBody>({ code, message }, { status, headers: NO_STORE });

const NO_STORE = { 'Cache-Control': 'no-store' };

const isProd = () => process.env.NODE_ENV === 'production';

/** Kirishda ishlatiladigan backend manzili: `API_URL` (masalan http://localhost:3000). */
function backendBase(config: AuthHandlerConfig): string {
  const base = config.apiUrl ?? process.env.API_URL ?? 'http://localhost:3000';
  return base.replace(/\/+$/, '').replace(/\/api\/v1$/, '') + '/api/v1';
}

/**
 * Backendga mijozning IP va User-Agent'ini uzatamiz: aks holda auth limiti (daqiqada 5 ta)
 * hamma foydalanuvchilar uchun Next serverining bitta IP'siga hisoblanadi.
 * Backendda TRUST_PROXY yoqilgan bo‘lishi kerak.
 */
function forwardHeaders(req: NextRequest, accessToken?: string): Headers {
  const headers = new Headers({ 'Content-Type': 'application/json', Accept: 'application/json' });
  const ua = req.headers.get('user-agent');
  if (ua) headers.set('User-Agent', ua);
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip');
  if (ip) headers.set('X-Forwarded-For', ip);
  const lang = req.headers.get('accept-language');
  if (lang) headers.set('Accept-Language', lang);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  return headers;
}

async function callBackend(
  config: AuthHandlerConfig,
  req: NextRequest,
  action: AuthAction,
  body: Json | null,
  accessToken?: string,
): Promise<Response> {
  return fetch(backendBase(config) + BACKEND_PATH[action], {
    method: 'POST',
    headers: forwardHeaders(req, accessToken),
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
}

/** Backend xatosini o‘z holicha brauzerga uzatish. */
async function passthrough(upstream: Response): Promise<NextResponse> {
  const text = await upstream.text();
  return new NextResponse(text || null, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') ?? 'application/json',
      ...NO_STORE,
      ...(upstream.headers.get('retry-after')
        ? { 'Retry-After': upstream.headers.get('retry-after') ?? '' }
        : {}),
    },
  });
}

function setSessionCookies(
  res: NextResponse,
  client: AppClient,
  refreshToken: string,
  refreshExpiresAt: string,
) {
  const expires = new Date(refreshExpiresAt);
  // domain KO‘RSATILMAYDI — cookie boshqa subdomenlarga o‘tmaydi (3.6).
  res.cookies.set(refreshCookieName(client), refreshToken, {
    httpOnly: true,
    secure: isProd(),
    sameSite: 'lax',
    path: AUTH_BASE_PATH,
    expires,
  });
  res.cookies.set(sessionCookieName(client), '1', {
    httpOnly: true,
    secure: isProd(),
    sameSite: 'lax',
    path: '/',
    expires,
  });
}

function clearSessionCookies(res: NextResponse, client: AppClient) {
  const opts = { httpOnly: true, secure: isProd(), sameSite: 'lax' as const, maxAge: 0 };
  res.cookies.set(refreshCookieName(client), '', { ...opts, path: AUTH_BASE_PATH });
  res.cookies.set(sessionCookieName(client), '', { ...opts, path: '/' });
}

/** CSRF: cookie ishlatadigan POST faqat o‘z saytimizdan kelishi kerak. */
function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') !== 'cross-site';
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function readJson(req: NextRequest): Promise<Json | null> {
  try {
    const body: unknown = await req.json();
    return typeof body === 'object' && body !== null && !Array.isArray(body)
      ? (body as Json)
      : null;
  } catch {
    return null;
  }
}

const pick = (body: Json, keys: readonly string[]): Json =>
  Object.fromEntries(keys.filter((k) => k in body).map((k) => [k, body[k]]));

/** Muvaffaqiyatli kirish: refreshToken → cookie, brauzerga faqat accessToken va user. */
function loginResponse(data: LoginResponse, client: AppClient): NextResponse {
  if (data.status !== 'ok') return NextResponse.json(data, { headers: NO_STORE });
  const { accessToken, accessExpiresIn, user } = data satisfies LoginOkResponse;
  const res = NextResponse.json(
    { status: 'ok', accessToken, accessExpiresIn, user },
    { headers: NO_STORE },
  );
  setSessionCookies(res, client, data.refreshToken, data.refreshExpiresAt);
  return res;
}

async function handle(
  config: AuthHandlerConfig,
  req: NextRequest,
  action: AuthAction,
): Promise<NextResponse> {
  const { client } = config;

  if (action === 'refresh') {
    const refreshToken = req.cookies.get(refreshCookieName(client))?.value;
    if (!refreshToken) {
      const res = errorJson(401, 'REFRESH_INVALID', 'Sessiya topilmadi');
      clearSessionCookies(res, client);
      return res;
    }
    const upstream = await callBackend(config, req, 'refresh', { refreshToken });
    if (!upstream.ok) {
      const res = await passthrough(upstream);
      // 401 (REFRESH_INVALID / REFRESH_REUSED) — sessiya tugagan. 5xx'da cookie saqlanadi.
      if (upstream.status === 401 || upstream.status === 403) clearSessionCookies(res, client);
      return res;
    }
    const data = (await upstream.json()) as RefreshResponse;
    // Har refresh YANGI token qaytaradi — darhol cookie'ga yozamiz (3.5).
    const res = NextResponse.json(
      { accessToken: data.accessToken, accessExpiresIn: data.accessExpiresIn },
      { headers: NO_STORE },
    );
    setSessionCookies(res, client, data.refreshToken, data.refreshExpiresAt);
    return res;
  }

  if (action === 'logout') {
    const bearer = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || undefined;
    let closed = false;
    if (bearer) closed = (await callBackend(config, req, 'logout', null, bearer)).status !== 401;
    // Access token eskirgan bo‘lsa — sessiya backendda ham yopilishi uchun refresh qilib qayta urinamiz.
    const refreshToken = req.cookies.get(refreshCookieName(client))?.value;
    if (!closed && refreshToken) {
      const refreshed = await callBackend(config, req, 'refresh', { refreshToken });
      if (refreshed.ok) {
        const data = (await refreshed.json()) as RefreshResponse;
        await callBackend(config, req, 'logout', null, data.accessToken);
      }
    }
    const res = new NextResponse(null, { status: 204, headers: NO_STORE });
    clearSessionCookies(res, client);
    return res;
  }

  const body = await readJson(req);
  if (!body) return errorJson(400, 'VALIDATION_FAILED', 'So‘rov tanasi noto‘g‘ri');

  const payload: Record<Exclude<AuthAction, 'refresh' | 'logout'>, Json> = {
    send: pick(body, ['phone']),
    verify: { ...pick(body, ['phone', 'code']), client },
    telegram: pick(body, ['initData']),
  };

  const upstream = await callBackend(config, req, action, payload[action]);
  if (!upstream.ok) return passthrough(upstream);
  if (action === 'send') return passthrough(upstream);
  return loginResponse((await upstream.json()) as LoginResponse, client);
}

/**
 * Har ilovada `app/api/auth/[action]/route.ts`:
 *
 *   export const { POST } = createAuthRouteHandler({ client: 'admin' });
 */
export function createAuthRouteHandler(config: AuthHandlerConfig) {
  const allowed = ALLOWED[config.client];

  async function POST(
    req: NextRequest,
    ctx: { params: Promise<{ action: string }> },
  ): Promise<NextResponse> {
    const { action } = await ctx.params;
    if (!allowed.includes(action as AuthAction)) {
      return errorJson(404, 'NOT_FOUND', 'Topilmadi');
    }
    if (!isSameOrigin(req)) return errorJson(403, 'FORBIDDEN', 'Ruxsat etilmagan manba');
    try {
      return await handle(config, req, action as AuthAction);
    } catch (e) {
      console.error('[auth] backend so‘rovi muvaffaqiyatsiz:', e);
      return errorJson(502, 'BACKEND_UNAVAILABLE', 'Server bilan aloqa yo‘q');
    }
  }

  return { POST };
}
