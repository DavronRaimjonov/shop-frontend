import { connection } from 'next/server';
import { Suspense } from 'react';
import { ProductGridSkeleton } from '@/components/catalog/ProductGrid';
import { CategoryTiles, CategoryTilesSkeleton } from '@/components/home/CategoryTiles';
import { DealsSection } from '@/components/home/DealsSection';
import { HomeBanners, HomeBannersSkeleton } from '@/components/home/HomeBanners';
import { TrustStrip } from '@/components/home/TrustStrip';
import { getBanners, getCategories, getProducts } from '@/lib/catalog';

/** Bosh sahifa (dizayn: «Bosh sahifa» va «Telefon: bosh sahifa»). */
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-2.5 px-3 py-3 md:gap-6 md:p-6">
      <Suspense fallback={<HomeBannersSkeleton />}>
        <Banners />
      </Suspense>
      <Suspense fallback={<CategoryTilesSkeleton />}>
        <Categories />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={12} />}>
        <Deals />
      </Suspense>
      <TrustStrip />
    </main>
  );
}

// Bannerlar va kategoriyalar ikkinchi darajali: backend xato bersa bo‘lim shunchaki ko‘rinmaydi.
async function Banners() {
  await connection();
  const [hero, side] = await Promise.all([
    getBanners('home_hero').catch(() => []),
    getBanners('home_side').catch(() => []),
  ]);
  return <HomeBanners hero={hero} side={side} />;
}

async function Categories() {
  await connection();
  const categories = await getCategories().catch(() => []);
  return categories.length > 0 ? <CategoryTiles categories={categories} /> : null;
}

// Mahsulotlar — asosiy kontent: xato bo‘lsa error.tsx holat ekrani ko‘rinadi.
async function Deals() {
  await connection();
  const [products, categories] = await Promise.all([
    getProducts({ limit: 12 }),
    getCategories().catch(() => []),
  ]);
  return <DealsSection initial={products} categories={categories} />;
}
