import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiOrigin = (
    env.VITE_SERVER_URL ||
    env.VITE_API_URL?.replace(/\/api\/v1\/?$/, '') ||
    'http://localhost:5000'
  ).replace(/\/$/, '');

  // Strip browser LAN Origin so deployed CORS whitelist accepts proxied dev requests from phones
  const stripOrigin = (proxy) => {
    proxy.on('proxyReq', (proxyReq) => {
      proxyReq.removeHeader('origin');
    });
    proxy.on('proxyReqWs', (proxyReq) => {
      proxyReq.removeHeader('origin');
    });
  };

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiOrigin,
          changeOrigin: true,
          secure: true,
          configure: stripOrigin,
        },
        '/socket.io': {
          target: apiOrigin,
          changeOrigin: true,
          secure: true,
          ws: true,
          configure: stripOrigin,
        },
      },
    },
  };
});
