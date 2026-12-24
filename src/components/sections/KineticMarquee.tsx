import { MARQUEE_DISCIPLINES } from '@/data/profile';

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
  return (
    <section
      aria-label="Engineering capabilities"
      className="marquee-band w-full overflow-hidden border-b border-hairline bg-void py-5 md:py-7"
    >
      <div className="marquee-track">
        <MarqueeSequence prefix="track-a" />
        <MarqueeSequence prefix="track-b" />
      </div>
    </section>
  );
}
