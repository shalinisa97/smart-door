import React from 'react';
import { motion } from 'framer-motion';
import { BrandLogo } from './BrandLogo';

export const LoadingScreen: React.FC = () => (
  <motion.div
    initial={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.45 }}
    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040B16]"
  >
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center"
    >
      <BrandLogo size="lg" showTagline />
      <div className="mt-8 h-1 w-52 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-1/2 rounded-full"
          style={{ background: 'linear-gradient(90deg, transparent, #176BFF, #00D9FF, transparent)' }}
        />
      </div>
      <p className="mt-3 text-[11px] uppercase tracking-[0.26em] text-slate-400">
        Initializing 3D Security Engine
      </p>
    </motion.div>
  </motion.div>
);
