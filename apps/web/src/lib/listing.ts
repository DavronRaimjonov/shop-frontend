import type { Category, ProductQuery, ProductSort } from '@zavoddan/api';

/** Ro‘yxat holati URL'da: ?sort=price&min=10000&max=50000&stock=1&page=2 (narx — so‘mda). */
export interface ListingParams {
  q?: string;
  sort: ProductSort;
  /** so‘m (foydalanuvchi kiritgani); API'ga tiyinda ketadi. */
  min?: number;
  max?: number;
  inStock: boolean;
  page: number;
}

export const PAGE_SIZE = 24;
export const SORTS: readonly ProductSort[] = ['popular', 'price', '-price', 'new', 'rating'];
const DEFAULT_SORT: ProductSort = 'popular';

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const positiveInt = (v: string | undefined): number | undefined => {
  if (!v) return undefined;
  const n = Number(v.replace(/\s/g, ''));
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

export function parseListing(raw: RawParams): ListingParams {
  const sort = first(raw.sort);
  const q = first(raw.q)?.trim();
  return {
    q: q || undefined,
    sort: SORTS.includes(sort as ProductSort) ? (sort as ProductSort) : DEFAULT_SORT,
    min: positiveInt(first(raw.min)),
    max: positiveInt(first(raw.max)),
    inStock: first(raw.stock) === '1',
    page: positiveInt(first(raw.page)) ?? 1,
  };
}

/** Backend so‘rovi: narxlar tiyinda (frontend-integration.md 2.1). */
export function toApiQuery(
  p: ListingParams,
  extra: Pick<ProductQuery, 'category' | 'factory'> = {},
): ProductQuery {
  return {
    ...extra,
    q: p.q,
    sort: p.sort,
    price_min: p.min !== undefined ? p.min * 100 : undefined,
    price_max: p.max !== undefined ? p.max * 100 : undefined,
    in_stock: p.inStock || undefined,
    page: p.page,
    limit: PAGE_SIZE,
  };
}

/** URL query satri (standart qiymatlar yozilmaydi). */
export function toSearch(p: Partial<ListingParams>): string {
  const s = new URLSearchParams();
  if (p.q) s.set('q', p.q);
  if (p.sort && p.sort !== DEFAULT_SORT) s.set('sort', p.sort);
  if (p.min) s.set('min', String(p.min));
  if (p.max) s.set('max', String(p.max));
  if (p.inStock) s.set('stock', '1');
  if (p.page && p.page > 1) s.set('page', String(p.page));
  const str = s.toString();
  return str ? `?${str}` : '';
}

export const hasFilters = (p: ListingParams) => Boolean(p.min || p.max || p.inStock);

/** Sahifa raqamlari: 1 … 4 5 [6] 7 8 … 52 (null — «…»). */
export function pageList(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => pages.add(n));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => pages.add(n));
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev > 1) out.push(null);
    out.push(n);
  });
  return out;
}

/** Kategoriya daraxtida slug bo‘yicha yo‘l (yuqoridan pastga). Topilmasa — null. */
export function findCategoryPath(tree: Category[], slug: string): Category[] | null {
  for (const c of tree) {
    if (c.slug === slug) return [c];
    const sub = findCategoryPath(c.children, slug);
    if (sub) return [c, ...sub];
  }
  return null;
}
