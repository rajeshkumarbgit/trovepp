/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Font faces: Montserrat 400 + 600, Source Serif 4 400, plus Montserrat 700 used only
    // by the photo banner headlines (font-heavy). "bold" maps to 600 so nothing gets faux-bolded.
    fontWeight: {
      normal: '400',
      semibold: '600',
      bold: '600',
      // Montserrat Bold: only for the last line of the photo banner headlines (matches the banner artwork)
      heavy: '700',
    },
    extend: {
      colors: {
        // Taken from the Trove P&P logo: green mark + sand "P&P" and diamonds
        brand: {
          green: '#265A40',
          deep: '#1C4430',
          night: '#12301F',
          sage: '#80A58E',
          gold: '#B8925A', // decoration only: fails contrast as text
          bronze: '#7F6031', // text-safe gold (5:1+ on white, cream, mint)
          sand: '#D9B37E',
          mint: '#E8EFEA',
          cream: '#FAF3E7',
        },
        ink: '#1A1F1C',
        muted: '#5B6660',
      },
      fontFamily: {
        sans: ['"Montserrat"', 'system-ui', 'sans-serif'],
        display: ['"Montserrat"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      maxWidth: {
        site: '80rem',
      },
    },
  },
  plugins: [],
};
