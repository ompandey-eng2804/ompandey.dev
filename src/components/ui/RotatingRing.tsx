import { useReducedMotion } from 'framer-motion';
import { Fragment, useEffect, useId, useRef, useState } from 'react';

interface RotatingRingProps {
  ringText?: string;
  compact?: boolean;
}

const DEFAULT_RING_TEXT =
  'PYTHON ML · PHISHING DETECTION · REAL-TIME INFERENCE · 2026 · ';

const PERIMETER_NODES = [
  { cx: 184, cy: 108, delay: '0.8s' },
  { cx: 168, cy: 188, delay: '3.2s' },
  { cx: 92, cy: 130, delay: '5.7s' },
] as const;

export function RotatingRing({
  ringText = DEFAULT_RING_TEXT,
  compact = false,
}: RotatingRingProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const pathId = useId();
  const wedgeGradId = useId();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isPaused = prefersReducedMotion || !isInView;
  const textSegments = ringText.split('·');

  return (
    <div
      ref={containerRef}
      data-paused={isPaused ? 'true' : 'false'}
      className={`relative flex aspect-square items-center justify-center select-none ${
        compact ? 'h-[118px] w-[118px]' : 'w-full max-w-[228px] xl:max-w-[256px]'
      }`}
    >
      {/* Rotating circular JetBrains Mono SVG text ring + live telemetry radar inside */}
      <svg
        viewBox="0 0 280 280"
        className="relative z-10 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 140, 140 m -116, 0 a 116,116 0 1,1 232,0 a 114,114 0 1,1 -232,0"
          />
          <linearGradient id={wedgeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C8FF00" stopOpacity="0" />
            <stop offset="100%" stopColor="#C8FF00" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Outer rotating typography ring */}
        <g className="rotating-ring-svg" style={{ transformOrigin: '140px 140px' }}>
          <text
            fill="rgba(244, 244, 245, 0.36)"
            fontFamily="var(--font-mono)"
            fontSize="9.2"
            letterSpacing="5.6"
          >
            <textPath href={`#${pathId}`} startOffset="0%">
              {textSegments.map((segment, idx) => (
                <Fragment key={`${segment}-${idx}`}>
                  {segment}
                  {idx < textSegments.length - 1 ? (
                    <tspan fill="#C8FF00" fillOpacity="0.88">
                      ·
                    </tspan>
                  ) : null}
                </Fragment>
              ))}
            </textPath>
          </text>
        </g>

        {/* Inner dark radar aperture */}
        <circle
          cx="140"
          cy="140"
          r="80"
          fill="#0D0D12"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="1"
        />

        {/* Concentric dashed architectural rings */}
        <circle
          cx="140"
          cy="140"
          r="64"
          fill="none"
          stroke="rgba(255, 255, 255, 0.09)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <circle
          cx="140"
          cy="140"
          r="42"
          fill="none"
          stroke="rgba(255, 255, 255, 0.11)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle
          cx="140"
          cy="140"
          r="20"
          fill="none"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="1"
        />

        {/* Axis crosshairs */}
        <line x1="60" y1="140" x2="220" y2="140" stroke="rgba(255, 255, 255, 0.07)" strokeWidth="1" />
        <line x1="140" y1="60" x2="140" y2="220" stroke="rgba(255, 255, 255, 0.07)" strokeWidth="1" />

        {/* Slow smooth sweeping radial scan line + trailing arc wedge */}
        {!prefersReducedMotion ? (
          <g className="radar-sweep-group">
            <path
              d="M 140 140 L 140 62 A 78 78 0 0 1 195 85 Z"
              fill={`url(#${wedgeGradId})`}
            />
            <line
              x1="140"
              y1="140"
              x2="195"
              y2="85"
              stroke="#C8FF00"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
          </g>
        ) : null}

        {/* 3 crisp perimeter signal nodes */}
        {PERIMETER_NODES.map((node, idx) => (
          <g key={`radar-node-${idx}`}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="5.5"
              fill="none"
              stroke="#C8FF00"
              strokeOpacity="0.28"
              strokeWidth="0.9"
              style={prefersReducedMotion ? undefined : { animationDelay: node.delay }}
              className="radar-signal-node"
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r="2.2"
              fill="#C8FF00"
              style={prefersReducedMotion ? undefined : { animationDelay: node.delay }}
              className="radar-signal-node"
            />
          </g>
        ))}

        {/* Central hex shield + single focal Acid Lime core */}
        <polygon
          points="140,124 154,132 154,148 140,156 126,148 126,132"
          fill="#050507"
          stroke="rgba(244, 244, 245, 0.36)"
          strokeWidth="1.15"
        />
        <circle cx="140" cy="140" r="3.5" fill="#C8FF00" />
      </svg>
    </div>
  );
}
