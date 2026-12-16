/** Raqamlar guruhlari orasidagi bo‘shliq: qatorga bo‘linib ketmasligi uchun NBSP. */
export const NBSP = ' ';

const groupDigits = (n: number): string => {
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.abs(n));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
};

/**
 * Backend summani tiyinda (butun son) beradi: 1850000 → "18 500 so'm".
 * Frontend summani hisoblamaydi — faqat ko‘rsatadi (frontend-integration.md, 2.1).
 */
export function formatMoney(
  tiyin: number,
  opts: { currency?: boolean; lang?: 'uz' | 'ru' } = {},
): string {
  const sum = groupDigits(Math.round(tiyin / 100));
  if (opts.currency === false) return sum;
  return `${sum}${NBSP}${opts.lang === 'ru' ? 'сум' : "so'm"}`;
}
