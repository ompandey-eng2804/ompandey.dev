import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { CornerBrackets } from '@/components/ui/CornerBrackets';
import { useAppUI } from '@/context/AppUIContext';
import { PROFILE } from '@/data/profile';
import {
  mountAsciiPortraitEngine,
  type AsciiPortraitController,
} from '@/engines/webglAsciiPortrait';

const INTRO_DECODE_DELAY_MS = 1100;

export function HeroPortrait() {
  const { portraitMode, setPortraitMode } = useAppUI();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<AsciiPortraitController | null>(null);
  const userOverrodeRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const initialMode = prefersReducedMotion ? 'photo' : 'ascii';
    if (prefersReducedMotion) {
      setPortraitMode('photo');
    }

    const controller = mountAsciiPortraitEngine({
      canvas,
      imageSrc: PROFILE.portraitPath,
      initialMode,
      reducedMotion: prefersReducedMotion,
    });
    controllerRef.current = controller;

    let introTimer: number | null = null;
    if (!prefersReducedMotion) {
      introTimer = window.setTimeout(() => {
        if (!userOverrodeRef.current) {
          setPortraitMode('photo');
        }
      }, INTRO_DECODE_DELAY_MS);
    }

    return () => {
      if (introTimer !== null) {
        window.clearTimeout(introTimer);
      }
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

  const handleSelectMode = (nextMode: 'photo' | 'ascii') => {
    userOverrodeRef.current = true;
    setPortraitMode(nextMode);
  };

  return (
    <div className="group relative overflow-hidden rounded-[4px] border border-hairline bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <CornerBrackets accentOnHover offsetClass="inset-1.5" />

      {/* Interactive WebGL2 Canvas Frame */}
      <div className="relative aspect-[4/4.5] w-full bg-void md:aspect-[4/5]">
        <canvas
          ref={canvasRef}
          aria-label={`Interactive ${portraitMode === 'ascii' ? 'ASCII shader' : 'studio'} portrait of ${PROFILE.name}`}
          className="block h-full w-full cursor-crosshair"
        />
      </div>

      {/* Clean Mode Toggle Bar (no fake FPS badge) */}
      <div className="flex items-center justify-between gap-3 border-t border-hairline bg-void/90 px-4 py-2">
        <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted">
          SHADER
        </span>

        <div
          role="group"
          aria-label="Portrait display mode"
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-hairline bg-surface p-1"
        >
          <button
            type="button"
            onClick={() => handleSelectMode('photo')}
            aria-pressed={portraitMode === 'photo'}
            className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 font-mono text-[12px] uppercase tracking-[0.06em] transition-all duration-fast active:scale-[0.975] ${
              portraitMode === 'photo'
                ? 'bg-elevated text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            PHOTO
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('ascii')}
            aria-pressed={portraitMode === 'ascii'}
            className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 font-mono text-[12px] uppercase tracking-[0.06em] transition-all duration-fast active:scale-[0.975] ${
              portraitMode === 'ascii'
                ? 'bg-elevated text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            ASCII
          </button>
        </div>
      </div>
    </div>
  );
}
