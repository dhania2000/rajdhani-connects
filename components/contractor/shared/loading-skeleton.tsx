function Block({ className }: { className: string }) {
  return <div className={`shimmer bg-[#eceae4] ${className}`} />
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 p-4" role="status" aria-label="Loading">
      <Block className="h-40 rounded-3xl" />
      <div className="grid grid-cols-2 gap-3">
        <Block className="h-28 rounded-3xl" />
        <Block className="h-28 rounded-3xl" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <Block key={i} className="h-[72px] rounded-2xl" />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}
