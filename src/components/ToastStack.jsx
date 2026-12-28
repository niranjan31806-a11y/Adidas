import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

export default function ToastStack() {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[120] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2 pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="pointer-events-auto flex items-center justify-between gap-3 bg-black px-4 py-3 text-white border border-[#262626]"
          >
            <div className="flex items-center gap-2.5 text-xs font-medium tracking-wide">
              {toast.tone === 'success' ? (
                <span className="flex h-4 w-4 shrink-0 items-center justify-center bg-white text-black">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              ) : (
                <Info className="h-4 w-4 shrink-0 text-[#A3A3A3]" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#A3A3A3] transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
