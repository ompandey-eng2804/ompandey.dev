import { useId } from 'react';
import {
  siCss,
  siFastapi,
  siFlask,
  siGithub,
  siHtml5,
  siJavascript,
  siMediapipe,
  siOpengl,
  siPython,
  siReact,
  siRust,
  siTailwindcss,
  siTauri,
  siTypescript,
  siUltralytics,
  siVite,
  siWebgl,
} from 'simple-icons';

export type TechIconKey =
  | 'python'
  | 'flask'
  | 'html5'
  | 'css3'
  | 'javascript'
  | 'rust'
  | 'tauri'
  | 'typescript'
  | 'yolov11'
  | 'fastapi'
  | 'react'
  | 'vite'
  | 'tailwindcss'
  | 'webgl2'
  | 'glsl'
  | 'mediapipe'
  | 'github'
  | 'linkedin';

interface IconMeta {
  path: string;
  color: string;
}

const LINKEDIN_OFFICIAL_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

const ICON_REGISTRY: Record<TechIconKey, IconMeta> = {
  python: { path: siPython.path, color: '#4B8BBE' },
  flask: { path: siFlask.path, color: `#${siFlask.hex}` },
  html5: { path: siHtml5.path, color: `#${siHtml5.hex}` },
  css3: { path: siCss.path, color: '#38BDF8' },
  javascript: { path: siJavascript.path, color: `#${siJavascript.hex}` },
  rust: { path: siRust.path, color: '#F4F4F5' },
  tauri: { path: siTauri.path, color: `#${siTauri.hex}` },
  typescript: { path: siTypescript.path, color: `#${siTypescript.hex}` },
  yolov11: { path: siUltralytics.path, color: '#38BDF8' },
  fastapi: { path: siFastapi.path, color: `#${siFastapi.hex}` },
  react: { path: siReact.path, color: `#${siReact.hex}` },
  vite: { path: siVite.path, color: '#FFAB00' },
  tailwindcss: { path: siTailwindcss.path, color: `#${siTailwindcss.hex}` },
  webgl2: { path: siWebgl.path, color: '#E04F5F' },
  glsl: { path: siOpengl.path, color: `#${siOpengl.hex}` },
  mediapipe: { path: siMediapipe.path, color: '#26C6DA' },
  github: { path: siGithub.path, color: '#F4F4F5' },
  linkedin: { path: LINKEDIN_OFFICIAL_PATH, color: '#0A66C2' },
};

const LABEL_TO_KEY: Record<string, TechIconKey> = {
  python: 'python',
  'python ml': 'python',
  flask: 'flask',
  html5: 'html5',
  css3: 'css3',
  javascript: 'javascript',
  rust: 'rust',
  tauri: 'tauri',
  typescript: 'typescript',
  yolov11: 'yolov11',
  fastapi: 'fastapi',
  react: 'react',
  vite: 'vite',
  'tailwind css': 'tailwindcss',
  webgl2: 'webgl2',
  glsl: 'glsl',
  mediapipe: 'mediapipe',
  github: 'github',
  linkedin: 'linkedin',
};

export function resolveTechIconKey(labelOrKey: string): TechIconKey | null {
  const normalized = labelOrKey.trim().toLowerCase();
  return LABEL_TO_KEY[normalized] ?? null;
}

interface TechIconProps {
  name: string;
  className?: string;
  colorOverride?: string;
}

export function TechIcon({
  name,
  className = 'h-3.5 w-3.5 shrink-0',
  colorOverride,
}: TechIconProps) {
  const gradId = useId();
  const key = resolveTechIconKey(name);
  if (!key) return null;

  const icon = ICON_REGISTRY[key];

  // Official two-tone Python emblem (Blue #3776AB upper + Gold #FFD43B lower)
  if (key === 'python' && !colorOverride) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="48%" stopColor="#3776AB" />
            <stop offset="52%" stopColor="#FFD43B" />
          </linearGradient>
        </defs>
        <path d={icon.path} fill={`url(#${gradId})`} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={icon.path} fill={colorOverride ?? icon.color} />
    </svg>
  );
}
