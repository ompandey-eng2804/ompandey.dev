import { FLAGSHIP_BUILDS } from './builds';
import { CREDENTIALS_LEDGER } from './credentials';
import { SECURITY_LOGS } from './logs';
import { PROFILE } from './profile';
import type { NavigationSection } from './types';

export const NAVIGATION_SECTIONS: readonly NavigationSection[] = [
  {
    id: 'overview',
    index: '01',
    label: 'Overview',
    shortLabel: 'Overview',
    shortcut: 'G O',
    telemetryHeader: 'System Profile',
    summary: `${PROFILE.name} — ${PROFILE.role}. Offline-first desktop systems, applied computer vision, and custom WebGL2 interfaces.`,
    schematicVariant: 'hero',
    previewItems: [
      { code: 'LOC', label: 'Indore, India', meta: 'Available' },
      { code: 'DEGREE', label: 'B.Tech Cyber Security', meta: 'IPS Academy' },
      { code: 'STACK', label: 'Rust · Python · WebGL2', meta: 'Core' },
      { code: 'EMAIL', label: PROFILE.email, meta: 'Direct' },
    ],
  },
  {
    id: 'builds',
    index: '02',
    label: 'Flagship Builds',
    shortLabel: 'Builds',
    shortcut: 'G B',
    telemetryHeader: `${FLAGSHIP_BUILDS.length} Shipped Systems`,
    summary:
      'Production-focused builds spanning phishing/scam detection, native Rust audio DSP, SIH 2026 computer vision, and GLSL shaders.',
    schematicVariant: 'builds',
    previewItems: FLAGSHIP_BUILDS.map((build) => ({
      code: build.index,
      label: build.title,
      meta: build.stack
        .slice(0, 2)
        .map((s) => s.label)
        .join(' · '),
    })),
  },
  {
    id: 'log',
    index: '03',
    label: 'Security Log',
    shortLabel: 'Log',
    shortcut: 'G L',
    telemetryHeader: `${SECURITY_LOGS.length} Milestones · 2025–2026`,
    summary:
      'Chronological engineering milestones across Smart India Hackathon leadership, IIT Madras NPTEL, cloud foundations, and CTFs.',
    schematicVariant: 'log',
    previewItems: SECURITY_LOGS.slice(0, 4).map((entry) => ({
      code: String(entry.year),
      label: entry.title,
      meta: entry.organization,
    })),
  },
  {
    id: 'credentials',
    index: '04',
    label: 'Certificates',
    shortLabel: 'Certificates',
    shortcut: 'G V',
    telemetryHeader: `${CREDENTIALS_LEDGER.length} Records`,
    summary:
      'Monospace ledger of competitions, technical seminars, and cyber security training with high-resolution certificate inspection.',
    schematicVariant: 'marquee',
    previewItems: CREDENTIALS_LEDGER.map((cert) => ({
      code: cert.date,
      label: cert.title,
      meta: cert.issuer,
    })),
  },
  {
    id: 'terminal',
    index: '05',
    label: 'Terminal',
    shortLabel: 'Terminal',
    shortcut: 'G T',
    telemetryHeader: 'Interactive Shell',
    summary:
      'Client-side command shell backed by the typed portfolio dataset: whoami, ls builds, cat stack, ctf --log, and security.',
    schematicVariant: 'terminal',
    previewItems: [
      { code: '$', label: 'whoami', meta: 'Profile' },
      { code: '$', label: 'ls builds', meta: '4 Systems' },
      { code: '$', label: 'cat stack', meta: 'Capabilities' },
      { code: '$', label: 'security', meta: 'Controls' },
    ],
  },
  {
    id: 'contact',
    index: '06',
    label: 'Contact',
    shortLabel: 'Contact',
    shortcut: 'G C',
    telemetryHeader: 'Direct Channels',
    summary:
      'Open for 2027 Cyber Security & Systems Engineering internships, technical collaborations, and national hackathons.',
    schematicVariant: 'contact',
    previewItems: [
      { code: 'MAIL', label: PROFILE.email, meta: 'Copy' },
      { code: 'CODE', label: 'github.com/ompandey-eng2804', meta: 'GitHub' },
      { code: 'CV', label: 'Om_Pandey_Resume.pdf', meta: 'Download' },
      { code: 'BASE', label: 'Indore, India', meta: 'IST' },
    ],
  },
];
