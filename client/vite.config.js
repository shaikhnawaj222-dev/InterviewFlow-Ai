import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function wellKnownMiddleware(req, res, next) {
  if (req.url?.startsWith('/.well-known/')) {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }
  next();
}

const wellKnown404Plugin = {
  name: 'well-known-404',
  configureServer(server) {
    server.middlewares.use(wellKnownMiddleware);
  },
  configurePreviewServer(server) {
    server.middlewares.use(wellKnownMiddleware);
  }
};

export default defineConfig({
  plugins: [react(), tailwindcss(), wellKnown404Plugin],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion']
        }
      }
    }
  }
});