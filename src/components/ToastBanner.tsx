import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { EDITORIAL_EASE } from '../lib/motionConfig.ts';

export interface ToastNotice {
  id: string;
  kind: 'success' | 'error';
  message: string;
}

interface ToastBannerProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className={`pointer-events-auto rounded-2xl p-4 liquid-glass-dark flex items-start gap-3 shadow-2xl ${
              toast.kind === 'error'
                ? 'bg-[#2A1123]/95 border-rose-400/40'
                : 'bg-[#17112E]/95 border-[#B69BFF]/35'
            }`}
          >
            {toast.kind === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            )}
            <p className="text-xs text-white/90 leading-relaxed flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-white/55 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
