import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';

interface KineticNameProps {
  text: string;
  id?: string;
  className?: string;
}

const CIPHER_GLYPHS = '01/X#_%';
const WAVE_DURATION_MS = 380;
const PERIODIC_INTERVAL_MS = 13000;
const HOVER_COOLDOWN_MS = 1800;

interface CharFrameState {
  char: string;
  isCipher: boolean;
}

export function KineticName({ text, id, className = '' }: KineticNameProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const isInViewRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const lastWaveAtRef = useRef(0);

  const [frames, setFrames] = useState<CharFrameState[]>(() =>
    Array.from(text, (ch) => ({ char: ch, isCipher: false })),
  );

  const stopWave = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerWave = useCallback(
    (durationMs = WAVE_DURATION_MS, force = false) => {
      if (prefersReducedMotion || document.hidden) return;
      const now = performance.now();
      if (!force && now - lastWaveAtRef.current < HOVER_COOLDOWN_MS) return;
      lastWaveAtRef.current = now;

      stopWave();
      const chars = Array.from(text);
      const total = Math.max(1, chars.length);
      const startTime = performance.now();

      const step = (ts: number) => {
        const elapsed = ts - startTime;
        const progress = Math.min(1, elapsed / durationMs);

        if (progress >= 1) {
          setFrames(chars.map((ch) => ({ char: ch, isCipher: false })));
          rafRef.current = null;
          return;
        }

        // Left-to-right smooth ripple window: each char flashes ~2 cipher glyphs then settles
        const waveHead = progress * (total + 1.8);
        const nextFrames: CharFrameState[] = chars.map((ch, idx) => {
          if (ch === ' ') return { char: ' ', isCipher: false };
          const dist = waveHead - idx;
          if (dist > 0 && dist < 1.8) {
            const stepBucket = dist < 0.9 ? 0 : 1;
            const glyph =
              CIPHER_GLYPHS[(idx * 3 + stepBucket + Math.floor(startTime)) % CIPHER_GLYPHS.length] ??
              '#';
            return { char: glyph, isCipher: true };
          }
          return { char: ch, isCipher: false };
        });

        setFrames(nextFrames);
        rafRef.current = window.requestAnimationFrame(step);
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [prefersReducedMotion, stopWave, text],
  );

  // Initial masked entrance cipher decode + periodic 13s wave while visible
  useEffect(() => {
    if (prefersReducedMotion) {
      setFrames(Array.from(text, (ch) => ({ char: ch, isCipher: false })));
      return undefined;
    }

    const initTimer = window.setTimeout(() => {
      triggerWave(480, true);
    }, 90);

    const intervalId = window.setInterval(() => {
      if (isInViewRef.current && !document.hidden) {
        triggerWave(WAVE_DURATION_MS, true);
      }
    }, PERIODIC_INTERVAL_MS);

    const el = headingRef.current;
    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInViewRef.current = entry ? entry.isIntersecting : true;
            },
            { threshold: 0.1 },
          )
        : null;

    if (el && observer) {
      observer.observe(el);
    }

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
      observer?.disconnect();
      stopWave();
    };
  }, [prefersReducedMotion, stopWave, text, triggerWave]);

  const handleMouseEnter = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      triggerWave(WAVE_DURATION_MS, false);
    }
  };

  return (
    <h1
      ref={headingRef}
      id={id}
      onMouseEnter={handleMouseEnter}
      className={`overflow-hidden ${className}`}
    >
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="inline-block will-change-transform"
      >
        {Array.from(text).map((realChar, idx) => {
          const frame = frames[idx];
          const displayChar = frame?.char ?? realChar;
          const isCipher = Boolean(frame?.isCipher);
          const safeReal = realChar === ' ' ? '\u00A0' : realChar;
          const safeDisplay = displayChar === ' ' ? '\u00A0' : displayChar;

          return (
            <span key={`${idx}-${realChar}`} className="relative inline-block">
              {/* Invisible phantom character locks native kerning width for zero CLS */}
              <span className="invisible select-none">{safeReal}</span>
              <span
                className={`absolute inset-0 flex items-center justify-center transition-colors duration-75 ${
                  isCipher ? 'font-mono text-[0.82em] text-accent' : 'text-text-primary'
                }`}
              >
                {safeDisplay}
              </span>
            </span>
          );
        })}
      </motion.span>
    </h1>
  );
}
