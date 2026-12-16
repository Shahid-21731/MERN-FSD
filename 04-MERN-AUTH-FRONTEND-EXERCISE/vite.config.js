import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Replace this with your Exercise 3 Render URL, without a trailing slash.
const BACKEND = 'https://YOUR-BACKEND.onrender.com';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': { target: BACKEND, changeOrigin: true } } },
});
