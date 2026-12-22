import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="no-print pointer-events-none fixed right-4 top-20 z-[80] flex w-full max-w-sm flex-col gap-2.5 px-2 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => {
          const iconMap = {
            success: <CheckCircle2 className="h-5 w-5 text-emerald-400" />,
            error: <ShieldAlert className="h-5 w-5 text-rose-400" />,
            warning: <AlertTriangle className="h-5 w-5 text-amber-400" />,
            info: <Info className="h-5 w-5 text-cyan-400" />,
          };
          const borderMap = {
            success: 'border-emerald-400/35',
            error: 'border-rose-400/40',
            warning: 'border-amber-400/40',
            info: 'border-cyan-400/35',
          };
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.24 }}
              className={`glass-strong pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 ${borderMap[t.type]}`}
            >
              <div className="mt-0.5 shrink-0">{iconMap[t.type]}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.message && <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
