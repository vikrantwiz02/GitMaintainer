import { cn } from '../utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded bg-gray-200 dark:bg-gray-700', className)} />
  );
}

export function IssueRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
      <Skeleton className="w-20 h-5" />
      <Skeleton className="w-32 h-4" />
      <Skeleton className="flex-1 h-4" />
      <Skeleton className="w-16 h-5" />
      <Skeleton className="w-12 h-4" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-1">
      {Array.from({ length: 8 }).map((_, i) => (
        <IssueRowSkeleton key={i} />
      ))}
    </div>
  );
}
