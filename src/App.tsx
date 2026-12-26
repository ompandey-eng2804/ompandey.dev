import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { ContactFooterSection } from '@/components/sections/ContactFooterSection';
import { CredentialsLedger } from '@/components/sections/CredentialsLedger';
import { FlagshipBuildsSection } from '@/components/sections/FlagshipBuildsSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { KineticMarquee } from '@/components/sections/KineticMarquee';
import { OffTheClockSection } from '@/components/sections/OffTheClockSection';
import { SecurityLogSection } from '@/components/sections/SecurityLogSection';
import { TerminalSection } from '@/components/sections/TerminalSection';
import { ClickFeedback } from '@/components/ui/ClickFeedback';
import { Toast } from '@/components/ui/Toast';
import { AppUIProvider } from '@/context/AppUIContext';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

const IndexOverlay = lazy(() =>
  import('@/components/layout/IndexOverlay').then((m) => ({
    default: m.IndexOverlay,
  })),
);

const CommandPalette = lazy(() =>
  import('@/components/layout/CommandPalette').then((m) => ({
    default: m.CommandPalette,
  })),
);

const BuildDossierDrawer = lazy(() =>
  import('@/components/ui/BuildDossierDrawer').then((m) => ({
    default: m.BuildDossierDrawer,
  })),
);

const CredentialLightbox = lazy(() =>
  import('@/components/ui/CredentialLightbox').then((m) => ({
    default: m.CredentialLightbox,
  })),
);

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);

  return matches;
}

function PortfolioShell() {
  useKeyboardShortcuts();
  useActiveSection();

  const prefersReducedMotion = Boolean(useReducedMotion());
  const isDesktopLg = useMediaQuery('(min-width: 1024px)');
  const isTabletMd = useMediaQuery('(min-width: 768px)');

  const buildsSheetRef = useRef<HTMLElement | null>(null);
  const contactSheetRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: seam1Progress } = useScroll({
    target: buildsSheetRef,
    offset: ['start end', 'start start'],
  });
  const seam1Scale = useTransform(seam1Progress, [0, 1], [1, 0.965]);
  const seam1Opacity = useTransform(seam1Progress, [0, 1], [1, 0.42]);

  const { scrollYProgress: seam2Progress } = useScroll({
    target: contactSheetRef,
    offset: ['start end', 'start 64px'],
  });
  const seam2Scale = useTransform(seam2Progress, [0, 1], [1, 0.97]);
  const seam2Opacity = useTransform(seam2Progress, [0, 1], [1, 0.5]);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-void text-text-primary">
      {/* Ultra-subtle noise grain & Swiss vertical rule lines */}
      <div className="tactical-noise-overlay" aria-hidden="true" />
      <div
        className="swiss-grid-bg pointer-events-none fixed inset-0 z-0 opacity-35"
        aria-hidden="true"
      />

      <Navbar />
      <Suspense fallback={null}>
        <IndexOverlay />
        <CommandPalette />
        <BuildDossierDrawer />
        <CredentialLightbox />
      </Suspense>
      <ClickFeedback />
      <Toast />

      <main className="relative z-base overflow-x-clip">
        {/* Seam 1: Sticky Hero (+ Marquee) receding smoothly as Flagship Builds rises */}
        <div className="relative overflow-x-clip">
          <motion.div
            style={
              isDesktopLg && !prefersReducedMotion
                ? { scale: seam1Scale, opacity: seam1Opacity, transformOrigin: 'center top' }
                : undefined
            }
            className="relative lg:sticky lg:top-0 lg:z-10"
          >
            <HeroSection />
            <KineticMarquee />
          </motion.div>

          <FlagshipBuildsSection ref={buildsSheetRef} />
        </div>

        {/* Independent middle flow — SecurityLogSection retains uncontested internal sticky timeline */}
        <SecurityLogSection />
        <CredentialsLedger />
        <TerminalSection />

        {/* Seam 2: Softly pinned Off the Clock receding beneath final Contact sheet */}
        <div className="relative overflow-x-clip">
          <motion.div
            style={
              isTabletMd && !prefersReducedMotion
                ? { scale: seam2Scale, opacity: seam2Opacity, transformOrigin: 'center top' }
                : undefined
            }
            className="relative md:sticky md:top-16 md:z-10"
          >
            <OffTheClockSection />
          </motion.div>

          <ContactFooterSection ref={contactSheetRef} />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppUIProvider>
      <PortfolioShell />
    </AppUIProvider>
  );
}
