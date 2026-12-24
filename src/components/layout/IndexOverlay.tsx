import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Command } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { NAVIGATION_SECTIONS } from '@/data/navigation';
import { PROFILE } from '@/data/profile';
import type { NavigationSection } from '@/data/types';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { IndexPreviewPanel } from './IndexPreviewPanel';

export function IndexOverlay() {
  const { isIndexOpen, closeIndex, openCommand, activeSection, scrollToSection } = useAppUI();
  const [hoveredId, setHoveredId] = useState<NavigationSection['id']>(activeSection);
  const firstItemRef = useRef<HTMLButtonElement | null>(null);

  useBodyScrollLock(isIndexOpen);

  useEffect(() => {
    if (isIndexOpen) {
      setHoveredId(activeSection);
      const timer = window.setTimeout(() => {
        firstItemRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isIndexOpen, activeSection]);

  const activePreview =
    NAVIGATION_SECTIONS.find((item) => item.id === hoveredId) ?? NAVIGATION_SECTIONS[0];

  return (
    <AnimatePresence>
      {isIndexOpen ? (
        <motion.div
          id="site-index-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation index"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-overlay flex min-h-dvh flex-col bg-void/[0.97]"
        >
          {/* Top Bar */}
          <div className="h-header w-full shrink-0 border-b border-hairline">
            <div className="mx-auto flex h-full max-w-container items-center justify-between px-5 md:px-12">
              <div className="flex items-center gap-3">
                <span className="font-display text-[15px] font-bold tracking-[-0.03em] text-text-primary">
                  {PROFILE.monogram}
                </span>
                <span className="h-2 w-2 rounded-full bg-status-live" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                  {PROFILE.location}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openCommand}
                  aria-label="Open command palette"
                  className="hover-hairline-lift inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] border border-hairline bg-surface px-3 font-mono text-[11px] text-text-secondary"
                >
                  <Command className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>K</span>
                </button>
                <button
                  type="button"
                  onClick={closeIndex}
                  aria-label="Close navigation index"
                  className="hover-hairline-lift inline-flex min-h-[44px] items-center rounded-[4px] border border-hairline bg-surface px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-text-primary"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>

          {/* Main 2-Column Swiss Split */}
          <div className="mx-auto grid w-full max-w-container flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
            {/* Left Column: Oversized Stacked Index */}
            <nav
              aria-label="Section index"
              className="flex flex-col justify-center divide-y divide-hairline border-b border-hairline lg:col-span-7 lg:border-b-0 lg:border-r"
            >
              {NAVIGATION_SECTIONS.map((section, idx) => {
                const isFocused = hoveredId === section.id;
                return (
                  <button
                    key={section.id}
                    ref={idx === 0 ? firstItemRef : undefined}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    onMouseEnter={() => setHoveredId(section.id)}
                    onFocus={() => setHoveredId(section.id)}
                    className={`group relative flex min-h-[68px] w-full items-center justify-between px-5 py-4 text-left transition-colors duration-fast ease-tactical md:px-12 md:py-5 ${
                      isFocused ? 'bg-surface' : 'bg-transparent hover:bg-surface/60'
                    }`}
                  >
                    <div className="flex items-center gap-4 md:gap-8">
                      <span className="flex w-8 items-center gap-2 font-mono text-[12px] tabular-nums">
                        <span
                          className={`h-1.5 w-1.5 transition-opacity duration-fast ${
                            isFocused ? 'bg-accent opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={isFocused ? 'text-text-primary' : 'text-text-muted'}>
                          {section.index}
                        </span>
                      </span>

                      <span
                        className={`font-display text-[clamp(1.625rem,3.6vw,3.25rem)] font-bold leading-none tracking-[-0.035em] transition-colors duration-fast ${
                          isFocused ? 'text-text-primary' : 'text-text-muted group-hover:text-text-secondary'
                        }`}
                      >
                        {section.label}
                      </span>
                    </div>

                    <ArrowRight
                      className={`h-5 w-5 shrink-0 transition-all duration-fast ease-tactical ${
                        isFocused
                          ? 'translate-x-0 text-accent opacity-100'
                          : '-translate-x-2 text-text-muted opacity-0'
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>

            {/* Right Column: Live Hover Telemetry Card (Desktop) */}
            <aside
              aria-label="Section preview"
              className="hidden flex-col justify-between p-10 lg:col-span-5 lg:flex xl:p-12"
            >
              {activePreview ? <IndexPreviewPanel section={activePreview} /> : null}
            </aside>
          </div>

          {/* Bottom Bar */}
          <div className="w-full shrink-0 border-t border-hairline">
            <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-12">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                {PROFILE.shortRole}
              </span>
              <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.08em]">
                {PROFILE.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    download={link.id === 'resume' ? true : undefined}
                    className="inline-flex min-h-[44px] items-center text-text-secondary transition-colors duration-fast hover:text-text-primary"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
