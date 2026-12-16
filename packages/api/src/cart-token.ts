/** Mehmon savati tokeni localStorage'da (frontend-integration.md 5.4). */
const KEY = 'cartToken';

const storage = (): Storage | null => (typeof window === 'undefined' ? null : window.localStorage);

export const cartToken = {
  get: (): string | null => storage()?.getItem(KEY) ?? null,
  set: (token: string): void => storage()?.setItem(KEY, token),
  clear: (): void => storage()?.removeItem(KEY),
};
