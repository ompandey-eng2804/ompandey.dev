import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { FLAGSHIP_BUILDS } from '@/data/builds';
import type { SectionId } from '@/data/types';

export interface ToastState {
  message: string;
  id: number;
}

export type PortraitMode = 'ascii' | 'photo';

interface AppUIContextValue {
  activeSection: SectionId;
  setActiveSection: (section: SectionId) => void;
  isIndexOpen: boolean;
  openIndex: () => void;
  closeIndex: () => void;
  toggleIndex: () => void;
  isCommandOpen: boolean;
  openCommand: () => void;
  closeCommand: () => void;
  toggleCommand: () => void;
  selectedBuildId: string | null;
  selectBuild: (buildId: string | null) => void;
  portraitMode: PortraitMode;
  setPortraitMode: (mode: PortraitMode) => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  scrollToSection: (sectionId: SectionId) => void;
}

const AppUIContext = createContext<AppUIContextValue | null>(null);

export function AppUIProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [selectedBuildId, setSelectedBuildId] = useState<string | null>(null);
  const [portraitMode, setPortraitMode] = useState<PortraitMode>('ascii');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ message, id });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const openIndex = useCallback(() => {
    setIsCommandOpen(false);
    setIsIndexOpen(true);
  }, []);

  const closeIndex = useCallback(() => {
    setIsIndexOpen(false);
  }, []);

  const toggleIndex = useCallback(() => {
    setIsCommandOpen(false);
    setIsIndexOpen((prev) => !prev);
  }, []);

  const openCommand = useCallback(() => {
    setIsIndexOpen(false);
    setIsCommandOpen(true);
  }, []);

  const closeCommand = useCallback(() => {
    setIsCommandOpen(false);
  }, []);

  const toggleCommand = useCallback(() => {
    setIsIndexOpen(false);
    setIsCommandOpen((prev) => !prev);
  }, []);

  const selectBuild = useCallback(
    (buildId: string | null) => {
      setSelectedBuildId(buildId);
      if (buildId) {
        setIsCommandOpen(false);
        setIsIndexOpen(false);
        const buildsEl = document.getElementById('builds');
        buildsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const build = FLAGSHIP_BUILDS.find((item) => item.id === buildId);
        showToast(`Selected ${build?.shortTitle ?? buildId}`);
      }
    },
    [showToast],
  );

  const scrollToSection = useCallback((sectionId: SectionId) => {
    setIsIndexOpen(false);
    setIsCommandOpen(false);
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const value = useMemo<AppUIContextValue>(
    () => ({
      activeSection,
      setActiveSection,
      isIndexOpen,
      openIndex,
      closeIndex,
      toggleIndex,
      isCommandOpen,
      openCommand,
      closeCommand,
      toggleCommand,
      selectedBuildId,
      selectBuild,
      portraitMode,
      setPortraitMode,
      toast,
      showToast,
      dismissToast,
      scrollToSection,
    }),
    [
      activeSection,
      isIndexOpen,
      openIndex,
      closeIndex,
      toggleIndex,
      isCommandOpen,
      openCommand,
      closeCommand,
      toggleCommand,
      selectedBuildId,
      selectBuild,
      portraitMode,
      toast,
      showToast,
      dismissToast,
      scrollToSection,
    ],
  );

  return <AppUIContext.Provider value={value}>{children}</AppUIContext.Provider>;
}

export function useAppUI(): AppUIContextValue {
  const ctx = useContext(AppUIContext);
  if (!ctx) {
    throw new Error('useAppUI must be used within AppUIProvider');
  }
  return ctx;
}
