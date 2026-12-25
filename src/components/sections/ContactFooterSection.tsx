import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { TechIcon } from '@/components/ui/TechIcon';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const REVEAL_COOLDOWN_MS = 1100;

export function ContactFooterSection() {
  const { scrollToSection, showToast } = useAppUI();
  const copyToClipboard = useCopyToClipboard();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [copied, setCopied] = useState(false);
  const [isCheckingResume, setIsCheckingResume] = useState(false);
  const [revealKey, setRevealKey] = useState(1);

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const wasInViewRef = useRef(false);
  const lastTriggerAtRef = useRef(0);

  const isInView = useInView(headingRef, { once: false, amount: 0.35 });

  const line1Words = useMemo(() => PROFILE.contact.headlinePrimary.split(' '), []);
  const line2Words = useMemo(() => PROFILE.contact.headlineAccentLine.split(' '), []);
  const totalWords = line1Words.length + line2Words.length;

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    if (isInView && !wasInViewRef.current) {
      wasInViewRef.current = true;
      const now = performance.now();
      if (now - lastTriggerAtRef.current >= REVEAL_COOLDOWN_MS) {
        lastTriggerAtRef.current = now;
        setRevealKey((prev) => prev + 1);
      }
    } else if (!isInView) {
      wasInViewRef.current = false;
    }
    return undefined;
  }, [isInView, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    await copyToClipboard(PROFILE.email, `COPIED ${PROFILE.email}`);
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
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

  const renderWordLine = (
    words: readonly string[],
    startWordIndex: number,
    options?: { withPeriod?: boolean; withUnderline?: boolean },
  ) => {
    return words.map((word, idx) => {
      const wordOrder = startWordIndex + idx;
      const isLastInLine = idx === words.length - 1;
      const isUnderlinePhrase = Boolean(options?.withUnderline && idx >= 1);

      return (
        <Fragment key={`${revealKey}-${startWordIndex}-${word}-${idx}`}>
          {idx > 0 ? ' ' : null}
          <span className="relative inline-block overflow-hidden pb-[0.06em] -mb-[0.06em] align-bottom">
            <motion.span
              initial={prefersReducedMotion ? false : { y: '115%' }}
              animate={{ y: '0%' }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.65,
                      delay: wordOrder * 0.055,
                      ease: TACTICAL_EASE,
                    }
              }
              className="inline-block will-change-transform"
            >
              {word}
            </motion.span>

            {isUnderlinePhrase && !prefersReducedMotion ? (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0.9 }}
                animate={{ scaleX: [0, 1, 1], opacity: [0.9, 0.9, 0] }}
                transition={{
                  duration: 0.85,
                  delay: (totalWords - 1) * 0.055 + 0.15,
                  times: [0, 0.55, 1],
                  ease: TACTICAL_EASE,
                }}
                className="pointer-events-none absolute bottom-[0.05em] left-0 right-0 h-px origin-left bg-accent"
              />
            ) : null}
          </span>

          {options?.withPeriod && isLastInLine ? (
            <span className="inline-block overflow-hidden pb-[0.06em] -mb-[0.06em] align-bottom">
              <motion.span
                initial={prefersReducedMotion ? false : { y: '115%', scale: 0.8 }}
                animate={{ y: '0%', scale: 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.55,
                        delay: totalWords * 0.055,
                        ease: TACTICAL_EASE,
                      }
                }
                className="inline-block text-accent will-change-transform"
              >
                .
              </motion.span>
            </span>
          ) : null}
        </Fragment>
      );
    });
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-28 py-24 md:py-32"
    >
      <div className="mx-auto max-w-container px-5 md:px-12">
        {/* Quiet Eyebrow */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary tabular-nums">
          <span>{PROFILE.contact.eyebrow}</span>
          <span className="text-text-muted" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="animate-status-pulse h-2 w-2 shrink-0 rounded-full bg-status-live"
              aria-hidden="true"
            />
            <span>{PROFILE.contact.availability}</span>
          </span>
        </div>

        {/* Hero-Scale Stacked Display Statement with Masked Editorial Word Rise */}
        <h2
          ref={headingRef}
          id="contact-heading"
          className="mt-6 font-display text-[clamp(2.5rem,6.2vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.04em] text-text-primary [text-wrap:balance]"
        >
          <span className="sr-only">
            {PROFILE.contact.headlinePrimary} {PROFILE.contact.headlineAccentLine}.
          </span>
          <span aria-hidden="true" className="block overflow-hidden">
            {renderWordLine(line1Words, 0)}
          </span>
          <span aria-hidden="true" className="block overflow-hidden">
            {renderWordLine(line2Words, line1Words.length, {
              withPeriod: true,
              withUnderline: true,
            })}
          </span>
        </h2>

        {/* Concise Sub-copy */}
        <p className="mt-6 max-w-[52ch] text-[16px] leading-[1.6] text-text-secondary md:text-[18px]">
          {PROFILE.contact.subheadline}
        </p>

        {/* High-Utility Action Bar */}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <MagneticButton maxOffset={5} className="w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy email address ${PROFILE.email}`}
              className="cta-primary-lift btn-chamfer inline-flex min-h-[46px] w-full max-w-full items-center justify-center gap-3 rounded-[4px] border border-text-primary bg-text-primary px-5 py-2.5 font-mono text-[13px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.975] sm:min-h-[44px] sm:w-auto sm:justify-start"
            >
              <span className="truncate">{PROFILE.email}</span>
              {copied ? (
                <Check className="h-4 w-4 shrink-0 text-void" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0 text-void" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </MagneticButton>

          <button
            type="button"
            onClick={handleResumeDownload}
            disabled={isCheckingResume}
            className="hover-hairline-lift inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-[4px] border border-hairline bg-surface px-5 py-2.5 font-sans text-[14px] font-medium text-text-primary transition-all duration-fast active:scale-[0.975] disabled:opacity-60 sm:min-h-[44px] sm:w-auto sm:justify-start"
          >
            <FileText
              className="h-4 w-4 shrink-0 text-text-secondary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Download Resume</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-text-secondary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>

          <a
            href={`mailto:${PROFILE.email}`}
            className="group inline-flex min-h-[44px] items-center justify-center gap-1.5 px-1 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary transition-all duration-fast hover:text-text-primary active:scale-[0.975] sm:justify-start"
          >
            <span className="underline decoration-transparent underline-offset-4 transition-colors duration-fast group-hover:decoration-accent">
              Open Mail Client
            </span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Minimalist Swiss Footer Bar with Official Social Brand Logos */}
        <div className="mt-16 border-t border-hairline pt-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
              {PROFILE.contact.copyrightLocation}
            </p>

            <nav
              aria-label="Footer links"
              className="grid grid-cols-3 gap-2 font-mono text-[11px] uppercase tracking-[0.05em] text-text-secondary sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:text-[12px]"
            >
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-hairline-lift group inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline bg-surface px-2.5 transition-all duration-fast hover:text-text-primary active:scale-[0.975] sm:px-4"
              >
                <TechIcon name="github" className="h-3.5 w-3.5 shrink-0" />
                <span>GitHub</span>
                <ArrowUpRight
                  className="hidden h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent sm:inline-block"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <a
                href={PROFILE.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-hairline-lift group inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline bg-surface px-2.5 transition-all duration-fast hover:text-text-primary active:scale-[0.975] sm:px-4"
              >
                <TechIcon name="linkedin" className="h-3.5 w-3.5 shrink-0" />
                <span>LinkedIn</span>
                <ArrowUpRight
                  className="hidden h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent sm:inline-block"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                aria-label="Back to top"
                className="hover-hairline-lift group inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline bg-surface px-2.5 transition-all duration-fast hover:text-text-primary active:scale-[0.975] sm:px-4"
              >
                <span className="sm:hidden">Top</span>
                <span className="hidden sm:inline">Back to Top</span>
                <ArrowUp
                  className="h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </nav>
          </div>

          <p className="mt-4 hidden font-mono text-[11px] text-text-muted md:block">
            {PROFILE.contact.keyboardHint}
          </p>
        </div>
      </div>
    </footer>
  );
}
