import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  // WhatsApp needs a full URL for the preview image. Vercel provides the domain at build time.
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const absoluteShareImage = {
    name: 'absolute-share-image',
    transformIndexHtml: (html: string) =>
      domain ? html.replace('content="/og-', `content="https://${domain}/og-`) : html,
  };
  return {
    plugins: [react(), tailwindcss(), absoluteShareImage],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
