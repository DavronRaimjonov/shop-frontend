'use client';

import type { ProductCard as ProductCardData } from '@zavoddan/api';
import { Skeleton } from '@zavoddan/ui';
import { ProductCard } from './ProductCard';
import { useFavoriteIds, useProductActions } from './useProductActions';

/** Kartochkalar orasida bo‘sh joy: telefonda 12px, kattaroq ekranda 16px. */
const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-4';

export function ProductGrid({
  products,
  priorityCount = 0,
}: {
  products: ProductCardData[];
  priorityCount?: number;
}) {
  const favorites = useFavoriteIds();
  const actions = useProductActions();
  return (
    <div className={GRID}>
      {products.map((p, i) => (
        <ProductCard
          key={p.id}
          product={p}
          isFavorite={favorites.has(p.variantId)}
          adding={actions.addingVariant === p.variantId}
          onAddToCart={actions.addToCart}
          onToggleFavorite={actions.toggleFavorite}
          priority={i < priorityCount}
        />
      ))}
    </div>
  );
}

/** Yuklanish skeleti (dizayn: spinner o‘rniga). */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={GRID} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-container bg-card flex flex-col gap-2 p-2">
          <Skeleton className="aspect-square" />
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-[90%]" />
          <Skeleton className="h-8 rounded-full" />
        </div>
      ))}
    </div>
  );
}
