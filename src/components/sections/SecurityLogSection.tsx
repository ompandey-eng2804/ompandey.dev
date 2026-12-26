import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SECURITY_LOGS } from '@/data/logs';

const ORDERED_YEARS: readonly (2026 | 2025)[] = [2026, 2025];
const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DIGIT_VARIANTS = {
  enter: (dir: 1 | -1) => ({
    y: dir > 0 ? '105%' : '-105%',
    opacity: 0,
    scaleY: 1.08,
  }),
  center: {
    y: '0%',
    opacity: 1,
    scaleY: 1,
  },
  exit: (dir: 1 | -1) => ({
    y: dir > 0 ? '-105%' : '105%',
    opacity: 0,
    scaleY: 1.08,
  }),
};

export function SecurityLogSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevScrollYRef = useRef(0);
  const scrollDirectionRef = useRef<1 | -1>(1);

  // Single source of truth for active milestone, year, and counters
  const [activeMilestoneIndex, setActiveMilestoneIndex] = useState(0);
  const [scrubPercent, setScrubPercent] = useState(0);
  const [showAllMobile, setShowAllMobile] = useState(false);

  const { scrollY, scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 65%', 'end 60%'],
  });

  // Smooth exit fade ONLY after ENTRY 09 passes below the active reading band (<= 300px)
  // so 2026 | 2025 never peeks out underneath/above the floating pill when Credentials enters.
  const { scrollYProgress: exitProgress } = useScroll({
    target: timelineRef,
    offset: ['end 300px', 'end 96px'],
  });

  const stickyExitOpacity = useTransform(exitProgress, [0, 1], [1, 0]);

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.25,
  });

  const progressScale = prefersReducedMotion ? scrollYProgress : smoothProgress;

  useMotionValueEvent(progressScale, 'change', (latest) => {
    const pct = Math.max(0, Math.min(100, Math.round(latest * 100)));
    setScrubPercent((prev) => (prev === pct ? prev : pct));
  });

  const updateActiveMilestoneFromScroll = useCallback(
    (latestScrollY?: number) => {
      if (typeof latestScrollY === 'number') {
        const delta = latestScrollY - prevScrollYRef.current;
        if (Math.abs(delta) > 1) {
          scrollDirectionRef.current = delta > 0 ? 1 : -1;
          prevScrollYRef.current = latestScrollY;
        }
      }

      const rows = rowRefs.current;
      if (rows.length === 0) return;

      const anchorY = window.innerHeight * 0.45;
      let bestIndex = 0;
      let minDistance = Number.POSITIVE_INFINITY;

      for (let i = 0; i < rows.length; i += 1) {
        const el = rows[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        const center = rect.top + rect.height * 0.5;
        const distance = Math.abs(center - anchorY);
        if (distance < minDistance) {
          minDistance = distance;
          bestIndex = i;
        }
      }

      setActiveMilestoneIndex((prev) => (prev === bestIndex ? prev : bestIndex));
    },
    [],
  );

  useMotionValueEvent(scrollY, 'change', (latest) => {
    updateActiveMilestoneFromScroll(latest);
  });

  useEffect(() => {
    prevScrollYRef.current = window.scrollY;
    updateActiveMilestoneFromScroll(window.scrollY);
    const onResize = () => updateActiveMilestoneFromScroll();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [updateActiveMilestoneFromScroll]);

  const activeEntry = SECURITY_LOGS[activeMilestoneIndex] ?? SECURITY_LOGS[0];
  const activeYear: 2026 | 2025 = activeEntry?.year ?? 2026;
  const activeDigit = activeYear === 2026 ? '6' : '5';
  const rollDir = scrollDirectionRef.current;

  const yearCounts = useMemo(
    () => ({
      2026: SECURITY_LOGS.filter((e) => e.year === 2026).length,
      2025: SECURITY_LOGS.filter((e) => e.year === 2025).length,
    }),
    [],
  );

  const firstIndexByYear = useMemo(
    () => ({
      2026: SECURITY_LOGS.findIndex((e) => e.year === 2026),
      2025: SECURITY_LOGS.findIndex((e) => e.year === 2025),
    }),
    [],
  );

  const jumpToMilestone = (index: number) => {
    const safeIdx = Math.max(0, Math.min(SECURITY_LOGS.length - 1, index));
    scrollDirectionRef.current = safeIdx >= activeMilestoneIndex ? 1 : -1;
    if (safeIdx >= 4 && !showAllMobile) {
      setShowAllMobile(true);
    }
    setActiveMilestoneIndex(safeIdx);
    window.requestAnimationFrame(() => {
      rowRefs.current[safeIdx]?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    });
  };

  return (
    <section
      id="log"
      aria-labelledby="log-heading"
      className="scroll-mt-28 overflow-x-clip border-b border-hairline bg-void py-20 md:py-28"
    >
      <div className="mx-auto max-w-container px-5 md:px-12">
        {/* Section Header */}
        <div className="border-b border-hairline pb-8">
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary">
            TRACK RECORD
          </p>
          <h2
            id="log-heading"
            className="mt-3 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.0] tracking-[-0.035em] text-text-primary"
          >
            Builder &amp; Security Log
          </h2>
          <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-text-secondary">
            Hackathons, security coursework, research prototypes, and engineering milestones.
          </p>
        </div>

        {/* Mobile/Tablet Sticky Smoked-Obsidian Chapter Bar (< 1024px) */}
        <div className="sticky top-[64px] z-[60] mt-6 overflow-hidden rounded-[6px] border border-white/[0.11] bg-[#07070B]/[0.94] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_24px_rgba(0,0,0,0.5)] md:top-[74px] lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Rolling Year Digit */}
              <div
                aria-live="polite"
                className="flex items-baseline font-display text-[24px] font-bold leading-none tracking-[-0.04em] text-text-primary tabular-nums"
              >
                <span>2</span>
                <span>0</span>
                <span>2</span>
                <span className="relative inline-block h-[1em] w-[0.64em] overflow-hidden align-top">
                  <AnimatePresence mode="popLayout" initial={false} custom={rollDir}>
                    <motion.span
                      key={`mob-digit-${activeDigit}`}
                      custom={rollDir}
                      variants={prefersReducedMotion ? undefined : DIGIT_VARIANTS}
                      initial={prefersReducedMotion ? { opacity: 1 } : 'enter'}
                      animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                      exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.34, ease: TACTICAL_EASE }
                      }
                      className="absolute inset-0 block leading-none"
                    >
                      {activeDigit}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </div>

              <span className="rounded-[2px] border border-hairline bg-elevated px-2 py-0.5 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary tabular-nums">
                {String(activeMilestoneIndex + 1).padStart(2, '0')} /{' '}
                {String(SECURITY_LOGS.length).padStart(2, '0')}
              </span>
            </div>

            {/* Compact Year Jump Pills */}
            <div className="flex items-center gap-1.5">
              {ORDERED_YEARS.map((year) => {
                const isCurrent = year === activeYear;
                return (
                  <button
                    key={`mob-jump-${year}`}
                    type="button"
                    onClick={() => jumpToMilestone(firstIndexByYear[year])}
                    className={`relative inline-flex min-h-[40px] items-center justify-center rounded-[4px] border px-3 font-mono text-[11px] tabular-nums transition-colors duration-fast active:scale-95 ${
                      isCurrent
                        ? 'border-transparent text-text-primary'
                        : 'border-hairline bg-surface text-text-muted'
                    }`}
                  >
                    {isCurrent ? (
                      <motion.span
                        layoutId="activeYearPillMobile"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.28, ease: TACTICAL_EASE }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[4px] border border-accent bg-elevated"
                      />
                    ) : null}
                    <span className="relative z-10">{year}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom 1.5px Acid Lime live horizontal scroll-progress bar */}
          <div aria-hidden="true" className="mt-2.5 h-[1.5px] w-full overflow-hidden bg-hairline">
            <motion.div
              className="h-full w-full origin-left bg-accent"
              style={{ scaleX: progressScale }}
            />
          </div>
        </div>

        {/* Two-Column Swiss Time Story */}
        <div className="mt-8 grid grid-cols-1 gap-10 pb-2 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Mechanical Year Column (Desktop >= 1024px) */}
          <aside className="hidden lg:col-span-4 lg:block">
            <motion.div
              style={prefersReducedMotion ? undefined : { opacity: stickyExitOpacity }}
              className="sticky top-28 self-start"
            >
              <div className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-muted">
                TIMELINE YEAR
              </div>

              {/* Directional Split-Digit Mechanical Odometer: 2 0 2 [6/5] */}
              <div
                aria-live="polite"
                className="mt-3 flex items-baseline font-display text-[clamp(4.5rem,8.5vw,7.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-text-primary tabular-nums"
              >
                <span>2</span>
                <span>0</span>
                <span>2</span>
                <span className="relative inline-block h-[0.95em] w-[0.62em] overflow-hidden align-top">
                  <AnimatePresence mode="popLayout" initial={false} custom={rollDir}>
                    <motion.span
                      key={activeDigit}
                      custom={rollDir}
                      variants={prefersReducedMotion ? undefined : DIGIT_VARIANTS}
                      initial={prefersReducedMotion ? { opacity: 1 } : 'enter'}
                      animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                      exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.42, ease: TACTICAL_EASE }
                      }
                      className="absolute inset-0 block leading-[0.95]"
                    >
                      {activeDigit}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </div>

              {/* Surgical 24px x 2px Acid Lime bar */}
              <div className="mt-4 h-[2px] w-6 bg-accent" aria-hidden="true" />

              {/* Masked Slide-Up Entry Index & Year Milestone Count */}
              <div className="mt-3 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${activeMilestoneIndex}-${activeYear}`}
                    initial={prefersReducedMotion ? false : { y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { y: -12, opacity: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.24, ease: TACTICAL_EASE }
                    }
                  >
                    <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary tabular-nums">
                      ENTRY {String(activeMilestoneIndex + 1).padStart(2, '0')} /{' '}
                      {String(SECURITY_LOGS.length).padStart(2, '0')} · {activeYear}
                    </p>
                    <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
                      {String(yearCounts[activeYear]).padStart(2, '0')} MILESTONES IN {activeYear}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Scrubbed Full-Width Hairline Progress Bar + Live 00% -> 100% Telemetry */}
              <div className="mt-4 flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="h-px flex-1 max-w-[184px] overflow-hidden bg-hairline"
                >
                  <motion.div
                    className="h-full w-full origin-left bg-accent"
                    style={{ scaleX: progressScale }}
                  />
                </div>
                <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
                  {String(scrubPercent).padStart(2, '0')}%
                </span>
              </div>

              {/* Year Jump Pills with Shared-Element layoutId Acid Lime Glide */}
              <div className="mt-6 flex items-center gap-2">
                {ORDERED_YEARS.map((year) => {
                  const isCurrent = year === activeYear;
                  return (
                    <button
                      key={`jump-${year}`}
                      type="button"
                      onClick={() => jumpToMilestone(firstIndexByYear[year])}
                      className={`relative inline-flex min-h-[44px] items-center justify-center rounded-[4px] border px-4 font-mono text-[12px] tabular-nums transition-all duration-fast active:scale-[0.975] ${
                        isCurrent
                          ? 'border-transparent text-text-primary'
                          : 'border-hairline bg-surface text-text-muted hover:border-active hover:text-text-secondary'
                      }`}
                    >
                      {isCurrent ? (
                        <motion.span
                          layoutId="activeYearPill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { duration: 0.32, ease: TACTICAL_EASE }
                          }
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[4px] border border-accent bg-elevated"
                        />
                      ) : null}
                      <span className="relative z-10">{year}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </aside>

          {/* Right Column: Live Scroll-Drawn Architectural Spine + Sliding Milestones */}
          <div ref={timelineRef} className="relative lg:col-span-8">
            {/* Continuous 1px hairline rail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-[5px] top-6 w-px bg-hairline"
            />
            {/* Live GPU-composited Acid Lime progress spine */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-[4.5px] top-6 w-[1.5px] origin-top bg-accent"
              style={{ scaleY: progressScale }}
            />

            <div className="space-y-1">
              {SECURITY_LOGS.map((entry, idx) => {
                const prevEntry = idx > 0 ? SECURITY_LOGS[idx - 1] : undefined;
                const isYearBoundary2025 = idx > 0 && prevEntry?.year === 2026 && entry.year === 2025;
                const isActive = idx === activeMilestoneIndex;
                const isPassed = idx < activeMilestoneIndex;
                const hiddenOnMobile = !showAllMobile && idx >= 4;

                return (
                  <div key={entry.id} className={hiddenOnMobile ? 'hidden md:block' : undefined}>
                    {/* Year-Boundary Chapter Divider (2026 -> 2025) */}
                    {isYearBoundary2025 ? (
                      <div className="py-6 pl-7 md:pl-10">
                        <div className="flex items-center gap-3">
                          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-accent tabular-nums">
                            — 2025 · FOUNDATIONS
                          </span>
                          <motion.div
                            aria-hidden="true"
                            initial={prefersReducedMotion ? false : { scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.55, ease: TACTICAL_EASE }}
                            className="h-px w-full origin-left bg-border-active"
                          />
                        </div>
                      </div>
                    ) : null}

                    {/* Scroll-Sliding Milestone Row */}
                    <motion.div
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      initial={prefersReducedMotion ? false : { opacity: 0.45, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, ease: TACTICAL_EASE }}
                      className="relative pl-7 md:pl-10"
                    >
                      {/* Spine Square Node */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-0 top-[29px] flex h-[11px] w-[11px] items-center justify-center rounded-[1px] border transition-colors duration-[240ms] ease-tactical ${
                          isActive
                            ? 'scale-100 border-accent bg-void'
                            : isPassed
                              ? 'border-[#C8FF00]/45 bg-void'
                              : 'border-hairline bg-void'
                        }`}
                      >
                        <span
                          className={`h-[5px] w-[5px] transition-colors duration-[240ms] ease-tactical ${
                            isActive
                              ? 'bg-accent'
                              : isPassed
                                ? 'bg-[#C8FF00]/45'
                                : 'bg-transparent'
                          }`}
                        />
                      </span>

                      {/* Horizontal 16px hairline connector */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-[11px] top-[34px] h-px w-4 transition-colors duration-[240ms] ease-tactical ${
                          isActive ? 'bg-[#C8FF00]/70' : 'bg-hairline'
                        }`}
                      />

                      {/* Left-to-right top 1px hairline divider wipe */}
                      <motion.div
                        aria-hidden="true"
                        initial={prefersReducedMotion ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.55, ease: TACTICAL_EASE }}
                        className="h-px w-full origin-left bg-hairline"
                      />

                      {/* Clickable Milestone Content */}
                      <button
                        type="button"
                        onClick={() => jumpToMilestone(idx)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`relative grid w-full grid-cols-1 gap-3 py-5 pl-4 pr-3 text-left transition-[transform,opacity,background-color] duration-[240ms] ease-tactical md:grid-cols-12 md:gap-6 md:py-6 md:pl-5 md:pr-4 ${
                          isActive
                            ? 'translate-x-[10px] bg-[rgba(255,255,255,0.025)] opacity-100'
                            : 'translate-x-0 bg-transparent opacity-[0.48] hover:opacity-80'
                        }`}
                      >
                        {/* Shared-element vertical Acid Lime bar gliding smoothly between milestones */}
                        {isActive ? (
                          <motion.span
                            layoutId="activeMilestoneBar"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { duration: 0.28, ease: TACTICAL_EASE }
                            }
                            aria-hidden="true"
                            className="absolute bottom-0 left-0 top-0 w-[2px] bg-accent"
                          />
                        ) : null}

                        {/* Period & Category */}
                        <div className="flex items-center justify-between gap-3 md:col-span-3 md:flex-col md:items-start md:justify-start">
                          <span
                            className={`whitespace-nowrap font-mono text-[12px] uppercase tracking-[0.06em] tabular-nums ${
                              isActive ? 'text-accent' : 'text-text-muted'
                            }`}
                          >
                            {entry.dateLabel}
                          </span>
                          <span className="inline-flex items-center rounded-[2px] border border-hairline bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-text-secondary">
                            {entry.category}
                          </span>
                        </div>

                        {/* Title, Issuer, Proof */}
                        <div className="md:col-span-9">
                          <h3 className="font-display text-[18px] font-semibold leading-[1.25] tracking-[-0.02em] text-text-primary md:text-[20px]">
                            {entry.title}
                          </h3>
                          <p className="mt-1 font-mono text-[12px] text-text-secondary">
                            {entry.organization}
                          </p>
                          <p className="mt-2.5 max-w-[56ch] text-[15px] leading-[1.6] text-text-secondary">
                            {entry.summary}
                          </p>
                        </div>
                      </button>
                    </motion.div>
                  </div>
                );
              })}

              {/* Closing bottom hairline */}
              <div aria-hidden="true" className="pl-7 md:pl-10">
                <div className="h-px w-full bg-hairline" />
              </div>

              {/* Mobile Collapsible Toggle (< 768px only) */}
              {SECURITY_LOGS.length > 4 ? (
                <div className="pt-4 pl-7 md:hidden">
                  <button
                    type="button"
                    aria-expanded={showAllMobile}
                    onClick={() => setShowAllMobile((prev) => !prev)}
                    className="min-h-[44px] w-full rounded-[4px] border border-white/[0.10] bg-white/[0.02] px-4 font-mono text-xs uppercase tracking-wider text-text-secondary transition-colors duration-fast hover:border-border-active hover:text-text-primary active:scale-[0.985]"
                  >
                    {showAllMobile
                      ? 'Show fewer entries'
                      : `Show all ${SECURITY_LOGS.length} entries`}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
