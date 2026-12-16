import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ProductGrid } from '@/components/catalog/ProductGrid';
import { ProductSkeleton } from '@/components/product/ProductSkeleton';
import { ProductView } from '@/components/product/ProductView';
import { MoreFromFactoryTitle } from '@/components/product/MoreFromFactoryTitle';
import { getFactory, getFactoryProducts, getProduct } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(decodeURIComponent(slug)).catch(() => null);
  if (!p) return { title: 'Zavoddan' };
  const image = p.images[0]?.sizes?.['640'] ?? p.images[0]?.url;
  return {
    title: `${p.nameUz} — Zavoddan`,
    openGraph: { title: p.nameUz, images: image ? [image] : undefined },
  };
}

export default function ProductPage({ params }: PageProps<'/product/[slug]'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-3 pt-3 pb-28 md:px-6 md:pt-4 md:pb-24 lg:pb-12">
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
    </main>
  );
}

async function Product({ params }: Pick<PageProps<'/product/[slug]'>, 'params'>) {
  const { slug } = await params;
  const product = await getProduct(decodeURIComponent(slug));
  if (!product) notFound();
  const factory = await getFactory(product.factory.slug).catch(() => null);

  // Qidiruv tizimlari uchun (schema.org/Product). Narx — so‘mda.
  const offerVariant = product.variants.find((v) => v.available > 0) ?? product.variants[0];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.nameUz,
    image: product.images.map((i) => i.sizes?.['1280'] ?? i.url),
    brand: { '@type': 'Brand', name: product.factory.name },
    ...(offerVariant
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'UZS',
            price: offerVariant.salePrice / 100,
            availability:
              offerVariant.available > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
        }
      : {}),
    ...(product.ratingCount > 0 && product.rating !== null
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ProductView product={product} factory={factory} />
      <Suspense fallback={null}>
        <MoreFromFactory factorySlug={product.factory.slug} excludeId={product.id} />
      </Suspense>
    </>
  );
}

async function MoreFromFactory({
  factorySlug,
  excludeId,
}: {
  factorySlug: string;
  excludeId: string;
}) {
  const data = await getFactoryProducts(factorySlug, { limit: 7 }).catch(() => null);
  const items = (data?.items ?? []).filter((p) => p.id !== excludeId).slice(0, 6);
  if (items.length === 0) return null;
  return (
    <section className="rounded-page bg-card flex flex-col gap-5 p-4 md:p-6">
      <MoreFromFactoryTitle />
      <ProductGrid products={items} />
    </section>
  );
}
