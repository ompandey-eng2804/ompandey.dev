import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TechIcon } from '@/components/ui/TechIcon';
import { useAppUI } from '@/context/AppUIContext';
import { NAVIGATION_SECTIONS } from '@/data/navigation';
import { PROFILE } from '@/data/profile';
import type { NavigationSection } from '@/data/types';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';
import { IndexPreviewPanel } from './IndexPreviewPanel';

export function IndexOverlay() {
  const { isIndexOpen, activeSection, scrollToSection, showToast } = useAppUI();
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

  const handleResumeClick = async () => {
    const available = await isResumePdfAvailable();
    if (available) {
      triggerResumeDownload();
      showToast('Downloading Om_Pandey_Resume.pdf');
    } else {
      showToast(`Resume PDF sync pending — copy ${PROFILE.email}`);
    }
  };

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
          transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[130] flex h-dvh flex-col overflow-hidden bg-void pt-[78px]"
        >
          {/* Main 2-Column Swiss Split — fits cleanly in 100dvh desktop without internal scrollbar */}
          <div className="mx-auto grid min-h-0 w-full max-w-container flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
            {/* Left Column: Compact 6-Row Index */}
            <nav
              aria-label="Section index"
              className="flex flex-col justify-between divide-y divide-hairline border-b border-hairline lg:col-span-7 lg:border-b-0 lg:border-r"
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
                    className={`group relative flex min-h-[54px] w-full flex-1 items-center justify-between px-5 py-2.5 text-left transition-all duration-fast ease-tactical active:scale-[0.995] md:px-10 md:py-3 ${
                      isFocused ? 'bg-surface' : 'bg-void hover:bg-surface/60'
                    }`}
                  >
                    <div className="flex items-center gap-4 md:gap-7">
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
                        className={`font-display text-[clamp(1.5rem,3vw,2.6rem)] font-bold leading-none tracking-[-0.035em] transition-colors duration-fast ${
                          isFocused
                            ? 'text-text-primary'
                            : 'text-text-muted group-hover:text-text-secondary'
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

            {/* Right Column: Live Distinct Section Preview Card (Desktop) */}
            <aside
              aria-label="Section preview"
              className="hidden min-h-0 flex-col justify-between bg-void p-8 lg:col-span-5 lg:flex xl:p-10"
            >
              {activePreview ? <IndexPreviewPanel section={activePreview} /> : null}
            </aside>
          </div>

          {/* Bottom Bar with Official Brand Icons */}
          <div className="w-full shrink-0 border-t border-hairline bg-void">
            <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-4 px-5 py-2.5 md:px-10">
              <span className="font-mono text-[11px] tracking-[0.06em] text-text-secondary">
                {PROFILE.shortRole}
              </span>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.06em]">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 text-text-secondary transition-all duration-fast hover:border-border-active hover:text-text-primary active:scale-[0.975]"
                >
                  <TechIcon name="github" className="h-3.5 w-3.5 shrink-0" />
                  <span>GitHub</span>
                </a>

                <a
                  href={PROFILE.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 text-text-secondary transition-all duration-fast hover:border-border-active hover:text-text-primary active:scale-[0.975]"
                >
                  <TechIcon name="linkedin" className="h-3.5 w-3.5 shrink-0" />
                  <span>LinkedIn</span>
                </a>

                <button
                  type="button"
                  onClick={handleResumeClick}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 text-text-secondary transition-all duration-fast hover:border-border-active hover:text-text-primary active:scale-[0.975]"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 text-text-muted" strokeWidth={1.5} aria-hidden="true" />
                  <span>Resume</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
