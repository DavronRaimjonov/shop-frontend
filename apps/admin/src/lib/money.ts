import { formatMoney } from '@zavoddan/utils';

/** Faqat raqamlar. */
export const digits = (s: string) => s.replace(/\D/g, '');

/** Kiritilgan so‘m matni → tiyin (2.1). Bo‘sh → null. */
export const somToTiyin = (s: string): number | null =>
  digits(s) ? Number(digits(s).slice(0, 12)) * 100 : null;

/** Tiyin → maydondagi so‘m matni ("15 000"). */
export const tiyinToField = (v: number | null | undefined): string =>
  v === null || v === undefined ? '' : formatMoney(v, { currency: false });

/** Kiritilayotgan so‘m matnini guruhlab ko‘rsatish. */
export const groupSom = (s: string): string =>
  digits(s) ? formatMoney(Number(digits(s).slice(0, 12)) * 100, { currency: false }) : '';

/** Foiz maydoni: raqam va bitta nuqta/vergul. Bo‘sh → null. */
export const parsePercent = (s: string): number | null => {
  const v = s.replace(',', '.').trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** "+998901234567" → "+998 90 *** 45 67" (dizayndagi ro‘yxat ko‘rinishi). */
export const maskPhone = (phone: string | null | undefined): string => {
  const d = (phone ?? '').replace(/\D/g, '');
  if (d.length !== 12) return phone ?? '—';
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} *** ${d.slice(8, 10)} ${d.slice(10)}`;
};
