import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const target = 'http://localhost:4000';
const api = {
  '/api': { target, changeOrigin: true },
  '/uploads': { target, changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // lets phones on the same Wi-Fi open the site
    proxy: api,
  },
  preview: { port: 4173, host: true, proxy: api },
});
