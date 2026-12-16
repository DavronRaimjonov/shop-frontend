import type { ApiErrorBody } from './types/common';

/** Backend xatosi (frontend-integration.md 2.3). Mantiq uchun `code`ga tayaning, matnga emas. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, body: ApiErrorBody, options?: ErrorOptions) {
    super(body.message, options);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }

  /** `details` ichidagi raqamli maydon (attemptsLeft, retryAfter). */
  detailNumber(key: string): number | undefined {
    const d = this.details;
    if (typeof d !== 'object' || d === null) return undefined;
    const v = (d as Record<string, unknown>)[key];
    return typeof v === 'number' ? v : undefined;
  }
}

/** Tarmoq uzilganda (javob umuman kelmaganda). */
export const NETWORK_ERROR = 'NETWORK_ERROR';

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

const isErrorBody = (v: unknown): v is ApiErrorBody =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as Record<string, unknown>).code === 'string' &&
  typeof (v as Record<string, unknown>).message === 'string';

/** Har qanday javobdan ApiError yasaydi (tana backend formatida bo‘lmasa ham). */
export async function toApiError(response: Response): Promise<ApiError> {
  let body: unknown = null;
  try {
    body = await response.clone().json();
  } catch {
    // JSON emas (masalan, proksi HTML sahifasi)
  }
  if (isErrorBody(body)) return new ApiError(response.status, body);
  return new ApiError(response.status, {
    code: response.status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_' + response.status,
    message: response.statusText || 'Request failed',
  });
}

export const networkError = (cause: unknown): ApiError =>
  new ApiError(0, { code: NETWORK_ERROR, message: 'Network error' }, { cause });
