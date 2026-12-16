import type { Category } from '@zavoddan/api';
import { describe, expect, it } from 'vitest';
import { findCategoryPath, pageList, parseListing, toApiQuery, toSearch } from './listing';

describe('parseListing', () => {
  it('standart qiymatlar', () => {
    expect(parseListing({})).toEqual({
      q: undefined,
      sort: 'popular',
      min: undefined,
      max: undefined,
      inStock: false,
      page: 1,
    });
  });
  it('to‘g‘ri qiymatlar', () => {
    expect(
      parseListing({
        q: ' yog ',
        sort: 'price',
        min: '10000',
        max: '50 000',
        stock: '1',
        page: '3',
      }),
    ).toEqual({
      q: 'yog',
      sort: 'price',
      min: 10000,
      max: 50000,
      inStock: true,
      page: 3,
    });
  });
  it('noto‘g‘ri qiymatlar tashlanadi', () => {
    const p = parseListing({ sort: 'hack', min: '-5', max: 'abc', page: '0', stock: 'yes' });
    expect(p).toMatchObject({
      sort: 'popular',
      min: undefined,
      max: undefined,
      page: 1,
      inStock: false,
    });
  });
});

describe('toApiQuery', () => {
  it('narx so‘mdan tiyinga, limit qo‘shiladi', () => {
    const q = toApiQuery(parseListing({ min: '18500', stock: '1' }), { category: 'oziq-ovqat' });
    expect(q).toMatchObject({
      category: 'oziq-ovqat',
      price_min: 1850000,
      price_max: undefined,
      in_stock: true,
      limit: 24,
      page: 1,
    });
  });
});

describe('toSearch', () => {
  it('standart qiymatlar yozilmaydi', () => {
    expect(toSearch({ sort: 'popular', page: 1, inStock: false })).toBe('');
    expect(toSearch({ q: 'yog‘', sort: 'price', page: 2, inStock: true })).toBe(
      '?q=yog%E2%80%98&sort=price&stock=1&page=2',
    );
  });
});

describe('pageList', () => {
  it('kam sahifa', () => expect(pageList(2, 5)).toEqual([1, 2, 3, 4, 5]));
  it('boshida', () => expect(pageList(1, 52)).toEqual([1, 2, 3, 4, null, 52]));
  it('o‘rtada', () => expect(pageList(20, 52)).toEqual([1, null, 19, 20, 21, null, 52]));
  it('oxirida', () => expect(pageList(52, 52)).toEqual([1, null, 49, 50, 51, 52]));
});

describe('findCategoryPath', () => {
  const c = (slug: string, children: Category[] = []): Category => ({
    id: slug,
    slug,
    nameUz: slug,
    nameRu: slug,
    icon: null,
    sort: 0,
    children,
  });
  const tree = [c('oziq-ovqat', [c('yoglar'), c('makaron')]), c('kimyo')];
  it('ichki kategoriya', () =>
    expect(findCategoryPath(tree, 'makaron')?.map((x) => x.slug)).toEqual([
      'oziq-ovqat',
      'makaron',
    ]));
  it('yuqori daraja', () =>
    expect(findCategoryPath(tree, 'kimyo')?.map((x) => x.slug)).toEqual(['kimyo']));
  it('topilmadi', () => expect(findCategoryPath(tree, 'yoq')).toBeNull());
});
