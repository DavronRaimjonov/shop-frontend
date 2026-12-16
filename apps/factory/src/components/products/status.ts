import type { ProductStatus } from '@zavoddan/api';
import type { BadgeColor } from '@zavoddan/ui';

export const PRODUCT_BADGE: Record<ProductStatus, BadgeColor> = {
  draft: 'yellow',
  review: 'blue',
  active: 'green',
  rejected: 'red',
  archived: 'red',
};

/** Yuborish uchun minimal rasmlar soni (backend MIN_IMAGES). */
export const MIN_IMAGES = 3;
