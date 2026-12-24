import { AnimatePresence, motion } from 'framer-motion';
import { useAppUI } from '@/context/AppUIContext';

export function Toast() {
  const { toast, dismissToast } = useAppUI();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 left-4 right-4 z-toast flex justify-center md:bottom-8 md:left-auto md:right-12 md:justify-end"
    >
      <AnimatePresence mode="wait">
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            className="pointer-events-auto flex min-h-[44px] items-center gap-3 rounded-[4px] border border-active bg-surface px-4 py-2.5 shadow-none"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-status-live"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] tracking-[0.06em] text-text-primary">
              {toast.message}
            </span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="ml-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] font-mono text-[10px] text-text-muted hover:text-text-primary"
            >
              ESC
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
