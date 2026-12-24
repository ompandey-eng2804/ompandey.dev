import { Command, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';

export function Navbar() {
  const { isIndexOpen, toggleIndex, openCommand, scrollToSection } = useAppUI();
  const [shortcutLabel, setShortcutLabel] = useState<'⌘K' | 'CTRL K'>('CTRL K');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)) {
      setShortcutLabel('⌘K');
    }
  }, []);

  return (
    <header className="sticky top-0 z-header h-header w-full border-b border-hairline bg-void/90 md:backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-container items-center justify-between px-5 md:px-12">
        {/* Left: Monogram + live telemetry */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            aria-label="Scroll to overview"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] pr-2 text-left transition-colors duration-fast ease-tactical hover:text-text-primary"
          >
            <span className="font-display text-[15px] font-bold tracking-[-0.03em] text-text-primary">
              {PROFILE.monogram}
            </span>
            <span
              className="animate-status-pulse h-2 w-2 rounded-full bg-status-live"
              aria-hidden="true"
            />
          </button>

          <span className="hidden items-center gap-2 border-l border-hairline pl-4 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary md:inline-flex">
            <span>INDORE</span>
            <span className="text-text-muted" aria-hidden="true">
              ·
            </span>
            <span className="text-text-primary">LIVE</span>
          </span>
        </div>

        {/* Right: Command Palette & Index Toggle */}
        <nav aria-label="Primary controls" className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCommand}
            aria-label="Open command palette"
            className="hover-hairline-lift inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[4px] border border-hairline bg-surface px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.98]"
          >
            <Command className="h-3.5 w-3.5 text-text-muted" strokeWidth={1.5} aria-hidden="true" />
            <span className="tabular-nums">{shortcutLabel === '⌘K' ? 'K' : 'CTRL+K'}</span>
          </button>

          <button
            type="button"
            onClick={toggleIndex}
            aria-expanded={isIndexOpen}
            aria-controls="site-index-overlay"
            aria-label={isIndexOpen ? 'Close navigation index' : 'Open navigation index'}
            className="hover-hairline-lift inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] border border-hairline bg-surface px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-primary active:scale-[0.98]"
          >
            {isIndexOpen ? (
              <X className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-3.5 w-3.5 text-text-secondary" strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{isIndexOpen ? 'CLOSE' : 'INDEX'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
