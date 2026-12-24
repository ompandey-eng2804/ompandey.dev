import { FLAGSHIP_BUILDS } from './builds';
import { CREDENTIALS_LEDGER } from './credentials';
import { SECURITY_LOGS } from './logs';
import { PROFILE } from './profile';
import type { NavigationSection } from './types';

export const NAVIGATION_SECTIONS: readonly NavigationSection[] = [
  {
    id: 'overview',
    index: '01',
    label: 'OVERVIEW',
    shortLabel: 'OVERVIEW',
    shortcut: 'G O',
    telemetryHeader: 'IDENTITY // SYSTEM PROFILE',
    summary: `${PROFILE.name} — ${PROFILE.role}. Offline-first desktop systems, applied computer vision, and custom WebGL2 pipelines.`,
    schematicVariant: 'hero',
    previewItems: [
      { code: 'LOC', label: PROFILE.location, meta: 'LIVE' },
      { code: 'ROLE', label: 'CYBER SECURITY UNDERGRAD', meta: 'B.TECH' },
      { code: 'CORE', label: 'RUST · PYTHON · WEBGL2', meta: 'SYSTEMS' },
      { code: 'MAIL', label: PROFILE.email, meta: 'DIRECT' },
    ],
  },
  {
    id: 'capabilities',
    index: '02',
    label: 'CAPABILITIES',
    shortLabel: 'CAPABILITIES',
    shortcut: 'G M',
    telemetryHeader: 'DISCIPLINES // CORE STACK',
    summary:
      'Production-focused execution across systems programming, offensive/defensive security, AI computer vision, and GPU shader craft.',
    schematicVariant: 'marquee',
    previewItems: [
      { code: '01', label: 'CYBER SECURITY', meta: 'CTF · TRIAGE' },
      { code: '02', label: 'RUST & TAURI', meta: 'OFFLINE DSP' },
      { code: '03', label: 'WEBGL2 SHADERS', meta: 'GLSL · 60FPS' },
      { code: '04', label: 'PYTHON AI / CV', meta: 'YOLOV11 · OCR' },
    ],
  },
  {
    id: 'builds',
    index: '03',
    label: 'FLAGSHIP BUILDS',
    shortLabel: 'FLAGSHIP BUILDS',
    shortcut: 'G B',
    telemetryHeader: `SELECTED WORK // 0${FLAGSHIP_BUILDS.length} SHIPPED SYSTEMS`,
    summary:
      'Architected systems spanning multi-vector threat detection, native Rust audio DSP, SIH 2026 CV analytics, and custom GLSL rendering.',
    schematicVariant: 'builds',
    previewItems: FLAGSHIP_BUILDS.map((build) => ({
      code: build.index,
      label: build.shortTitle,
      meta: build.stack
        .slice(0, 2)
        .map((s) => s.label)
        .join(' · '),
    })),
  },
  {
    id: 'terminal',
    index: '04',
    label: 'TERMINAL',
    shortLabel: 'TERMINAL',
    shortcut: 'G T',
    telemetryHeader: 'INTERACTIVE SHELL // ZERO BLOAT CLI',
    summary:
      'Client-side telemetry shell backed directly by the typed portfolio manifest (`whoami`, `ls builds`, `cat stack`, `ctf --log`, `cat certs`).',
    schematicVariant: 'terminal',
    previewItems: [
      { code: '$', label: 'whoami', meta: 'PROFILE' },
      { code: '$', label: 'ls builds', meta: '04 SYSTEMS' },
      { code: '$', label: 'cat stack', meta: 'CAPABILITIES' },
      { code: '$', label: 'ctf --log', meta: 'SECURITY' },
    ],
  },
  {
    id: 'log',
    index: '05',
    label: 'SECURITY LOG',
    shortLabel: 'SECURITY LOG',
    shortcut: 'G L',
    telemetryHeader: `CHRONOLOGY & LEDGER // ${SECURITY_LOGS.length} LOGS · ${CREDENTIALS_LEDGER.length} CERTS`,
    summary:
      'Chronological engineering milestones (2026–2025) paired with the monospace Verified Credentials Ledger.',
    schematicVariant: 'log',
    previewItems: [
      { code: '2026', label: 'SIH TEAM SYSTOS LEADER', meta: 'AI / CV' },
      { code: '2026', label: 'CITRONICS 2K26 PAHAL', meta: 'CDGI' },
      { code: '2026', label: 'SERVER HACKING SEMINAR', meta: 'APPIN LAB' },
      { code: '2025', label: 'IIT MADRAS NPTEL · RH104', meta: 'SECURITY' },
    ],
  },
  {
    id: 'contact',
    index: '06',
    label: 'CONTACT',
    shortLabel: 'CONTACT',
    shortcut: 'G C',
    telemetryHeader: 'DISPATCH // DIRECT CHANNELS',
    summary:
      'Open for cyber security engineering internships, systems R&D, and competitive hackathons.',
    schematicVariant: 'contact',
    previewItems: [
      { code: 'EMAIL', label: PROFILE.email, meta: 'COPY 1-CLICK' },
      { code: 'GH', label: 'ompandey-eng2804', meta: 'SOURCE' },
      { code: 'PDF', label: 'Om_Pandey_Resume.pdf', meta: 'RESUME' },
      { code: 'STAT', label: 'INDORE, IN', meta: 'AVAILABLE' },
    ],
  },
];
