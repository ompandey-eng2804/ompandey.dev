import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AudioPipelineVisual,
  SentinelPipelineVisual,
  ShaderGridVisual,
} from '@/components/ui/BuildCardVisuals';
import { CornerBrackets } from '@/components/ui/CornerBrackets';
import { RotatingRing } from '@/components/ui/RotatingRing';
import { TechBadge } from '@/components/ui/TechBadge';
import { TechIcon } from '@/components/ui/TechIcon';
import { useAppUI } from '@/context/AppUIContext';
import { FLAGSHIP_BUILDS } from '@/data/builds';
import type { FlagshipBuild } from '@/data/types';

type BuildFilter = 'All' | 'Systems' | 'AI / CV' | 'Graphics';

const FILTER_OPTIONS: readonly BuildFilter[] = ['All', 'Systems', 'AI / CV', 'Graphics'];

function matchesFilter(buildId: string, filter: BuildFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Systems') return buildId === 'uas' || buildId === 'ai-sentinel';
  if (filter === 'AI / CV') return buildId === 'ai-sentinel' || buildId === 'sih-2026-systems';
  if (filter === 'Graphics') return buildId === 'webgl2-ascii-engine';
  return true;
}

function BentoCard({
  build,
  colSpanClass,
  onSelect,
}: {
  build: FlagshipBuild;
  colSpanClass: string;
  onSelect: (id: string) => void;
}) {
  const isSentinelCard = build.id === 'ai-sentinel';
  const isShaderCard = build.id === 'webgl2-ascii-engine';
  const isUasCard = build.id === 'uas';
  const isSihCard = build.id === 'sih-2026-systems';

  return (
    <button
      type="button"
      onClick={() => onSelect(build.id)}
      className={`build-card-interactive group relative flex w-full flex-col justify-between rounded-[4px] border border-hairline bg-surface p-6 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] active:scale-[0.975] md:p-7 ${colSpanClass}`}
    >
      <div
        className={
          isShaderCard ? 'grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch' : 'w-full'
        }
      >
        <div className={isShaderCard ? 'flex flex-col justify-between lg:col-span-7' : 'w-full'}>
          {/* Top metadata row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[12px] uppercase tracking-[0.06em]">
              <span className="text-text-primary tabular-nums">{build.index}</span>
              <span className="text-text-muted">·</span>
              <span className="text-text-muted tabular-nums">{build.year}</span>
              <span className="text-text-muted">·</span>
              <span className="text-text-secondary">{build.category}</span>
            </div>

            <ArrowUpRight
              className="build-card-arrow h-4 w-4 shrink-0 text-text-muted transition-all duration-fast ease-tactical"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          {/* Title + Tagline */}
          <h3 className="mt-5 font-display text-[clamp(1.375rem,2.2vw,1.75rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-text-primary">
            {build.title}
          </h3>
          <p className="mt-2.5 max-w-[58ch] text-[15px] leading-[1.6] text-text-secondary">
            {build.tagline}
          </p>

          {/* Build-specific technical details */}
          {isSentinelCard ? <SentinelPipelineVisual /> : null}

          {isUasCard ? <AudioPipelineVisual /> : null}

          {isSihCard ? (
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-[2px] border border-hairline bg-void px-3.5 py-2.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent tabular-nums">
                  SIH26038 · NETRAAI
                </div>
                <div className="mt-1 text-[13px] leading-[1.45] text-text-secondary">
                  Explainable AI Diabetic Retinopathy grading with clinical saliency maps.
                </div>
              </div>
              <div className="rounded-[2px] border border-hairline bg-void px-3.5 py-2.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-primary tabular-nums">
                  SIH26187 · IBVAP
                </div>
                <div className="mt-1 text-[13px] leading-[1.45] text-text-secondary">
                  Border video analytics fusing YOLOv11 Nano, BoT-SORT tracking, and EasyOCR.
                </div>
              </div>
            </div>
          ) : null}

          {isShaderCard ? (
            <div className="mt-5 grid grid-cols-1 divide-y divide-hairline rounded-[2px] border border-hairline bg-void sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {build.metrics.map((metric) => (
                <div
                  key={metric}
                  className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-text-secondary tabular-nums"
                >
                  {metric}
                </div>
              ))}
            </div>
          ) : null}

          {/* Bottom stack badges + dossier cue */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
            <div className="flex flex-wrap gap-2">
              {build.stack.map((item) => (
                <TechBadge key={`${build.id}-${item.label}`} label={item.label} />
              ))}
            </div>
            <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted transition-colors duration-fast group-hover:text-text-primary">
              {build.links.labelNote ? `${build.links.labelNote} · ` : ''}Dossier
            </span>
          </div>
        </div>

        {isShaderCard ? (
          <div className="lg:col-span-5">
            <ShaderGridVisual />
          </div>
        ) : null}
      </div>
    </button>
  );
}

export function FlagshipBuildsSection() {
  const { selectBuild } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeFilter, setActiveFilter] = useState<BuildFilter>('All');
  const [hasSpotlightPreview, setHasSpotlightPreview] = useState(false);
  const [spotlightStageView, setSpotlightStageView] = useState<'ui' | 'schematic'>('ui');

  const spotlightBuild = FLAGSHIP_BUILDS[0];
  const bentoBuilds = FLAGSHIP_BUILDS.slice(1);
  const filteredBuilds = FLAGSHIP_BUILDS.filter((b) => matchesFilter(b.id, activeFilter));

  useEffect(() => {
    const previewUrl = spotlightBuild?.previewImage;
    if (!previewUrl) return undefined;

    let cancelled = false;
    void fetch(previewUrl, { method: 'HEAD' })
      .then((res) => {
        const ct = (res.headers.get('content-type') ?? '').toLowerCase();
        if (!cancelled && res.ok && ct.startsWith('image/')) {
          setHasSpotlightPreview(true);
        }
      })
      .catch(() => {
        // Keep radar schematic silently when screenshot is absent
      });

    return () => {
      cancelled = true;
    };
  }, [spotlightBuild?.previewImage]);

  const showSpotlightUi =
    hasSpotlightPreview && spotlightStageView === 'ui' && Boolean(spotlightBuild?.previewImage);

  return (
    <section
      id="builds"
      aria-labelledby="builds-heading"
      className="scroll-mt-28 border-b border-hairline bg-band py-20 md:py-28"
    >
      <div className="mx-auto max-w-container px-5 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary">
              SELECTED BUILDS
            </p>
            <h2
              id="builds-heading"
              className="mt-3 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.0] tracking-[-0.035em] text-text-primary"
            >
              Flagship Builds
            </h2>
            <p className="mt-3 max-w-[58ch] text-[16px] leading-[1.6] text-text-secondary">
              Offline-first desktop software, applied computer vision, and custom GPU pipelines.
            </p>
          </div>

          {/* Clean Category Filter Pills — single-row horizontal swipe bar on mobile */}
          <div
            role="tablist"
            aria-label="Filter flagship builds by domain"
            className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1"
          >
            {FILTER_OPTIONS.map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filter)}
                  className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] border px-4 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-fast ease-tactical active:scale-[0.975] ${
                    isSelected
                      ? 'border-transparent text-text-primary'
                      : 'border-hairline bg-surface text-text-secondary hover:border-border-active hover:text-text-primary'
                  }`}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="activeFilterPill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[4px] border border-accent bg-elevated"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {isSelected ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    ) : null}
                    <span>{filter}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* All View: Top Spotlight Band + Asymmetric Bento Grid */}
        {activeFilter === 'All' && spotlightBuild ? (
          <div className="mt-8 space-y-5">
            {/* Top Spotlight Band */}
            <article className="group relative grid grid-cols-1 overflow-hidden rounded-[4px] border border-hairline bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] lg:grid-cols-12">
              <CornerBrackets accentOnHover offsetClass="inset-1.5" />

              {/* Mobile Compact Radar / UI Header Strip (150px) */}
              <div className="relative flex h-[150px] items-center justify-between border-b border-hairline bg-void px-5 lg:hidden">
                {showSpotlightUi && spotlightBuild.previewImage ? (
                  <img
                    src={spotlightBuild.previewImage}
                    alt={`${spotlightBuild.title} interface preview`}
                    loading="lazy"
                    decoding="async"
                    className="h-[126px] w-full rounded-[2px] border border-hairline object-cover"
                  />
                ) : (
                  <>
                    <div className="flex flex-col justify-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.06em]">
                      <span className="inline-flex items-center gap-1.5 text-accent tabular-nums">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                        BUILD {spotlightBuild.index}
                      </span>
                      <span className="text-text-primary">URL · NLP · MEDIA</span>
                      <span className="text-text-muted">FLASK BACKEND</span>
                    </div>
                    <RotatingRing
                      compact
                      ringText="PYTHON ML · PHISHING DETECTION · URL & NLP · 2026 · "
                    />
                  </>
                )}
              </div>

              {/* Left (~58%) */}
              <div className="flex flex-col justify-between p-6 md:p-9 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.1em]">
                    <span className="inline-flex items-center gap-2 text-text-primary tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                      FEATURED BUILD · {spotlightBuild.year}
                    </span>
                    <span className="text-text-muted">·</span>
                    <span className="text-text-secondary">{spotlightBuild.category}</span>
                  </div>

                  <h3 className="mt-5 font-display text-[clamp(1.875rem,3.4vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.03em] text-text-primary">
                    {spotlightBuild.title}
                  </h3>

                  <p className="mt-4 max-w-[54ch] text-[16px] leading-[1.6] text-text-secondary">
                    {spotlightBuild.tagline}
                  </p>

                  {/* Authentic official brand tech badges */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {spotlightBuild.stack.map((item) => (
                      <TechBadge key={`spotlight-${item.label}`} label={item.label} />
                    ))}
                  </div>
                </div>

                {/* Primary & Subtle Actions */}
                <div className="mt-8 grid grid-cols-1 gap-3 pt-2 sm:flex sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={() => selectBuild(spotlightBuild.id)}
                    className="cta-primary-lift btn-chamfer inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-[4px] border border-text-primary bg-text-primary px-5 py-2.5 font-sans text-[14px] font-medium text-void transition-all duration-fast ease-tactical hover:bg-text-primary/95 active:scale-[0.975] sm:w-auto"
                  >
                    <span>Inspect Architecture</span>
                    <ArrowRight
                      className="cta-arrow-glide h-4 w-4 transition-transform duration-fast ease-tactical"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>

                  {spotlightBuild.links.github ? (
                    <a
                      href={spotlightBuild.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-hairline-lift inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-hairline bg-void px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.975] sm:w-auto"
                    >
                      <TechIcon name="github" className="h-3.5 w-3.5 shrink-0" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Right (~42%, Desktop): Real Screenshot (when present) or Radar Schematic */}
              <div className="relative hidden min-h-[340px] items-center justify-center border-l border-hairline bg-void p-6 lg:col-span-5 lg:flex">
                {hasSpotlightPreview ? (
                  <div
                    role="group"
                    aria-label="Spotlight stage view"
                    className="absolute right-4 top-4 z-20 inline-flex items-center gap-1 rounded-full border border-hairline bg-surface p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setSpotlightStageView('ui')}
                      aria-pressed={spotlightStageView === 'ui'}
                      className={`min-h-[32px] rounded-full px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-fast ${
                        spotlightStageView === 'ui'
                          ? 'bg-elevated text-accent'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      UI
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpotlightStageView('schematic')}
                      aria-pressed={spotlightStageView === 'schematic'}
                      className={`min-h-[32px] rounded-full px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-fast ${
                        spotlightStageView === 'schematic'
                          ? 'bg-elevated text-text-primary'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      Schematic
                    </button>
                  </div>
                ) : null}

                {showSpotlightUi && spotlightBuild.previewImage ? (
                  <div className="w-full overflow-hidden rounded-[4px] border border-hairline bg-surface p-1.5">
                    <img
                      src={spotlightBuild.previewImage}
                      alt={`${spotlightBuild.title} interface preview`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full rounded-[2px] bg-void object-cover"
                    />
                  </div>
                ) : (
                  <RotatingRing ringText="PYTHON ML · PHISHING DETECTION · URL & NLP · 2026 · " />
                )}

                <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
                  <span>BUILD {spotlightBuild.index}</span>
                  <span>URL · NLP · MEDIA</span>
                </div>
              </div>
            </article>

            {/* Asymmetric Bento Grid (Remaining 3 Builds) */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {bentoBuilds.map((build) => {
                const spanClass =
                  build.id === 'uas'
                    ? 'lg:col-span-7'
                    : build.id === 'sih-2026-systems'
                      ? 'lg:col-span-5'
                      : 'lg:col-span-12';

                return (
                  <BentoCard
                    key={build.id}
                    build={build}
                    colSpanClass={spanClass}
                    onSelect={selectBuild}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          /* Filtered View (Asymmetric 12-Col Grid) */
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {filteredBuilds.map((build, idx) => {
              const spanClass =
                filteredBuilds.length === 1
                  ? 'lg:col-span-12'
                  : idx === 0
                    ? 'lg:col-span-7'
                    : 'lg:col-span-5';

              return (
                <BentoCard
                  key={build.id}
                  build={build}
                  colSpanClass={spanClass}
                  onSelect={selectBuild}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
