/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui'],
        mono: ['Roboto Mono', 'ui-monospace', 'SFMono-Regular'],
      },
      colors: {
        primary: {
          DEFAULT: '#4f46e5', // indigo-600
          dark: '#312e81', // indigo-900
          light: '#c7d2fe', // indigo-200
        },
        secondary: {
          DEFAULT: '#fbbf24', // amber-400
        },
        canvas: '#f4f5fe',
      },
      boxShadow: {
        lg: '0 8px 24px -10px rgb(49 46 129 / 0.18), 0 2px 6px -2px rgb(49 46 129 / 0.08)',
        xl: '0 18px 40px -16px rgb(49 46 129 / 0.25), 0 4px 10px -4px rgb(49 46 129 / 0.08)',
      },
      animation: {
        'bounce-short': 'bounce 0.5s infinite',
        'pop-in': 'pop-in 0.4s ease-out',
        shake: 'shake 0.4s ease-in-out',
        'score-pulse': 'score-pulse 0.4s ease-out',
        'flame-flicker': 'flame-flicker 1.2s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'particle-rise': 'particle-rise 1.8s linear infinite',
        'gold-shimmer': 'gold-shimmer 2.5s ease-in-out infinite',
        'quest-pulse': 'quest-pulse 1s ease-in-out infinite',
        weigh: 'weigh 0.7s ease-in-out infinite',
        'countdown-pop': 'countdown-pop 0.35s ease-out',
        'medal-drop': 'medal-drop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'medal-shine': 'medal-shine 1.6s ease-in-out 0.5s both',
        'grade-burst': 'grade-burst 0.9s ease-out both',
        'grade-label-pop': 'grade-label-pop 0.6s ease-out both',
        'rise-in': 'rise-in 0.5s ease-out both',
        'draw-line': 'draw-line 0.9s ease-in-out both',
      },
      keyframes: {
        weigh: {
          '0%, 100%': { transform: 'translateY(8px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pop-in': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '60%': { transform: 'scale(1.1)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-6px)' },
          '75%': { transform: 'translateX(6px)' },
        },
        'score-pulse': {
          '0%': { transform: 'scale(0.8)' },
          '50%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)' },
        },
        'flame-flicker': {
          '0%, 100%': { transform: 'scale(1) translateY(0)' },
          '50%': { transform: 'scale(1.06) translateY(-0.5px)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
        'particle-rise': {
          '0%': { transform: 'translateY(0)', opacity: '0' },
          '20%': { opacity: '1' },
          '100%': { transform: 'translateY(-9px)', opacity: '0' },
        },
        'gold-shimmer': {
          '0%, 100%': { opacity: '0.75', filter: 'saturate(1)' },
          '50%': { opacity: '1', filter: 'saturate(1.4)' },
        },
        'quest-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.18)', opacity: '0.65' },
        },
        'countdown-pop': {
          '0%': { transform: 'scale(1.3)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'medal-drop': {
          '0%': { transform: 'scale(0.2) rotate(-200deg)', opacity: '0' },
          '70%': { transform: 'scale(1.15) rotate(10deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        'medal-shine': {
          '0%': { transform: 'translateX(-120%) skewX(-20deg)' },
          '100%': { transform: 'translateX(220%) skewX(-20deg)' },
        },
        'grade-burst': {
          '0%': { transform: 'scale(0.3)', opacity: '0.9' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        'grade-label-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.45)' },
          '100%': { transform: 'scale(1.1)' },
        },
        'draw-line': {
          '0%': { strokeDashoffset: '1' },
          '100%': { strokeDashoffset: '0' },
        },
        'rise-in': {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
