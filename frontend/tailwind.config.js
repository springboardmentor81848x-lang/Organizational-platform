/** Design tokens: soft pastels on a cool off-white, one rounded typeface. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'] },
      colors: {
        canvas: '#F7F6FB',
        ink: { DEFAULT: '#2E2B45', soft: '#6B6882', faint: '#A19FB5' },
        line: '#E8E6F2',
        lav: { 50: '#F3F1FC', 100: '#E7E3F8', 200: '#D3CCF2', 400: '#9D90E0', 500: '#8274D4', 600: '#6B5BC4' },
        mint: { 50: '#EEF9F4', 100: '#D6F0E4', 500: '#5DB491' },
        peach: { 50: '#FFF3EC', 100: '#FFE0D0', 500: '#E58A5E' },
        butter: { 50: '#FFFAE8', 100: '#FDF0B8', 500: '#C9A227' },
        sky: { 50: '#EFF6FD', 100: '#D6E8F8', 500: '#5B9BD5' },
        rose: { 50: '#FDF0F4', 100: '#F9D6E1', 500: '#D96B8C' },
      },
      boxShadow: { soft: '0 1px 2px rgba(46,43,69,.04), 0 6px 20px rgba(46,43,69,.05)' },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
}
