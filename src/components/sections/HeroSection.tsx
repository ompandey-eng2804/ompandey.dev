import { ArrowRight } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { HeroPortrait } from '@/components/ui/HeroPortrait';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';

export function HeroSection() {
  const { scrollToSection, openCommand } = useAppUI();
  const [shortcutLabel, setShortcutLabel] = useState<'⌘K' | 'CTRL K'>('CTRL K');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)) {
      setShortcutLabel('⌘K');
    }
  }, []);

  return (
    <section
      id="overview"
      aria-labelledby="hero-heading"
      className="scroll-mt-header border-b border-hairline"
    >
      <div className="mx-auto flex min-h-[calc(100svh-64px)] max-w-container items-center px-5 py-12 md:px-12 md:py-16">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column (~58%) */}
          <div className="flex flex-col items-start lg:col-span-7">
            {/* Quiet availability status line */}
            <div className="flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[0.1em] text-text-secondary">
              <span
                className="animate-status-pulse h-2 w-2 shrink-0 rounded-full bg-status-live"
                aria-hidden="true"
              />
              <span>{PROFILE.availabilityStatus}</span>
            </div>

            {/* Oversized Display Heading */}
            <h1
              id="hero-heading"
              className="mt-6 font-display text-[clamp(3.25rem,6.5vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-primary"
            >
              {PROFILE.heroHeadline}
            </h1>

            {/* Sub-headline */}
            <p className="mt-6 max-w-[46ch] text-[18px] leading-[1.6] text-text-secondary md:text-[20px]">
              {PROFILE.heroSubheadline}
            </p>

            {/* Compact 3-item factual proof strip */}
            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
              {PROFILE.proofStrip.map((item, idx) => (
                <Fragment key={item}>
                  {idx > 0 ? (
                    <span
                      className="hidden h-3 w-px bg-hairline sm:inline-block"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{item}</span>
                </Fragment>
              ))}
            </div>

            {/* Primary & Secondary Action Row */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('builds')}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] bg-text-primary px-5 py-2.5 font-sans text-[14px] font-medium text-void transition-opacity duration-fast ease-tactical hover:opacity-90 active:scale-[0.98]"
              >
                <span>Explore Builds</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={openCommand}
                className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-3 rounded-[4px] border border-hairline bg-surface px-5 py-2.5 font-sans text-[14px] font-medium text-text-primary active:scale-[0.98]"
              >
                <span>Launch Terminal</span>
                <kbd className="rounded-[2px] border border-hairline bg-void px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-text-muted">
                  {shortcutLabel}
                </kbd>
              </button>
            </div>
          </div>

          {/* Right Column (~42%): 4K WebGL2 ASCII-to-Photo Portrait */}
          <div className="w-full lg:col-span-5">
            <HeroPortrait />
          </div>
        </div>
      </div>
    </section>
  );
}
