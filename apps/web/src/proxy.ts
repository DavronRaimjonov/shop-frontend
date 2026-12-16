import { createAuthProxy } from '@zavoddan/auth/proxy';

/** Sessiya belgisi cookie'si yo‘q → /login (Next 16: middleware.ts → proxy.ts). */
export const proxy = createAuthProxy({
  client: 'web',
  // Xaridor sayti ochiq; faqat shaxsiy bo‘limlar himoyalanadi (sahifalar keyingi bosqichda).
  isProtected: (pathname) =>
    ['/account', '/orders', '/checkout', '/favorites'].some(
      (p) => pathname === p || pathname.startsWith(p + '/'),
    ),
});

export const config = {
  matcher: ['/((?!api/|_next/|icon.svg|favicon.ico|robots.txt).*)'],
};
