/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['selector', 'html:not(.light)'],
  theme: {
    extend: {
      colors: {
        white: 'rgb(var(--c-white) / <alpha-value>)',
        line: 'rgb(var(--c-white) / <alpha-value>)',
        night: {
          950: 'rgb(var(--c-night-950) / <alpha-value>)',
          900: 'rgb(var(--c-night-900) / <alpha-value>)',
          850: 'rgb(var(--c-night-850) / <alpha-value>)',
          800: 'rgb(var(--c-night-800) / <alpha-value>)',
          700: 'rgb(var(--c-night-700) / <alpha-value>)',
          600: 'rgb(var(--c-night-600) / <alpha-value>)',
        },
        brand: {
          300: '#9DB4FF',
          400: '#7BA0FF',
          500: '#5B8CFF',
          600: '#4070E8',
        },
        violet2: {
          400: '#A78BFF',
          500: '#9066FF',
          600: '#7C4DEB',
        },
        mist: {
          100: 'rgb(var(--c-mist-100) / <alpha-value>)',
          200: 'rgb(var(--c-mist-200) / <alpha-value>)',
          300: 'rgb(var(--c-mist-300) / <alpha-value>)',
          400: 'rgb(var(--c-mist-400) / <alpha-value>)',
          500: 'rgb(var(--c-mist-500) / <alpha-value>)',
          600: 'rgb(var(--c-mist-600) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        '7.5xl': '82rem',
      },
      fontSize: {
        'fluid-sm': 'clamp(0.875rem, 0.83rem + 0.22vw, 0.95rem)',
        'fluid-base': 'clamp(1rem, 0.95rem + 0.25vw, 1.075rem)',
        'fluid-lg': 'clamp(1.125rem, 1.07rem + 0.35vw, 1.25rem)',
        'fluid-xl': 'clamp(1.25rem, 1.15rem + 0.5vw, 1.45rem)',
        'fluid-2xl': 'clamp(1.5rem, 1.3rem + 1vw, 2rem)',
        'fluid-3xl': 'clamp(1.9rem, 1.6rem + 1.5vw, 2.6rem)',
        'fluid-4xl': 'clamp(2.25rem, 1.75rem + 2.5vw, 3.4rem)',
        'fluid-5xl': 'clamp(2.75rem, 2rem + 3.5vw, 4.5rem)',
      },
      letterSpacing: {
        ultra: '-0.04em',
        tight2: '-0.025em',
      },
      borderRadius: {
        '2.5xl': '1.25rem',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        marquee: 'marquee 36s linear infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
