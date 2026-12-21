import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@dama/shared'],
  },
  server: {
    port: 5173,
    host: true,
    allowedHosts: true,
    open: false,
  },
});
