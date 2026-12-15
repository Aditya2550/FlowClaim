export default function Skeleton({ className = "", variant = "rect" }) {
  const shapeClass =
    variant === "circle"
      ? "rounded-full"
      : variant === "text"
        ? "rounded-md h-4"
        : "rounded-lg";

  return (
    <div
      aria-hidden="true"
      className={`skeleton animate-shimmer ${shapeClass} ${className}`.trim()}
    />
  );
}

export function SkeletonStatCard() {
  return (
    <div
      role="status"
      aria-label="Loading metric"
      className="rounded-xl p-5 border border-surface-200 bg-white shadow-card space-y-3"
    >
      <Skeleton className="h-3 w-24" variant="text" />
      <Skeleton className="h-8 w-32" variant="rect" />
      <Skeleton className="h-3 w-20" variant="text" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div
      role="status"
      aria-label="Loading card"
      className="ethereal-card space-y-4"
    >
      <Skeleton className="h-5 w-1/3" variant="text" />
      <Skeleton className="h-4 w-2/3" variant="text" />
      <Skeleton className="h-28 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-24" />
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div
      role="status"
      aria-label="Loading row"
      className="flex items-center gap-4 p-4"
    >
      <Skeleton className="w-9 h-9 shrink-0" variant="circle" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/3" variant="text" />
        <Skeleton className="h-3 w-1/2" variant="text" />
      </div>
      <Skeleton className="h-7 w-20" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
