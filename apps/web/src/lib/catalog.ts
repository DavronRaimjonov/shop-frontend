import {
  isApiError,
  toApiError,
  type Banner,
  type FactoryInfo,
  type ProductDetail,
  type BannerPlacement,
  type Category,
  type Paginated,
  type ProductCard,
  type ProductQuery,
} from '@zavoddan/api';
import { cacheLife } from 'next/cache';

/** Server tomonidagi backend manzili (API_URL, …/api/v1 qo‘shiladi). */
const BASE =
  (process.env.API_URL ?? 'http://localhost:3000').replace(/\/+$/, '').replace(/\/api\/v1$/, '') +
  '/api/v1';

type Query = Record<string, string | number | boolean | undefined>;

async function get<T>(path: string, query?: Query): Promise<T> {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as T;
}

/*
 * Ochiq katalog ma'lumotlari serverda qisqa muddat keshlanadi (cacheLife 'minutes':
 * ~1 daqiqada yangilanadi). Narx yoki banner o‘zgarsa saytda bir daqiqagacha kechikib ko‘rinadi.
 * Sahifalar bu funksiyalarni `await connection()` dan keyin chaqiradi — build vaqtida backend kerak emas.
 */

export async function getCategories(): Promise<Category[]> {
  'use cache';
  cacheLife('minutes');
  return get<Category[]>('/categories');
}

export async function getBanners(placement: BannerPlacement): Promise<Banner[]> {
  'use cache';
  cacheLife('minutes');
  return get<Banner[]>('/banners', { placement });
}

export async function getProducts(query: ProductQuery = {}): Promise<Paginated<ProductCard>> {
  'use cache';
  cacheLife('minutes');
  return get<Paginated<ProductCard>>('/products', { ...query });
}

/** Mahsulot; topilmasa (404) — null. */
export async function getProduct(slug: string): Promise<ProductDetail | null> {
  'use cache';
  cacheLife('minutes');
  try {
    return await get<ProductDetail>(`/products/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (isApiError(e) && e.status === 404) return null;
    throw e;
  }
}

export async function getFactory(slug: string): Promise<FactoryInfo | null> {
  'use cache';
  cacheLife('minutes');
  try {
    return await get<FactoryInfo>(`/factories/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (isApiError(e) && e.status === 404) return null;
    throw e;
  }
}

export async function getFactoryProducts(
  slug: string,
  query: ProductQuery = {},
): Promise<Paginated<ProductCard>> {
  'use cache';
  cacheLife('minutes');
  return get<Paginated<ProductCard>>(`/factories/${encodeURIComponent(slug)}/products`, {
    ...query,
  });
}

/** Narx slayderi chegaralari (so‘mda): eng arzon va eng qimmat mahsulot — backendning o‘zidan. */
export interface PriceBounds {
  min: number;
  max: number;
}

/** Slayder qadami (so‘m). Backend sotuv narxini 500 so‘mga yaxlitlaydi. */
export const PRICE_STEP = 500;

export async function getPriceBounds(
  scope: Pick<ProductQuery, 'category' | 'q'> & { factory?: string },
): Promise<PriceBounds | null> {
  const base = { ...scope, limit: 1 };
  const [cheapest, priciest] = await Promise.all([
    getProducts({ ...base, sort: 'price' }),
    getProducts({ ...base, sort: '-price' }),
  ]);
  const lo = cheapest.items[0]?.salePrice;
  const hi = priciest.items[0]?.salePrice;
  if (lo === undefined || hi === undefined) return null;
  const min = Math.floor(lo / 100 / PRICE_STEP) * PRICE_STEP;
  const max = Math.ceil(hi / 100 / PRICE_STEP) * PRICE_STEP;
  return max > min ? { min, max } : null;
}
