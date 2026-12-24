import { useCallback } from 'react';
import { useAppUI } from '@/context/AppUIContext';

export function useCopyToClipboard() {
  const { showToast } = useAppUI();

  return useCallback(
    async (text: string, toastMessage = 'COPIED TO CLIPBOARD') => {
      try {
        let copied = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(text);
            copied = true;
          } catch {
            copied = false;
          }
        }

        if (!copied) {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          textarea.select();
          copied = document.execCommand('copy');
          document.body.removeChild(textarea);
        }

        showToast(copied ? toastMessage : `COPY FAILED — ${text}`);
      } catch {
        showToast(`COPY FAILED — ${text}`);
      }
    },
    [showToast],
  );
}
