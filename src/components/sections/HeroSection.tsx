import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { HeroPortrait } from '@/components/ui/HeroPortrait';
import { KineticName } from '@/components/ui/KineticName';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { TacticalGridBackdrop } from '@/components/ui/TacticalGridBackdrop';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection() {
  const { scrollToSection, openCommand } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [shortcutLabel, setShortcutLabel] = useState<'⌘K' | 'CTRL K'>('CTRL K');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)) {
      setShortcutLabel('⌘K');
    }
  }, []);

  const reveal = (delaySec: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0.2, y: 6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.22, delay: delaySec, ease: TACTICAL_EASE },
        };

  return (
    <section
      id="overview"
      aria-labelledby="hero-heading"
      className="relative scroll-mt-28 overflow-hidden border-b border-hairline"
    >
      <TacticalGridBackdrop />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-container items-center px-5 pb-12 pt-24 md:px-12 md:pb-16 md:pt-28">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column (~58%) */}
          <div className="flex flex-col items-start lg:col-span-7">
            {/* Quiet availability status line */}
            <motion.div
              {...reveal(0)}
              className="flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[0.1em] text-text-secondary"
            >
              <span
                className="animate-status-pulse h-2 w-2 shrink-0 rounded-full bg-status-live"
                aria-hidden="true"
              />
              <span>{PROFILE.availabilityStatus}</span>
            </motion.div>

            {/* Kinetic Display Heading */}
            <KineticName
              id="hero-heading"
              text={PROFILE.heroHeadline}
              className="mt-6 font-display text-[clamp(3.25rem,6.5vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-primary"
            />

            {/* Sub-headline */}
            <motion.p
              {...reveal(0.04)}
              className="mt-6 max-w-[46ch] text-[18px] leading-[1.6] text-text-secondary md:text-[20px]"
            >
              {PROFILE.heroSubheadline}
            </motion.p>

            {/* Compact 3-item factual proof strip */}
            <motion.div
              {...reveal(0.07)}
              className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.06em] text-text-proof tabular-nums"
            >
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
            </motion.div>

            {/* Primary & Secondary Action Row */}
            <motion.div {...reveal(0.1)} className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton maxOffset={5}>
                <button
                  type="button"
                  onClick={() => scrollToSection('builds')}
                  className="cta-primary-lift btn-chamfer inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] border border-text-primary bg-text-primary px-5 py-2.5 font-sans text-[14px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.975]"
                >
                  <span>Explore Builds</span>
                  <ArrowRight
                    className="cta-arrow-glide h-4 w-4 transition-transform duration-fast ease-tactical"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </MagneticButton>

              <button
                type="button"
                onClick={openCommand}
                className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-3 rounded-[4px] border border-hairline bg-surface px-5 py-2.5 font-sans text-[14px] font-medium text-text-primary active:scale-[0.975]"
              >
                <span>Command Menu</span>
                <kbd className="rounded-[2px] border border-hairline bg-void px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-text-muted">
                  {shortcutLabel}
                </kbd>
              </button>
            </motion.div>
          </div>

          {/* Right Column (~42%): 4K WebGL2 ASCII-to-Photo Portrait */}
          <motion.div {...reveal(0.05)} className="w-full lg:col-span-5">
            <HeroPortrait />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
