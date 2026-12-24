import { useReducedMotion } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';

interface RotatingRingProps {
  ringText?: string;
}

const DEFAULT_RING_TEXT =
  'PYTHON ML · PHISHING DETECTION · REAL-TIME INFERENCE · 2026 · ';

export function RotatingRing({
  ringText = DEFAULT_RING_TEXT,
}: RotatingRingProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const pathId = useId();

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

  return (
    <div
      ref={containerRef}
      data-paused={isPaused ? 'true' : 'false'}
      className="relative flex aspect-square w-full max-w-[260px] items-center justify-center select-none"
    >
      {/* Rotating circular JetBrains Mono SVG text ring */}
      <svg
        viewBox="0 0 280 280"
        className="rotating-ring-svg relative z-10 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 140, 140 m -114, 0 a 114,114 0 1,1 228,0 a 114,114 0 1,1 -228,0"
          />
        </defs>

        <text
          fill="rgba(148, 148, 163, 0.72)"
          fontFamily="var(--font-mono)"
          fontSize="9.2"
          letterSpacing="5.8"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {ringText}
          </textPath>
        </text>
      </svg>

      {/* Spacious circular architectural emblem — single focal point, zero text collision */}
      <div
        aria-hidden="true"
        className="absolute z-20 flex h-[54%] w-[54%] items-center justify-center rounded-full border border-border-active bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <svg viewBox="0 0 120 120" className="h-[82%] w-[82%]">
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
          />
          <circle
            cx="60"
            cy="60"
            r="30"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Four clean hairline cardinal ticks */}
          <line x1="60" y1="6" x2="60" y2="16" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="60" y1="104" x2="60" y2="114" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="6" y1="60" x2="16" y2="60" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="104" y1="60" x2="114" y2="60" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

          {/* Clean architectural hex shield outline */}
          <polygon
            points="60,34 81,46 81,74 60,86 39,74 39,46"
            fill="#050507"
            stroke="rgba(244,244,245,0.34)"
            strokeWidth="1.15"
          />

          {/* ONE surgical Acid Lime (#C8FF00) active core dot */}
          <circle cx="60" cy="60" r="4.5" fill="#C8FF00" />
        </svg>
      </div>
    </div>
  );
}
