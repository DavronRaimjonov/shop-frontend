import { Skeleton } from '@zavoddan/ui';
import { ProductGridSkeleton } from './ProductGrid';

export function ListingSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-9 w-60" />
      <div className="flex gap-5">
        <Skeleton className="rounded-container hidden h-[360px] w-[264px] shrink-0 md:block" />
        <div className="flex flex-1 flex-col gap-3.5">
          <Skeleton className="rounded-container hidden h-14 md:block" />
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}
