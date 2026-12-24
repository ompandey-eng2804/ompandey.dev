import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import {
  mountAsciiPortraitEngine,
  type AsciiPortraitController,
  type EngineRendererKind,
} from '@/engines/webglAsciiPortrait';

export function HeroPortrait() {
  const { portraitMode, setPortraitMode } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<AsciiPortraitController | null>(null);
  const [engineKind, setEngineKind] = useState<EngineRendererKind>('webgl2');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const controller = mountAsciiPortraitEngine({
      canvas,
      imageSrc: PROFILE.portraitPath,
      initialMode: portraitMode,
      reducedMotion: prefersReducedMotion,
      onEngineChange: setEngineKind,
    });
    controllerRef.current = controller;

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
    // Mount WebGL2 pipeline once on canvas mount; mode/motion updates flow via setters below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setMode(portraitMode);
  }, [portraitMode]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(prefersReducedMotion);
  }, [prefersReducedMotion]);

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-hairline bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      {/* Hairline corner crosshairs */}
      <span
        className="pointer-events-none absolute left-2 top-1.5 z-10 font-mono text-[11px] leading-none text-text-muted"
        aria-hidden="true"
      >
        +
      </span>
      <span
        className="pointer-events-none absolute right-2 top-1.5 z-10 font-mono text-[11px] leading-none text-text-muted"
        aria-hidden="true"
      >
        +
      </span>

      {/* Interactive WebGL2 Canvas Frame */}
      <div className="relative aspect-[4/4.5] w-full bg-void md:aspect-[4/5]">
        <canvas
          ref={canvasRef}
          aria-label={`Interactive ${portraitMode === 'ascii' ? 'ASCII shader' : 'studio'} portrait of ${PROFILE.name}`}
          className="block h-full w-full cursor-crosshair"
        />
      </div>

      {/* Minimal Bottom Telemetry & Mode Toggle Bar */}
      <div className="flex items-center justify-between gap-3 border-t border-hairline bg-void/85 px-4 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted tabular-nums">
          {engineKind === 'webgl2' ? 'WEBGL2 · 60FPS' : '2D FALLBACK'}
        </span>

        <div
          role="group"
          aria-label="Portrait display mode"
          className="inline-flex items-center gap-2 rounded-[4px] border border-hairline bg-surface p-1"
        >
          <button
            type="button"
            onClick={() => setPortraitMode('ascii')}
            aria-pressed={portraitMode === 'ascii'}
            className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-fast ${
              portraitMode === 'ascii'
                ? 'bg-elevated text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            ASCII
          </button>
          <button
            type="button"
            onClick={() => setPortraitMode('photo')}
            aria-pressed={portraitMode === 'photo'}
            className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-fast ${
              portraitMode === 'photo'
                ? 'bg-elevated text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            PHOTO
          </button>
        </div>
      </div>
    </div>
  );
}
