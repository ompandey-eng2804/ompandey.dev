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
  | 'github';

interface IconMeta {
  path: string;
  color: string;
}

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
