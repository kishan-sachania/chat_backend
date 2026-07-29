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
        // Base Neutral Palette
        base: {
          light: '#F8F9FA',
          dark: '#121212',
        },
        // Brand Accent
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
        // Surface Levels
        surface: {
          light: {
            card: '#FFFFFF',
            muted: '#F3F4F6',
            border: '#E5E7EB',
          },
          dark: {
            card: '#1E1E1E',
            muted: '#282828',
            border: '#2A2A2A',
          }
        }
      },
      borderRadius: {
        'br-xs': '4px',
        'bl-xs': '4px',
      },
      animation: {
        'bounce-delay-1': 'bounce 1.4s infinite 0.1s',
        'bounce-delay-2': 'bounce 1.4s infinite 0.2s',
        'bounce-delay-3': 'bounce 1.4s infinite 0.3s',
      }
    },
  },
  plugins: [],
};
