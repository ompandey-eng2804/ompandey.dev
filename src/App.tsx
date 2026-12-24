import { CommandPalette } from '@/components/layout/CommandPalette';
import { IndexOverlay } from '@/components/layout/IndexOverlay';
import { Navbar } from '@/components/layout/Navbar';
import { FlagshipBuildsSection } from '@/components/sections/FlagshipBuildsSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { KineticMarquee } from '@/components/sections/KineticMarquee';
import { BuildDossierDrawer } from '@/components/ui/BuildDossierDrawer';
import { Toast } from '@/components/ui/Toast';
import { AppUIProvider } from '@/context/AppUIContext';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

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
      <BuildDossierDrawer />
      <Toast />

      <main className="relative z-base">
        <HeroSection />
        <KineticMarquee />
        <FlagshipBuildsSection />

        {/* Clean section anchors for upcoming Phases 4-5 */}
        <div id="terminal" className="scroll-mt-header" />
        <div id="log" className="scroll-mt-header" />
        <div id="credentials" className="scroll-mt-header" />
        <div id="contact" className="scroll-mt-header" />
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
