/** Katalog javoblari (frontend-integration.md 4, 5.1–5.3) — qo‘lda yozilgan. */

export interface ImageSizes {
  '320': string;
  '640': string;
  '1280': string;
}

/** Rasm obyekti hamma joyda bir xil (4-bo‘lim). WebP o‘lchamlar tayyor bo‘lguncha `url` ishlatiladi. */
export interface ApiImage {
  id: string;
  url: string;
  sizes: Partial<ImageSizes> | null;
}

export interface Category {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  icon: string | null;
  sort: number;
  children: Category[];
}

export type BannerPlacement = 'home_hero' | 'home_side' | 'catalog';

export interface BannerLink {
  type: 'category' | 'factory' | 'product' | 'url';
  value: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  placement: BannerPlacement;
  link: BannerLink;
  image: ApiImage | null;
  startsAt: string | null;
  endsAt: string | null;
  sort: number;
}

export interface FactoryRef {
  id: string;
  name: string;
  slug: string;
}

/** Ro‘yxatdagi mahsulot kartochkasi: narx — eng arzon variant narxi (5.2). */
export interface ProductCard {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  variantId: string;
  salePrice: number;
  marketPrice: number | null;
  discountPercent: number | null;
  inStock: boolean;
  rating: number | null;
  ratingCount: number;
  soldCount: number;
  factory: FactoryRef;
  image: ApiImage | null;
}

export type ProductSort = 'popular' | 'new' | 'price' | '-price' | 'rating';

export interface ProductQuery {
  q?: string;
  category?: string;
  factory?: string;
  price_min?: number;
  price_max?: number;
  in_stock?: boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string | null;
  salePrice: number;
  marketPrice: number | null;
  discountPercent: number | null;
  /** Sotuvga mavjud (band qilinganlarsiz). 0 — tugagan. */
  available: number;
  weightG: number | null;
}

export interface CategoryRef {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
}

/** GET /products/{slug} (5.3). */
export interface ProductDetail {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  descriptionUz: string | null;
  descriptionRu: string | null;
  attributes: Record<string, string> | null;
  rating: number | null;
  ratingCount: number;
  soldCount: number;
  factory: FactoryRef & { rating: number | null; region: string | null };
  /** Yuqoridan pastga. */
  breadcrumb: CategoryRef[];
  images: ApiImage[];
  variants: ProductVariant[];
  /** So‘nggi 180 kun. */
  priceHistory: { variantId: string; salePrice: number; at: string }[];
}

/** GET /factories/{slug}. */
export interface FactoryInfo {
  id: string;
  slug: string;
  name: string;
  region: string | null;
  about: string | null;
  foundedYear: number | null;
  rating: number | null;
  ratingCount: number;
  onTimeRate: number | null;
  logo: ApiImage | null;
  cover: ApiImage | null;
}
