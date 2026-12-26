import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { CREDENTIALS_LEDGER } from '@/data/credentials';
import type { CredentialEntry } from '@/data/types';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CredentialsLedger() {
  const { selectCredential } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredCert, setHoveredCert] = useState<CredentialEntry | null>(null);
  const [availablePreviews, setAvailablePreviews] = useState<Record<string, boolean>>({});
  const probedIdsRef = useRef<Set<string>>(new Set());

  const handleRowMouseEnter = (cert: CredentialEntry) => {
    setHoveredCert(cert);

    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!isFinePointer || probedIdsRef.current.has(cert.id)) {
      return;
    }

    probedIdsRef.current.add(cert.id);
    const img = new Image();
    img.onload = () => {
      setAvailablePreviews((prev) => ({ ...prev, [cert.id]: true }));
    };
    img.onerror = () => {
      setAvailablePreviews((prev) => ({ ...prev, [cert.id]: false }));
    };
    img.src = cert.imagePath;
  };

  const showPreview = hoveredCert && availablePreviews[hoveredCert.id] === true;

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="scroll-mt-28 border-b border-hairline bg-band py-20 md:py-24"
    >
      <div className="mx-auto max-w-container px-5 md:px-12">
        {/* Sub-header */}
        <div className="flex flex-col justify-between gap-4 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary">
              CERTIFICATES
            </p>
            <h3
              id="credentials-heading"
              className="mt-3 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.03em] text-text-primary"
            >
              Certificates
            </h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-text-secondary">
              Competitions, Seminars &amp; Training
            </p>
          </div>

          <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
            {String(CREDENTIALS_LEDGER.length).padStart(2, '0')} RECORDS
          </span>
        </div>

        {/* Mobile Horizontal Swipe Carousel (< 768px) */}
        <div
          aria-label="Swipeable certificates carousel"
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:hidden"
        >
          {CREDENTIALS_LEDGER.map((cert, idx) => (
            <button
              key={`mob-cert-${cert.id}`}
              type="button"
              onClick={() => selectCredential(cert.id)}
              className="flex w-[82vw] max-w-[300px] shrink-0 snap-start flex-col justify-between rounded-[4px] border border-white/[0.10] bg-surface p-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] active:scale-[0.98]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
                  <span>{cert.date}</span>
                  <span>
                    {String(idx + 1).padStart(2, '0')} /{' '}
                    {String(CREDENTIALS_LEDGER.length).padStart(2, '0')}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] text-text-primary">
                  {cert.title}
                </h4>
                <p className="mt-1.5 font-mono text-[12px] text-text-secondary">
                  {cert.issuer}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-text-secondary">
                <span>View Certificate</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>

        {/* Desktop Ledger & Hover Preview (>= 768px) */}
        <div className="relative hidden md:block">
          <div>
            {CREDENTIALS_LEDGER.map((cert, idx) => (
              <div key={cert.id}>
                {/* Left-to-right staggered 1px hairline */}
                <motion.div
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.48,
                    delay: idx * 0.08,
                    ease: TACTICAL_EASE,
                  }}
                  className="h-px w-full origin-left bg-hairline"
                />

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.08,
                    ease: TACTICAL_EASE,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => selectCredential(cert.id)}
                    onMouseEnter={() => handleRowMouseEnter(cert)}
                    onMouseLeave={() =>
                      setHoveredCert((current) => (current?.id === cert.id ? null : current))
                    }
                    className="ledger-row-interactive group grid min-h-[64px] w-full grid-cols-1 items-center gap-2 px-3 py-4 text-left active:scale-[0.975] md:grid-cols-12 md:gap-6 md:px-4 md:py-5"
                  >
                    <span className="whitespace-nowrap font-mono text-[12px] text-text-muted tabular-nums md:col-span-2">
                      {cert.date}
                    </span>

                    <span className="font-display text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] text-text-primary md:col-span-5 md:text-[18px]">
                      {cert.title}
                    </span>

                    <span className="font-mono text-[12px] text-text-secondary md:col-span-3">
                      {cert.issuer}
                    </span>

                    <span className="ledger-verify-cta inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary transition-colors duration-fast md:col-span-2 md:min-h-0 md:justify-end">
                      <span>View</span>
                      <ArrowUpRight
                        className="ledger-verify-arrow h-3.5 w-3.5 transition-transform duration-fast ease-tactical"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </motion.div>
              </div>
            ))}

            {/* Closing bottom 1px hairline */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.48,
                delay: CREDENTIALS_LEDGER.length * 0.08,
                ease: TACTICAL_EASE,
              }}
              className="h-px w-full origin-left bg-hairline"
            />
          </div>

          {/* Optional Subtle Desktop Hover Thumbnail (only rendered when image loads cleanly) */}
          {showPreview ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 right-4 z-20 hidden w-56 overflow-hidden rounded-[6px] border border-white/[0.12] bg-[#0A0A0F]/95 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] lg:block"
            >
              <img
                src={hoveredCert.imagePath}
                alt=""
                className="aspect-[4/3] w-full rounded-[2px] bg-void object-cover"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
