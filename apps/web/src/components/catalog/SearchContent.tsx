import { getPriceBounds, getProducts } from '@/lib/catalog';
import { hasFilters, parseListing, toApiQuery } from '@/lib/listing';
import { ListingView } from './ListingView';
import { ProductRequestBanner } from './ProductRequest';
import { SearchEmpty, SearchHeader, SearchPrompt } from './SearchParts';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function SearchContent({ searchParams }: { searchParams: SearchParams }) {
  const params = parseListing(await searchParams);
  if (!params.q) return <SearchPrompt />;

  const [data, priceBounds] = await Promise.all([
    getProducts(toApiQuery(params)),
    getPriceBounds({ q: params.q }).catch(() => null),
  ]);
  // Filtrsiz hech narsa topilmadi — faqat holat ekrani (dizayn: «Qidiruvda topilmadi»).
  if (data.total === 0 && !hasFilters(params)) return <SearchEmpty query={params.q} />;
  return (
    <>
      <SearchHeader query={params.q} total={data.total} />
      <ListingView params={params} data={data} priceBounds={priceBounds} />
      {data.items.length > 0 ? <ProductRequestBanner query={params.q} /> : null}
    </>
  );
}
