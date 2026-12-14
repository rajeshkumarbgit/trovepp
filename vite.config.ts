import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs: the same build works at the domain root or in a subfolder (e.g. /demo/)
  base: './',
  server: {
    // In dev, forward the enquiry form to PHP's built-in server (`npm run php`)
    proxy: {
      '/enquiry.php': 'http://localhost:8000',
    },
  },
  css: {
    preprocessorOptions: {
      scss: { api: 'modern-compiler' },
    },
  },
});
