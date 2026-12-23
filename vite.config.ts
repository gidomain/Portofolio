import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base keeps the static build portable (root domain or sub-path deploy).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
  },
});
