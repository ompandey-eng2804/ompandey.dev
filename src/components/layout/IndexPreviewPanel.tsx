import type { NavigationSection } from '@/data/types';

interface IndexPreviewPanelProps {
  section: NavigationSection;
}

function SchematicGraphic({ variant }: { variant: NavigationSection['schematicVariant'] }) {
  return (
    <svg viewBox="0 0 360 160" className="h-40 w-full" fill="none" aria-hidden="true">
      <line x1="90" y1="0" x2="90" y2="160" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="180" y1="0" x2="180" y2="160" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="270" y1="0" x2="270" y2="160" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="0" y1="80" x2="360" y2="80" stroke="var(--border-hairline)" strokeWidth="1" />

      {variant === 'builds' || variant === 'marquee' ? (
        <>
          <path
            d="M44 80 H130 C145 80 145 42 162 42 H214 C230 42 230 80 248 80 H316"
            stroke="var(--border-active)"
            strokeWidth="1.2"
          />
          <path
            d="M84 80 C102 80 102 118 122 118 H222 C240 118 240 80 258 80"
            stroke="var(--border-active)"
            strokeWidth="1.2"
          />
          <line x1="180" y1="20" x2="180" y2="140" stroke="var(--border-hairline)" strokeWidth="1" />
          <rect
            x="78"
            y="72"
            width="16"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <rect
            x="172"
            y="34"
            width="16"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <rect
            x="172"
            y="110"
            width="16"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <rect
            x="268"
            y="72"
            width="16"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <circle cx="44" cy="80" r="3.5" fill="var(--bg-void)" stroke="var(--border-active)" />
          <circle cx="316" cy="80" r="3.5" fill="var(--bg-void)" stroke="var(--border-active)" />
          <circle cx="222" cy="80" r="4" fill="var(--accent)" />
        </>
      ) : variant === 'terminal' ? (
        <>
          <rect
            x="44"
            y="26"
            width="272"
            height="108"
            rx="3"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <line x1="44" y1="48" x2="316" y2="48" stroke="var(--border-hairline)" />
          <circle cx="58" cy="37" r="2.5" fill="var(--text-muted)" />
          <circle cx="68" cy="37" r="2.5" fill="var(--text-muted)" />
          <rect x="60" y="64" width="10" height="12" fill="var(--accent)" />
          <rect x="78" y="67" width="110" height="6" rx="1" fill="var(--border-active)" />
          <rect x="60" y="88" width="180" height="5" rx="1" fill="var(--border-hairline)" />
          <rect x="60" y="104" width="144" height="5" rx="1" fill="var(--border-hairline)" />
        </>
      ) : variant === 'log' ? (
        <>
          <line x1="68" y1="24" x2="68" y2="136" stroke="var(--border-active)" />
          <circle cx="68" cy="40" r="4" fill="var(--accent)" />
          <circle cx="68" cy="80" r="3.5" fill="var(--bg-void)" stroke="var(--border-active)" />
          <circle cx="68" cy="120" r="3.5" fill="var(--bg-void)" stroke="var(--border-active)" />
          <rect
            x="92"
            y="32"
            width="204"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <rect
            x="92"
            y="72"
            width="176"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-hairline)"
          />
          <rect
            x="92"
            y="112"
            width="152"
            height="16"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-hairline)"
          />
        </>
      ) : (
        <>
          <rect
            x="52"
            y="30"
            width="96"
            height="100"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <line x1="148" y1="80" x2="212" y2="80" stroke="var(--border-active)" />
          <rect
            x="212"
            y="30"
            width="96"
            height="100"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-hairline)"
          />
          <circle cx="100" cy="80" r="18" stroke="var(--border-active)" strokeDasharray="3 3" />
          <circle cx="180" cy="80" r="4" fill="var(--accent)" />
          <rect x="232" y="54" width="56" height="6" rx="1" fill="var(--border-active)" />
          <rect x="232" y="72" width="42" height="5" rx="1" fill="var(--border-hairline)" />
          <rect x="232" y="88" width="50" height="5" rx="1" fill="var(--border-hairline)" />
        </>
      )}
    </svg>
  );
}

export function IndexPreviewPanel({ section }: IndexPreviewPanelProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
          <span>{section.telemetryHeader}</span>
          <span className="tabular-nums text-accent">{section.index}</span>
        </div>

        {/* Hairline 1px schematic container with + corner crosshairs */}
        <div className="relative rounded-[4px] border border-hairline bg-surface p-3">
          <span
            className="pointer-events-none absolute -left-[5px] -top-[7px] font-mono text-[11px] leading-none text-text-muted"
            aria-hidden="true"
          >
            +
          </span>
          <span
            className="pointer-events-none absolute -right-[5px] -top-[7px] font-mono text-[11px] leading-none text-text-muted"
            aria-hidden="true"
          >
            +
          </span>
          <span
            className="pointer-events-none absolute -bottom-[7px] -left-[5px] font-mono text-[11px] leading-none text-text-muted"
            aria-hidden="true"
          >
            +
          </span>
          <span
            className="pointer-events-none absolute -bottom-[7px] -right-[5px] font-mono text-[11px] leading-none text-text-muted"
            aria-hidden="true"
          >
            +
          </span>

          <SchematicGraphic variant={section.schematicVariant} />
        </div>

        <p className="max-w-[46ch] text-[14px] leading-[1.6] text-text-secondary">
          {section.summary}
        </p>
      </div>

      {/* Key metadata items */}
      <div className="divide-y divide-hairline border-t border-hairline">
        {section.previewItems.map((item) => (
          <div
            key={`${section.id}-${item.code}-${item.label}`}
            className="flex items-center justify-between gap-4 py-3 font-mono text-[11px] tracking-[0.04em]"
          >
            <div className="flex min-w-0 items-center gap-4">
              <span className="tabular-nums w-20 shrink-0 whitespace-nowrap text-text-muted">
                {item.code}
              </span>
              <span className="truncate text-text-primary">{item.label}</span>
            </div>
            <span className="shrink-0 text-text-secondary">{item.meta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
