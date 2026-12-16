/** Ilova turi = backenddagi `client` qiymati (tma — web ichida /auth/telegram orqali). */
export type AppClient = 'web' | 'factory' | 'admin';

/** Brauzer chaqiradigan route handler'lar (har ilovada app/api/auth/[action]/route.ts). */
export const AUTH_BASE_PATH = '/api/auth';

export type AuthAction = 'send' | 'verify' | 'telegram' | 'refresh' | 'logout';

/**
 * Cookie nomlari ilova bo‘yicha alohida: localhost'da 3001/3002/3003 portlar cookie'larni
 * bo‘lishadi (cookie portga bog‘lanmaydi), aks holda bir ilova boshqasining tokenini yozib yuboradi.
 */
export const refreshCookieName = (client: AppClient) => `zd_rt_${client}`;

/**
 * «Sessiya bor» belgisi (qiymati — "1", sir emas). Refresh cookie `path: /api/auth` bo‘lgani uchun
 * sahifa so‘rovlarida ko‘rinmaydi; proxy.ts shu belgiga qaraydi.
 */
export const sessionCookieName = (client: AppClient) => `zd_s_${client}`;
