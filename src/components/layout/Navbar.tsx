import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { Command, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import type { SectionId } from '@/data/types';

const SECTION_LABELS: Record<SectionId, string> = {
  overview: 'Overview',
  builds: 'Builds',
  log: 'Log',
  credentials: 'Certificates',
  terminal: 'Terminal',
  'off-the-clock': 'Off the Clock',
  contact: 'Contact',
};

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Navbar() {
  const { activeSection, isIndexOpen, toggleIndex, openCommand, scrollToSection } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [shortcutLabel, setShortcutLabel] = useState<'⌘K' | 'CTRL+K'>('CTRL+K');
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.2,
  });
  const progressScale = prefersReducedMotion ? scrollYProgress : smoothProgress;

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 80;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)) {
      setShortcutLabel('⌘K');
    }
  }, []);

  const activeLabel = SECTION_LABELS[activeSection] ?? 'Overview';

  return (
    <header
      className={`fixed left-0 top-0 w-full transition-[max-width] duration-300 ease-tactical md:left-1/2 md:top-3.5 md:w-[calc(100%-24px)] md:-translate-x-1/2 ${
        isIndexOpen
          ? 'z-[135] md:max-w-[1180px]'
          : isScrolled
            ? 'z-[90] md:max-w-[920px]'
            : 'z-[90] md:max-w-[1180px]'
      }`}
    >
      <div
        style={{
          backdropFilter: 'blur(20px) saturate(140%)',
          WebkitBackdropFilter: 'blur(20px) saturate(140%)',
        }}
        className={`relative flex h-[56px] w-full items-center justify-between overflow-hidden border-b border-white/[0.08] bg-[#050507]/95 px-4 transition-colors duration-300 ease-tactical md:h-[54px] md:rounded-full md:border md:border-white/[0.11] md:px-3 md:pl-5 md:shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_14px_36px_rgba(0,0,0,0.65)] ${
          isIndexOpen
            ? 'md:bg-[#07070B]/[0.95]'
            : isScrolled
              ? 'md:bg-[#07070B]/[0.92]'
              : 'md:bg-[#07070B]/[0.86]'
        }`}
      >
        {/* Left: Monogram + live status + location */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            aria-label="Scroll to overview"
            className="inline-flex min-h-[40px] items-center gap-2.5 rounded-full pr-1 text-left transition-transform duration-150 active:scale-[0.975]"
          >
            <span className="font-display text-[14px] font-bold tracking-[-0.03em] text-text-primary md:text-[15px]">
              {PROFILE.monogram}
            </span>
            <span
              className="animate-status-pulse h-2 w-2 shrink-0 rounded-full bg-status-live"
              aria-hidden="true"
            />
          </button>

          <span className="hidden items-center gap-2 border-l border-white/[0.09] pl-3 font-mono text-[10px] uppercase tracking-[0.08em] text-text-secondary sm:inline-flex">
            <span>INDORE, IN</span>
          </span>
        </div>

        {/* Center (Desktop): Minimal live active section pill */}
        <div
          aria-live="polite"
          className="pointer-events-none hidden items-center justify-center md:flex"
        >
          <div className="inline-flex h-7 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeSection}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.18, ease: TACTICAL_EASE }
                }
                className="text-text-primary"
              >
                {activeLabel}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Concentric pill-shaped Command Palette & Index triggers */}
        <nav aria-label="Primary controls" className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={openCommand}
            aria-label="Open Command Palette"
            className="inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-full border border-white/[0.10] bg-white/[0.04] font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary transition-all duration-150 ease-tactical hover:border-white/[0.22] hover:bg-white/[0.08] hover:text-text-primary active:scale-[0.975] sm:h-auto sm:min-h-[40px] sm:w-auto sm:min-w-[40px] sm:px-3"
          >
            <Command className="h-3.5 w-3.5 text-text-muted sm:text-text-muted" strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden tabular-nums sm:inline">{shortcutLabel === '⌘K' ? 'K' : 'CTRL+K'}</span>
          </button>

          <button
            type="button"
            onClick={toggleIndex}
            aria-expanded={isIndexOpen}
            aria-controls="site-index-overlay"
            aria-label={isIndexOpen ? 'Close navigation index' : 'Open navigation index'}
            className={`inline-flex min-h-[40px] min-w-[40px] items-center gap-2 rounded-full border px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-all duration-150 ease-tactical active:scale-[0.975] ${
              isIndexOpen
                ? 'border-accent/50 bg-white/[0.08] text-text-primary'
                : 'border-white/[0.10] bg-white/[0.05] text-text-primary hover:border-white/[0.22] hover:bg-white/[0.09]'
            }`}
          >
            {isIndexOpen ? (
              <X className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-3.5 w-3.5 text-text-secondary" strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{isIndexOpen ? 'CLOSE' : 'INDEX'}</span>
          </button>
        </nav>

        {/* Whisper-thin 1px Acid Lime scroll-progress trace along bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden md:inset-x-7"
        >
          <motion.div
            style={{ scaleX: progressScale }}
            className="h-full w-full origin-left bg-accent/85"
          />
        </div>
      </div>
    </header>
  );
}
