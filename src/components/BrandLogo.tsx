import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  onClick?: () => void;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  onClick,
  className = '',
}) => {
  const dim = size === 'sm' ? 34 : size === 'lg' ? 50 : 40;
  const textClass = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-center gap-3 text-left focus:outline-none ${onClick ? 'cursor-pointer' : 'cursor-default'} ${className}`}
    >
      <div
        className="relative flex shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105"
        style={{ width: dim, height: dim }}
      >
        <div
          className="absolute inset-0 rounded-xl opacity-60 blur-md transition-opacity duration-300 group-hover:opacity-90"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
          }}
        />
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 drop-shadow-[0_4px_12px_rgba(0,217,255,0.45)]"
        >
          <defs>
            <linearGradient id="sd-shield-bg" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D2548" />
              <stop offset="100%" stopColor="#050F1E" />
            </linearGradient>
            <linearGradient id="sd-edge" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#176BFF" />
              <stop offset="100%" stopColor="#00D9FF" />
            </linearGradient>
          </defs>
          {/* Digital Security Shield */}
          <path
            d="M24 3.5L40.5 10.2V23.2C40.5 33.4 33.2 41.3 24 44.5C14.8 41.3 7.5 33.4 7.5 23.2V10.2L24 3.5Z"
            fill="url(#sd-shield-bg)"
            stroke="url(#sd-edge)"
            strokeWidth="2.2"
          />
          {/* Minimal 3D Door inside Shield */}
          <rect
            x="16.5"
            y="12.5"
            width="15"
            height="22"
            rx="2"
            stroke="#00D9FF"
            strokeWidth="1.8"
            strokeOpacity="0.85"
          />
          <path
            d="M19 14.5L28 13V33.8L19 32.3V14.5Z"
            fill="url(#sd-edge)"
            fillOpacity="0.28"
            stroke="#7CEEFF"
            strokeWidth="1.3"
          />
          {/* Digital Lock Core */}
          <circle cx="25.5" cy="23.5" r="1.8" fill="#00D9FF" />
          <path d="M25.5 25.3V27.6" stroke="#00D9FF" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`font-display font-bold tracking-[0.14em] ${textClass}`}>
          SMART <span style={{ color: 'var(--color-accent)' }}>DOOR</span>
        </div>
        {showTagline && (
          <div className="mt-0.5 text-[10px] font-medium tracking-[0.18em] uppercase text-[var(--text-muted)]">
            Your Home. Your Control.
          </div>
        )}
      </div>
    </button>
  );
};
