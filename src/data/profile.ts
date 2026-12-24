import type { ProfileConfig } from './types';

export const PROFILE: ProfileConfig = {
  monogram: 'OM.PANDEY',
  name: 'Om Pandey',
  role: 'B.Tech Cyber Security Undergraduate',
  shortRole: 'B.Tech Cyber Security · Systems & AI',
  location: 'INDORE, INDIA',
  availabilityStatus: 'INDORE, INDIA · AVAILABLE FOR INTERNSHIPS & HACKATHONS',
  heroHeadline: 'Om Pandey',
  heroSubheadline:
    'B.Tech Cyber Security undergrad building offline-first Rust systems, computer vision pipelines, and custom GPU web interfaces.',
  proofStrip: ['RUST · TAURI · PYTHON · WEBGL2', 'SIH 2026 TEAM LEAD', 'IPS ACADEMY, INDORE'],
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
    eyebrow: '06 · CONTACT',
    availability: 'INDORE, IN · OPEN FOR INTERNSHIPS & HACKATHONS',
    headlinePrimary: "Let's build systems",
    headlineAccentLine: "that don't break",
    subheadline:
      'Available for cyber security engineering internships, systems projects, and national hackathons.',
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
