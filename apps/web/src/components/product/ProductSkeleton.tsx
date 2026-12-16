import { Skeleton } from '@zavoddan/ui';

export function ProductSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      <Skeleton className="hidden h-5 w-80 md:block" />
      <div className="rounded-page bg-card flex flex-wrap gap-8 p-3 md:p-6">
        <Skeleton className="rounded-container aspect-square min-w-0 flex-[1_1_100%] md:flex-[1_1_420px]" />
        <div className="flex flex-[1_1_300px] flex-col gap-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="rounded-container hidden h-[320px] flex-[0_1_340px] md:block" />
      </div>
    </div>
  );
}
