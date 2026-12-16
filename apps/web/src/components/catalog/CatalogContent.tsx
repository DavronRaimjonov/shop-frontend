import { notFound } from 'next/navigation';
import { getCategories, getPriceBounds, getProducts } from '@/lib/catalog';
import { findCategoryPath, parseListing, toApiQuery } from '@/lib/listing';
import { CatalogHeader, CategoryChipLinks } from './CatalogHeader';
import { ListingView } from './ListingView';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** /catalog va /catalog/[slug] uchun umumiy server qismi. */
export async function CatalogContent({
  slug,
  searchParams,
}: {
  slug?: string;
  searchParams: SearchParams;
}) {
  // Avval searchParams (so‘rov paytidagi ma'lumot) — shunda keshlangan so‘rovlar build vaqtida
  // bajarilmaydi va build backendga bog‘liq bo‘lmaydi.
  const raw = await searchParams;
  const tree = await getCategories();
  const path = slug ? findCategoryPath(tree, slug) : [];
  if (!path) notFound();

  const current = path.at(-1);
  const params = parseListing(raw);
  const [data, priceBounds] = await Promise.all([
    getProducts(toApiQuery(params, { category: current?.slug })),
    getPriceBounds({ category: current?.slug }).catch(() => null),
  ]);

  const subcategories = current ? current.children : tree;
  // Telefonda: ichki bo‘limlar, ular bo‘lmasa — qo‘shni bo‘limlar.
  const mobileChips = subcategories.length > 0 ? subcategories : (path.at(-2)?.children ?? []);

  return (
    <>
      <CatalogHeader path={path} total={data.total} subcategories={subcategories} />
      <ListingView
        params={params}
        data={data}
        priceBounds={priceBounds}
        mobileChips={<CategoryChipLinks categories={mobileChips} currentSlug={current?.slug} />}
      />
    </>
  );
}
