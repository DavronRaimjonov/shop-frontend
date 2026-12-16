import type { ApiImage } from './catalog';

export type CartProblem = 'out_of_stock' | 'not_enough_stock' | 'unavailable';

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  variantName: string;
  qty: number;
  isSelected: boolean;
  salePrice: number;
  marketPrice: number | null;
  lineTotal: number;
  available: number;
  problem: CartProblem | null;
  image: ApiImage | null;
}

/** GET /cart va savat o‘zgarishlari javobi (5.4). */
export interface Cart {
  cartToken: string | null;
  groups: { factory: { id: string; name: string }; items: CartItem[] }[];
  summary: {
    selectedCount: number;
    itemsTotal: number;
    marketTotal: number;
    savingsTotal: number;
    deliveryTotal: number;
    grandTotal: number;
  };
}

/** GET /me/favorites (5.7). */
export interface FavoriteItem {
  variantId: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  variantName: string;
  salePrice: number;
  marketPrice: number | null;
  priceDropped: boolean;
  available: number;
}
