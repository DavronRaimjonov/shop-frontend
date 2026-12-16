import type { ApiImage, BannerPlacement } from './catalog';
import type { ProductStatus } from './factory';
import type { OrderDetail, OrderStatus, OrderSummary, ShipmentStatus } from './orders';

/** GET /admin/products ro‘yxati (7.1). */
export interface AdminProductRow {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  status: ProductStatus;
  pendingChanges: 'draft' | 'review' | null;
  factory: { id: string; name: string } | null;
  updatedAt: string;
}

export interface AdminVariantData {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  factoryPrice: number;
  weightG: number | null;
  lowStockThreshold: number;
  stockQty?: number;
  marketPrice?: number | null;
  markupPercent?: number | null;
}

/** Mahsulotning tahrirlanadigan holati: live yoki pendingChanges.data. */
export interface AdminProductData {
  categoryId: string;
  nameUz: string;
  nameRu: string;
  descriptionUz: string | null;
  descriptionRu: string | null;
  attributes: Record<string, unknown>;
  variants: AdminVariantData[];
  imageFileIds: string[];
}

export type PriceProblem =
  'market_price_missing' | 'below_market_gap' | 'markup_out_of_range' | 'markup_missing';

export type MarkupScope = 'global' | 'category' | 'factory' | 'product';

export interface PricePreview {
  variantId: string;
  factoryPrice: number;
  markupPercent: number | null;
  /** Qaysi darajadagi ustama ishladi. */
  markupSource: MarkupScope | 'override' | null;
  salePrice: number | null;
  marketPrice: number | null;
  discountPercent: number | null;
  problems: PriceProblem[];
}

/** GET /admin/products/{id} (7.1). */
export interface AdminProduct {
  id: string;
  slug: string;
  status: ProductStatus;
  factory: { id: string; name: string } | null;
  category: { id: string; nameUz: string } | null;
  live: AdminProductData;
  pendingChanges: {
    state: 'draft' | 'review';
    data: AdminProductData;
    updatedAt: string;
    submittedAt?: string;
  } | null;
  images: ApiImage[];
  pricing: PricePreview[];
  history: { action: string; comment: string | null; actorId: string | null; at: string }[];
}

export interface AdminVariantPatch {
  id: string;
  /** Backend bo‘shatishni qabul qilmaydi — bo‘sh bo‘lsa yuborilmaydi. */
  marketPrice?: number;
  markupPercent?: number | null;
}

/** GET /admin/categories — tekis ro‘yxat (daraxtni frontend parentId bo‘yicha quradi). */
export interface AdminCategory {
  id: string;
  parentId: string | null;
  nameUz: string;
  nameRu: string;
  slug: string;
  iconFileId: string | null;
  sort: number;
  isActive: boolean;
}

export interface CategoryInput {
  parentId?: string | null;
  nameUz: string;
  nameRu: string;
  slug?: string;
  sort?: number;
  isActive?: boolean;
}

export interface MarkupRule {
  id: string;
  scope: MarkupScope;
  scopeId: string | null;
  markupPercent: number;
  roundTo: number;
  priority: number;
  isActive: boolean;
}

export interface MarkupRuleInput {
  scope: MarkupScope;
  scopeId?: string | null;
  markupPercent: number;
  isActive?: boolean;
}

export type FactoryStatus = 'active' | 'paused' | 'blocked';

/** GET /admin/factories ro‘yxati — factory jadvali qatori. */
export interface AdminFactory {
  id: string;
  slug: string;
  name: string;
  legalName: string;
  legalForm: string;
  inn: string;
  region: string;
  address: string | null;
  about: string | null;
  foundedYear: number | null;
  ratingAvg: number;
  ratingCount: number;
  onTimeRate: number | null;
  status: FactoryStatus;
  payoutDay: number;
  canSubmitProducts: boolean;
  /** Qaytarishda olib kelish narxi, tiyin. */
  deliveryFee: number;
  createdAt: string;
}

export interface AdminFactoryDetail extends AdminFactory {
  members: { id: string; userId: string; phone: string | null; isActive: boolean }[];
}

export interface AdminFactoryPatch {
  canSubmitProducts?: boolean;
  status?: FactoryStatus;
  deliveryFee?: number;
}

/** GET /admin/orders/{id}: xaridor buyurtmasi + xaridor va zavod/ustama summalari. */
export interface AdminOrder extends Omit<OrderDetail, 'shipments'> {
  buyer: { id: string; phone: string | null; name: string | null };
  shipments: (Omit<OrderDetail['shipments'][number], 'items'> & {
    factoryTotal: number;
    markupTotal: number;
    readyDeadline: string | null;
    items: (OrderDetail['shipments'][number]['items'][number] & { factoryPrice?: number })[];
  })[];
}

export interface AdminOrdersQuery {
  status?: OrderStatus;
  q?: string;
  factoryId?: string;
  overdue?: boolean;
  page?: number;
  limit?: number;
}

export type AdminShipmentStatus = ShipmentStatus;

export type BannerLinkType = 'category' | 'factory' | 'product' | 'url';

/** GET /admin/banners (7.5). */
export interface AdminBanner {
  id: string;
  title: string | null;
  subtitle: string | null;
  badge: string | null;
  placement: BannerPlacement;
  link: { type: BannerLinkType; value: string } | null;
  startsAt: string | null;
  endsAt: string | null;
  sort: number;
  image: ApiImage | null;
  status: 'draft' | 'active';
  views: number;
  clicks: number;
  /** Sayt hozir nima ko‘rsatyapti. */
  effective: 'hidden' | 'scheduled' | 'live' | 'ended';
}

export interface BannerInput {
  title?: string | null;
  subtitle?: string;
  badge?: string;
  imageFileId: string;
  linkType?: BannerLinkType | null;
  linkValue?: string | null;
  placement: BannerPlacement;
  startsAt?: string | null;
  endsAt?: string | null;
  sort?: number;
  status?: 'draft' | 'active';
}

/** GET /admin/orders qatori (7.4). */
export interface AdminOrderRow extends OrderSummary {
  buyer: { id: string; phone: string | null; name: string | null };
  /** Platforma ustamasi, bekor qilinmagan yuklar bo‘yicha (backend hisoblaydi). */
  markupTotal: number;
  /** Kamida bitta yukning tayyorlash muddati o‘tgan (new / accepted). */
  overdue: boolean;
}
