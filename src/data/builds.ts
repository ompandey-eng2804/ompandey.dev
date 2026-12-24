import type { FlagshipBuild } from './types';

export const FLAGSHIP_BUILDS: readonly FlagshipBuild[] = [
  {
    id: 'ai-sentinel',
    index: '01',
    title: 'AI Sentinel',
    shortTitle: 'AI SENTINEL',
    tagline: 'Multi-vector phishing URL, scam payload, and synthetic media detection pipeline.',
    year: '2026',
    category: 'CYBER SECURITY · ML',
    status: 'SHIPPED',
    bentoSpan: 'wide',
    spotlight: true,
    metrics: [
      'MULTI-VECTOR TRIAGE',
      'URL + TEXT + MEDIA SCORING',
      'LOW-LATENCY INFERENCE',
    ],
    problem:
      'Consumer and campus users face cross-channel social engineering combining typosquatted URLs, urgent scam copy, and manipulated media that single-classifier filters miss.',
    engineeringChallenge:
      'Unified lexical URL entropy scoring, NLP scam-intent classification, and media artifact checks behind a deterministic risk-scoring contract with explainable threat signals rather than opaque binary verdicts.',
    architectureNodes: [
      { id: 'ingest', label: 'INPUT INGEST', sublabel: 'URL / SMS / MEDIA', x: 56, y: 140 },
      { id: 'url', label: 'LEXICAL ENGINE', sublabel: 'ENTROPY & DNS', x: 224, y: 60 },
      { id: 'nlp', label: 'SCAM CLASSIFIER', sublabel: 'PYTHON ML', x: 224, y: 140, accent: true },
      { id: 'media', label: 'MEDIA CHECK', sublabel: 'ARTIFACT SCAN', x: 224, y: 220 },
      { id: 'score', label: 'RISK FUSION', sublabel: 'VERDICT + REASONS', x: 420, y: 140, accent: true },
      { id: 'ui', label: 'TRIAGE UI', sublabel: 'HTML / CSS / JS', x: 576, y: 140 },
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
      { label: 'PYTHON ML', layer: 'AI/DSP' },
      { label: 'THREAT SCORING', layer: 'SECURITY' },
      { label: 'HTML / CSS / JS', layer: 'CORE' },
      { label: 'REST API', layer: 'RUNTIME' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804',
    },
  },
  {
    id: 'uas',
    index: '02',
    title: 'Universal Audio Separator (UAS)',
    shortTitle: 'AUDIO SEPARATOR',
    tagline: 'Offline-first desktop stem separation workstation engineered with Rust, Tauri, and TypeScript.',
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
      'Built a native Tauri v2 desktop bridge streaming chunked audio buffers across Rust background workers with real-time progress telemetry and deterministic cleanup.',
    architectureNodes: [
      { id: 'fs', label: 'LOCAL AUDIO', sublabel: 'WAV / FLAC / MP3', x: 64, y: 140 },
      { id: 'ui', label: 'TAURI FRONTEND', sublabel: 'TYPESCRIPT UI', x: 210, y: 76 },
      { id: 'ipc', label: 'RUST IPC BRIDGE', sublabel: 'COMMANDS & EVENTS', x: 210, y: 204, accent: true },
      { id: 'dsp', label: 'STEM WORKER', sublabel: 'LOCAL INFERENCE', x: 410, y: 140, accent: true },
      { id: 'out', label: 'ISOLATED STEMS', sublabel: 'VOCALS / DRUMS / BASS', x: 572, y: 140 },
    ],
    architectureEdges: [
      { from: 'fs', to: 'ipc' },
      { from: 'ui', to: 'ipc', label: 'TAURI' },
      { from: 'ipc', to: 'dsp' },
      { from: 'dsp', to: 'ui', dashed: true, label: 'PROGRESS' },
      { from: 'dsp', to: 'out' },
    ],
    stack: [
      { label: 'RUST', layer: 'CORE' },
      { label: 'TAURI', layer: 'RUNTIME' },
      { label: 'TYPESCRIPT', layer: 'CORE' },
      { label: 'LOCAL DSP', layer: 'AI/DSP' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804',
      labelNote: 'EverySaaSyouNeed-Org',
    },
  },
  {
    id: 'sih-2026-systems',
    index: '03',
    title: 'SIH 2026 Systems: NetraAI & IBVAP',
    shortTitle: 'SIH 2026 SYSTEMS',
    tagline: 'Dual Smart India Hackathon 2026 architectures: Explainable DR retinal screening (SIH26038) & Border Video Analytics (SIH26187).',
    year: '2026',
    category: 'AI · COMPUTER VISION',
    status: 'ACTIVE',
    bentoSpan: 'narrow',
    metrics: [
      'SIH26038 · NETRAAI',
      'SIH26187 · IBVAP',
      'YOLOV11 + BOT-SORT + OCR',
    ],
    problem:
      'High-stakes clinical screening and perimeter surveillance both fail when models act as slow black boxes or drop identity continuity across occluded video frames.',
    engineeringChallenge:
      'Combined YOLOv11 Nano detection, BoT-SORT multi-object tracking, and EasyOCR plate/tag extraction inside IBVAP C4ISR telemetry alongside explainable saliency overlays for NetraAI retinal grading.',
    architectureNodes: [
      { id: 'feed', label: 'RTSP / FUNDUS', sublabel: 'DUAL INGEST', x: 64, y: 140 },
      { id: 'yolo', label: 'YOLOV11 NANO', sublabel: 'FRAME DETECTION', x: 220, y: 76, accent: true },
      { id: 'xai', label: 'NETRAAI XAI', sublabel: 'DR SALIENCY MAP', x: 220, y: 204 },
      { id: 'track', label: 'BOT-SORT + OCR', sublabel: 'TRACKING & EASYOCR', x: 412, y: 76 },
      { id: 'c4isr', label: 'C4ISR / CLINICAL', sublabel: 'ALERT CONSOLE', x: 568, y: 140, accent: true },
    ],
    architectureEdges: [
      { from: 'feed', to: 'yolo' },
      { from: 'feed', to: 'xai' },
      { from: 'yolo', to: 'track' },
      { from: 'track', to: 'c4isr' },
      { from: 'xai', to: 'c4isr' },
    ],
    stack: [
      { label: 'YOLOV11 NANO', layer: 'AI/DSP' },
      { label: 'BOT-SORT', layer: 'AI/DSP' },
      { label: 'EASYOCR', layer: 'AI/DSP' },
      { label: 'PYTHON CV', layer: 'CORE' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804',
      labelNote: 'Team SYSTOS',
    },
  },
  {
    id: 'webgl2-ascii-engine',
    index: '04',
    title: '4K WebGL2 ASCII & Segmentation Engine',
    shortTitle: 'WEBGL2 ENGINE',
    tagline: 'Zero-bloat GLSL fragment shader with integer pixel-grid snapping, mipmapped glyph atlas, and lazy MediaPipe matting.',
    year: '2026',
    category: 'GRAPHICS · WEBGPU/GLSL',
    status: 'SHIPPED',
    bentoSpan: 'wide',
    metrics: [
      'ZERO THREE.JS BLOAT',
      'INT-SNAPPED ANTI-MOIRÉ',
      '60FPS GPU PIPELINE',
    ],
    problem:
      'Naive DOM or canvas ASCII renderers burn main-thread CPU, produce sub-pixel Moiré shimmer on HiDPI displays, and bloat bundles with heavy 3D frameworks.',
    engineeringChallenge:
      'Engineered an integer device-pixel cell snapping pass in GLSL sampling an offscreen mipmapped JetBrains Mono glyph atlas, paired with IntersectionObserver auto-pause and dynamic MediaPipe segmentation.',
    architectureNodes: [
      { id: 'src', label: 'SOURCE TEXTURE', sublabel: 'STUDIO PORTRAIT', x: 60, y: 80 },
      { id: 'atlas', label: 'GLYPH ATLAS', sublabel: 'MIPMAPPED CANVAS', x: 60, y: 200 },
      { id: 'snap', label: 'INT GRID SNAP', sublabel: 'FLOOR(FRAG / CELL)', x: 248, y: 140, accent: true },
      { id: 'seg', label: 'MEDIAPIPE MASK', sublabel: 'LAZY IMPORT', x: 248, y: 236, accent: false },
      { id: 'frag', label: 'GLSL SHADER', sublabel: 'LUMINANCE + RIPPLE', x: 432, y: 140, accent: true },
      { id: 'fb', label: 'WEBGL2 CANVAS', sublabel: '2D FALLBACK READY', x: 580, y: 140 },
    ],
    architectureEdges: [
      { from: 'src', to: 'snap' },
      { from: 'atlas', to: 'frag' },
      { from: 'snap', to: 'frag' },
      { from: 'seg', to: 'frag', dashed: true },
      { from: 'frag', to: 'fb' },
    ],
    stack: [
      { label: 'WEBGL2', layer: 'GRAPHICS' },
      { label: 'GLSL', layer: 'GRAPHICS' },
      { label: 'TYPESCRIPT', layer: 'CORE' },
      { label: 'MEDIAPIPE', layer: 'AI/DSP' },
    ],
    links: {
      github: 'https://github.com/ompandey-eng2804',
    },
  },
];
