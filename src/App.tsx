import { lazy, Suspense } from 'react';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { IndexOverlay } from '@/components/layout/IndexOverlay';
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

function PortfolioShell() {
  useKeyboardShortcuts();
  useActiveSection();

  return (
    <div className="relative min-h-dvh bg-void text-text-primary">
      {/* Ultra-subtle noise grain & Swiss vertical rule lines */}
      <div className="tactical-noise-overlay" aria-hidden="true" />
      <div
        className="swiss-grid-bg pointer-events-none fixed inset-0 z-0 opacity-35"
        aria-hidden="true"
      />

      <Navbar />
      <IndexOverlay />
      <CommandPalette />
      <Suspense fallback={null}>
        <BuildDossierDrawer />
        <CredentialLightbox />
      </Suspense>
      <ClickFeedback />
      <Toast />

      <main className="relative z-base">
        <HeroSection />
        <KineticMarquee />
        <FlagshipBuildsSection />
        <TerminalSection />
        <SecurityLogSection />
        <CredentialsLedger />
        <OffTheClockSection />
      </main>
      <ContactFooterSection />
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
