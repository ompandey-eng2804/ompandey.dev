import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { forwardRef, useRef, useState } from 'react';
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
const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface CalloutSpec {
  id: string;
  label: string;
  accent?: boolean;
  positionClass: string;
  svgAlignClass: string;
  polylinePoints: string;
  dotCx: number;
  dotCy: number;
  tagSlideX: number;
}

const SPOTLIGHT_CALLOUTS: readonly CalloutSpec[] = [
  {
    id: 'ingest',
    label: 'URL + MEDIA INGEST',
    positionClass: 'left-4 top-4 items-start',
    svgAlignClass: 'ml-6 mt-1',
    polylinePoints: '0,0 14,18 42,18',
    dotCx: 42,
    dotCy: 18,
    tagSlideX: -6,
  },
  {
    id: 'classifier',
    label: 'PYTHON ML CLASSIFIER',
    accent: true,
    positionClass: 'right-4 top-4 items-end',
    svgAlignClass: 'mr-6 mt-1',
    polylinePoints: '42,0 28,18 0,18',
    dotCx: 0,
    dotCy: 18,
    tagSlideX: 6,
  },
  {
    id: 'local',
    label: 'LOCAL INFERENCE · ZERO TRACKING',
    positionClass: 'bottom-10 right-4 items-end',
    svgAlignClass: 'mr-6 mb-1 order-first',
    polylinePoints: '42,20 26,2 0,2',
    dotCx: 0,
    dotCy: 2,
    tagSlideX: 6,
  },
];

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
  const [thumbFailed, setThumbFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(build.id)}
      className={`build-card-interactive group relative flex h-full w-full flex-col rounded-[4px] border border-hairline bg-surface p-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] active:scale-[0.975] md:p-7 ${colSpanClass}`}
    >
      <div
        className={
          isShaderCard
            ? 'grid h-full w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-6'
            : 'flex h-full w-full flex-col'
        }
      >
        <div
          className={
            isShaderCard
              ? 'flex h-full flex-col lg:col-span-7'
              : 'flex h-full w-full flex-col'
          }
        >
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
          <h3 className="mt-3.5 font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-text-primary md:mt-5">
            {build.title}
          </h3>
          <p className="mt-2 line-clamp-2 max-w-[58ch] text-[14px] leading-[1.55] text-text-secondary md:mt-2.5 md:line-clamp-none md:text-[15px] md:leading-[1.6]">
            {build.tagline}
          </p>

          {/* Build-specific technical details */}
          {isSentinelCard ? <SentinelPipelineVisual /> : null}

          {isUasCard ? (
            <div className="mt-3.5 space-y-2.5 md:mt-5 md:space-y-3">
              <AudioPipelineVisual />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 lg:gap-2.5">
                <div className="rounded-[2px] border border-white/[0.08] bg-white/[0.02] px-3 py-2 md:px-3.5 md:py-2.5">
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent tabular-nums md:text-[12px]">
                    CORE DSP · RUST CRATES
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-text-secondary md:line-clamp-none md:text-[13px]">
                    Offline audio decoding, chunked FFT separation, and native playback via
                    symphonia, rustfft, dasp, and cpal.
                  </div>
                </div>
                <div className="rounded-[2px] border border-white/[0.08] bg-white/[0.02] px-3 py-2 md:px-3.5 md:py-2.5">
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-primary tabular-nums md:text-[12px]">
                    OFFLINE-FIRST · TAURI IPC
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-text-secondary md:line-clamp-none md:text-[13px]">
                    Lightweight ~10–15 MB native desktop binary running 100% locally with zero
                    cloud uploads or external APIs.
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {isSihCard ? (
            <div className="mt-3.5 space-y-2.5 md:mt-5 md:space-y-3">
              {build.previewImage && !thumbFailed ? (
                <div className="overflow-hidden rounded-[8px] border border-white/[0.10] bg-[#0B0B10]">
                  <img
                    src={build.previewImage}
                    alt="IBVAP — Gate 3 Breach Analytics dashboard preview"
                    loading="lazy"
                    decoding="async"
                    onError={() => setThumbFailed(true)}
                    className="aspect-[16/10] w-full object-cover object-top brightness-[0.94] contrast-[1.03] transition-all duration-300 group-hover:brightness-100"
                  />
                </div>
              ) : null}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 lg:gap-2.5">
                <div className="rounded-[2px] border border-white/[0.08] bg-white/[0.02] px-3 py-2 md:px-3.5 md:py-2.5">
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent tabular-nums md:text-[12px]">
                    SIH26038 · NETRAAI
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-text-secondary md:line-clamp-none md:text-[13px]">
                    Explainable AI Diabetic Retinopathy grading with clinical saliency maps.
                  </div>
                </div>
                <div className="rounded-[2px] border border-white/[0.08] bg-white/[0.02] px-3 py-2 md:px-3.5 md:py-2.5">
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-primary tabular-nums md:text-[12px]">
                    SIH26187 · IBVAP
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-text-secondary md:line-clamp-none md:text-[13px]">
                    Border video analytics fusing YOLOv11 Nano, BoT-SORT tracking, and EasyOCR.
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {isShaderCard ? (
            <div className="mt-4 grid grid-cols-1 divide-y divide-hairline rounded-[2px] border border-hairline bg-void sm:grid-cols-3 sm:divide-x sm:divide-y-0 md:mt-5">
              {build.metrics.map((metric) => (
                <div
                  key={metric}
                  className="px-3 py-2 font-mono text-[11px] uppercase tracking-[0.05em] text-text-secondary tabular-nums"
                >
                  {metric}
                </div>
              ))}
            </div>
          ) : null}

          {/* Bottom stack badges + dossier cue */}
          <div className="mt-auto pt-3.5 md:pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.08] pt-3 md:gap-3 md:pt-4">
              <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                {build.stack.map((item, idx) => (
                  <span
                    key={`${build.id}-${item.label}`}
                    className={idx >= 3 ? 'hidden md:inline-flex' : 'inline-flex'}
                  >
                    <TechBadge label={item.label} />
                  </span>
                ))}
                {build.stack.length > 3 ? (
                  <span className="inline-flex min-h-[28px] items-center rounded-[2px] border border-hairline bg-void px-2 font-mono text-[11px] text-text-muted tabular-nums md:hidden">
                    +{build.stack.length - 3}
                  </span>
                ) : null}
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted transition-colors duration-fast group-hover:text-text-primary md:text-[12px]">
                {build.links.labelNote ? `${build.links.labelNote} · ` : ''}Dossier
              </span>
            </div>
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

export const FlagshipBuildsSection = forwardRef<HTMLElement>(function FlagshipBuildsSection(
  _props,
  forwardedRef,
) {
  const { selectBuild } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeFilter, setActiveFilter] = useState<BuildFilter>('All');
  const spotlightBuild = FLAGSHIP_BUILDS[0];
  const bentoBuilds = FLAGSHIP_BUILDS.slice(1);
  const filteredBuilds = FLAGSHIP_BUILDS.filter((b) => matchesFilter(b.id, activeFilter));

  const [hasSpotlightPreview, setHasSpotlightPreview] = useState(() =>
    Boolean(spotlightBuild?.previewImage),
  );
  const [spotlightStageView, setSpotlightStageView] = useState<'ui' | 'schematic'>('ui');

  const spotlightCardRef = useRef<HTMLElement | null>(null);
  const isStageInView = useInView(spotlightCardRef, { once: true, amount: 0.1 });

  const showSpotlightUi =
    hasSpotlightPreview && spotlightStageView === 'ui' && Boolean(spotlightBuild?.previewImage);

  return (
    <section
      ref={forwardedRef}
      id="builds"
      aria-labelledby="builds-heading"
      className="relative z-20 scroll-mt-28 rounded-t-[20px] border-b border-t border-hairline border-t-white/[0.11] bg-[#09090E] py-20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_-24px_64px_rgba(0,0,0,0.78)] md:rounded-t-[32px] md:py-28"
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

          {/* Clean Category Filter Pills — wraps cleanly on 375px mobile with zero right clipping */}
          <div
            role="tablist"
            aria-label="Filter flagship builds by domain"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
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
                  className={`relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[4px] border px-3 font-mono text-[11px] uppercase tracking-[0.05em] transition-colors duration-fast ease-tactical active:scale-[0.975] sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-[12px] sm:tracking-[0.06em] ${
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
                          : { duration: 0.28, ease: TACTICAL_EASE }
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
            <article
              ref={spotlightCardRef}
              className="group relative grid grid-cols-1 overflow-hidden rounded-[4px] border border-hairline bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] lg:grid-cols-12"
            >
              <CornerBrackets accentOnHover offsetClass="inset-1.5" />

              {/* Mobile (< 768px): Compact Radar / UI Strip + Clean 3-Item Technical Legend */}
              <div className="border-b border-hairline bg-void md:hidden">
                <div
                  className={`relative flex h-[176px] items-center justify-between overflow-hidden ${
                    showSpotlightUi ? 'p-0' : 'px-5'
                  }`}
                >
                  {showSpotlightUi && spotlightBuild.previewImage ? (
                    <>
                      <img
                        src={spotlightBuild.previewImage}
                        alt={`${spotlightBuild.title} interface preview`}
                        loading="lazy"
                        decoding="async"
                        onError={() => setHasSpotlightPreview(false)}
                        className="h-full w-full object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/75 via-transparent to-[#050507]/35"
                      />
                    </>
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

                {/* Clean 3-item 1px-bordered technical legend for narrow viewports */}
                <div
                  aria-label="System callout specifications"
                  className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline"
                >
                  {SPOTLIGHT_CALLOUTS.map((callout) => (
                    <div
                      key={`mob-legend-${callout.id}`}
                      className="flex items-center gap-2.5 px-4 py-2 font-mono text-[11px] tracking-[0.04em] text-text-secondary"
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          callout.accent ? 'bg-accent' : 'bg-[#F4F4F5]/70'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{callout.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Left (~58%) */}
              <div className="flex flex-col justify-between p-4 md:p-9 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.08em] md:gap-3 md:text-[12px]">
                    <span className="inline-flex items-center gap-2 text-text-primary tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                      FEATURED BUILD · {spotlightBuild.year}
                    </span>
                    <span className="text-text-muted">·</span>
                    <span className="text-text-secondary">{spotlightBuild.category}</span>
                  </div>

                  <h3 className="mt-3.5 font-display text-[clamp(1.625rem,3.4vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.03em] text-text-primary md:mt-5">
                    {spotlightBuild.title}
                  </h3>

                  <p className="mt-2.5 line-clamp-2 max-w-[54ch] text-[14px] leading-[1.55] text-text-secondary md:mt-4 md:line-clamp-none md:text-[16px] md:leading-[1.6]">
                    {spotlightBuild.tagline}
                  </p>

                  {/* Authentic official brand tech badges (capped cleanly on mobile) */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 md:mt-6 md:gap-2">
                    {spotlightBuild.stack.map((item, idx) => (
                      <span
                        key={`spotlight-${item.label}`}
                        className={idx >= 3 ? 'hidden md:inline-flex' : 'inline-flex'}
                      >
                        <TechBadge label={item.label} />
                      </span>
                    ))}
                    {spotlightBuild.stack.length > 3 ? (
                      <span className="inline-flex min-h-[28px] items-center rounded-[2px] border border-hairline bg-void px-2 font-mono text-[11px] text-text-muted tabular-nums md:hidden">
                        +{spotlightBuild.stack.length - 3}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Primary & Subtle Actions */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 pt-1 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:pt-2">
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
                      className="hover-hairline-lift inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-hairline bg-void px-4 py-2.5 font-mono text-[12px] uppercase tracking-[0.06em] text-text-secondary active:scale-[0.975] sm:w-auto"
                    >
                      <TechIcon name="github" className="h-3.5 w-3.5 shrink-0" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Right (~42%, >= 768px): Stage + Animated 1px SVG Leader-Line Callouts */}
              <div
                className={`relative hidden min-h-[340px] items-center justify-center overflow-hidden border-t border-hairline bg-void md:flex lg:col-span-5 lg:min-h-[388px] lg:border-l lg:border-t-0 ${
                  showSpotlightUi ? 'p-0' : 'p-6'
                }`}
              >
                {hasSpotlightPreview ? (
                  <div
                    role="group"
                    aria-label="Spotlight stage view"
                    className="absolute left-1/2 top-3.5 z-30 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/[0.12] bg-[#050507]/92 p-1"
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
                  <div className="relative h-full w-full">
                    <img
                      src={spotlightBuild.previewImage}
                      alt={`${spotlightBuild.title} interface preview`}
                      loading="lazy"
                      decoding="async"
                      onError={() => setHasSpotlightPreview(false)}
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/75 via-transparent to-[#050507]/35"
                    />
                  </div>
                ) : (
                  <div className="relative z-10">
                    <RotatingRing ringText="PYTHON ML · PHISHING DETECTION · URL & NLP · 2026 · " />
                  </div>
                )}

                {/* 3 Non-Overlapping 1px Leader-Line Callout Annotations (>= 768px) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 hidden md:block"
                >
                  {SPOTLIGHT_CALLOUTS.map((callout, idx) => {
                    const staggerDelay = idx * 0.12;
                    const strokeColor = callout.accent
                      ? 'rgba(200, 255, 0, 0.72)'
                      : 'rgba(244, 244, 245, 0.35)';

                    return (
                      <div
                        key={callout.id}
                        className={`absolute flex flex-col ${callout.positionClass}`}
                      >
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, x: callout.tagSlideX }
                          }
                          animate={
                            isStageInView || prefersReducedMotion
                              ? { opacity: 1, x: 0 }
                              : { opacity: 0, x: callout.tagSlideX }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : {
                                  duration: 0.32,
                                  delay: staggerDelay + 0.26,
                                  ease: TACTICAL_EASE,
                                }
                          }
                          className="rounded-[3px] border border-white/[0.10] bg-[#050507]/90 px-2.5 py-1 font-mono text-[11px] tracking-wide text-text-primary"
                        >
                          {callout.label}
                        </motion.div>

                        <svg
                          width="44"
                          height="22"
                          viewBox="-2 -2 46 24"
                          fill="none"
                          className={callout.svgAlignClass}
                        >
                          <motion.polyline
                            points={callout.polylinePoints}
                            stroke={strokeColor}
                            strokeWidth="1"
                            fill="none"
                            initial={prefersReducedMotion ? false : { pathLength: 0 }}
                            animate={
                              isStageInView || prefersReducedMotion
                                ? { pathLength: 1 }
                                : { pathLength: 0 }
                            }
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                    duration: 0.65,
                                    delay: staggerDelay,
                                    ease: TACTICAL_EASE,
                                  }
                            }
                          />
                          <motion.circle
                            cx={callout.dotCx}
                            cy={callout.dotCy}
                            r="2.4"
                            fill={callout.accent ? '#C8FF00' : 'rgba(244, 244, 245, 0.7)'}
                            initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
                            animate={
                              isStageInView || prefersReducedMotion
                                ? { scale: 1, opacity: 1 }
                                : { scale: 0, opacity: 0 }
                            }
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                    duration: 0.22,
                                    delay: staggerDelay + 0.34,
                                    ease: TACTICAL_EASE,
                                  }
                            }
                          />
                        </svg>
                      </div>
                    );
                  })}
                </div>

                <div className="pointer-events-none absolute bottom-3.5 left-5 right-5 z-20 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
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
});
