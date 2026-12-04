export function Stars({ value, className = '' }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(5, value)) * 20;
  return (
    <span className={`relative inline-block text-sm leading-none ${className}`} aria-label={`${value} out of 5`}>
      <span className="text-forest-900/15">★★★★★</span>
      <span className="absolute inset-0 overflow-hidden text-clay-500" style={{ width: `${pct}%` }}>
        <span className="whitespace-nowrap">★★★★★</span>
      </span>
    </span>
  );
}
