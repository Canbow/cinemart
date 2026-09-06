/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ios: {
          blue: '#007AFF',
          orange: '#FF9500',
          yellow: '#FFD426',
          red: '#FF3B30',
          green: '#34C759',
          purple: '#AF52DE',
          indigo: '#5856D6',
          teal: '#5AC8FA',
          gray: '#8E8E93',
        },
        dark: {
          bg: '#08080a',
          card: '#121216',
          cardHover: '#18181f',
          surface: '#1d1d26',
          border: 'rgba(255, 255, 255, 0.08)',
          hairline: 'rgba(255, 255, 255, 0.12)',
          muted: '#8e8e93',
          subtext: '#a1a1aa',
        },
        light: {
          bg: '#f8f8fa',
          card: '#ffffff',
          cardHover: '#f4f4f6',
          surface: '#ededf2',
          border: 'rgba(0, 0, 0, 0.07)',
          hairline: 'rgba(0, 0, 0, 0.1)',
          ink: '#1d1d1f',
          muted: '#6e6e73',
        }
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'ios': '0 4px 20px -2px rgba(0, 0, 0, 0.25)',
        'poster': '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'pop': 'pop 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'pulse-subtle': 'pulseSubtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.95)' },
          '100%': { transform: 'scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.85 },
        }
      }
    },
  },
  plugins: [],
}
