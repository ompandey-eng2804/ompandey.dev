import { ArrowDown, ArrowRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { BuildPreviewMedia } from '@/data/types';

interface StudioBezelProps {
  title?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
  aspectClass?: string;
}

function StudioBezel({
  title,
  rightSlot,
  children,
  aspectClass = 'min-h-[214px] sm:min-h-0 sm:aspect-[16/10]',
}: StudioBezelProps) {
  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-[8px] border border-white/[0.10] bg-[#08080D] ${aspectClass}`}
    >
      {/* Top Studio Matte Bezel Bar */}
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/[0.18]" />
            <span className="h-2 w-2 rounded-full bg-white/[0.14]" />
            <span className="h-2 w-2 rounded-full bg-white/[0.10]" />
          </div>
          {title ? (
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
              {title}
            </span>
          ) : null}
        </div>
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      {/* Stage Body */}
      <div className="relative flex flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}

function InlineConnector({ accent = false }: { accent?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 10"
      aria-hidden="true"
      className="hidden h-2.5 w-3.5 shrink-0 sm:block"
    >
      <line
        x1="0"
        y1="5"
        x2="12"
        y2="5"
        stroke={accent ? 'rgba(200,255,0,0.65)' : 'rgba(255,255,255,0.24)'}
        strokeWidth="1.2"
      />
      <polyline
        points="9,2 13,5 9,8"
        fill="none"
        stroke={accent ? '#C8FF00' : 'rgba(244,244,245,0.52)'}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SentinelPipelineStrip({
  className = '',
}: {
  className?: string;
}) {
  const stages = [
    {
      index: '01 INGEST',
      detail: 'URL & Domain · Email/SMS/QR · Image & MP4',
      accent: false,
    },
    {
      index: '02 CORE ENGINE',
      detail: 'Scikit-learn TF-IDF (phishing.pkl) + OpenCV / PIL ELA',
      accent: true,
    },
    {
      index: '03 VERDICT',
      detail: 'Flask app.py · Risk Score & Local Router',
      accent: false,
    },
  ] as const;

  return (
    <div
      className={`rounded-[8px] border border-white/[0.08] bg-[#08080D]/80 p-3.5 ${className}`}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
        <span>ARCHITECTURE PIPELINE · REPO-VERIFIED</span>
        <span className="text-text-secondary">APP.PY · SEQUENCEMATCHER · OPENCV</span>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-stretch md:gap-2.5">
        {stages.map((stage, idx) => (
          <div key={stage.index} className="contents">
            <div
              className={`flex-1 rounded-[4px] border px-3 py-2.5 ${
                stage.accent
                  ? 'border-accent/80 bg-[#14141C]'
                  : 'border-white/[0.10] bg-[#0D0D12]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                {stage.accent ? (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : null}
                <span className={stage.accent ? 'text-accent' : 'text-text-primary'}>
                  {stage.index}
                </span>
              </div>
              <div className="mt-1 font-mono text-[11px] leading-[1.45] text-text-secondary">
                {stage.detail}
              </div>
            </div>

            {idx < stages.length - 1 ? (
              <div
                aria-hidden="true"
                className="flex items-center justify-center text-text-muted md:px-0.5"
              >
                <ArrowDown className="h-3.5 w-3.5 md:hidden" strokeWidth={1.5} />
                <ArrowRight className="hidden h-3.5 w-3.5 md:block" strokeWidth={1.5} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SentinelPreviewStage({
  previewImage = '/projects/ai-sentinel.jpeg',
}: {
  previewImage?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-white/[0.10] bg-[#050507]">
      {!imgFailed && previewImage ? (
        <>
          <img
            src={previewImage}
            alt="AI Sentinel — Threat Detection Console UI"
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/85 via-transparent to-[#050507]/30 shadow-[inset_0_0_24px_rgba(5,5,7,0.65)]"
          />
        </>
      ) : (
        <div className="flex h-full w-full items-center justify-center font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
          AI SENTINEL CONSOLE
        </div>
      )}
    </div>
  );
}

export function SentinelPipelineVisual({
  previewImage = '/projects/ai-sentinel.jpeg',
}: {
  previewImage?: string;
}) {
  return (
    <div className="space-y-3">
      <SentinelPreviewStage previewImage={previewImage} />
      <SentinelPipelineStrip />
    </div>
  );
}

export function AudioPipelineVisual() {
  const stemMeters = [
    { label: 'VOCALS.WAV', width: '78%', note: '120Hz–11kHz FFT', accent: true },
    { label: 'INSTRU.WAV', width: '68%', note: 'DRUMS+BASS+OTHER', accent: false },
    { label: 'CPAL STREAM', width: '62%', note: '16-BIT PCM PLAY', accent: false },
  ] as const;

  return (
    <StudioBezel
      title="UAS-DESKTOP // RUST + TAURI 2"
      rightSlot={
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-text-secondary tabular-nums">
          TAURI IPC · 0 CLOUD
        </span>
      }
    >
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
        {/* Crisp 4-Stage Repo-Grounded Rust DSP Pipeline */}
        <div className="my-auto grid grid-cols-2 gap-1.5 sm:grid-cols-[0.95fr_auto_1.22fr_auto_1.05fr] sm:items-center sm:gap-1.5">
          {/* Decode */}
          <div className="rounded-[3px] border border-white/[0.12] bg-[#0D0D12] px-2.5 py-2">
            <div className="font-mono text-[9px] uppercase tracking-[0.06em] text-text-muted">
              DECODER.RS
            </div>
            <div className="mt-0.5 font-mono text-[10px] font-semibold text-text-primary">
              SYMPHONIA
            </div>
            <div className="mt-0.5 font-mono text-[8.5px] text-text-secondary">
              WAV · MP3 · FLAC
            </div>
          </div>

          <InlineConnector />

          {/* Tauri IPC + Rust DSP Worker */}
          <div className="rounded-[3px] border border-accent/80 bg-[#14141C] px-2.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-mono text-[9.5px] font-semibold text-text-primary">
                SPAWN_BLOCKING
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[8.5px] text-accent">
              stem-splitter-core
            </div>
            <div className="font-mono text-[8.5px] text-text-secondary">
              rustfft · dasp · gate
            </div>
          </div>

          <InlineConnector accent />

          {/* Stem Outputs */}
          <div className="col-span-2 space-y-1 sm:col-span-1">
            <div className="rounded-[3px] border border-white/[0.14] bg-[#0D0D12] px-2.5 py-1.5">
              <div className="font-mono text-[9.5px] font-medium text-text-primary">
                HOUND EXPORT
              </div>
              <div className="font-mono text-[8.5px] text-text-muted">
                VOCALS &amp; INSTRU WAV
              </div>
            </div>
            <div className="rounded-[3px] border border-white/[0.10] bg-[#0D0D12] px-2.5 py-1.5">
              <div className="font-mono text-[9.5px] font-medium text-text-primary">
                CPAL PREVIEW
              </div>
              <div className="font-mono text-[8.5px] text-text-muted">
                PLAYER.RS AUDIO I/O
              </div>
            </div>
          </div>
        </div>

        {/* Compact 3-track crate telemetry strip */}
        <div className="mt-2.5 space-y-1.5 border-t border-white/[0.07] pt-2.5">
          {stemMeters.map((meter) => (
            <div
              key={meter.label}
              className="grid grid-cols-[76px_1fr_92px] items-center gap-2 font-mono text-[9.5px] tracking-[0.04em]"
            >
              <span className="truncate text-text-secondary">{meter.label}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className={`h-full rounded-full ${
                    meter.accent ? 'bg-accent' : 'bg-white/[0.34]'
                  }`}
                  style={{ width: meter.width }}
                />
              </div>
              <span className="truncate text-right text-text-muted tabular-nums">
                {meter.note}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between pt-1 font-mono text-[9.5px] uppercase tracking-[0.05em] text-text-muted tabular-nums">
            <span>SVELTE 5 + TAURI IPC</span>
            <span>OFFLINE RUST ENGINE</span>
          </div>
        </div>
      </div>
    </StudioBezel>
  );
}

const SIH_SWITCHER_LABELS: Record<string, string> = {
  '/projects/ibvap-breach.jpg': 'IBVAP BREACH',
  '/projects/ibvap-command.jpg': 'COMMAND',
  '/projects/netra-ai.jpg': 'NETRAAI',
};

export function SihPreviewStage({
  gallery,
}: {
  gallery: readonly BuildPreviewMedia[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const availableMedia = gallery.filter((item) => !failedSrcs[item.src]);
  const currentMedia =
    availableMedia[Math.min(activeIdx, Math.max(0, availableMedia.length - 1))];

  return (
    <StudioBezel
      aspectClass="aspect-[16/10]"
      rightSlot={
        availableMedia.length > 0 ? (
          <div
            role="tablist"
            aria-label="SIH 2026 screenshot selector"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center rounded-full border border-white/[0.12] bg-[#050507] p-0.5"
          >
            {availableMedia.map((item, idx) => {
              const isCurrent = idx === activeIdx;
              const pillLabel = SIH_SWITCHER_LABELS[item.src] ?? item.shortLabel.toUpperCase();
              return (
                <span key={item.src} className="inline-flex items-center">
                  {idx > 0 ? (
                    <span className="px-0.5 font-mono text-[8.5px] text-white/20" aria-hidden="true">
                      |
                    </span>
                  ) : null}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIdx(idx);
                    }}
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.04em] transition-colors duration-fast sm:px-2 sm:text-[9.5px] ${
                      isCurrent
                        ? 'bg-elevated text-accent'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {pillLabel}
                  </button>
                </span>
              );
            })}
          </div>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-text-secondary">
            IBVAP · NETRAAI
          </span>
        )
      }
    >
      {currentMedia ? (
        <div className="relative h-full w-full flex-1 bg-[#0B0B10]">
          <img
            src={currentMedia.src}
            alt={currentMedia.caption}
            loading="lazy"
            decoding="async"
            onError={() =>
              setFailedSrcs((prev) => ({ ...prev, [currentMedia.src]: true }))
            }
            className={`h-full w-full object-cover object-top transition-all duration-300 group-hover:brightness-100 ${
              currentMedia.tone === 'light' ? 'brightness-[0.94] contrast-[1.03]' : ''
            }`}
          />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
          SIH 2026 PREVIEW
        </div>
      )}
    </StudioBezel>
  );
}

export function ShaderGridVisual() {
  const rampChars = ['.', ':', ';', '~', '=', '+', '*', 'x', '#', '%', '8', '@'];
  const stages = [
    {
      step: '01',
      title: 'OM.PNG CROP LOCK',
      meta: '1.2× ZOOM · ADAPTIVE DPR',
      accent: false,
    },
    {
      step: '02',
      title: '2×2 BOX LUMA + CONTRAST',
      meta: 'BT.709 + LAPLACIAN LIFT',
      accent: false,
    },
    {
      step: '03',
      title: '15-CHAR 2D BUFFER',
      meta: 'JETBRAINS MONO OFFSCREEN',
      accent: true,
    },
    {
      step: '04',
      title: '60FPS RETICLE + SLEEP',
      meta: '1PX LENS · 0% IDLE RAF',
      accent: false,
    },
  ] as const;

  return (
    <StudioBezel
      title="ASCII-ENGINE // NATIVE 2D COMPOSITOR"
      aspectClass="min-h-[220px] sm:min-h-0 lg:aspect-[16/10]"
      rightSlot={
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent tabular-nums">
          0% IDLE RAF
        </span>
      }
    >
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
        <div className="my-auto grid grid-cols-1 gap-3 sm:grid-cols-[0.82fr_1.18fr] sm:items-center">
          {/* Left: 2x2 Sample Matrix + 15-Char Ramp */}
          <div className="rounded-[3px] border border-white/[0.08] bg-[#0D0D12] p-2.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.06em] text-text-muted">
              <span>15-CHAR SUBPIXEL</span>
              <span>118 COLS</span>
            </div>
            <div className="grid grid-cols-6 gap-1 font-mono text-[10px] leading-none">
              {rampChars.map((ch, idx) => {
                const isReticle = idx === 7 || idx === 8;
                return (
                  <div
                    key={`${ch}-${idx}`}
                    className={`flex h-6 items-center justify-center rounded-[2px] border tabular-nums ${
                      isReticle
                        ? 'border-accent/80 bg-accent/15 text-accent'
                        : 'border-white/[0.08] bg-[#08080D] text-text-secondary'
                    }`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
            <div className="mt-2 truncate font-mono text-[8.5px] tracking-[0.04em] text-text-muted">
              RAMP: &quot; .,:;-~=+*x#%8@&quot;
            </div>
          </div>

          {/* Right: 4-Stage Pipeline */}
          <div className="space-y-1.5">
            {stages.map((stage) => (
              <div
                key={stage.step}
                className={`flex items-center justify-between gap-2 rounded-[3px] border px-2.5 py-1.5 ${
                  stage.accent
                    ? 'border-accent/80 bg-[#14141C]'
                    : 'border-white/[0.10] bg-[#0D0D12]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate font-mono text-[9.5px] font-semibold text-text-primary">
                    {stage.step} · {stage.title}
                  </div>
                  <div
                    className={`truncate font-mono text-[8px] ${
                      stage.accent ? 'text-accent' : 'text-text-muted'
                    }`}
                  >
                    {stage.meta}
                  </div>
                </div>
                {stage.accent ? (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-white/[0.07] pt-2 font-mono text-[9.5px] uppercase tracking-[0.05em] text-text-muted tabular-nums">
          <span>CANVAS 2D · NO WEBGL2 BLOAT</span>
          <span>UP TO 2.0× DPR</span>
        </div>
      </div>
    </StudioBezel>
  );
}
