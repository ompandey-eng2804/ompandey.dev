import { motion, useReducedMotion } from 'framer-motion';
import { OFF_THE_CLOCK_ITEMS, OFF_THE_CLOCK_SECTION } from '@/data/profile';
import type { OffTheClockItem } from '@/data/types';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const EQ_BARS = [
  { restScale: 'scaleY(0.38)', delay: '0ms' },
  { restScale: 'scaleY(0.86)', delay: '140ms' },
  { restScale: 'scaleY(0.54)', delay: '280ms' },
  { restScale: 'scaleY(0.72)', delay: '410ms' },
] as const;

function ColumnMicroMark({ kind }: { kind: OffTheClockItem['id'] }) {
  if (kind === 'music') {
    return (
      <div
        aria-hidden="true"
        className="flex h-4 items-end gap-[3px]"
      >
        {EQ_BARS.map((bar, idx) => (
          <span
            key={`eq-${idx}`}
            style={{
              transform: bar.restScale,
              animationDelay: bar.delay,
            }}
            className="otc-eq-bar block h-4 w-[2px] rounded-full bg-text-secondary/65 transition-colors duration-fast ease-tactical group-hover:bg-accent"
          />
        ))}
      </div>
    );
  }

  if (kind === 'badminton') {
    return (
      <svg
        viewBox="0 0 18 16"
        aria-hidden="true"
        className="h-4 w-[18px] text-text-muted transition-colors duration-fast ease-tactical group-hover:text-accent"
        fill="none"
      >
        <rect x="1" y="1.5" width="16" height="13" stroke="currentColor" strokeWidth="1" />
        <line x1="9" y1="1.5" x2="9" y2="14.5" stroke="currentColor" strokeWidth="1" />
        <line x1="1" y1="8" x2="17" y2="8" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="h-4 w-4 text-text-muted transition-colors duration-fast ease-tactical group-hover:text-accent"
      fill="none"
    >
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1" />
      <line x1="8" y1="0.5" x2="8" y2="4" stroke="currentColor" strokeWidth="1" />
      <line x1="8" y1="12" x2="8" y2="15.5" stroke="currentColor" strokeWidth="1" />
      <line x1="0.5" y1="8" x2="4" y2="8" stroke="currentColor" strokeWidth="1" />
      <line x1="12" y1="8" x2="15.5" y2="8" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function OffTheClockSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="off-the-clock"
      aria-labelledby="off-the-clock-heading"
      className="scroll-mt-28 border-b border-hairline bg-band py-16 md:py-20"
    >
      <div className="mx-auto max-w-container px-5 md:px-12">
        {/* Quiet Editorial Header */}
        <div className="flex flex-col justify-between gap-2 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary">
              {OFF_THE_CLOCK_SECTION.eyebrow}
            </p>
            <h3
              id="off-the-clock-heading"
              className="mt-2 font-display text-[clamp(1.375rem,2.4vw,1.875rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-text-primary"
            >
              {OFF_THE_CLOCK_SECTION.subtitle}
            </h3>
          </div>
        </div>

        {/* 3-Column Swiss Hairline Strip */}
        <div className="grid grid-cols-1 divide-y divide-hairline border-y border-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
          {OFF_THE_CLOCK_ITEMS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.42,
                delay: idx * 0.08,
                ease: TACTICAL_EASE,
              }}
              className={`group flex flex-col justify-between py-6 transition-colors duration-fast ease-tactical md:px-7 md:py-7 md:first:pl-0 md:last:pr-0 ${
                item.id === 'music' ? 'otc-music-col' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
                  {item.index} · {item.category}
                </span>
                <ColumnMicroMark kind={item.id} />
              </div>

              <div className="mt-4">
                <h4 className="font-display text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] text-text-primary">
                  {item.title}
                </h4>
                <p className="mt-2 max-w-[38ch] text-[14px] leading-[1.6] text-text-secondary">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
