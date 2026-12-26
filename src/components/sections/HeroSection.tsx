import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { HeroPortrait } from '@/components/ui/HeroPortrait';
import { KineticName } from '@/components/ui/KineticName';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { TacticalGridBackdrop } from '@/components/ui/TacticalGridBackdrop';
import { TechIcon } from '@/components/ui/TechIcon';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const FOCUS_ROTATE_MS = 3600;

export function HeroSection() {
  const { scrollToSection, showToast } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isCheckingResume, setIsCheckingResume] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInViewRef = useRef(true);

  const phrases = PROFILE.heroFocusPhrases;
  const longestPhrase = useMemo(
    () =>
      phrases.reduce(
        (longest, curr) => (curr.length > longest.length ? curr : longest),
        phrases[0] ?? '',
      ),
    [phrases],
  );

  useEffect(() => {
    if (prefersReducedMotion || phrases.length <= 1) {
      setPhraseIndex(0);
      return undefined;
    }

    const sectionEl = sectionRef.current;
    const io =
      sectionEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInViewRef.current = entry ? entry.isIntersecting : true;
            },
            { threshold: 0.05 },
          )
        : null;

    if (sectionEl && io) {
      io.observe(sectionEl);
    }

    const intervalId = window.setInterval(() => {
      if (isInViewRef.current && !document.hidden) {
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
      }
    }, FOCUS_ROTATE_MS);

    return () => {
      window.clearInterval(intervalId);
      io?.disconnect();
    };
  }, [phrases.length, prefersReducedMotion]);

  const reveal = (delaySec: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0.2, y: 6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.22, delay: delaySec, ease: TACTICAL_EASE },
        };

  const handleResumeDownload = async () => {
    if (isCheckingResume) return;
    setIsCheckingResume(true);
    try {
      const available = await isResumePdfAvailable();
      if (available) {
        triggerResumeDownload();
        showToast('Downloading Om_Pandey_Resume.pdf');
      } else {
        showToast(`Resume PDF sync pending — copy ${PROFILE.email}`);
      }
    } finally {
      setIsCheckingResume(false);
    }
  };

  const activePhrase = phrases[phraseIndex] ?? phrases[0] ?? '';

  return (
    <section
      ref={sectionRef}
      id="overview"
      aria-labelledby="hero-heading"
      className="relative scroll-mt-28 overflow-x-clip border-b border-hairline bg-void"
    >
      <TacticalGridBackdrop />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-container items-center px-5 pb-8 pt-[72px] md:px-12 md:pb-16 md:pt-28">
        <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
          {/* Left Column (~58%) */}
          <div className="flex flex-col items-start lg:col-span-7">
            {/* Quiet availability status line */}
            <motion.div
              {...reveal(0)}
              className="flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary"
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
              className="mt-4 font-display text-[clamp(3rem,6.5vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-primary md:mt-6"
            />

            {/* Calm Rotating Focus-Phrase Sub-headline (trailing period inside phrase, zero CLS) */}
            <motion.p
              {...reveal(0.04)}
              className="mt-4 max-w-[48ch] text-[17px] leading-[1.55] text-text-secondary md:mt-6 md:text-[20px] md:leading-[1.6]"
            >
              <span>{PROFILE.heroLeadPrefix} </span>
              <span className="inline-grid max-w-full overflow-hidden align-bottom">
                {/* Invisible width/height lock matching longest capability phrase */}
                <span
                  aria-hidden="true"
                  className="invisible col-start-1 row-start-1 select-none border-b border-transparent pb-[1px] font-medium"
                >
                  {longestPhrase}
                </span>

                {prefersReducedMotion ? (
                  <span className="col-start-1 row-start-1 border-b border-[#C8FF00]/55 pb-[1px] font-medium text-text-primary">
                    {phrases[0]}
                  </span>
                ) : (
                  <AnimatePresence initial={false} mode="sync">
                    <motion.span
                      key={activePhrase}
                      initial={{ y: '110%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={{ y: '-110%', opacity: 0 }}
                      transition={{ duration: 0.42, ease: TACTICAL_EASE }}
                      className="col-start-1 row-start-1 inline-block w-fit border-b border-[#C8FF00]/55 pb-[1px] font-medium text-text-primary will-change-transform"
                    >
                      {activePhrase}
                    </motion.span>
                  </AnimatePresence>
                )}
              </span>
            </motion.p>

            {/* Frameless inline tech logos + factual proof strip */}
            <motion.div
              {...reveal(0.07)}
              className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-2 font-mono text-[12px] uppercase tracking-[0.06em] text-text-proof tabular-nums md:mt-7"
            >
              {PROFILE.proofTechs.map((tech, idx) => (
                <Fragment key={tech}>
                  {idx > 0 ? (
                    <span className="text-text-muted" aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1.5 text-text-primary">
                    <TechIcon name={tech} className="h-3.5 w-3.5 shrink-0" />
                    <span>{tech}</span>
                  </span>
                </Fragment>
              ))}

              {PROFILE.proofStrip.map((item) => (
                <Fragment key={item}>
                  <span
                    className="hidden h-3 w-px bg-hairline sm:inline-block"
                    aria-hidden="true"
                  />
                  <span className="text-text-muted sm:hidden" aria-hidden="true">
                    ·
                  </span>
                  <span>{item}</span>
                </Fragment>
              ))}
            </motion.div>

            {/* Quiet honest live build line */}
            <motion.p
              {...reveal(0.09)}
              className="mt-2.5 font-mono text-[12px] tracking-[0.02em] text-text-muted md:mt-3"
            >
              {PROFILE.currentlyBuilding}
            </motion.p>

            {/* Recruiter-First Action Row — single crisp horizontal row on mobile */}
            <motion.div
              {...reveal(0.1)}
              className="mt-6 flex w-full items-center gap-2.5 md:mt-9 md:w-auto md:flex-wrap md:gap-4"
            >
              <MagneticButton maxOffset={5} className="min-w-0 flex-1 md:w-auto md:flex-none">
                <button
                  type="button"
                  onClick={() => scrollToSection('builds')}
                  className="cta-primary-lift btn-chamfer inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border border-text-primary bg-text-primary px-4 py-2.5 font-sans text-[13.5px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.975] md:min-h-[46px] md:w-auto md:gap-2.5 md:px-5 md:text-[14px]"
                >
                  <span>Explore Builds</span>
                  <ArrowRight
                    className="cta-arrow-glide h-4 w-4 shrink-0 transition-transform duration-fast ease-tactical"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </MagneticButton>

              <button
                type="button"
                onClick={handleResumeDownload}
                disabled={isCheckingResume}
                className="hover-hairline-lift inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border border-hairline bg-surface px-3.5 py-2.5 font-sans text-[13.5px] font-medium text-text-primary active:scale-[0.975] disabled:opacity-60 md:min-h-[46px] md:gap-2.5 md:px-5 md:text-[14px]"
              >
                <FileText
                  className="h-4 w-4 shrink-0 text-text-secondary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="md:hidden">CV</span>
                <span className="hidden md:inline">Download Resume</span>
              </button>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="group inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center gap-2 rounded-[4px] border border-hairline bg-surface font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary transition-colors duration-fast hover:text-text-primary active:scale-[0.975] md:h-auto md:w-auto md:justify-start md:border-0 md:bg-transparent md:px-2"
              >
                <TechIcon name="github" className="h-4 w-4 shrink-0" />
                <span className="hidden underline decoration-transparent underline-offset-4 transition-colors duration-fast group-hover:decoration-accent md:inline">
                  GitHub
                </span>
                <ArrowUpRight
                  className="hidden h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent md:inline-block"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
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
