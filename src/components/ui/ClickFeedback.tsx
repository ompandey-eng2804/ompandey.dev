import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface ClickPulse {
  id: number;
  x: number;
  y: number;
}

const MAX_ACTIVE_PULSES = 6;
const PULSE_DURATION_MS = 300;

/**
 * Global GPU-only 1px expanding Acid Lime hairline click pulse on interactive elements.
 */
export function ClickFeedback() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [pulses, setPulses] = useState<readonly ClickPulse[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setPulses([]);
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest('button, a, [role="button"]');
      if (!interactive) return;

      if (interactive instanceof HTMLButtonElement && interactive.disabled) {
        return;
      }

      const id = nextIdRef.current++;
      const pulse: ClickPulse = { id, x: event.clientX, y: event.clientY };

      setPulses((prev) => [...prev.slice(-(MAX_ACTIVE_PULSES - 1)), pulse]);

      const timer = window.setTimeout(() => {
        setPulses((prev) => prev.filter((item) => item.id !== id));
      }, PULSE_DURATION_MS);
      timersRef.current.push(timer);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current = [];
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion || pulses.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] overflow-hidden"
    >
      {pulses.map((pulse) => (
        <span
          key={pulse.id}
          style={{ left: `${pulse.x}px`, top: `${pulse.y}px` }}
          className="click-ring-pulse fixed block"
        />
      ))}
    </div>
  );
}
