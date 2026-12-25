import type { OffTheClockItem, ProfileConfig } from './types';

export const PROFILE: ProfileConfig = {
  monogram: 'OM.PANDEY',
  name: 'Om Pandey',
  role: 'B.Tech Cyber Security Undergraduate',
  shortRole: 'B.Tech Cyber Security · Systems & AI',
  location: 'INDORE, INDIA',
  availabilityStatus: 'INDORE, INDIA · AVAILABLE FOR INTERNSHIPS & HACKATHONS',
  heroHeadline: 'Om Pandey',
  heroSubheadline:
    'Cyber Security student & systems engineer shipping offline Rust & Tauri tools, ML phishing & threat detectors, and real-time WebGL2 pipelines.',
  heroLeadPrefix: 'Cyber Security student & systems engineer shipping',
  heroFocusPhrases: [
    'offline Rust & Tauri tools.',
    'ML phishing & threat detectors.',
    'real-time WebGL2 pipelines.',
  ],
  proofTechs: ['Rust', 'Tauri', 'Python', 'WebGL2'],
  proofStrip: ['SIH 2026 TEAM LEAD', 'IPS ACADEMY, INDORE'],
  currentlyBuilding: 'Currently building: Smart Clipboard — offline Rust & Tauri utility',
  portraitPath: '/portrait/om.png',
  email: 'eng.ompandey@gmail.com',
  resumePath: '/resume/Om_Pandey_Resume.pdf',
  githubUrl: 'https://github.com/ompandey-eng2804',
  linkedin: {
    // [PLACEHOLDER: Replace with verified LinkedIn profile URL before final production deploy]
    url: 'https://www.linkedin.com/in/om-pandey-placeholder',
    isPlaceholder: true,
    note: 'PLACEHOLDER_LINKEDIN_URL',
  },
  focusAreas: [
    'Offline-first desktop systems (Rust, Tauri, TypeScript)',
    'Applied AI & computer vision pipelines (Python, YOLOv11, BoT-SORT, EasyOCR)',
    'Custom GPU web engines (WebGL2, GLSL shaders, integer pixel-grid snapping)',
    'Offensive & defensive security engineering (CTFs, server hardening, threat detection)',
  ],
  links: [
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/ompandey-eng2804',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/om-pandey-placeholder',
      external: true,
      isPlaceholder: true,
      placeholderNote: 'Update LinkedIn URL in src/data/profile.ts',
    },
    {
      id: 'resume',
      label: 'Resume',
      href: '/resume/Om_Pandey_Resume.pdf',
      external: false,
    },
  ],
  contact: {
    eyebrow: 'CONTACT',
    availability: 'INDORE, IN · OPEN FOR INTERNSHIPS & HACKATHONS',
    headlineLine1: 'Building reliable software.',
    headlineLine2: "Let's talk",
    subheadline:
      'Open for 2027 Cyber Security & Systems Engineering internships, technical collaborations, and national hackathons.',
    copyrightLocation: '© 2026 OM PANDEY · INDORE, INDIA',
    keyboardHint: 'Press ⌘K anywhere to navigate',
  },
};

export const MARQUEE_DISCIPLINES: readonly string[] = [
  'CYBER SECURITY',
  'RUST & TAURI',
  'WEBGL2 SHADERS',
  'COMPUTER VISION',
  'OFFLINE SYSTEMS',
  'CTF',
];

export const OFF_THE_CLOCK_SECTION = {
  eyebrow: 'OFF THE CLOCK',
  subtitle: 'Outside terminals and compilers.',
} as const;

export const OFF_THE_CLOCK_ITEMS: readonly OffTheClockItem[] = [
  {
    id: 'music',
    index: '01',
    category: 'VOCALS & MUSIC',
    title: 'Singing & Late-Night Loops',
    description:
      'Vocal practice, old classics, and acoustic/lo-fi instrumentals that keep deep-work sessions locked in.',
  },
  {
    id: 'badminton',
    index: '02',
    category: 'BADMINTON',
    title: 'Court Rallies',
    description:
      'High-tempo singles and doubles matches for mental reset, footwork discipline, and sharp reflexes.',
  },
  {
    id: 'gaming',
    index: '03',
    category: 'COMPETITIVE GAMING',
    title: 'Tactical Squad Play',
    description:
      'Fast-paced squad sessions built around real-time comms, map awareness, and split-second calls under pressure.',
  },
];
