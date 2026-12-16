import type { ApiImage } from './catalog';
import type { PaymentMethod, ShipmentStatus } from './orders';

export type ProductStatus = 'draft' | 'review' | 'active' | 'rejected' | 'archived';

/** GET /factory/products ro‘yxati (6.1). */
export interface FactoryProductRow {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  status: ProductStatus;
  /** Faol mahsulotdagi tasdiqlanmagan o‘zgarish holati. */
  pendingChanges: 'draft' | 'review' | null;
  updatedAt: string;
}

export interface FactoryVariant {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  factoryPrice: number;
  salePrice: number | null;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
  weightG: number | null;
}

/** GET /factory/products/{id}. Matn maydonlari — tahrirlanayotgan (pending) versiya. */
export interface FactoryProduct {
  id: string;
  slug: string;
  status: ProductStatus;
  categoryId: string;
  nameUz: string;
  nameRu: string;
  descriptionUz: string | null;
  descriptionRu: string | null;
  attributes: Record<string, unknown>;
  imageFileIds: string[];
  variants: FactoryVariant[];
  images: ApiImage[];
  pendingChanges: { state: 'draft' | 'review' } | null;
  lastModeration: { action: string; comment: string | null; at: string } | null;
}

export interface VariantInput {
  id?: string;
  name: string;
  factoryPrice: number;
  stockQty?: number;
  sku?: string;
  barcode?: string;
  weightG?: number;
}

export interface ProductInput {
  categoryId: string;
  nameUz: string;
  nameRu: string;
  descriptionUz?: string;
  descriptionRu?: string;
  attributes?: Record<string, string>;
  /** To‘liq ro‘yxat: yuborilmagan variant o‘chiriladi (6.1). */
  variants: VariantInput[];
  imageFileIds?: string[];
}

export interface StockResult {
  variantId: string;
  stockQty: number;
  reservedQty: number;
  available: number;
}

export interface StockMovement {
  id: string;
  variantId: string;
  delta: number;
  reason: string;
  qtyAfter: number;
  note?: string | null;
  createdAt: string;
}

/** Zavod ko‘radigan jo‘natma (6.3). Xaridor kontakti faqat qabul qilingandan keyin. */
export interface FactoryShipment {
  id: string;
  number: string;
  status: ShipmentStatus;
  createdAt: string;
  readyDeadline: string | null;
  deliveredAt: string | null;
  cancelReason: string | null;
  paymentMethod: PaymentMethod;
  comment: string | null;
  totals: { itemsTotal: number; factoryTotal: number };
  buyer: { name: string | null; phone: string | null; address: Record<string, unknown> | null };
  items: {
    id: string;
    variantId: string;
    name: string;
    qty: number;
    factoryPrice?: number;
    salePrice: number;
    lineTotal: number;
  }[];
}

export type ShipmentAction = 'confirm' | 'pack' | 'ship' | 'deliver';

export type FilePurpose =
  | 'product_image'
  | 'factory_document'
  | 'banner'
  | 'category_icon'
  | 'review_photo'
  | 'return_photo';

export interface UploadedFile {
  id: string;
  url: string;
  sizes: ApiImage['sizes'];
}
