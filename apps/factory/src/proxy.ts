import { createAuthProxy } from '@zavoddan/auth/proxy';

/** Sessiya belgisi cookie'si yo‘q → /login (Next 16: middleware.ts → proxy.ts). */
export const proxy = createAuthProxy({
  client: 'factory',
});

export const config = {
  matcher: ['/((?!api/|_next/|icon.svg|favicon.ico|robots.txt).*)'],
};
