import { NextResponse, type NextRequest } from 'next/server';
import { sessionCookieName, type AppClient } from './shared';

export interface AuthProxyConfig {
  client: AppClient;
  loginPath?: string;
  /** Qaysi yo‘llar himoyalangan. Standart: login va /api dan boshqa hammasi. */
  isProtected?: (pathname: string) => boolean;
}

/**
 * proxy.ts (Next 16 da middleware.ts shunday nomlanadi) shabloni:
 * sessiya belgisi cookie'si yo‘q → /login?next=<joriy yo‘l>.
 *
 *   // apps/admin/src/proxy.ts
 *   export const proxy = createAuthProxy({ client: 'admin' });
 *   export const config = { matcher: [...] };
 *
 * Bu faqat qulaylik (tez yo‘naltirish): haqiqiy tekshiruv backendda.
 */
export function createAuthProxy({ client, loginPath = '/login', isProtected }: AuthProxyConfig) {
  const protectedPath =
    isProtected ??
    ((pathname: string) =>
      pathname !== loginPath &&
      !pathname.startsWith(loginPath + '/') &&
      !pathname.startsWith('/api/'));

  return function proxy(req: NextRequest) {
    const { pathname, search } = req.nextUrl;
    if (!protectedPath(pathname) || req.cookies.has(sessionCookieName(client))) {
      return NextResponse.next();
    }
    const url = req.nextUrl.clone();
    url.pathname = loginPath;
    url.search = '';
    if (pathname !== '/') url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  };
}
