import { CornerBrackets } from '@/components/ui/CornerBrackets';
import type { NavigationSection } from '@/data/types';

interface IndexPreviewPanelProps {
  section: NavigationSection;
}

function SchematicGraphic({ variant }: { variant: NavigationSection['schematicVariant'] }) {
  return (
    <svg viewBox="0 0 360 132" className="h-32 w-full" fill="none" aria-hidden="true">
      {/* Subtle architectural guide grid */}
      <line x1="90" y1="0" x2="90" y2="132" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="180" y1="0" x2="180" y2="132" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="270" y1="0" x2="270" y2="132" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="0" y1="66" x2="360" y2="66" stroke="var(--border-hairline)" strokeWidth="1" />

      {variant === 'hero' ? (
        /* Identity & WebGL2 Portrait Split Preview */
        <>
          <rect
            x="24"
            y="22"
            width="164"
            height="88"
            rx="2"
            fill="var(--bg-void)"
            stroke="var(--border-hairline)"
          />
          <circle cx="40" cy="38" r="3" fill="var(--status-live)" />
          <rect x="50" y="35.5" width="74" height="5" rx="1" fill="var(--border-active)" />
          <rect x="36" y="54" width="128" height="12" rx="1" fill="var(--text-primary)" fillOpacity="0.85" />
          <rect x="36" y="74" width="106" height="5" rx="1" fill="var(--border-active)" />
          <rect x="36" y="88" width="54" height="12" rx="2" fill="var(--accent)" fillOpacity="0.9" />
          <rect x="96" y="88" width="54" height="12" rx="2" fill="var(--bg-elevated)" stroke="var(--border-active)" />

          {/* Portrait shader cell matrix */}
          <rect
            x="212"
            y="18"
            width="116"
            height="96"
            rx="2"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <circle cx="270" cy="54" r="16" stroke="var(--text-primary)" strokeOpacity="0.45" strokeDasharray="3 3" />
          <path d="M242 98 C246 78 294 78 298 98" stroke="var(--text-primary)" strokeOpacity="0.4" />
          <circle cx="312" cy="30" r="3" fill="var(--accent)" />
        </>
      ) : variant === 'builds' ? (
        /* Live 4-Build Pipeline Mini-Map */
        <>
          {[
            { x: 24, y: 20, label: '01 SENTINEL', active: true },
            { x: 190, y: 20, label: '02 UAS DSP', active: false },
            { x: 24, y: 74, label: '03 SIH 2026', active: false },
            { x: 190, y: 74, label: '04 WEBGL2', active: false },
          ].map((card) => (
            <g key={card.label}>
              <rect
                x={card.x}
                y={card.y}
                width="146"
                height="38"
                rx="2"
                fill="var(--bg-elevated)"
                stroke={card.active ? 'var(--accent)' : 'var(--border-active)'}
              />
              <circle
                cx={card.x + 12}
                cy={card.y + 13}
                r="2.5"
                fill={card.active ? 'var(--accent)' : 'var(--text-muted)'}
              />
              <text
                x={card.x + 22}
                y={card.y + 16}
                fill="var(--text-primary)"
                fontFamily="var(--font-mono)"
                fontSize="8.5"
                letterSpacing="0.06em"
              >
                {card.label}
              </text>
              <rect
                x={card.x + 12}
                y={card.y + 24}
                width="96"
                height="4"
                rx="1"
                fill="var(--border-hairline)"
              />
            </g>
          ))}
        </>
      ) : variant === 'terminal' ? (
        /* Mini CLI Prompt Preview */
        <>
          <rect
            x="28"
            y="16"
            width="304"
            height="100"
            rx="3"
            fill="var(--bg-void)"
            stroke="var(--border-active)"
          />
          <line x1="28" y1="36" x2="332" y2="36" stroke="var(--border-hairline)" />
          <text
            x="40"
            y="29"
            fill="var(--text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="8"
            letterSpacing="0.06em"
          >
            om@indore ~ $
          </text>
          <text
            x="40"
            y="56"
            fill="var(--text-secondary)"
            fontFamily="var(--font-mono)"
            fontSize="8.5"
          >
            $ whoami · ls builds · ctf --log
          </text>
          <rect x="40" y="68" width="160" height="5" rx="1" fill="var(--border-active)" />
          <rect x="40" y="82" width="212" height="5" rx="1" fill="var(--border-hairline)" />
          <rect x="40" y="96" width="7" height="10" fill="var(--accent)" />
          <rect x="53" y="98.5" width="94" height="5" rx="1" fill="var(--border-active)" />
        </>
      ) : variant === 'log' ? (
        /* 2026 -> 2025 Timeline Spine Graphic */
        <>
          <text
            x="30"
            y="44"
            fill="var(--text-primary)"
            fontFamily="var(--font-display)"
            fontSize="22"
            fontWeight="700"
            letterSpacing="-0.04em"
          >
            2026
          </text>
          <text
            x="30"
            y="102"
            fill="var(--text-muted)"
            fontFamily="var(--font-display)"
            fontSize="22"
            fontWeight="700"
            letterSpacing="-0.04em"
          >
            2025
          </text>
          <line x1="112" y1="20" x2="112" y2="112" stroke="var(--border-active)" />
          <line x1="112" y1="20" x2="112" y2="76" stroke="var(--accent)" strokeWidth="1.5" />
          <circle cx="112" cy="34" r="4" fill="var(--accent)" />
          <circle cx="112" cy="66" r="3.5" fill="var(--bg-void)" stroke="var(--accent)" />
          <circle cx="112" cy="98" r="3.5" fill="var(--bg-void)" stroke="var(--border-active)" />
          <rect x="132" y="26" width="196" height="16" rx="2" fill="var(--bg-elevated)" stroke="var(--border-active)" />
          <rect x="132" y="58" width="174" height="16" rx="2" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
          <rect x="132" y="90" width="148" height="16" rx="2" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        </>
      ) : variant === 'marquee' ? (
        /* Verified Credentials Seal & 03 Records Emblem */
        <>
          <rect
            x="28"
            y="20"
            width="102"
            height="92"
            rx="3"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <polygon
            points="79,34 99,45 99,69 79,80 59,69 59,45"
            fill="var(--bg-void)"
            stroke="var(--accent)"
            strokeWidth="1.2"
          />
          <circle cx="79" cy="57" r="3.5" fill="var(--accent)" />
          <text
            x="79"
            y="98"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="8"
            letterSpacing="0.08em"
          >
            03 VERIFIED
          </text>

          <rect x="148" y="24" width="184" height="22" rx="2" fill="var(--bg-void)" stroke="var(--border-hairline)" />
          <rect x="148" y="55" width="184" height="22" rx="2" fill="var(--bg-void)" stroke="var(--border-hairline)" />
          <rect x="148" y="86" width="184" height="22" rx="2" fill="var(--bg-void)" stroke="var(--border-hairline)" />
          <circle cx="160" cy="35" r="2.2" fill="var(--accent)" />
          <circle cx="160" cy="66" r="2.2" fill="var(--accent)" />
          <circle cx="160" cy="97" r="2.2" fill="var(--accent)" />
          <rect x="172" y="32.5" width="118" height="5" rx="1" fill="var(--border-active)" />
          <rect x="172" y="63.5" width="134" height="5" rx="1" fill="var(--border-active)" />
          <rect x="172" y="94.5" width="102" height="5" rx="1" fill="var(--border-active)" />
        </>
      ) : (
        /* Direct Status & Channel Card */
        <>
          <rect
            x="28"
            y="20"
            width="304"
            height="92"
            rx="3"
            fill="var(--bg-elevated)"
            stroke="var(--border-active)"
          />
          <circle cx="48" cy="40" r="4" fill="var(--status-live)" />
          <text
            x="60"
            y="43"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="8.5"
            letterSpacing="0.08em"
          >
            OPEN FOR INTERNSHIPS &amp; HACKATHONS
          </text>
          <line x1="42" y1="56" x2="318" y2="56" stroke="var(--border-hairline)" />
          <rect x="42" y="70" width="132" height="24" rx="2" fill="var(--text-primary)" />
          <text
            x="108"
            y="85"
            textAnchor="middle"
            fill="var(--bg-void)"
            fontFamily="var(--font-mono)"
            fontSize="8"
            fontWeight="600"
          >
            COPY EMAIL
          </text>
          <rect x="186" y="70" width="132" height="24" rx="2" fill="var(--bg-void)" stroke="var(--border-active)" />
          <text
            x="252"
            y="85"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="8"
          >
            RESUME PDF
          </text>
        </>
      )}
    </svg>
  );
}

export function IndexPreviewPanel({ section }: IndexPreviewPanelProps) {
  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
          <span>{section.telemetryHeader}</span>
          <span className="tabular-nums text-accent">{section.index}</span>
        </div>

        {/* Hairline 1px schematic container with precision corner reticles */}
        <div className="relative rounded-[4px] border border-hairline bg-surface p-2.5">
          <CornerBrackets offsetClass="inset-1" />
          <SchematicGraphic variant={section.schematicVariant} />
        </div>

        <p className="max-w-[46ch] text-[13.5px] leading-[1.55] text-text-secondary">
          {section.summary}
        </p>
      </div>

      {/* Key metadata items — graceful wrapping without ugly mid-word cuts */}
      <div className="divide-y divide-hairline border-t border-hairline">
        {section.previewItems.map((item) => (
          <div
            key={`${section.id}-${item.code}-${item.label}`}
            className="flex items-baseline justify-between gap-3 py-2.5 font-mono text-[11px] tracking-[0.03em]"
          >
            <div className="flex min-w-0 flex-1 items-baseline gap-3">
              <span className="w-[68px] shrink-0 whitespace-nowrap text-text-muted tabular-nums">
                {item.code}
              </span>
              <span className="min-w-0 flex-1 break-words leading-[1.35] text-text-primary">
                {item.label}
              </span>
            </div>
            <span className="shrink-0 whitespace-nowrap text-text-secondary">{item.meta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
