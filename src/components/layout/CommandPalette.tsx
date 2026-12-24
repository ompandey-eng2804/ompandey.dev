import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Compass,
  Copy,
  FileText,
  FolderGit2,
  Layers,
  Mail,
  Search,
  Shield,
  Terminal,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { FLAGSHIP_BUILDS } from '@/data/builds';
import { NAVIGATION_SECTIONS } from '@/data/navigation';
import { PROFILE } from '@/data/profile';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';

interface PaletteItem {
  id: string;
  group: 'NAVIGATION' | 'FLAGSHIP BUILDS' | 'QUICK ACTIONS';
  label: string;
  hint: string;
  keywords: string;
  icon: 'nav' | 'build' | 'terminal' | 'log' | 'creds' | 'copy' | 'resume' | 'github' | 'mail';
  run: () => void;
}

function PaletteIcon({ kind }: { kind: PaletteItem['icon'] }) {
  const cls = 'h-4 w-4 shrink-0';
  switch (kind) {
    case 'build':
      return <Layers className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'log':
      return <Shield className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'creds':
      return <Award className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'copy':
      return <Copy className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'resume':
      return <FileText className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'github':
      return <FolderGit2 className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'mail':
      return <Mail className={cls} strokeWidth={1.5} aria-hidden="true" />;
    default:
      return <Compass className={cls} strokeWidth={1.5} aria-hidden="true" />;
  }
}

export function CommandPalette() {
  const {
    isCommandOpen,
    closeCommand,
    scrollToSection,
    selectBuild,
    requestTerminalFocus,
    portraitMode,
    setPortraitMode,
    showToast,
  } = useAppUI();
  const copyToClipboard = useCopyToClipboard();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useBodyScrollLock(isCommandOpen);

  useEffect(() => {
    if (isCommandOpen) {
      setQuery('');
      setActiveIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isCommandOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = NAVIGATION_SECTIONS.map((sec) => ({
      id: `nav-${sec.id}`,
      group: 'NAVIGATION',
      label:
        sec.id === 'terminal'
          ? `${sec.index} · Launch Interactive Terminal`
          : `${sec.index} · ${sec.label}`,
      hint: sec.shortcut,
      keywords:
        sec.id === 'terminal'
          ? `${sec.index} ${sec.label} Launch Interactive Terminal cli shell ${sec.summary}`
          : `${sec.index} ${sec.label} ${sec.summary}`,
      icon:
        sec.id === 'terminal'
          ? 'terminal'
          : sec.id === 'log'
            ? 'log'
            : sec.id === 'credentials'
              ? 'creds'
              : sec.id === 'builds'
                ? 'build'
                : sec.id === 'contact'
                  ? 'mail'
                  : 'nav',
      run: () => {
        scrollToSection(sec.id);
        if (sec.id === 'terminal') {
          requestTerminalFocus();
        }
      },
    }));

    const buildItems: PaletteItem[] = FLAGSHIP_BUILDS.map((build, idx) => ({
      id: `build-${build.id}`,
      group: 'FLAGSHIP BUILDS',
      label: `Inspect ${build.title}`,
      hint: `B ${idx + 1}`,
      keywords: `${build.title} ${build.category} ${build.tagline}`,
      icon: 'build',
      run: () => selectBuild(build.id),
    }));

    const actionItems: PaletteItem[] = [
      {
        id: 'action-copy-email',
        group: 'QUICK ACTIONS',
        label: `Copy Email (${PROFILE.email})`,
        hint: 'C E',
        keywords: `copy email contact ${PROFILE.email}`,
        icon: 'copy',
        run: () => {
          void copyToClipboard(PROFILE.email, `Copied ${PROFILE.email}`);
          closeCommand();
        },
      },
      {
        id: 'action-resume',
        group: 'QUICK ACTIONS',
        label: 'Download Resume PDF',
        hint: 'D R',
        keywords: 'resume pdf cv download',
        icon: 'resume',
        run: () => {
          closeCommand();
          void isResumePdfAvailable().then((available) => {
            if (available) {
              triggerResumeDownload();
              showToast('Downloading Om_Pandey_Resume.pdf');
            } else {
              showToast(`Resume PDF sync pending — copy ${PROFILE.email}`);
            }
          });
        },
      },
      {
        id: 'action-toggle-portrait',
        group: 'QUICK ACTIONS',
        label: `Switch Portrait to ${portraitMode === 'ascii' ? 'Photo' : 'ASCII'}`,
        hint: 'T P',
        keywords: 'portrait ascii photo shader toggle webgl2',
        icon: 'nav',
        run: () => {
          setPortraitMode(portraitMode === 'ascii' ? 'photo' : 'ascii');
          closeCommand();
        },
      },
      {
        id: 'action-github',
        group: 'QUICK ACTIONS',
        label: 'Open GitHub Profile',
        hint: 'G H',
        keywords: 'github code source repositories',
        icon: 'github',
        run: () => {
          window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
          closeCommand();
        },
      },
    ];

    return [...navItems, ...buildItems, ...actionItems];
  }, [
    scrollToSection,
    selectBuild,
    requestTerminalFocus,
    copyToClipboard,
    closeCommand,
    portraitMode,
    setPortraitMode,
    showToast,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const grouped = useMemo(() => {
    const groups: Array<{ name: PaletteItem['group']; items: PaletteItem[] }> = [];
    for (const groupName of ['NAVIGATION', 'FLAGSHIP BUILDS', 'QUICK ACTIONS'] as const) {
      const items = filteredItems.filter((item) => item.group === groupName);
      if (items.length > 0) {
        groups.push({ name: groupName, items });
      }
    }
    return groups;
  }, [filteredItems]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (filteredItems.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = filteredItems[activeIndex];
      chosen?.run();
    }
  };

  return (
    <AnimatePresence>
      {isCommandOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Global command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={closeCommand}
          className="fixed inset-0 z-[120] flex items-start justify-center bg-void/85 px-4 pt-16 backdrop-blur-sm md:pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            style={{
              backdropFilter: 'blur(18px) saturate(140%)',
              WebkitBackdropFilter: 'blur(18px) saturate(140%)',
            }}
            className="w-full max-w-[600px] overflow-hidden rounded-[8px] border border-white/[0.12] bg-[#0A0A0F]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_64px_rgba(0,0,0,0.65)]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-2">
              <Search className="h-4 w-4 shrink-0 text-text-muted" strokeWidth={1.5} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or jump to..."
                aria-label="Search commands, sections, and builds"
                className="min-h-[44px] w-full bg-transparent text-[16px] text-text-primary placeholder:text-text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={closeCommand}
                aria-label="Close command palette"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-hairline bg-elevated px-2.5 font-mono text-[10px] tracking-[0.08em] text-text-secondary hover:border-active hover:text-text-primary"
              >
                ESC
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[min(64dvh,480px)] overflow-y-auto py-2 pb-3">
              {grouped.length === 0 ? (
                <div className="px-4 py-8 text-center font-mono text-[12px] text-text-muted">
                  No matching commands
                </div>
              ) : (
                grouped.map((group) => (
                  <div key={group.name} className="mb-2 last:mb-0">
                    <div className="px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted">
                      {group.name}
                    </div>
                    {group.items.map((item) => {
                      const flatIndex = filteredItems.findIndex((f) => f.id === item.id);
                      const isActive = flatIndex === activeIndex;
                      const keyTokens = item.hint.split(' ');
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={item.run}
                          className={`relative flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors duration-fast ${
                            isActive ? 'bg-elevated text-text-primary' : 'text-text-secondary hover:bg-elevated/60'
                          }`}
                        >
                          <span
                            className={`absolute bottom-1 left-0 top-1 w-[2px] bg-accent transition-opacity duration-fast ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="flex min-w-0 items-center gap-3">
                            <span className={isActive ? 'text-text-primary' : 'text-text-muted'}>
                              <PaletteIcon kind={item.icon} />
                            </span>
                            <span className="truncate text-[14px] font-medium">{item.label}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1">
                            {keyTokens.map((tok, i) => (
                              <kbd
                                key={`${item.id}-${tok}-${i}`}
                                className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-[2px] border border-hairline bg-void px-1.5 font-mono text-[10px] text-text-muted"
                              >
                                {tok}
                              </kbd>
                            ))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-hairline px-4 py-2.5 font-mono text-[11px] text-text-muted">
              <span>Navigate · Open · Close</span>
              <span className="tabular-nums">{filteredItems.length} commands</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
