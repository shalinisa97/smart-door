import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: number | string;
  suffix?: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: 'cyan' | 'emerald' | 'rose' | 'amber' | 'blue' | 'violet';
  trend?: string;
}

const accentStyles = {
  cyan: 'from-cyan-500/20 to-blue-600/10 text-cyan-300 border-cyan-400/25',
  emerald: 'from-emerald-500/20 to-teal-600/10 text-emerald-300 border-emerald-400/25',
  rose: 'from-rose-500/20 to-orange-600/10 text-rose-300 border-rose-400/25',
  amber: 'from-amber-500/20 to-yellow-600/10 text-amber-300 border-amber-400/25',
  blue: 'from-blue-500/20 to-indigo-600/10 text-blue-300 border-blue-400/25',
  violet: 'from-violet-500/20 to-purple-600/10 text-violet-300 border-violet-400/25',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  suffix = '',
  subtitle,
  icon,
  accent = 'cyan',
  trend,
}) => {
  const [displayVal, setDisplayVal] = useState<number>(typeof value === 'number' ? 0 : 0);

  useEffect(() => {
    if (typeof value !== 'number') return;
    let start = 0;
    const duration = 650;
    const startTime = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * value);
      setDisplayVal(start);
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass-card relative overflow-hidden rounded-2xl p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">{title}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {typeof value === 'number' ? displayVal : value}
            {suffix && <span className="ml-0.5 text-base font-medium text-[var(--text-muted)]">{suffix}</span>}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentStyles[accent]}`}
        >
          {icon}
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="truncate text-[var(--text-muted)]">{subtitle}</span>}
          {trend && (
            <span className="shrink-0 rounded-full bg-white/5 px-2 py-0.5 font-medium text-cyan-300">
              {trend}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
};
