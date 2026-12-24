import { TechIcon } from '@/components/ui/TechIcon';

interface TechBadgeProps {
  label: string;
  variant?: 'card' | 'drawer';
}

export function TechBadge({ label, variant = 'card' }: TechBadgeProps) {
  const paddingCls = variant === 'drawer' ? 'px-3 py-1.5 text-[12px]' : 'px-2.5 py-1.5 text-[12px]';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-[4px] border border-hairline bg-elevated font-mono leading-none text-text-primary ${paddingCls}`}
    >
      <TechIcon name={label} className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
