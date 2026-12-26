import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { FLAGSHIP_BUILDS } from '@/data/builds';
import { CREDENTIALS_LEDGER } from '@/data/credentials';
import { PROFILE } from '@/data/profile';
import {
  executeTerminalInput,
  TERMINAL_AUTOCOMPLETE_CANDIDATES,
} from '@/data/terminal';
import type { TerminalLineTone, TerminalOutputLine } from '@/data/types';
import { isResumePdfAvailable, triggerResumeDownload } from '@/utils/resume';

interface TerminalEntry {
  id: number;
  command?: string;
  lines: readonly TerminalOutputLine[];
}

const INITIAL_BOOT_ENTRIES: readonly TerminalEntry[] = [
  {
    id: 0,
    lines: [
      {
        text: `${PROFILE.name} — Cyber Security & Systems Engineering (Indore, IN)`,
        tone: 'primary',
      },
      {
        text: `${FLAGSHIP_BUILDS.length} shipped builds · ${CREDENTIALS_LEDGER.length} verified credentials · type 'help' or click a command below.`,
        tone: 'secondary',
      },
      { text: 'Ready for input.', tone: 'muted' },
    ],
  },
];

const QUICK_CHIPS: readonly string[] = [
  'whoami',
  'ls builds',
  'cat stack',
  'ctf --log',
  'cat certs',
  'security',
  'resume',
  'clear',
];

const MAX_HISTORY_ENTRIES = 60;
const TACTICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function toneClass(tone?: TerminalLineTone): string {
  switch (tone) {
    case 'primary':
      return 'text-text-primary';
    case 'accent':
      return 'text-accent';
    case 'live':
      return 'text-status-live';
    case 'muted':
      return 'text-text-muted';
    default:
      return 'text-text-secondary';
  }
}

export function TerminalSection() {
  const { selectBuild, selectCredential, showToast, terminalFocusRequestId } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [entries, setEntries] = useState<readonly TerminalEntry[]>(INITIAL_BOOT_ENTRIES);
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<readonly string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [entries]);

  useEffect(() => {
    if (terminalFocusRequestId > 0) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 160);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [terminalFocusRequestId]);

  const handleResumeCheck = useCallback(
    async (entryId: number) => {
      const available = await isResumePdfAvailable();
      if (available) {
        triggerResumeDownload();
        showToast('Downloading Om_Pandey_Resume.pdf');
        setEntries((prev) =>
          prev.map((entry) =>
            entry.id === entryId
              ? {
                  ...entry,
                  lines: [
                    { text: `Downloading Om_Pandey_Resume.pdf`, tone: 'accent' },
                    {
                      text: 'If download is blocked in an in-app browser, use the Resume link below.',
                      tone: 'muted',
                    },
                  ],
                }
              : entry,
          ),
        );
      } else {
        setEntries((prev) =>
          prev.map((entry) =>
            entry.id === entryId
              ? {
                  ...entry,
                  lines: [
                    {
                      text: `Resume PDF sync pending — direct copy available via ${PROFILE.email}`,
                      tone: 'muted',
                    },
                  ],
                }
              : entry,
          ),
        );
      }
    },
    [showToast],
  );

  const runCommand = useCallback(
    (rawCommand: string) => {
      const trimmed = rawCommand.slice(0, 80).trim();
      if (!trimmed) return;

      const result = executeTerminalInput(trimmed);
      setCommandHistory((prev) => [...prev.slice(-39), trimmed]);
      setHistoryCursor(-1);
      setInputValue('');

      if (!result) return;

      if (result.sideEffect === 'clear') {
        setEntries([]);
        return;
      }

      if (result.openBuildId) {
        selectBuild(result.openBuildId);
      }

      const id = nextIdRef.current++;
      setEntries((prev) => [
        ...prev.slice(-(MAX_HISTORY_ENTRIES - 1)),
        { id, command: trimmed, lines: result.lines },
      ]);

      if (result.sideEffect === 'download-resume') {
        void handleResumeCheck(id);
      }
    },
    [handleResumeCheck, selectBuild],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(inputValue);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      if (commandHistory.length === 0) return;
      event.preventDefault();
      const nextCursor =
        historyCursor === -1 ? commandHistory.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextCursor);
      setInputValue(commandHistory[nextCursor] ?? '');
      return;
    }

    if (event.key === 'ArrowDown') {
      if (historyCursor === -1) return;
      event.preventDefault();
      if (historyCursor >= commandHistory.length - 1) {
        setHistoryCursor(-1);
        setInputValue('');
      } else {
        const nextCursor = historyCursor + 1;
        setHistoryCursor(nextCursor);
        setInputValue(commandHistory[nextCursor] ?? '');
      }
      return;
    }

    if (event.key === 'Tab') {
      const query = inputValue.trim().toLowerCase();
      if (!query) return;
      const matches = TERMINAL_AUTOCOMPLETE_CANDIDATES.filter((cand) =>
        cand.toLowerCase().startsWith(query),
      );
      if (matches.length > 0) {
        event.preventDefault();
        setInputValue(matches[0] ?? inputValue);
      }
    }
  };

  const handleViewportMouseUp = () => {
    const selection = window.getSelection()?.toString();
    if (!selection) {
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <section
      id="terminal"
      aria-labelledby="terminal-heading"
      className="scroll-mt-28 border-b border-hairline bg-void py-20 md:py-28"
    >
      <div className="mx-auto max-w-container px-5 md:px-12">
        {/* Section Header */}
        <div className="border-b border-hairline pb-8">
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary">
            TERMINAL
          </p>
          <h2
            id="terminal-heading"
            className="mt-3 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.0] tracking-[-0.035em] text-text-primary"
          >
            System Terminal
          </h2>
          <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-text-secondary">
            Query builds, security track record, stack, or credentials directly from the keyboard.
          </p>
        </div>

        {/* Terminal Window */}
        <div className="relative mt-8 overflow-hidden rounded-[4px] border border-hairline bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">

          {/* Minimal 44px Top Chrome */}
          <div className="flex min-h-[44px] items-center justify-between border-b border-hairline px-4 py-1">
            <div className="flex items-center gap-2 font-mono text-[12px] text-text-secondary">
              <TerminalIcon className="h-3.5 w-3.5 text-text-muted" strokeWidth={1.5} aria-hidden="true" />
              <span>om@indore ~ $</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEntries([])}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-hairline bg-elevated px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-text-secondary transition-all duration-fast hover:border-border-active hover:text-text-primary active:scale-[0.975]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                <span>CLEAR</span>
              </button>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted sm:inline">
                INTERACTIVE
              </span>
            </div>
          </div>

          {/* Output Viewport — natural flow on mobile, scrollable pane on md+ */}
          <div
            ref={viewportRef}
            onMouseUp={handleViewportMouseUp}
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            className="min-h-[190px] max-h-none cursor-text overflow-y-visible px-4 py-4 font-mono text-[13px] leading-[1.65] md:min-h-[240px] md:max-h-[400px] md:overflow-y-auto md:px-6 md:py-5 md:text-[14px]"
          >
            <div className="space-y-4">
              {entries.map((entry) => {
                const animateStream = !prefersReducedMotion && entry.id > 0;
                return (
                  <div key={entry.id} className="space-y-1.5">
                    {entry.command ? (
                      <motion.div
                        initial={animateStream ? { opacity: 0, x: -6 } : false}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.14, ease: TACTICAL_EASE }}
                        className="flex flex-wrap items-baseline gap-x-2"
                      >
                        <span className="text-text-muted">om@indore</span>
                        <span className="text-accent">~</span>
                        <span className="text-text-secondary">$</span>
                        <span className="text-text-primary">{entry.command}</span>
                      </motion.div>
                    ) : null}

                    {entry.lines.map((line, lineIdx) => {
                      const lineDelay = animateStream ? Math.min((lineIdx + 1) * 0.024, 0.22) : 0;

                      if (line.structuredRow && line.actionBuildId) {
                        const row = line.structuredRow;
                        const buildId = line.actionBuildId;
                        return (
                          <motion.div
                            key={`${entry.id}-${lineIdx}`}
                            initial={animateStream ? { opacity: 0, x: -6 } : false}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.16, delay: lineDelay, ease: TACTICAL_EASE }}
                            className="grid w-full grid-cols-[26px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-0.5 sm:grid-cols-[28px_175px_minmax(0,1fr)_auto]"
                          >
                            <span className="font-mono text-[12px] text-text-muted tabular-nums">
                              {row.index}
                            </span>
                            <span className="hidden truncate font-mono text-[12px] text-text-secondary sm:block">
                              {row.slug}
                            </span>
                            <span className="min-w-0 truncate font-mono text-[13px] text-text-primary md:text-[14px]">
                              {row.title}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectBuild(buildId);
                              }}
                              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full border border-hairline bg-elevated px-3 font-mono text-[10px] uppercase tracking-[0.06em] text-accent transition-all duration-fast hover:border-border-active hover:bg-void active:scale-[0.975] md:min-h-[30px]"
                            >
                              <span>OPEN</span>
                              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          </motion.div>
                        );
                      }

                      if (line.kvRow) {
                        return (
                          <motion.div
                            key={`${entry.id}-${lineIdx}`}
                            initial={animateStream ? { opacity: 0, x: -6 } : false}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.16, delay: lineDelay, ease: TACTICAL_EASE }}
                            className="flex flex-col gap-0.5 py-0.5 sm:flex-row sm:items-baseline sm:gap-3"
                          >
                            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted sm:w-[152px]">
                              {line.kvRow.key}
                            </span>
                            <span
                              className={`min-w-0 break-words font-mono text-[13px] leading-[1.6] md:text-[14px] ${toneClass(line.tone)}`}
                            >
                              {line.kvRow.value}
                            </span>
                          </motion.div>
                        );
                      }

                      return (
                        <motion.div
                          key={`${entry.id}-${lineIdx}`}
                          initial={animateStream ? { opacity: 0, x: -6 } : false}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.16, delay: lineDelay, ease: TACTICAL_EASE }}
                          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"
                        >
                          <pre
                            className={`m-0 whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.65] md:text-[14px] ${toneClass(line.tone)}`}
                          >
                            {line.text}
                          </pre>

                          {line.actionBuildId ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectBuild(line.actionBuildId ?? null);
                              }}
                              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full border border-hairline bg-elevated px-3 font-mono text-[10px] uppercase tracking-[0.06em] text-accent transition-all duration-fast hover:border-border-active hover:bg-void active:scale-[0.975] md:min-h-[30px]"
                            >
                              <span>OPEN</span>
                              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          ) : null}

                          {line.actionCredentialId ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectCredential(line.actionCredentialId ?? null);
                              }}
                              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full border border-hairline bg-elevated px-3 font-mono text-[10px] uppercase tracking-[0.06em] text-accent transition-all duration-fast hover:border-border-active hover:bg-void active:scale-[0.975] md:min-h-[30px]"
                            >
                              <span>VERIFY</span>
                              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          ) : null}
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Input Row with Rectangular Block Cursor */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2.5 border-t border-hairline bg-void/60 px-4 py-2.5 font-mono md:px-6"
          >
            <label
              htmlFor="cli-command-input"
              className="flex shrink-0 items-center gap-1.5 text-[13px] md:text-[14px]"
            >
              <span className="hidden text-text-muted sm:inline">om@indore</span>
              <span className="text-accent">~</span>
              <span className="text-text-secondary">$</span>
              {!prefersReducedMotion ? (
                <span
                  aria-hidden="true"
                  className="terminal-block-cursor ml-0.5 inline-block h-[14px] w-[6px] shrink-0 bg-accent"
                />
              ) : null}
            </label>

            <input
              id="cli-command-input"
              ref={inputRef}
              type="text"
              maxLength={80}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type command..."
              aria-label="System terminal command input"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-[44px] min-w-0 w-full bg-transparent font-mono text-[16px] text-text-primary placeholder:text-text-muted focus:outline-none md:min-h-[36px] md:text-[14px]"
            />

            <button
              type="submit"
              className="hover-hairline-lift inline-flex min-h-[44px] shrink-0 items-center rounded-[2px] border border-hairline bg-elevated px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary active:scale-[0.975] md:min-h-[32px]"
            >
              RUN
            </button>
          </form>
        </div>

        {/* Quick-Run Command Chips — 1 scrollable row on mobile, wrapping on md+ */}
        <div
          aria-label="Quick terminal commands"
          className="no-scrollbar -mx-1 mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
        >
          {QUICK_CHIPS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                runCommand(cmd);
                inputRef.current?.focus({ preventScroll: true });
              }}
              className="hover-hairline-lift inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-hairline bg-surface px-3.5 font-mono text-[12px] text-text-secondary active:scale-95 md:min-h-[44px]"
            >
              <span className="text-accent" aria-hidden="true">
                $
              </span>
              <span>{cmd}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
