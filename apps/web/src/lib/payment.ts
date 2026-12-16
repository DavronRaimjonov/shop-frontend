/**
 * To‘lov sahifasiga o‘tish (5.6.1). Telegram Mini App ichida — `Telegram.WebApp.openLink` (tashqi
 * brauzerda ochiladi, ilova o‘rnida qoladi), oddiy saytda — shu oynada.
 * Qaytaradi: `true` — shu oynadan chiqib ketildi, `false` — Mini App’da qoldik.
 */
export function openPaymentUrl(url: string): boolean {
  const webApp = typeof window === 'undefined' ? undefined : window.Telegram?.WebApp;
  if (webApp?.initData && webApp.openLink) {
    webApp.openLink(url);
    return false;
  }
  window.location.href = url;
  return true;
}
