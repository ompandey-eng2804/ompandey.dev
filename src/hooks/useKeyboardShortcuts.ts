import { useEffect } from 'react';
import { useAppUI } from '@/context/AppUIContext';

export function useKeyboardShortcuts(): void {
  const {
    isCommandOpen,
    isIndexOpen,
    selectedBuildId,
    selectedCredentialId,
    toggleCommand,
    closeCommand,
    closeIndex,
    selectBuild,
    selectCredential,
  } = useAppUI();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isCmdOrCtrl = event.metaKey || event.ctrlKey;
      if (isCmdOrCtrl && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        toggleCommand();
        return;
      }

      if (event.key === 'Escape') {
        if (isCommandOpen) {
          event.preventDefault();
          closeCommand();
          return;
        }
        if (selectedCredentialId !== null) {
          event.preventDefault();
          selectCredential(null);
          return;
        }
        if (selectedBuildId !== null) {
          event.preventDefault();
          selectBuild(null);
          return;
        }
        if (isIndexOpen) {
          event.preventDefault();
          closeIndex();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isCommandOpen,
    isIndexOpen,
    selectedBuildId,
    selectedCredentialId,
    toggleCommand,
    closeCommand,
    closeIndex,
    selectBuild,
    selectCredential,
  ]);
}
