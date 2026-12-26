import type { FlagshipBuild } from './types';

export const FLAGSHIP_BUILDS: readonly FlagshipBuild[] = [
  {
    id: 'ai-sentinel',
    index: '01',
    title: 'AI Sentinel',
    shortTitle: 'AI SENTINEL',
    tagline:
      'Classifies suspicious URLs, scam messages, and manipulated media using lexical checks, NLP, and artifact analysis.',
    year: '2026',
    category: 'CYBER SECURITY · ML',
    status: 'SHIPPED',
    bentoSpan: 'wide',
    spotlight: true,
    previewImage: '/projects/ai-sentinel.jpeg',
    previewGallery: [
      {
        src: '/projects/ai-sentinel.jpeg',
        caption: 'AI Sentinel — Threat Detection Console',
        shortLabel: 'Console',
        tone: 'dark',
      },
    ],
    metrics: [
      'URL LEXICAL CHECKS',
      'NLP SCAM CLASSIFIER',
      'MEDIA ARTIFACT SCAN',
    ],
    problem:
      'Phishing links, urgent scam texts, and manipulated images often bypass single-model filters when evaluated separately.',
    engineeringChallenge:
      'Combined URL lexical heuristics, an NLP text classifier, and image artifact inspection behind one Flask API that returns risk flags alongside the score.',
    architectureNodes: [
      { id: 'ingest', label: 'URL / MEDIA INPUT', sublabel: 'HTML5 · CSS3 · JS', x: 66, y: 138 },
      { id: 'url', label: 'URL HEURISTICS', sublabel: 'ENTROPY & TOKENS', x: 246, y: 54 },
      {
        id: 'nlp',
        label: 'ML CLASSIFIER',
        sublabel: 'SCAM TEXT MODEL',
        x: 246,
        y: 138,
        accent: true,
      },
      { id: 'media', label: 'MEDIA CHECKS', sublabel: 'ARTIFACT SCAN', x: 246, y: 222 },
      { id: 'score', label: 'WEIGHTED SCORING', sublabel: 'FLASK BACKEND', x: 424, y: 138 },
      { id: 'ui', label: 'RESULT CONSOLE', sublabel: 'FLAGS + REASONS', x: 606, y: 138 },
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
      'Offline desktop audio stem splitter built with Rust, Tauri, and TypeScript — runs locally with zero cloud uploads.',
    year: '2026',
    category: 'DESKTOP SYSTEMS · DSP',
    status: 'SHIPPED',
    bentoSpan: 'narrow',
    metrics: [
      'LOCAL AUDIO DSP',
      'RUST WORKER THREADS',
      'ZERO CLOUD UPLOAD',
    ],
    problem:
      'Browser-based audio splitters impose file-size limits, upload wait times, and privacy concerns, while Electron wrappers carry heavy memory overhead.',
    engineeringChallenge:
      'Built a Tauri IPC bridge that streams chunked audio buffers to Rust worker threads with live progress updates and automatic temp cleanup.',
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
      'Two Smart India Hackathon 2026 prototypes: NetraAI retinal DR grading (SIH26038) and IBVAP border video analytics (SIH26187).',
    year: '2026',
    category: 'AI · COMPUTER VISION',
    status: 'ACTIVE',
    bentoSpan: 'narrow',
    previewImage: '/projects/ibvap-breach.jpg',
    previewGallery: [
      {
        src: '/projects/ibvap-breach.jpg',
        caption: 'IBVAP — Gate 3 Breach Analytics',
        shortLabel: 'IBVAP Breach',
        tone: 'light',
      },
      {
        src: '/projects/ibvap-command.jpg',
        caption: 'IBVAP — C4ISR Master Command',
        shortLabel: 'IBVAP Command',
        tone: 'light',
      },
      {
        src: '/projects/netra-ai.jpg',
        caption: 'NetraAI — Patient Screening Dashboard',
        shortLabel: 'NetraAI',
        tone: 'light',
      },
    ],
    metrics: [
      'SIH26038 · NETRAAI',
      'SIH26187 · IBVAP',
      'YOLOV11N + BOT-SORT + OCR',
    ],
    problem:
      'Clinical retinal screening needs visual explanations clinicians can verify, while multi-frame surveillance loses object IDs under occlusion.',
    engineeringChallenge:
      'Paired YOLOv11 Nano detection, BoT-SORT tracking, and EasyOCR text extraction behind FastAPI + React for IBVAP alongside saliency overlays for NetraAI.',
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
      'Custom GLSL fragment shader with integer pixel-grid snapping, mipmapped glyph atlas, and lazy MediaPipe matting.',
    year: '2026',
    category: 'GRAPHICS · WEBGPU/GLSL',
    status: 'SHIPPED',
    bentoSpan: 'wide',
    metrics: [
      'WEBGL2 · GLSL',
      'INTEGER CELL GRID',
      '2D CANVAS FALLBACK',
    ],
    problem:
      'DOM-based ASCII renderers strain the main thread, shimmer on HiDPI screens due to fractional pixels, and bloat bundles with 3D libraries.',
    engineeringChallenge:
      'Snapped cell coordinates to integer device pixels in GLSL using a mipmapped JetBrains Mono glyph atlas, backed by an idle-pausing rAF loop and 2D Canvas fallback.',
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
