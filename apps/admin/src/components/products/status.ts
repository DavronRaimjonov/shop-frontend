import type { ProductStatus } from '@zavoddan/api';
import type { BadgeColor } from '@zavoddan/ui';

export const PRODUCT_TABS: ProductStatus[] = ['review', 'active', 'draft', 'rejected', 'archived'];

export const PRODUCT_BADGE: Record<ProductStatus, BadgeColor> = {
  draft: 'yellow',
  review: 'blue',
  active: 'green',
  rejected: 'red',
  archived: 'red',
};
