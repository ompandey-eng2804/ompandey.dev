import { ArrowUp, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';

export function ContactFooterSection() {
  const { scrollToSection, showToast } = useAppUI();
  const copyToClipboard = useCopyToClipboard();
  const [copied, setCopied] = useState(false);
  const [isCheckingResume, setIsCheckingResume] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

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

        {/* Hero-Scale Stacked Display Statement */}
        <h2
          id="contact-heading"
          className="mt-6 font-display text-[clamp(2.5rem,6.2vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.04em] text-text-primary [text-wrap:balance]"
        >
          <span className="block">{PROFILE.contact.headlinePrimary}</span>
          <span className="block">
            {PROFILE.contact.headlineAccentLine}
            <span className="text-accent">.</span>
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
            className="cta-primary-lift inline-flex min-h-[44px] max-w-full items-center gap-3 rounded-[4px] border border-text-primary bg-text-primary px-5 py-2.5 font-mono text-[13px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.98]"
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
            className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] border border-hairline bg-surface px-5 py-2.5 font-sans text-[14px] font-medium text-text-primary active:scale-[0.98] disabled:opacity-60"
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
            className="group inline-flex min-h-[44px] items-center gap-1.5 px-1 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary transition-colors duration-fast hover:text-text-primary"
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

        {/* Minimalist Swiss Footer Bar */}
        <div className="mt-16 border-t border-hairline pt-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
              {PROFILE.contact.copyrightLocation}
            </p>

            <nav
              aria-label="Footer links"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary"
            >
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 transition-colors duration-fast hover:text-text-primary"
              >
                <span className="underline decoration-transparent underline-offset-4 transition-colors duration-fast group-hover:decoration-accent">
                  GitHub
                </span>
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
                className="group inline-flex min-h-[44px] items-center gap-1.5 transition-colors duration-fast hover:text-text-primary"
              >
                <span className="underline decoration-transparent underline-offset-4 transition-colors duration-fast group-hover:decoration-accent">
                  LinkedIn
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-colors duration-fast group-hover:text-accent"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="group inline-flex min-h-[44px] items-center gap-1.5 transition-colors duration-fast hover:text-text-primary"
              >
                <span className="underline decoration-transparent underline-offset-4 transition-colors duration-fast group-hover:decoration-accent">
                  Back to Top
                </span>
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
