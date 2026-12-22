/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        navy: {
          950: '#040B16',
          900: '#071426',
          800: '#0B1F3A',
          700: '#112A4E',
        },
        electric: {
          DEFAULT: 'var(--color-primary, #176BFF)',
          light: 'var(--color-accent, #00D9FF)',
        },
        accent: 'var(--color-accent, #00D9FF)',
      },
      boxShadow: {
        glow: '0 0 28px -6px rgba(0, 217, 255, 0.45)',
        'glow-blue': '0 0 36px -8px rgba(23, 107, 255, 0.55)',
        glass: '0 20px 60px -15px rgba(2, 8, 20, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 1.5s infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 3.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '20%': { opacity: '0.8' },
          '80%': { opacity: '0.8' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
