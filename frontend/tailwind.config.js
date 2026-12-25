/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        priority: {
          low: '#dbeafe',
          medium: '#fef3c7',
          high: '#fee2e2',
        },
        'priority-text': {
          low: '#1e40af',
          medium: '#92400e',
          high: '#991b1b',
        },
      },
    },
  },
  plugins: [],
}
