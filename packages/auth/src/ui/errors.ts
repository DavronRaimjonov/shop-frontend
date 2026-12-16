import { isApiError, NETWORK_ERROR } from '@zavoddan/api';
import type { MessageKey } from '@zavoddan/i18n';

type T = (key: MessageKey, params?: Record<string, string | number>) => string;

/** Bizning matnimiz bor kodlar; qolganida — backend `message` (o‘zbekcha, 2.3). */
const KNOWN: Partial<Record<string, MessageKey>> = {
  NOT_FACTORY_MEMBER: 'auth.errors.NOT_FACTORY_MEMBER',
  NOT_STAFF: 'auth.errors.NOT_STAFF',
  [NETWORK_ERROR]: 'common.networkError',
  BACKEND_UNAVAILABLE: 'common.networkError',
};

export function errorText(error: unknown, t: T): string {
  if (!isApiError(error)) return t('common.unknownError');
  const key = KNOWN[error.code];
  if (key) return t(key);
  return error.message || t('common.unknownError');
}
