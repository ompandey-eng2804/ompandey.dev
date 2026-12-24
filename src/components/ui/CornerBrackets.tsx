interface CornerBracketsProps {
  accentOnHover?: boolean;
  offsetClass?: string;
}

/**
 * Architectural 6px x 6px 1px L-shaped corner reticles for focal frames.
 */
export function CornerBrackets({
  accentOnHover = false,
  offsetClass = 'inset-0',
}: CornerBracketsProps) {
  const colorClass = accentOnHover
    ? 'border-border-active transition-colors duration-fast ease-tactical group-hover:border-accent'
    : 'border-border-active';

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 ${offsetClass}`}
    >
      <span
        className={`absolute left-0 top-0 h-[6px] w-[6px] border-l border-t ${colorClass}`}
      />
      <span
        className={`absolute right-0 top-0 h-[6px] w-[6px] border-r border-t ${colorClass}`}
      />
      <span
        className={`absolute bottom-0 left-0 h-[6px] w-[6px] border-b border-l ${colorClass}`}
      />
      <span
        className={`absolute bottom-0 right-0 h-[6px] w-[6px] border-b border-r ${colorClass}`}
      />
    </span>
  );
}
