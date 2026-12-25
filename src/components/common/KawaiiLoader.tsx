/**
 * Playful minimalist Japanese chibi bouncing note loader.
 * Respects prefers-reduced-motion.
 * Credit: Developed by MULWA.
 */
interface KawaiiLoaderProps {
  label?: string;
  compact?: boolean;
}

export function KawaiiLoader({
  label = 'Loading…',
  compact = false,
}: KawaiiLoaderProps) {
  const dots = [
    { color: '#ff6fa3', delay: '0ms' },
    { color: '#ffb703', delay: '130ms' },
    { color: '#10b981', delay: '260ms' },
    { color: '#2f80ed', delay: '390ms' },
  ];

  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-3 ${
        compact ? 'py-8' : 'min-h-[260px] py-16'
      }`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="flex h-9 items-center gap-2" aria-hidden="true">
        {dots.map((d) => (
          <span
            key={d.color}
            className="animate-hw-bar h-3.5 w-3.5 rounded-full border-[1.5px] border-[var(--hw-doodle-ink)]"
            style={{
              backgroundColor: d.color,
              animationDelay: d.delay,
            }}
          />
        ))}
      </div>

      <span className="font-display text-sm font-bold text-[var(--hw-ink-muted)]">
        {label}
      </span>
    </div>
  );
}
