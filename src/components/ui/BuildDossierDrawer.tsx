import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArchitectureDiagram } from '@/components/ui/ArchitectureDiagram';
import { TechBadge } from '@/components/ui/TechBadge';
import { TechIcon } from '@/components/ui/TechIcon';
import { useAppUI } from '@/context/AppUIContext';
import { FLAGSHIP_BUILDS } from '@/data/builds';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
type DrawerVisualTab = 'architecture' | 'preview';

export function BuildDossierDrawer() {
  const { selectedBuildId, selectBuild } = useAppUI();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const probedIdsRef = useRef<Set<string>>(new Set());
  const [activeVisualTab, setActiveVisualTab] = useState<DrawerVisualTab>('architecture');
  const [availablePreviews, setAvailablePreviews] = useState<Record<string, boolean>>({});

  const activeIndex = useMemo(
    () => FLAGSHIP_BUILDS.findIndex((b) => b.id === selectedBuildId),
    [selectedBuildId],
  );
  const activeBuild = activeIndex >= 0 ? FLAGSHIP_BUILDS[activeIndex] : null;

  useBodyScrollLock(Boolean(activeBuild));

  useEffect(() => {
    if (!activeBuild) return undefined;
    const cachedExists = availablePreviews[activeBuild.id] === true;
    setActiveVisualTab(cachedExists ? 'preview' : 'architecture');
    scrollContainerRef.current?.scrollTo({ top: 0 });
    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    let cancelled = false;
    const previewUrl = activeBuild.previewImage;
    if (previewUrl && !probedIdsRef.current.has(activeBuild.id)) {
      probedIdsRef.current.add(activeBuild.id);
      void fetch(previewUrl, { method: 'HEAD' })
        .then((res) => {
          const ct = (res.headers.get('content-type') ?? '').toLowerCase();
          const exists = res.ok && ct.startsWith('image/');
          if (!cancelled) {
            setAvailablePreviews((prev) => ({ ...prev, [activeBuild.id]: exists }));
            if (exists) {
              setActiveVisualTab('preview');
            }
          }
        })
        .catch(() => {
          if (!cancelled) {
            setAvailablePreviews((prev) => ({ ...prev, [activeBuild.id]: false }));
          }
        });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBuild]);

  const handleClose = () => selectBuild(null);

  const handleStep = (direction: -1 | 1) => {
    if (activeIndex < 0) return;
    const nextIdx =
      (activeIndex + direction + FLAGSHIP_BUILDS.length) % FLAGSHIP_BUILDS.length;
    const target = FLAGSHIP_BUILDS[nextIdx];
    if (target) {
      selectBuild(target.id);
    }
  };

  return (
    <AnimatePresence>
      {activeBuild ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-drawer-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: TACTICAL_EASE }}
          onClick={handleClose}
          className="fixed inset-0 z-[130] flex justify-end bg-[#050507]/[0.95] md:bg-void/80 md:backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: TACTICAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-dvh w-full max-w-[680px] flex-col border-l border-active bg-surface shadow-[inset_1px_0_0_rgba(255,255,255,0.04)]"
          >
            {/* Sticky Header */}
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-hairline bg-surface px-5 py-3.5 md:px-8">
              <div className="flex min-w-0 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em]">
                <span className="inline-flex items-center gap-1.5 text-text-primary tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {activeBuild.index}
                </span>
                <span className="text-text-muted">/</span>
                <span className="truncate text-text-secondary">{activeBuild.category}</span>
                <span className="hidden text-text-muted sm:inline">·</span>
                <span className="hidden text-text-muted tabular-nums sm:inline">
                  {activeBuild.year}
                </span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                aria-label="Close technical dossier"
                className="hover-hairline-lift inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[4px] border border-hairline bg-elevated px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.975]"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5 text-text-primary" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>

            {/* Scrollable Body */}
            <div
              ref={scrollContainerRef}
              className="flex-1 space-y-8 overflow-y-auto px-5 py-6 md:px-8 md:py-8"
            >
              {/* 1. Overview & Impact Metrics */}
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  <span className="rounded-[2px] border border-hairline bg-void px-2 py-0.5 text-text-secondary">
                    {activeBuild.status}
                  </span>
                  {activeBuild.links.labelNote ? (
                    <span className="rounded-[2px] border border-hairline bg-void px-2 py-0.5 text-text-secondary">
                      {activeBuild.links.labelNote}
                    </span>
                  ) : null}
                </div>

                <h2
                  id="dossier-drawer-title"
                  className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-text-primary"
                >
                  {activeBuild.title}
                </h2>

                <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-text-secondary md:text-[16px]">
                  {activeBuild.tagline}
                </p>

                {/* 3-Column Hairline-Divided Metric Strip */}
                <div className="mt-6 grid grid-cols-1 divide-y divide-hairline rounded-[4px] border border-hairline bg-void sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {activeBuild.metrics.slice(0, 3).map((metric, idx) => (
                    <div key={metric} className="px-4 py-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted tabular-nums">
                        SPEC 0{idx + 1}
                      </div>
                      <div className="mt-1 font-mono text-[11px] font-medium tracking-[0.04em] text-text-primary tabular-nums">
                        {metric}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. System Architecture Diagram / Optional Interface Preview */}
              <section aria-label="System architecture schematic">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary">
                    01 · {activeVisualTab === 'preview' ? 'Interface Preview' : 'Architecture Pipeline'}
                  </h3>

                  {activeBuild.previewImage && availablePreviews[activeBuild.id] === true ? (
                    <div
                      role="tablist"
                      aria-label="Build visual view"
                      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-void p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeVisualTab === 'preview'}
                        onClick={() => setActiveVisualTab('preview')}
                        className={`min-h-[32px] rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors duration-fast active:scale-[0.975] ${
                          activeVisualTab === 'preview'
                            ? 'bg-elevated text-accent'
                            : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        Interface Preview
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeVisualTab === 'architecture'}
                        onClick={() => setActiveVisualTab('architecture')}
                        className={`min-h-[32px] rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors duration-fast active:scale-[0.975] ${
                          activeVisualTab === 'architecture'
                            ? 'bg-elevated text-text-primary'
                            : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        Architecture
                      </button>
                    </div>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                      DATA FLOW
                    </span>
                  )}
                </div>

                {activeVisualTab === 'preview' &&
                activeBuild.previewImage &&
                availablePreviews[activeBuild.id] === true ? (
                  <div className="overflow-hidden rounded-[4px] border border-hairline bg-void p-2">
                    <img
                      src={activeBuild.previewImage}
                      alt={`${activeBuild.title} interface preview`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full rounded-[2px] bg-void object-cover"
                    />
                  </div>
                ) : (
                  <ArchitectureDiagram
                    title={activeBuild.title}
                    nodes={activeBuild.architectureNodes}
                    edges={activeBuild.architectureEdges}
                  />
                )}
              </section>

              {/* 3. Problem Context */}
              <section aria-label="Problem context" className="border-t border-hairline pt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary">
                  02 · Problem Context
                </h3>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.65] text-text-secondary">
                  {activeBuild.problem}
                </p>
              </section>

              {/* 4. Hard Engineering Challenge & Solution */}
              <section
                aria-label="Engineering challenge and solution"
                className="border-t border-hairline pt-6"
              >
                <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary">
                  03 · Engineering Challenge &amp; Solution
                </h3>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.65] text-text-primary">
                  {activeBuild.engineeringChallenge}
                </p>
              </section>

              {/* 5. Technology Stack */}
              <section aria-label="Technology stack" className="border-t border-hairline pt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary">
                  04 · Technology Stack
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeBuild.stack.map((item) => (
                    <TechBadge
                      key={`${activeBuild.id}-${item.label}`}
                      label={item.label}
                      variant="drawer"
                    />
                  ))}
                </div>
              </section>
            </div>

            {/* Sticky Footer Actions */}
            <footer className="shrink-0 border-t border-hairline bg-void/95 px-5 py-3.5 md:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {activeBuild.links.github ? (
                    <a
                      href={activeBuild.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cta-primary-lift btn-chamfer inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-text-primary bg-text-primary px-4 py-2 font-sans text-[13px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.975]"
                    >
                      <TechIcon name="github" colorOverride="#050507" className="h-4 w-4 shrink-0" />
                      <span>{activeBuild.links.githubLabel ?? 'View Source on GitHub'}</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : null}

                  {activeBuild.links.live ? (
                    <a
                      href={activeBuild.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-hairline bg-surface px-4 py-2 font-sans text-[13px] font-medium text-text-primary active:scale-[0.975]"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>

                {/* Previous / Next Build Quick Switcher */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous build"
                    className="hover-hairline-lift inline-flex h-[40px] w-[40px] items-center justify-center gap-1.5 rounded-[4px] border border-hairline bg-surface font-mono text-[11px] uppercase tracking-[0.06em] text-text-secondary active:scale-[0.975] sm:h-auto sm:min-h-[44px] sm:w-auto sm:min-w-[44px] sm:px-3"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span className="hidden sm:inline">Prev</span>
                  </button>
                  <span className="px-1 font-mono text-[11px] text-text-muted tabular-nums">
                    {activeBuild.index}/{String(FLAGSHIP_BUILDS.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next build"
                    className="hover-hairline-lift inline-flex h-[40px] w-[40px] items-center justify-center gap-1.5 rounded-[4px] border border-hairline bg-surface font-mono text-[11px] uppercase tracking-[0.06em] text-text-secondary active:scale-[0.975] sm:h-auto sm:min-h-[44px] sm:w-auto sm:min-w-[44px] sm:px-3"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </footer>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
