import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { CREDENTIALS_LEDGER } from '@/data/credentials';
import { PROFILE } from '@/data/profile';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CredentialLightbox() {
  const { selectedCredentialId, selectCredential } = useAppUI();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeIndex = useMemo(
    () => CREDENTIALS_LEDGER.findIndex((c) => c.id === selectedCredentialId),
    [selectedCredentialId],
  );
  const activeCredential = activeIndex >= 0 ? CREDENTIALS_LEDGER[activeIndex] : null;

  useBodyScrollLock(Boolean(activeCredential));

  useEffect(() => {
    if (activeCredential) {
      const timer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [activeCredential]);

  const handleClose = () => selectCredential(null);

  const handleStep = (direction: -1 | 1) => {
    if (activeIndex < 0) return;
    const nextIdx =
      (activeIndex + direction + CREDENTIALS_LEDGER.length) % CREDENTIALS_LEDGER.length;
    const next = CREDENTIALS_LEDGER[nextIdx];
    if (next) {
      selectCredential(next.id);
    }
  };

  const hasImageError = activeCredential ? failedImages[activeCredential.id] === true : false;

  return (
    <AnimatePresence>
      {activeCredential ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="credential-lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: TACTICAL_EASE }}
          onClick={handleClose}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#050507]/92 p-4 md:p-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.99 }}
            transition={{ duration: 0.16, ease: TACTICAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[6px] border border-white/[0.14] bg-[#0B0B10] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            {/* Header */}
            <header className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 md:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  <span>{activeCredential.issuer}</span>
                  <span className="text-text-muted">·</span>
                  <span className="whitespace-nowrap">{activeCredential.date}</span>
                </div>
                <h2
                  id="credential-lightbox-title"
                  className="mt-1.5 font-display text-[18px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary md:text-[22px]"
                >
                  {activeCredential.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                aria-label="Close credential verification lightbox"
                className="hover-hairline-lift inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-[4px] border border-hairline bg-elevated px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.98]"
              >
                <span className="hidden md:inline">ESC</span>
                <span className="md:hidden">CLOSE</span>
                <X className="h-3.5 w-3.5 text-text-primary" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>

            {/* Dark Document Stage */}
            <div className="flex flex-1 items-center justify-center overflow-y-auto bg-void p-3 md:p-6">
              {!hasImageError ? (
                <div className="flex max-h-[56dvh] w-full items-center justify-center rounded-[2px] border border-hairline bg-void p-2 md:max-h-[65dvh]">
                  <img
                    key={activeCredential.id}
                    src={activeCredential.imagePath}
                    alt={`${activeCredential.title} issued by ${activeCredential.issuer}`}
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [activeCredential.id]: true }))
                    }
                    className="max-h-[52dvh] w-full rounded-[2px] object-contain md:max-h-[62dvh]"
                  />
                </div>
              ) : (
                <div className="w-full max-w-xl rounded-[4px] border border-hairline bg-surface p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:p-8">
                  <div className="flex items-center justify-between gap-3 border-b border-hairline pb-4">
                    <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.06em] text-text-primary">
                      <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
                      <span>Certificate Scan</span>
                    </div>
                    <span className="rounded-[2px] border border-hairline bg-void px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-text-secondary">
                      SCAN ARCHIVED
                    </span>
                  </div>

                  <dl className="mt-5 divide-y divide-hairline font-mono text-[12px]">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-text-muted">RECIPIENT</dt>
                      <dd className="text-right text-text-primary">{PROFILE.name}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4 py-3">
                      <dt className="shrink-0 text-text-muted">CREDENTIAL</dt>
                      <dd className="text-right text-text-primary">{activeCredential.title}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-text-muted">ISSUER</dt>
                      <dd className="text-right text-text-secondary">{activeCredential.issuer}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-text-muted">ISSUE DATE</dt>
                      <dd className="whitespace-nowrap text-right text-text-secondary tabular-nums">
                        {activeCredential.date}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline bg-surface px-5 py-3.5 md:px-6">
              <div className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary tabular-nums">
                <span>Recipient: {PROFILE.name} · Certificate Scan</span>
                <span className="text-text-muted">·</span>
                <span className="shrink-0 whitespace-nowrap text-text-muted">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(CREDENTIALS_LEDGER.length).padStart(2, '0')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-hairline bg-elevated px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.98]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-hairline bg-elevated px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.98]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </footer>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
