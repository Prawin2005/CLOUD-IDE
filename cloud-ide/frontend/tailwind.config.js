/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      opacity: {
        '3': '0.03',
        '6': '0.06',
        '8': '0.08',
        '15': '0.15',
      },
      colors: {
        themeBase: 'var(--bg-base)',
        themePanel: 'var(--bg-panel)',
        themeCard: 'var(--bg-card)',
        themeBorder: 'var(--border-color)',
        themeText: 'var(--text-primary)',
        themeTextSecondary: 'var(--text-secondary)',
        themeAccentBlue: 'var(--accent-blue)',
        themeAccentPurple: 'var(--accent-purple)',
        themeAccentEmerald: 'var(--accent-emerald)',
        themeGlow: 'var(--glow-cyan)',
        themeInput: 'var(--input-bg)',
        themeInputBorder: 'var(--input-border)',
        themeInputFocus: 'var(--input-focus-border)',
      },
      boxShadow: {
        'premium': 'var(--shadow-premium)',
      }
    },
  },
  plugins: [],
}

