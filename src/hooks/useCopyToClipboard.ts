import { useCallback } from 'react';
import { useAppUI } from '@/context/AppUIContext';

export function useCopyToClipboard() {
  const { showToast } = useAppUI();

  return useCallback(
    async (text: string, toastMessage = 'COPIED TO CLIPBOARD') => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        showToast(toastMessage);
      } catch {
        showToast(`COPY FAILED — ${text}`);
      }
    },
    [showToast],
  );
}
