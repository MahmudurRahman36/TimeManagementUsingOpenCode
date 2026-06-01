/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pomodoro: {
          work: '#10b981',      // Green for work sessions
          'work-light': '#34d399',
          break: '#3b82f6',     // Blue for short breaks
          'break-light': '#60a5fa',
          'long-break': '#8b5cf6', // Purple for long breaks
          'long-break-light': '#a78bfa',
          background: '#f8fafc',
          surface: '#ffffff',
          text: '#1e293b',
          'text-light': '#64748b',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'progress': 'progress 1s linear',
      },
      keyframes: {
        progress: {
          '0%': { strokeDashoffset: '283' },
          '100%': { strokeDashoffset: '0' },
        }
      }
    },
  },
  plugins: [],
}