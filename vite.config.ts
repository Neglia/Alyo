import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import path from 'path';
import {defineConfig} from 'vite';

// Opt-in HTTPS for phone/LAN Geolocation. Default HTTP so Cursor Simple Browser works.
const useHttps = process.env.VITE_DEV_HTTPS === '1';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), ...(useHttps ? [basicSsl()] : [])],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // HTTPS: run with VITE_DEV_HTTPS=1 (self-signed; needed for GPS on phones over LAN)
      proxy: {
        '/api': {
          // TTS proxy defaults to 3002 so it doesn't clash with Vite if 3000/3001 are taken
          target: 'http://localhost:3002',
          changeOrigin: true,
        },
      },
    },
  };
});
