import { ArrowUpRight, Copy } from 'lucide-react';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { IndexOverlay } from '@/components/layout/IndexOverlay';
import { Navbar } from '@/components/layout/Navbar';
import { Toast } from '@/components/ui/Toast';
import { AppUIProvider, useAppUI } from '@/context/AppUIContext';
import { NAVIGATION_SECTIONS } from '@/data/navigation';
import { PROFILE } from '@/data/profile';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

function PortfolioShell() {
  useKeyboardShortcuts();
  useActiveSection();

  const { openCommand, openIndex, selectedBuildId } = useAppUI();
  const copyToClipboard = useCopyToClipboard();

  return (
    <div className="relative min-h-dvh bg-void text-text-primary">
      {/* Ultra-subtle noise grain & Swiss vertical rule lines */}
      <div className="tactical-noise-overlay" aria-hidden="true" />
      <div className="swiss-grid-bg pointer-events-none fixed inset-0 z-0 opacity-40" aria-hidden="true" />

      <Navbar />
      <IndexOverlay />
      <CommandPalette />
      <Toast />

      <main className="relative z-base mx-auto max-w-container px-5 md:px-12">
        {NAVIGATION_SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`heading-${section.id}`}
            className="scroll-mt-20 border-b border-hairline py-16 md:py-24"
          >
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
              <div className="md:col-span-4">
                <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                  <span className="tabular-nums text-accent">[{section.index}]</span>
                  <span>{section.telemetryHeader}</span>
                </div>
                <h2
                  id={`heading-${section.id}`}
                  className="mt-3 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-bold leading-none tracking-[-0.035em] text-text-primary"
                >
                  {section.label}
                </h2>
              </div>

              <div className="flex flex-col justify-between gap-6 rounded-[4px] border border-hairline bg-surface p-6 md:col-span-8 md:p-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                    <span>PHASE 1 // ANCHOR SHELL</span>
                    <span>TARGET: #{section.id}</span>
                  </div>
                  <p className="max-w-[60ch] text-[16px] leading-[1.6] text-text-secondary">
                    {section.summary}
                  </p>
                  {section.id === 'builds' && selectedBuildId ? (
                    <div className="inline-flex items-center gap-2 rounded-[2px] border border-active bg-elevated px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-text-primary">
                      <span className="h-1.5 w-1.5 bg-accent" aria-hidden="true" />
                      <span>ACTIVE BUILD FOCUS: {selectedBuildId}</span>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
                  {section.id === 'overview' ? (
                    <>
                      <button
                        type="button"
                        onClick={openCommand}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-accent px-4 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-void transition-opacity duration-fast hover:opacity-90"
                      >
                        <span>OPEN COMMAND PALETTE (⌘K)</span>
                      </button>
                      <button
                        type="button"
                        onClick={openIndex}
                        className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-hairline bg-elevated px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-text-primary"
                      >
                        <span>OPEN INDEX OVERLAY</span>
                      </button>
                    </>
                  ) : null}

                  {section.id === 'contact' ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void copyToClipboard(
                            PROFILE.email,
                            `COPIED TO CLIPBOARD // ${PROFILE.email}`,
                          )
                        }
                        className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-hairline bg-elevated px-4 font-mono text-[11px] uppercase tracking-[0.06em] text-text-primary"
                      >
                        <Copy className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
                        <span>{PROFILE.email}</span>
                      </button>
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-hairline bg-void px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary hover:text-text-primary"
                      >
                        <span>GITHUB</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </>
                  ) : null}

                  {section.id !== 'overview' && section.id !== 'contact' ? (
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                      SCHEDULED FOR NEXT BUILD PHASE
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppUIProvider>
      <PortfolioShell />
    </AppUIProvider>
  );
}
