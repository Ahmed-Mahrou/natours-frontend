import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Set VITE_USE_PROXY=true and VITE_API_URL=/api/v1 to run same-origin in dev.
// The dev server then forwards /api and /img to the real backend, so no CORS is involved.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.PROXY_TARGET || 'https://natourz.enzonic.dev';
  return {
    base: env.VITE_BASE || '/',
    plugins: [react()],
    server: {
      proxy:
        env.VITE_USE_PROXY === 'true'
          ? {
              '/api': { target, changeOrigin: true, secure: true },
              '/img': { target, changeOrigin: true, secure: true },
            }
          : undefined,
    },
  };
});
