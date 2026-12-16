/**
 * Telefonni backend formatiga keltiradi: "+998901234567".
 * "901234567", "998901234567", "+998 90 123-45-67", "(90) 123 45 67" qabul qilinadi.
 * Noto‘g‘ri bo‘lsa — null.
 */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  return null;
}

/** "+998901234567" → "+998 90 123-45-67". Tanilmasa — kirish matni o‘zgarmasdan. */
export function formatPhone(phone: string): string {
  const normalized = normalizePhone(phone);
  if (!normalized) return phone;
  const d = normalized.slice(4);
  return `+998 ${d.slice(0, 2)} ${d.slice(2, 5)}-${d.slice(5, 7)}-${d.slice(7, 9)}`;
}

/**
 * Kiritish maydoni uchun: +998 dan keyingi 9 ta raqamni "90 123 45 67" ko‘rinishida chiqaradi
 * (dizayndagi telefon maydoni). Ortiqcha raqamlar tashlanadi.
 */
export function formatLocalPhoneInput(input: string): string {
  let digits = input.replace(/\D/g, '');
  if (digits.length > 9 && digits.startsWith('998')) digits = digits.slice(3);
  digits = digits.slice(0, 9);
  const parts = [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)];
  return parts.filter(Boolean).join(' ');
}
