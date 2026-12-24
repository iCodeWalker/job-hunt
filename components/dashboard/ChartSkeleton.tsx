export function ChartSkeleton(): React.JSX.Element {
  return (
    <div role="status" className="h-60 w-full rounded-lg bg-surface-muted motion-safe:animate-pulse">
      <span className="sr-only">Loading chart…</span>
    </div>
  );
}
