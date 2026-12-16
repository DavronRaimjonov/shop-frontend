/** O‘zbekiston hududlari (manzil formasi uchun; backendda ro‘yxat endpointi yo‘q). Backendga uz nomi yuboriladi. */
export const REGIONS: readonly { uz: string; ru: string }[] = [
  { uz: 'Toshkent shahri', ru: 'город Ташкент' },
  { uz: 'Toshkent viloyati', ru: 'Ташкентская область' },
  { uz: 'Andijon viloyati', ru: 'Андижанская область' },
  { uz: 'Buxoro viloyati', ru: 'Бухарская область' },
  { uz: 'Farg‘ona viloyati', ru: 'Ферганская область' },
  { uz: 'Jizzax viloyati', ru: 'Джизакская область' },
  { uz: 'Namangan viloyati', ru: 'Наманганская область' },
  { uz: 'Navoiy viloyati', ru: 'Навоийская область' },
  { uz: 'Qashqadaryo viloyati', ru: 'Кашкадарьинская область' },
  { uz: 'Qoraqalpog‘iston Respublikasi', ru: 'Республика Каракалпакстан' },
  { uz: 'Samarqand viloyati', ru: 'Самаркандская область' },
  { uz: 'Sirdaryo viloyati', ru: 'Сырдарьинская область' },
  { uz: 'Surxondaryo viloyati', ru: 'Сурхандарьинская область' },
  { uz: 'Xorazm viloyati', ru: 'Хорезмская область' },
];

/** Manzilni bir qatorda: "Toshkent shahri, Chilonzor, Bunyodkor ko‘chasi, 12-uy, 5-xonadon". */
export function addressLine(a: {
  region?: string | null;
  district?: string | null;
  street?: string | null;
  house?: string | null;
  apartment?: string | null;
}): string {
  return [a.region, a.district, a.street, a.house, a.apartment].filter(Boolean).join(', ');
}
