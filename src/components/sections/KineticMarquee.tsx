import {
  useAnimationFrame,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { MARQUEE_DISCIPLINES } from '@/data/profile';

const BASE_PX_PER_SEC = 42;
const MAX_VELOCITY_BOOST = 180;

function MarqueeSequence({ prefix }: { prefix: string }) {
  return (
    <div className="flex shrink-0 items-center">
      {MARQUEE_DISCIPLINES.map((item) => (
        <span key={`${prefix}-${item}`} className="inline-flex items-center">
          <span className="marquee-stroke font-display text-[clamp(1.75rem,3.6vw,3rem)] font-bold uppercase leading-none tracking-[-0.03em] transition-[color] duration-base">
            {item}
          </span>
          <span
            className="mx-6 font-display text-[clamp(1.5rem,3vw,2.5rem)] leading-none text-accent md:mx-8"
            aria-hidden="true"
          >
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function KineticMarquee() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetXRef = useRef(0);
  const halfWidthRef = useRef(0);
  const [isInView, setIsInView] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 120,
    damping: 32,
    mass: 0.4,
  });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const measure = () => {
      halfWidthRef.current = track.scrollWidth / 2;
    };
    measure();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(track);

    const sectionEl = sectionRef.current;
    const io =
      sectionEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) {
                setIsInView(entry.isIntersecting);
              }
            },
            { threshold: 0.02 },
          )
        : null;
    if (sectionEl && io) {
      io.observe(sectionEl);
    }

    return () => {
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  useAnimationFrame((_, deltaMs) => {
    if (prefersReducedMotion || !isInView || isHovered || document.hidden) return;
    const track = trackRef.current;
    const halfWidth = halfWidthRef.current;
    if (!track || halfWidth <= 0) return;

    const dt = Math.min(deltaMs, 48) / 1000;
    const speedBoost = Math.min(
      MAX_VELOCITY_BOOST,
      Math.abs(smoothVelocity.get()) * 0.085,
    );
    const pxPerSec = BASE_PX_PER_SEC + speedBoost;

    let nextX = offsetXRef.current - pxPerSec * dt;
    if (nextX <= -halfWidth) {
      nextX += halfWidth;
    }
    offsetXRef.current = nextX;
    track.style.transform = `translate3d(${nextX.toFixed(2)}px, 0, 0)`;
  });

  const handleMouseEnter = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      setIsHovered(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Engineering capabilities"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      className="marquee-band w-full overflow-hidden border-b border-hairline bg-void py-5 md:py-7"
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
      >
        <MarqueeSequence prefix="track-a" />
        <MarqueeSequence prefix="track-b" />
      </div>
    </section>
  );
}
