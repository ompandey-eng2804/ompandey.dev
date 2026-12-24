import type { ProfileConfig } from './types';

export const PROFILE: ProfileConfig = {
  monogram: 'OM.PANDEY',
  name: 'Om Pandey',
  role: 'B.Tech Cyber Security Undergraduate',
  shortRole: 'B.TECH CYBER SECURITY · SYSTEMS & AI',
  location: 'INDORE, IN',
  availabilityStatus: 'OPEN FOR INTERNSHIPS & HACKATHONS',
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
      label: 'GITHUB',
      href: 'https://github.com/ompandey-eng2804',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LINKEDIN',
      href: 'https://www.linkedin.com/in/om-pandey-placeholder',
      external: true,
      isPlaceholder: true,
      placeholderNote: 'Update LinkedIn URL in src/data/profile.ts',
    },
    {
      id: 'resume',
      label: 'RESUME',
      href: '/resume/Om_Pandey_Resume.pdf',
      external: false,
    },
  ],
};
