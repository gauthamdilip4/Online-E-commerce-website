export function SkeletonCard() {
  return (
    <div className="bg-white border border-indigo-100/80 rounded-2xl overflow-hidden shadow-[0_10px_28px_-14px_rgba(49,46,129,0.16)]">
      <div className="aspect-[4/3] w-full skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-1/2 skeleton-shimmer rounded" />
        <div className="h-5 w-3/4 skeleton-shimmer rounded" />
        <div className="h-4 w-full skeleton-shimmer rounded" />
        <div className="pt-3 border-t border-indigo-50 flex items-center justify-between">
          <div className="h-4 w-16 skeleton-shimmer rounded" />
          <div className="h-8 w-24 skeleton-shimmer rounded-xl" />
        </div>
      </div>
    </div>
  );
}
