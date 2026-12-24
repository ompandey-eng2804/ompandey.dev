import type { FlagshipBuild } from './types';

export const FLAGSHIP_BUILDS: readonly FlagshipBuild[] = [
  {
    id: 'ai-sentinel',
    index: '01',
    title: 'AI Sentinel',
    shortTitle: 'AI SENTINEL',
    tagline:
      'Multi-vector phishing URL, scam payload, and synthetic media detection pipeline.',
    year: '2026',
    category: 'CYBER SECURITY · ML',
    status: 'SHIPPED',
    bentoSpan: 'wide',
    spotlight: true,
    metrics: [
      'MULTI-VECTOR TRIAGE',
      'URL + TEXT + MEDIA SCORING',
      'EXPLAINABLE VERDICT',
    ],
    problem:
      'Consumer and campus users face cross-channel social engineering combining typosquatted URLs, urgent scam copy, and manipulated media that single-classifier filters miss.',
    engineeringChallenge:
      'Unified lexical URL entropy scoring, NLP scam-intent classification, and media artifact checks behind a deterministic Flask risk-scoring contract with explainable threat signals rather than opaque binary verdicts.',
    architectureNodes: [
      { id: 'ingest', label: 'URL / MEDIA INPUT', sublabel: 'HTML5 · CSS3 · JS', x: 66, y: 138 },
      { id: 'url', label: 'LEXICAL ENGINE', sublabel: 'ENTROPY & DNS', x: 246, y: 54 },
      {
        id: 'nlp',
        label: 'PYTHON ML CLASSIFIER',
        sublabel: 'SCAM & PHISH MODEL',
        x: 246,
        y: 138,
        accent: true,
      },
      { id: 'media', label: 'MEDIA ARTIFACTS', sublabel: 'DEEPFAKE CHECK', x: 246, y: 222 },
      { id: 'score', label: 'RISK SCORING', sublabel: 'FLASK API FUSION', x: 424, y: 138 },
      { id: 'ui', label: 'TRIAGE CONSOLE', sublabel: 'VERDICT + REASONS', x: 606, y: 138 },
    ],
    architectureEdges: [
      { from: 'ingest', to: 'url' },
      { from: 'ingest', to: 'nlp' },
      { from: 'ingest', to: 'media' },
      { from: 'url', to: 'score' },
      { from: 'nlp', to: 'score' },
      { from: 'media', to: 'score' },
      { from: 'score', to: 'ui', label: 'JSON' },
    ],
    stack: [
      { label: 'Python', layer: 'AI/DSP' },
      { label: 'Flask', layer: 'RUNTIME' },
      { label: 'HTML5', layer: 'CORE' },
      { label: 'CSS3', layer: 'CORE' },
      { label: 'JavaScript', layer: 'CORE' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804/AI-Sentinel',
      githubLabel: 'View Source on GitHub',
    },
  },
  {
    id: 'uas',
    index: '02',
    title: 'Universal Audio Separator (UAS)',
    shortTitle: 'AUDIO SEPARATOR',
    tagline:
      'Offline-first desktop stem separation workstation engineered with Rust, Tauri, and TypeScript.',
    year: '2026',
    category: 'DESKTOP SYSTEMS · DSP',
    status: 'SHIPPED',
    bentoSpan: 'narrow',
    metrics: [
      '100% OFFLINE LOCAL DSP',
      'RUST IPC WORKER POOL',
      'ZERO CLOUD UPLOAD',
    ],
    problem:
      'Browser-based audio splitters impose upload limits, queue latency, and privacy exposure while bundled Electron wrappers waste hundreds of megabytes of RAM.',
    engineeringChallenge:
      'Built a native Tauri desktop bridge streaming chunked audio buffers across Rust background workers with real-time progress telemetry and deterministic cleanup.',
    architectureNodes: [
      { id: 'fs', label: 'LOCAL AUDIO', sublabel: 'WAV · FLAC · MP3', x: 66, y: 138 },
      { id: 'ui', label: 'TAURI DESKTOP UI', sublabel: 'TYPESCRIPT', x: 246, y: 70 },
      { id: 'ipc', label: 'RUST IPC BRIDGE', sublabel: 'COMMANDS & EVENTS', x: 246, y: 206 },
      {
        id: 'dsp',
        label: 'RUST DSP ENGINE',
        sublabel: 'LOCAL STEM SPLIT',
        x: 424,
        y: 138,
        accent: true,
      },
      { id: 'out', label: 'ISOLATED STEMS', sublabel: 'VOCALS · DRUMS · BASS', x: 606, y: 138 },
    ],
    architectureEdges: [
      { from: 'fs', to: 'ipc' },
      { from: 'ui', to: 'ipc', label: 'TAURI' },
      { from: 'ipc', to: 'dsp' },
      { from: 'dsp', to: 'ui', dashed: true, label: 'PROGRESS' },
      { from: 'dsp', to: 'out' },
    ],
    stack: [
      { label: 'Rust', layer: 'CORE' },
      { label: 'Tauri', layer: 'RUNTIME' },
      { label: 'TypeScript', layer: 'CORE' },
    ],
    links: {
      github: 'https://github.com/EverySaaSyouNeed-Org/UniversalAudioSeparator',
      githubLabel: 'View Source on GitHub',
      labelNote: 'EverySaaSyouNeed-Org',
    },
  },
  {
    id: 'sih-2026-systems',
    index: '03',
    title: 'SIH 2026 Systems: NetraAI & IBVAP',
    shortTitle: 'SIH 2026 SYSTEMS',
    tagline:
      'Dual Smart India Hackathon 2026 architectures: Explainable DR retinal screening (SIH26038) & Border Video Analytics (SIH26187).',
    year: '2026',
    category: 'AI · COMPUTER VISION',
    status: 'ACTIVE',
    bentoSpan: 'narrow',
    metrics: [
      'SIH26038 · NETRAAI',
      'SIH26187 · IBVAP',
      'YOLOV11N + BOT-SORT + OCR',
    ],
    problem:
      'High-stakes clinical screening and perimeter surveillance both fail when models act as slow black boxes or drop identity continuity across occluded video frames.',
    engineeringChallenge:
      'Combined YOLOv11 Nano detection, BoT-SORT multi-object tracking, and EasyOCR plate extraction inside a FastAPI + React C4ISR telemetry console alongside explainable saliency overlays for NetraAI retinal grading.',
    architectureNodes: [
      { id: 'feed', label: 'RTSP / FUNDUS', sublabel: 'DUAL INGEST', x: 66, y: 138 },
      {
        id: 'yolo',
        label: 'YOLOV11N + BOT-SORT',
        sublabel: 'TRACKING & EASYOCR',
        x: 246,
        y: 70,
        accent: true,
      },
      { id: 'xai', label: 'NETRAAI XAI', sublabel: 'DR SALIENCY MAP', x: 246, y: 206 },
      { id: 'api', label: 'FASTAPI SERVICE', sublabel: 'PYTHON INFERENCE', x: 424, y: 138 },
      { id: 'c4isr', label: 'REACT + TS UI', sublabel: 'C4ISR & CLINICAL', x: 606, y: 138 },
    ],
    architectureEdges: [
      { from: 'feed', to: 'yolo' },
      { from: 'feed', to: 'xai' },
      { from: 'yolo', to: 'api' },
      { from: 'xai', to: 'api' },
      { from: 'api', to: 'c4isr' },
    ],
    stack: [
      { label: 'Python', layer: 'CORE' },
      { label: 'YOLOv11', layer: 'AI/DSP' },
      { label: 'FastAPI', layer: 'RUNTIME' },
      { label: 'React', layer: 'CORE' },
      { label: 'TypeScript', layer: 'CORE' },
      { label: 'Vite', layer: 'RUNTIME' },
      { label: 'Tailwind CSS', layer: 'CORE' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804',
      githubLabel: 'GitHub Profile',
      labelNote: 'Team SYSTOS',
    },
  },
  {
    id: 'webgl2-ascii-engine',
    index: '04',
    title: '4K WebGL2 ASCII & Segmentation Engine',
    shortTitle: 'WEBGL2 ENGINE',
    tagline:
      'Zero-bloat GLSL fragment shader with integer pixel-grid snapping, mipmapped glyph atlas, and lazy MediaPipe matting.',
    year: '2026',
    category: 'GRAPHICS · WEBGPU/GLSL',
    status: 'SHIPPED',
    bentoSpan: 'wide',
    metrics: [
      'INTEGER CELL SNAP',
      'MIPMAPPED ATLAS',
      'WEBGL2 + 2D FALLBACK',
    ],
    problem:
      'Naive DOM or canvas ASCII renderers burn main-thread CPU, produce sub-pixel Moiré shimmer on HiDPI displays, and bloat bundles with heavy 3D frameworks.',
    engineeringChallenge:
      'Engineered an integer device-pixel cell snapping pass in GLSL sampling an offscreen mipmapped JetBrains Mono glyph atlas, paired with IntersectionObserver auto-pause and dynamic MediaPipe segmentation.',
    architectureNodes: [
      { id: 'src', label: 'STUDIO TEXTURE', sublabel: 'LOCKED UV CROP', x: 66, y: 70 },
      { id: 'atlas', label: 'GLYPH ATLAS', sublabel: 'MIPMAPPED CANVAS', x: 66, y: 206 },
      { id: 'snap', label: 'INT CELL SNAP', sublabel: 'FLOOR(FRAG / CELL)', x: 246, y: 110 },
      { id: 'seg', label: 'MEDIAPIPE MASK', sublabel: 'LAZY IMPORT', x: 246, y: 218 },
      {
        id: 'frag',
        label: 'GLSL FRAGMENT',
        sublabel: 'LUMA + HOVER LENS',
        x: 424,
        y: 138,
        accent: true,
      },
      { id: 'fb', label: 'WEBGL2 + 2D FALLBACK', sublabel: 'REACT CANVAS', x: 606, y: 138 },
    ],
    architectureEdges: [
      { from: 'src', to: 'snap' },
      { from: 'atlas', to: 'frag' },
      { from: 'snap', to: 'frag' },
      { from: 'seg', to: 'frag', dashed: true },
      { from: 'frag', to: 'fb' },
    ],
    stack: [
      { label: 'WebGL2', layer: 'GRAPHICS' },
      { label: 'GLSL', layer: 'GRAPHICS' },
      { label: 'TypeScript', layer: 'CORE' },
      { label: 'React', layer: 'CORE' },
      { label: 'MediaPipe', layer: 'AI/DSP' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804',
      githubLabel: 'GitHub Profile',
    },
  },
];
