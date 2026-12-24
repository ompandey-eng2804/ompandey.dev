import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TechIcon } from '@/components/ui/TechIcon';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';

const CIPHER_GLYPHS = '01/X#_%';
const DECODE_COOLDOWN_MS = 1200;
const STAGGER_MS = 28;
const STEP_HOLD_MS = 52;
const CIPHER_STEPS = 3;

interface CharFrame {
  char: string;
  isCipher: boolean;
}

function buildFinalFrames(fullText: string): CharFrame[] {
  return Array.from(fullText, (ch) => ({ char: ch, isCipher: false }));
}

export function ContactFooterSection() {
  const { scrollToSection, showToast } = useAppUI();
  const copyToClipboard = useCopyToClipboard();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [copied, setCopied] = useState(false);
  const [isCheckingResume, setIsCheckingResume] = useState(false);
  const [periodPopKey, setPeriodPopKey] = useState(0);

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const wasInViewRef = useRef(false);
  const lastTriggerAtRef = useRef(0);

  const isInView = useInView(headingRef, { once: false, amount: 0.35 });

  const line1 = PROFILE.contact.headlinePrimary;
  const line2 = PROFILE.contact.headlineAccentLine;
  const combinedHeadline = `${line1}\n${line2}`;

  const [frames, setFrames] = useState<CharFrame[]>(() => buildFinalFrames(combinedHeadline));

  const stopDecode = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerScrollDecode = useCallback(() => {
    if (prefersReducedMotion || document.hidden) {
      setFrames(buildFinalFrames(combinedHeadline));
      return;
    }

    const now = performance.now();
    if (now - lastTriggerAtRef.current < DECODE_COOLDOWN_MS) return;
    lastTriggerAtRef.current = now;

    stopDecode();
    const chars = Array.from(combinedHeadline);
    const total = Math.max(1, chars.length);
    const charWindowMs = STEP_HOLD_MS * CIPHER_STEPS;
    const totalDurationMs = (total - 1) * STAGGER_MS + charWindowMs;
    const startTime = performance.now();

    const step = (ts: number) => {
      const elapsed = ts - startTime;
      if (elapsed >= totalDurationMs) {
        setFrames(buildFinalFrames(combinedHeadline));
        setPeriodPopKey((k) => k + 1);
        rafRef.current = null;
        return;
      }

      const nextFrames: CharFrame[] = chars.map((ch, idx) => {
        if (ch === ' ' || ch === '\n') return { char: ch, isCipher: false };
        const charElapsed = elapsed - idx * STAGGER_MS;
        if (charElapsed < 0) {
          // Pre-reveal subtle muted glyph lock
          const preGlyph = CIPHER_GLYPHS[(idx * 5) % CIPHER_GLYPHS.length] ?? '#';
          return { char: preGlyph, isCipher: true };
        }
        if (charElapsed < charWindowMs) {
          const bucket = Math.floor(charElapsed / STEP_HOLD_MS);
          const glyph =
            CIPHER_GLYPHS[(idx * 3 + bucket + Math.floor(startTime)) % CIPHER_GLYPHS.length] ?? '#';
          return { char: glyph, isCipher: true };
        }
        return { char: ch, isCipher: false };
      });

      setFrames(nextFrames);
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [combinedHeadline, prefersReducedMotion, stopDecode]);

  useEffect(() => {
    if (prefersReducedMotion) {
      stopDecode();
      setFrames(buildFinalFrames(combinedHeadline));
      return undefined;
    }

    if (isInView && !wasInViewRef.current) {
      wasInViewRef.current = true;
      triggerScrollDecode();
    } else if (!isInView) {
      wasInViewRef.current = false;
    }
    return undefined;
  }, [combinedHeadline, isInView, prefersReducedMotion, stopDecode, triggerScrollDecode]);

  useEffect(() => {
    return () => {
      stopDecode();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [stopDecode]);

  const line1Offset = 0;
  const line2Offset = Array.from(line1).length + 1;

  const line1Words = useMemo(() => line1.split(' '), [line1]);
  const line2Words = useMemo(() => line2.split(' '), [line2]);

  const renderAnimatedWords = (words: readonly string[], startOffset: number) => {
    let cursor = startOffset;
    return words.map((word, wIdx) => {
      const wordStart = cursor;
      const wordChars = Array.from(word);
      cursor += wordChars.length + 1; // +1 for space

      return (
        <Fragment key={`${startOffset}-${wIdx}-${word}`}>
          {wIdx > 0 ? ' ' : null}
          <span className="inline-block whitespace-nowrap">
            {wordChars.map((realChar, cIdx) => {
              const globalIdx = wordStart + cIdx;
              const frame = frames[globalIdx];
              const displayChar = frame?.char ?? realChar;
              const isCipher = Boolean(frame?.isCipher);

              return (
                <span key={`${globalIdx}-${realChar}`} className="relative inline-block">
                  <span className="invisible select-none">{realChar}</span>
                  <span
                    className={`absolute inset-0 flex items-center justify-center transition-colors duration-75 ${
                      isCipher ? 'font-mono text-[0.78em] text-accent' : 'text-text-primary'
                    }`}
                  >
                    {displayChar}
                  </span>
                </span>
              );
            })}
          </span>
        </Fragment>
      );
    });
  };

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

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-header py-24 md:py-32"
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

        {/* Hero-Scale Stacked Display Statement with Zero-CLS Scroll Decode */}
        <h2
          ref={headingRef}
          id="contact-heading"
          className="mt-6 font-display text-[clamp(2.5rem,6.2vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.04em] text-text-primary [text-wrap:balance]"
        >
          <span className="sr-only">
            {line1} {line2}.
          </span>
          <span aria-hidden="true" className="block">
            {renderAnimatedWords(line1Words, line1Offset)}
          </span>
          <span aria-hidden="true" className="block">
            {renderAnimatedWords(line2Words, line2Offset)}
            <motion.span
              key={periodPopKey}
              initial={prefersReducedMotion || periodPopKey === 0 ? false : { scale: 0.6, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block text-accent"
            >
              .
            </motion.span>
          </span>
        </h2>

        {/* Concise Sub-copy */}
        <p className="mt-6 max-w-[52ch] text-[16px] leading-[1.6] text-text-secondary md:text-[18px]">
          {PROFILE.contact.subheadline}
        </p>

        {/* High-Utility Action Bar */}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${PROFILE.email}`}
            className="cta-primary-lift btn-chamfer inline-flex min-h-[44px] max-w-full items-center gap-3 rounded-[4px] border border-text-primary bg-text-primary px-5 py-2.5 font-mono text-[13px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.975]"
          >
            <span className="truncate">{PROFILE.email}</span>
            {copied ? (
              <Check className="h-4 w-4 shrink-0 text-void" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-void" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleResumeDownload}
            disabled={isCheckingResume}
            className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] border border-hairline bg-surface px-5 py-2.5 font-sans text-[14px] font-medium text-text-primary transition-all duration-fast active:scale-[0.975] disabled:opacity-60"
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
            className="group inline-flex min-h-[44px] items-center gap-1.5 px-1 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary transition-all duration-fast hover:text-text-primary active:scale-[0.975]"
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
              className="flex flex-wrap items-center gap-3 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary"
            >
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-hairline-lift group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-surface px-4 transition-all duration-fast hover:text-text-primary active:scale-[0.975]"
              >
                <TechIcon name="github" className="h-3.5 w-3.5 shrink-0" />
                <span>GitHub</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <a
                href={PROFILE.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-hairline-lift group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-surface px-4 transition-all duration-fast hover:text-text-primary active:scale-[0.975]"
              >
                <TechIcon name="linkedin" className="h-3.5 w-3.5 shrink-0" />
                <span>LinkedIn</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="hover-hairline-lift group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-surface px-4 transition-all duration-fast hover:text-text-primary active:scale-[0.975]"
              >
                <span>Back to Top</span>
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
