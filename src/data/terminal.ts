import { FLAGSHIP_BUILDS } from './builds';
import { CREDENTIALS_LEDGER } from './credentials';
import { SECURITY_LOGS } from './logs';
import { PROFILE } from './profile';
import type { TerminalCommandResult, TerminalCommandSpec } from './types';

const BUILD_SLUG_ALIASES: Record<string, string> = {
  'ai-sentinel': 'ai-sentinel',
  sentinel: 'ai-sentinel',
  '01': 'ai-sentinel',
  uas: 'uas',
  'audio-separator': 'uas',
  '02': 'uas',
  'sih-2026-systems': 'sih-2026-systems',
  sih: 'sih-2026-systems',
  netraai: 'sih-2026-systems',
  ibvap: 'sih-2026-systems',
  '03': 'sih-2026-systems',
  'webgl2-ascii-engine': 'webgl2-ascii-engine',
  webgl2: 'webgl2-ascii-engine',
  ascii: 'webgl2-ascii-engine',
  '04': 'webgl2-ascii-engine',
};

function formatWhoami(): TerminalCommandResult {
  return {
    lines: [
      { text: `${PROFILE.name} — ${PROFILE.role}`, tone: 'primary' },
      {
        text: `EDUCATION : B.Tech Cyber Security · IPS Academy, Indore`,
        tone: 'secondary',
        kvRow: { key: 'EDUCATION', value: 'B.Tech Cyber Security · IPS Academy, Indore' },
      },
      {
        text: `LOCATION  : ${PROFILE.location}`,
        tone: 'secondary',
        kvRow: { key: 'LOCATION', value: PROFILE.location },
      },
      {
        text: `STATUS    : ${PROFILE.availabilityStatus}`,
        tone: 'live',
        kvRow: { key: 'STATUS', value: PROFILE.availabilityStatus },
      },
      {
        text: `EMAIL     : ${PROFILE.email}`,
        tone: 'secondary',
        kvRow: { key: 'EMAIL', value: PROFILE.email },
      },
      {
        text: `GITHUB    : ${PROFILE.githubUrl}`,
        tone: 'secondary',
        kvRow: { key: 'GITHUB', value: PROFILE.githubUrl },
      },
      { text: 'FOCUS     :', tone: 'muted' },
      ...PROFILE.focusAreas.map((area) => ({
        text: `  - ${area}`,
        tone: 'secondary' as const,
      })),
    ],
  };
}

function formatBuilds(): TerminalCommandResult {
  return {
    lines: [
      { text: `SHIPPED & ACTIVE BUILDS (${FLAGSHIP_BUILDS.length}) — click [OPEN ↗] or run 'open <slug>'`, tone: 'primary' },
      ...FLAGSHIP_BUILDS.map((build) => ({
        text: `${build.index}  ${build.id}  ${build.title}`,
        tone: 'secondary' as const,
        actionBuildId: build.id,
        structuredRow: {
          index: build.index,
          slug: build.id,
          title: build.title,
        },
      })),
    ],
  };
}

function formatStack(): TerminalCommandResult {
  const collectUnique = (targets: readonly string[]): string[] => {
    const seen = new Set<string>();
    for (const build of FLAGSHIP_BUILDS) {
      for (const item of build.stack) {
        if (targets.includes(item.label)) {
          seen.add(item.label);
        }
      }
    }
    return Array.from(seen);
  };

  const systemsLangs = [
    ...collectUnique(['Rust', 'Tauri', 'TypeScript', 'Python', 'Flask', 'FastAPI']),
    'C',
    'C++',
  ];
  const aiCv = collectUnique(['YOLOv11', 'MediaPipe', 'Python']);
  const webGraphics = collectUnique(['WebGL2', 'GLSL', 'React', 'Tailwind CSS', 'Vite', 'HTML5', 'CSS3', 'JavaScript']);
  const securityCloud = [
    'Phishing & Payload Triage',
    'CTF Forensics',
    'Red Hat Linux (RH104)',
    'AWS Cloud Foundations',
    'GCP Gen AI',
  ];

  return {
    lines: [
      { text: 'TECHNICAL STACK', tone: 'primary' },
      {
        text: `Systems & Languages :: ${systemsLangs.join(' · ')}`,
        tone: 'secondary',
        kvRow: { key: 'SYSTEMS & LANGS', value: systemsLangs.join(' · ') },
      },
      {
        text: `AI / Computer Vision :: ${aiCv.join(' · ')} · BoT-SORT · EasyOCR`,
        tone: 'secondary',
        kvRow: {
          key: 'AI / VISION',
          value: `${aiCv.join(' · ')} · BoT-SORT · EasyOCR`,
        },
      },
      {
        text: `Web & Graphics :: ${webGraphics.join(' · ')}`,
        tone: 'secondary',
        kvRow: { key: 'WEB & GRAPHICS', value: webGraphics.join(' · ') },
      },
      {
        text: `Security & Cloud :: ${securityCloud.join(' · ')}`,
        tone: 'secondary',
        kvRow: { key: 'SECURITY & CLOUD', value: securityCloud.join(' · ') },
      },
    ],
  };
}

function formatCtfLog(): TerminalCommandResult {
  const securityItems = SECURITY_LOGS.filter(
    (entry) =>
      entry.isCtfRelevant ||
      entry.category === 'SECURITY' ||
      entry.category === 'HACKATHON' ||
      entry.category === 'INCUBATION',
  );
  return {
    lines: [
      { text: `SECURITY & HACKATHON LOG (${securityItems.length} RECORDS)`, tone: 'primary' },
      ...securityItems.map((entry) => ({
        text: `  ${entry.dateLabel.padEnd(11, ' ')} ${entry.title} — ${entry.organization}`,
        tone: 'secondary' as const,
      })),
    ],
  };
}

function formatCerts(): TerminalCommandResult {
  return {
    lines: [
      { text: `VERIFIED CREDENTIALS (${CREDENTIALS_LEDGER.length}) — click [VERIFY] to inspect`, tone: 'primary' },
      ...CREDENTIALS_LEDGER.map((cert) => ({
        text: `  ${cert.date.padEnd(8, ' ')} ${cert.title} — ${cert.issuer}`,
        tone: 'secondary' as const,
        actionCredentialId: cert.id,
      })),
    ],
  };
}

function formatOpenBuild(arg?: string): TerminalCommandResult {
  const slug = arg?.trim().toLowerCase() ?? '';
  if (!slug) {
    return {
      lines: [
        { text: 'Usage: open <slug> (e.g. open ai-sentinel, open uas)', tone: 'muted' },
        {
          text: `Available slugs: ${FLAGSHIP_BUILDS.map((b) => b.id).join(', ')}`,
          tone: 'secondary',
        },
      ],
    };
  }

  const resolvedId = BUILD_SLUG_ALIASES[slug];
  const target = FLAGSHIP_BUILDS.find((b) => b.id === (resolvedId ?? slug));
  if (!target) {
    return {
      lines: [
        { text: `build not found: ${slug}.`, tone: 'muted' },
        {
          text: `Available slugs: ${FLAGSHIP_BUILDS.map((b) => b.id).join(', ')}`,
          tone: 'secondary',
        },
      ],
    };
  }

  return {
    openBuildId: target.id,
    lines: [
      {
        text: `Opening technical dossier: ${target.title}`,
        tone: 'accent',
        actionBuildId: target.id,
      },
    ],
  };
}

function formatSecurityControls(): TerminalCommandResult {
  return {
    lines: [
      { text: 'ACTIVE SECURITY POSTURE', tone: 'primary' },
      {
        text: "CSP         : script-src 'self'; object-src 'none'; frame-ancestors 'none'",
        tone: 'accent',
        kvRow: {
          key: 'CSP',
          value: "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'",
        },
      },
      {
        text: 'HSTS        : max-age=63072000; includeSubDomains; preload',
        tone: 'secondary',
        kvRow: { key: 'HSTS', value: 'max-age=63072000; includeSubDomains; preload' },
      },
      {
        text: 'ISOLATION   : XFO DENY · CORP same-origin · COOP same-origin · nosniff',
        tone: 'secondary',
        kvRow: {
          key: 'ISOLATION',
          value: 'X-Frame-Options DENY · COOP/CORP same-origin · nosniff',
        },
      },
      {
        text: 'CLI DEFENSE : React text-node encoding · maxLength=80 · probe guard active',
        tone: 'live',
        kvRow: {
          key: 'CLI DEFENSE',
          value: 'React text-node encoding · maxLength=80 · probe guard active',
        },
      },
      {
        text: 'DISCLOSURE  : RFC 9116 /.well-known/security.txt · zero third-party trackers',
        tone: 'secondary',
        kvRow: {
          key: 'DISCLOSURE',
          value: 'RFC 9116 /.well-known/security.txt · zero third-party trackers',
        },
      },
    ],
  };
}

const PROBE_PATTERN =
  /<script|onerror\s*=|onload\s*=|javascript:|<img|<svg|'\s*or\s*1\s*=\s*1|"\s*or\s*1\s*=\s*1|union\s+select/i;

export const TERMINAL_COMMANDS: readonly TerminalCommandSpec[] = [
  {
    command: 'help',
    aliases: ['?'],
    description: 'Show all supported CLI commands',
    usage: 'help',
    execute: () => ({
      lines: [
        { text: 'AVAILABLE COMMANDS', tone: 'primary' },
        ...TERMINAL_COMMANDS.map((cmd) => ({
          text: `  ${cmd.command.padEnd(14, ' ')} ${cmd.description}`,
          tone: 'secondary' as const,
        })),
      ],
    }),
  },
  {
    command: 'whoami',
    description: 'Display engineer identity, university, and focus areas',
    usage: 'whoami',
    execute: formatWhoami,
  },
  {
    command: 'ls builds',
    aliases: ['builds', 'ls'],
    description: 'List the 4 shipped systems with direct dossier links',
    usage: 'ls builds',
    execute: formatBuilds,
  },
  {
    command: 'open <slug>',
    description: 'Open build dossier (ai-sentinel, uas, sih-2026-systems, webgl2-ascii-engine)',
    usage: 'open <slug>',
    execute: formatOpenBuild,
  },
  {
    command: 'cat stack',
    aliases: ['stack'],
    description: 'Print grouped stack across Systems, AI/CV, Web & Security',
    usage: 'cat stack',
    execute: formatStack,
  },
  {
    command: 'ctf --log',
    aliases: ['ctf', 'log'],
    description: 'List hackathons, CTFs, and security milestones',
    usage: 'ctf --log',
    execute: formatCtfLog,
  },
  {
    command: 'cat certs',
    aliases: ['certs'],
    description: 'List the 3 verified credentials with lightbox triggers',
    usage: 'cat certs',
    execute: formatCerts,
  },
  {
    command: 'security',
    aliases: ['sec'],
    description: 'Inspect CSP, HSTS, CLI encoding, and RFC 9116 posture',
    usage: 'security',
    execute: formatSecurityControls,
  },
  {
    command: 'resume',
    description: 'Check availability and download Om_Pandey_Resume.pdf',
    usage: 'resume',
    execute: () => ({
      sideEffect: 'download-resume',
      lines: [{ text: 'Checking resume availability...', tone: 'muted' }],
    }),
  },
  {
    command: 'clear',
    description: 'Clear terminal output viewport',
    usage: 'clear',
    execute: () => ({
      sideEffect: 'clear',
      lines: [],
    }),
  },
];

export const TERMINAL_AUTOCOMPLETE_CANDIDATES: readonly string[] = [
  'help',
  'whoami',
  'ls builds',
  'open ai-sentinel',
  'open uas',
  'open sih-2026-systems',
  'open webgl2-ascii-engine',
  'cat stack',
  'ctf --log',
  'cat certs',
  'security',
  'resume',
  'clear',
];

export function executeTerminalInput(rawInput: string): TerminalCommandResult | null {
  const trimmed = rawInput.slice(0, 80).trim();
  if (!trimmed) return null;

  if (PROBE_PATTERN.test(trimmed)) {
    return {
      lines: [
        {
          text: "[sec-guard] Probe neutralized — strict React output encoding & CSP (script-src 'self') active.",
          tone: 'accent',
        },
      ],
    };
  }

  const lower = trimmed.toLowerCase();

  if (lower === 'open' || lower.startsWith('open ')) {
    const arg = trimmed.slice(4).trim();
    return formatOpenBuild(arg);
  }

  const matched = TERMINAL_COMMANDS.find(
    (spec) =>
      spec.command.toLowerCase() === lower ||
      spec.aliases?.some((alias) => alias.toLowerCase() === lower),
  );

  if (matched) {
    return matched.execute();
  }

  return {
    lines: [
      {
        text: `command not found: ${trimmed}. Type 'help' for available commands.`,
        tone: 'muted',
      },
    ],
  };
}
