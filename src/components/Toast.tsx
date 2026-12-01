import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { ToastMessage } from '../types/quote';

interface ToastProps {
  toast: ToastMessage | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 flex justify-center sm:justify-end pb-[var(--app-safe-bottom,env(safe-area-inset-bottom))]"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#e3d6e8] dark:border-[#342e47] bg-[#fffcf7]/95 dark:bg-[#1e1a2a]/95 px-5 py-3 text-sm font-medium text-[#241934] dark:text-[#f6f4f0] shadow-[0_18px_40px_-14px_rgba(58,40,98,0.28)] backdrop-blur-md"
          >
            {toast.tone === 'success' && (
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e9f5ee] dark:bg-[#1e382b]">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#2d8558] dark:text-[#6fd19c]"
                  aria-hidden="true"
                />
              </span>
            )}
            {toast.tone === 'info' && (
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#efeafd] dark:bg-[#2b2447]">
                <Info
                  className="h-3.5 w-3.5 text-[#6447b8] dark:text-[#b9acff]"
                  aria-hidden="true"
                />
              </span>
            )}
            {toast.tone === 'error' && (
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fceceb] dark:bg-[#3a2224]">
                <AlertCircle
                  className="h-3.5 w-3.5 text-[#b84b44] dark:text-[#f2a29d]"
                  aria-hidden="true"
                />
              </span>
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
