/**
 * Javob tiplari — qo‘lda (frontend-integration.md namunalari asosida).
 * Swagger'da ko‘pchilik javob tiplari hali yo‘q (2.7-band). Backend javob DTO'larini qo‘shgach,
 * bularni `schema.ts` dagi generatsiya qilingan tiplar bilan almashtiring.
 */

/** Xato tanasi (2.3). */
export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

/** Ro‘yxat (2.4). */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export type Lang = 'uz' | 'ru';
