export type SectionId =
  | 'overview'
  | 'builds'
  | 'terminal'
  | 'log'
  | 'credentials'
  | 'off-the-clock'
  | 'contact';

export interface ProfileLink {
  id: 'github' | 'linkedin' | 'resume' | 'email';
  label: string;
  href: string;
  external: boolean;
  isPlaceholder?: boolean;
  placeholderNote?: string;
}

export interface OffTheClockItem {
  id: 'music' | 'badminton' | 'gaming';
  index: string;
  category: string;
  title: string;
  description: string;
}

export interface ContactConfig {
  eyebrow: string;
  availability: string;
  headlineLine1: string;
  headlineLine2: string;
  subheadline: string;
  copyrightLocation: string;
  keyboardHint: string;
}

export interface ProfileConfig {
  monogram: string;
  name: string;
  role: string;
  shortRole: string;
  location: string;
  availabilityStatus: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroLeadPrefix: string;
  heroFocusPhrases: readonly string[];
  proofTechs: readonly string[];
  proofStrip: readonly string[];
  currentlyBuilding: string;
  portraitPath: string;
  email: string;
  resumePath: string;
  githubUrl: string;
  linkedin: {
    url: string;
    isPlaceholder: boolean;
    note: string;
  };
  focusAreas: readonly string[];
  links: readonly ProfileLink[];
  contact: ContactConfig;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  accent?: boolean;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export type StackLayer = 'CORE' | 'RUNTIME' | 'AI/DSP' | 'SECURITY' | 'GRAPHICS';

export interface StackBadgeItem {
  label: string;
  layer: StackLayer;
}

export interface BuildLinks {
  github?: string;
  githubLabel?: string;
  live?: string;
  labelNote?: string;
}

export interface BuildPreviewMedia {
  src: string;
  caption: string;
  shortLabel: string;
  tone?: 'dark' | 'light';
}

export interface FlagshipBuild {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  tagline: string;
  year: string;
  category: string;
  status: 'SHIPPED' | 'ACTIVE';
  bentoSpan: 'wide' | 'narrow';
  spotlight?: boolean;
  metrics: readonly string[];
  previewImage?: string;
  previewGallery?: readonly BuildPreviewMedia[];
  problem: string;
  engineeringChallenge: string;
  architectureNodes: readonly ArchitectureNode[];
  architectureEdges: readonly ArchitectureEdge[];
  stack: readonly StackBadgeItem[];
  links: BuildLinks;
}

export type LogCategory = 'HACKATHON' | 'SECURITY' | 'CLOUD' | 'INCUBATION' | 'SYSTEMS';

export interface LogEntry {
  id: string;
  year: 2026 | 2025;
  dateLabel: string;
  category: LogCategory;
  title: string;
  organization: string;
  summary: string;
  tags: readonly string[];
  isCtfRelevant?: boolean;
}

export interface CredentialEntry {
  id: string;
  date: string;
  title: string;
  issuer: string;
  location: string;
  imagePath: string;
  aspectRatio: 'landscape' | 'portrait';
  verificationStatus: 'VERIFIED';
}

export type TerminalLineTone = 'primary' | 'secondary' | 'muted' | 'accent' | 'live';

export interface TerminalOutputLine {
  text: string;
  tone?: TerminalLineTone;
  actionBuildId?: string;
  actionCredentialId?: string;
  structuredRow?: {
    index: string;
    slug: string;
    title: string;
  };
  kvRow?: {
    key: string;
    value: string;
  };
}

export interface TerminalCommandResult {
  lines: readonly TerminalOutputLine[];
  sideEffect?: 'download-resume' | 'clear';
  openBuildId?: string;
}

export interface TerminalCommandSpec {
  command: string;
  aliases?: readonly string[];
  description: string;
  usage: string;
  execute: (args?: string) => TerminalCommandResult;
}

export interface NavPreviewItem {
  code: string;
  label: string;
  meta: string;
}

export interface NavigationSection {
  id: SectionId;
  index: string;
  label: string;
  shortLabel: string;
  shortcut: string;
  telemetryHeader: string;
  summary: string;
  previewItems: readonly NavPreviewItem[];
  schematicVariant: 'hero' | 'marquee' | 'builds' | 'terminal' | 'log' | 'contact';
}
