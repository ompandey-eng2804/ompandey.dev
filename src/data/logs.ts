import type { LogEntry } from './types';

export const SECURITY_LOGS: readonly LogEntry[] = [
  {
    id: 'hunt-and-hack-ctf',
    year: 2026,
    dateLabel: '2026.12',
    category: 'SECURITY',
    title: 'Hunt & Hack CTF',
    organization: 'IPS Academy · Offensive Security Competition',
    summary:
      'Solved Capture The Flag challenges across web exploitation, Linux privilege escalation, packet inspection, and forensic artifact analysis.',
    tags: ['CTF', 'WEB EXPLOIT', 'FORENSICS'],
    isCtfRelevant: true,
  },
  {
    id: 'sih-2026-systos',
    year: 2026,
    dateLabel: '2026.08–12',
    category: 'HACKATHON',
    title: 'SIH 2026 — Team SYSTOS Leader',
    organization: 'Smart India Hackathon · IBVAP (SIH26187) & NetraAI (SIH26038)',
    summary:
      'Led architecture and model integration for IBVAP (YOLOv11 Nano + BoT-SORT + EasyOCR border video analytics) and NetraAI (explainable Diabetic Retinopathy screening).',
    tags: ['SIH26187', 'SIH26038', 'TEAM LEAD'],
  },
  {
    id: 'msme-hibi',
    year: 2026,
    dateLabel: '2026.07',
    category: 'INCUBATION',
    title: 'MSME HI-BI Incubation Project',
    organization: 'IPS Academy · MSME Innovative Scheme',
    summary:
      'Selected under the MSME Host Institute Business Incubator track to build deployable offline-capable engineering tooling.',
    tags: ['MSME', 'IPS ACADEMY', 'INCUBATION'],
  },
  {
    id: 'samadhanam-2026',
    year: 2026,
    dateLabel: '2026.07',
    category: 'HACKATHON',
    title: 'Samadhanam 2026 Hackathon — Team Leader',
    organization: 'Prototype Development Track',
    summary:
      'Led team delivery of a low-latency defensive payload triage prototype under strict hackathon time constraints.',
    tags: ['HACKATHON', 'TEAM LEAD', 'TRIAGE'],
    isCtfRelevant: true,
  },
  {
    id: 'nptel-iitm-cyber',
    year: 2026,
    dateLabel: '2026',
    category: 'SECURITY',
    title: 'Cyber Security & Privacy (12-Week Course)',
    organization: 'IIT Madras · NPTEL',
    summary:
      'Completed 12-week university curriculum covering threat modeling, cryptographic primitives, network defense, and systems privacy.',
    tags: ['IIT MADRAS', 'NPTEL', '12 WEEKS'],
    isCtfRelevant: true,
  },
  {
    id: 'gcp-genai-academy',
    year: 2026,
    dateLabel: '2026',
    category: 'CLOUD',
    title: 'Google Cloud Gen AI Academy 2.0',
    organization: 'Verified Cloud, Security & DevOps Badges',
    summary:
      'Earned verified skill badges across cloud security fundamentals, DevOps pipelines, and applied generative AI workflows.',
    tags: ['GCP', 'SECURITY', 'DEVOPS'],
  },
  {
    id: 'aws-redhat-rh104',
    year: 2026,
    dateLabel: '2026',
    category: 'CLOUD',
    title: 'AWS Academy Cloud Foundations & Red Hat Linux (RH104)',
    organization: 'Cloud & Linux Administration',
    summary:
      'Completed cloud IAM and VPC architecture fundamentals alongside Red Hat Enterprise Linux permissions hardening and shell tooling.',
    tags: ['AWS', 'RED HAT RH104', 'LINUX'],
  },
  {
    id: 'ips-cyber-club-2025',
    year: 2025,
    dateLabel: '2025.09',
    category: 'SECURITY',
    title: 'Cyber Club Launch Event',
    organization: 'IPS Academy, Indore · Security Community Kickoff',
    summary:
      'Co-initiated campus cyber security engineering sessions, CTF orientation workshops, and peer threat-modeling labs.',
    tags: ['CYBER CLUB', 'IPS ACADEMY', 'COMMUNITY'],
    isCtfRelevant: true,
  },
  {
    id: 'core-systems-2025',
    year: 2025,
    dateLabel: '2025',
    category: 'SYSTEMS',
    title: 'Core Systems & CS Foundations',
    organization: 'DSA in C, Computer System Organization, ADE & OOP in C++',
    summary:
      'Built low-level foundations in memory-safe data structures in C, digital logic, computer organization, and object-oriented C++.',
    tags: ['DSA IN C', 'CSO', 'ADE', 'OOP C++'],
  },
];
