import type { LogEntry } from './types';

export const SECURITY_LOGS: readonly LogEntry[] = [
  {
    id: 'sih-2026-systos',
    year: 2026,
    dateLabel: '2026 · Q3',
    category: 'LEADERSHIP',
    title: 'SIH 2026 — Team SYSTOS Leader',
    organization: 'Smart India Hackathon 2026',
    summary:
      'Led architecture and model-pipeline integration for NetraAI (SIH26038, explainable Diabetic Retinopathy screening) and IBVAP (SIH26187, YOLOv11 Nano + BoT-SORT + EasyOCR border video analytics).',
    tags: ['SIH26038', 'SIH26187', 'TEAM LEAD', 'YOLOV11'],
  },
  {
    id: 'samadhanam-2026',
    year: 2026,
    dateLabel: '2026 · Q2',
    category: 'CTF',
    title: 'Samadhanam 2026 Hackathon',
    organization: 'National Hackathon Circuit',
    summary:
      'Shipped rapid defensive threat-triage prototype under strict 24-hour constraints, focusing on deterministic payload inspection and low-latency local inference.',
    tags: ['HACKATHON', 'SYSTEMS', 'RAPID PROTOTYPE'],
    isCtfRelevant: true,
  },
  {
    id: 'msme-hibi',
    year: 2026,
    dateLabel: '2026 · Q1',
    category: 'INCUBATION',
    title: 'MSME HI-BI Incubation Project',
    organization: 'MSME Host Institute Business Incubator',
    summary:
      'Developed applied engineering deliverable selected under MSME HI-BI technical incubation track with focus on deployable offline-capable tooling.',
    tags: ['MSME', 'INCUBATION', 'APPLIED R&D'],
  },
  {
    id: 'nptel-iitm-cyber',
    year: 2025,
    dateLabel: '2025 · Q4',
    category: 'SECURITY',
    title: 'Cyber Security & Privacy',
    organization: 'IIT Madras · NPTEL',
    summary:
      'Completed rigorous academic security curriculum covering threat modeling, cryptographic primitives, network defense, and systems privacy guarantees.',
    tags: ['IIT MADRAS', 'NPTEL', 'SECURITY', 'PRIVACY'],
    isCtfRelevant: true,
  },
  {
    id: 'gcp-genai-academy',
    year: 2025,
    dateLabel: '2025 · Q3',
    category: 'CLOUD',
    title: 'Google Cloud Gen AI Academy 2.0',
    organization: 'Google Cloud',
    summary:
      'Earned verified skill badges in applied generative AI architectures, multimodal prompt pipelines, and cloud deployment workflows.',
    tags: ['GCP', 'GEN AI', 'VERIFIED BADGES'],
  },
  {
    id: 'aws-redhat-rh104',
    year: 2025,
    dateLabel: '2025 · Q2',
    category: 'CLOUD',
    title: 'AWS Academy Cloud Foundations & Red Hat Linux (RH104)',
    organization: 'AWS Academy · Red Hat Academy',
    summary:
      'Built core cloud IAM/VPC fundamentals alongside Red Hat Enterprise Linux system administration, permissions hardening, and shell automation.',
    tags: ['AWS', 'RED HAT RH104', 'LINUX', 'IAM'],
  },
  {
    id: 'hunt-and-hack-ctf',
    year: 2025,
    dateLabel: '2025 · Q1',
    category: 'CTF',
    title: 'Hunt & Hack CTF',
    organization: 'Offensive Security Competition',
    summary:
      'Competed in Capture The Flag challenges spanning web exploitation, Linux privilege escalation, packet inspection, and binary/forensic artifact analysis.',
    tags: ['CTF', 'WEB EXPLOIT', 'FORENSICS', 'LINUX'],
    isCtfRelevant: true,
  },
];
