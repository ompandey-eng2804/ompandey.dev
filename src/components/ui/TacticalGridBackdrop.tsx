import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export function TacticalGridBackdrop() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hasMovedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasPointerMoved, setHasPointerMoved] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const host = root?.parentElement;
    if (!root || !host) return undefined;

    let rafId: number | null = null;
    let pendingX = 0;
    let pendingY = 0;
    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const flushCoords = () => {
      rafId = null;
      root.style.setProperty('--mx', `${pendingX}px`);
      root.style.setProperty('--my', `${pendingY}px`);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isFinePointer || prefersReducedMotion || e.pointerType !== 'mouse') return;
      const rect = host.getBoundingClientRect();
      pendingX = e.clientX - rect.left;
      pendingY = e.clientY - rect.top;
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        setHasPointerMoved(true);
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushCoords);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              setIsPaused(entry ? !entry.isIntersecting : false);
            },
            { threshold: 0.02 },
          )
        : null;

    if (observer) {
      observer.observe(host);
    }

    if (isFinePointer && !prefersReducedMotion) {
      host.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      host.removeEventListener('pointermove', handlePointerMove);
      observer?.disconnect();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={rootRef}
      data-paused={isPaused || prefersReducedMotion ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Faint 64px architectural blueprint grid */}
      <div className="tactical-grid-base absolute inset-0" />

      {/* Cursor-tracked radial spotlight (falls back to calm opacity pulse when idle / touch) */}
      <div
        className={`tactical-grid-lime absolute inset-0 ${
          !hasPointerMoved && !prefersReducedMotion ? 'tactical-grid-idle' : ''
        }`}
      />

      {/* Two whisper-thin 1px grid-aligned light-trace beams (pure CSS transform) */}
      {!prefersReducedMotion ? (
        <>
          <div className="tactical-beam-v absolute left-[128px] top-0 md:left-[320px]" />
          <div className="tactical-beam-h absolute left-0 top-[192px]" />
        </>
      ) : null}
    </div>
  );
}
