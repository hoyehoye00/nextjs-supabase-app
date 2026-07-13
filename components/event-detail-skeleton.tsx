import { Skeleton } from "@/components/ui/skeleton";

export function EventDetailSkeleton() {
  return (
    <div className="space-y-4 pb-28">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-2">
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-7 w-48" />
        </div>
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="space-y-3 rounded-lg border p-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="space-y-3 rounded-lg border p-4">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}
