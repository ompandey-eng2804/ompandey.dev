import { FLAGSHIP_BUILDS } from './builds';
import { CREDENTIALS_LEDGER } from './credentials';
import { SECURITY_LOGS } from './logs';
import { PROFILE } from './profile';
import type { TerminalCommandSpec, TerminalOutputLine } from './types';

function formatWhoami(): readonly TerminalOutputLine[] {
  return [
    { text: `${PROFILE.name.toUpperCase()} // ${PROFILE.role}`, tone: 'primary' },
    { text: `LOCATION : ${PROFILE.location}`, tone: 'secondary' },
    { text: `STATUS   : ${PROFILE.availabilityStatus}`, tone: 'live' },
    { text: `EMAIL    : ${PROFILE.email}`, tone: 'secondary' },
    { text: `GITHUB   : ${PROFILE.githubUrl}`, tone: 'secondary' },
    { text: 'FOCUS    :', tone: 'muted' },
    ...PROFILE.focusAreas.map((area) => ({
      text: `  - ${area}`,
      tone: 'secondary' as const,
    })),
  ];
}

function formatBuilds(): readonly TerminalOutputLine[] {
  return [
    { text: `SHIPPED & ACTIVE SYSTEMS (${FLAGSHIP_BUILDS.length})`, tone: 'primary' },
    ...FLAGSHIP_BUILDS.map((build) => ({
      text: `  [${build.index}] ${build.title.padEnd(38, ' ')} ${build.category} (${build.status})`,
      tone: 'secondary' as const,
      actionBuildId: build.id,
    })),
  ];
}

function formatStack(): readonly TerminalOutputLine[] {
  const uniqueByLayer = new Map<string, string[]>();
  for (const build of FLAGSHIP_BUILDS) {
    for (const item of build.stack) {
      const existing = uniqueByLayer.get(item.layer) ?? [];
      if (!existing.includes(item.label)) {
        existing.push(item.label);
        uniqueByLayer.set(item.layer, existing);
      }
    }
  }

  const lines: TerminalOutputLine[] = [{ text: 'SYSTEMS & ENGINEERING STACK', tone: 'primary' }];
  for (const [layer, items] of uniqueByLayer.entries()) {
    lines.push({
      text: `  ${layer.padEnd(10, ' ')} :: ${items.join(' · ')}`,
      tone: 'secondary',
    });
  }
  lines.push({
    text: '  OS / CLOUD :: Red Hat Linux (RH104) · AWS Foundations · GCP Gen AI',
    tone: 'secondary',
  });
  return lines;
}

function formatCtfLog(): readonly TerminalOutputLine[] {
  const securityItems = SECURITY_LOGS.filter(
    (entry) => entry.isCtfRelevant || entry.category === 'SECURITY' || entry.category === 'CTF',
  );
  return [
    { text: `SECURITY & CTF TELEMETRY (${securityItems.length} RECORDS)`, tone: 'primary' },
    ...securityItems.map((entry) => ({
      text: `  [${entry.dateLabel}] ${entry.title} — ${entry.organization}`,
      tone: 'secondary' as const,
    })),
  ];
}

function formatCerts(): readonly TerminalOutputLine[] {
  return [
    { text: `VERIFIED CREDENTIALS LEDGER (${CREDENTIALS_LEDGER.length})`, tone: 'primary' },
    ...CREDENTIALS_LEDGER.map((cert) => ({
      text: `  [${cert.date.padEnd(9, ' ')}] ${cert.title} // ${cert.issuer} (${cert.verificationStatus})`,
      tone: 'secondary' as const,
    })),
  ];
}

export const TERMINAL_COMMANDS: readonly TerminalCommandSpec[] = [
  {
    command: 'whoami',
    description: 'Display engineer identity, location, and focus areas',
    usage: 'whoami',
    execute: formatWhoami,
  },
  {
    command: 'ls builds',
    aliases: ['builds', 'ls'],
    description: 'List the 4 flagship shipped & active engineering systems',
    usage: 'ls builds',
    execute: formatBuilds,
  },
  {
    command: 'cat stack',
    aliases: ['stack'],
    description: 'Print grouped stack across Core, Runtime, AI/DSP, Graphics & Security',
    usage: 'cat stack',
    execute: formatStack,
  },
  {
    command: 'ctf --log',
    aliases: ['ctf', 'log'],
    description: 'Inspect CTF, security coursework, and hackathon records',
    usage: 'ctf --log',
    execute: formatCtfLog,
  },
  {
    command: 'cat certs',
    aliases: ['certs'],
    description: 'List verified credentials from the ledger',
    usage: 'cat certs',
    execute: formatCerts,
  },
  {
    command: 'resume',
    description: 'Trigger download of Om_Pandey_Resume.pdf',
    usage: 'resume',
    sideEffect: 'download-resume',
    execute: () => [
      { text: `DISPATCHING: ${PROFILE.resumePath}`, tone: 'accent' },
      { text: 'If download is blocked in an in-app browser, use the Resume link in Contact.', tone: 'muted' },
    ],
  },
  {
    command: 'help',
    aliases: ['?'],
    description: 'Show all supported CLI commands',
    usage: 'help',
    execute: () => [
      { text: 'AVAILABLE COMMANDS', tone: 'primary' },
      ...TERMINAL_COMMANDS.map((cmd) => ({
        text: `  ${cmd.command.padEnd(12, ' ')} — ${cmd.description}`,
        tone: 'secondary' as const,
      })),
    ],
  },
  {
    command: 'clear',
    description: 'Clear terminal output buffer',
    usage: 'clear',
    sideEffect: 'clear',
    execute: () => [],
  },
];

export function resolveTerminalCommand(rawInput: string): TerminalCommandSpec | undefined {
  const normalized = rawInput.trim().toLowerCase();
  if (!normalized) return undefined;

  return TERMINAL_COMMANDS.find(
    (spec) =>
      spec.command.toLowerCase() === normalized ||
      spec.aliases?.some((alias) => alias.toLowerCase() === normalized),
  );
}
