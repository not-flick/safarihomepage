import { defineConfig } from 'vite';

const port = Number(process.env.PORT);
if (!port) throw new Error('PORT environment variable is required.');

const basePath = process.env.BASE_PATH || '/';

export default defineConfig({
  base: basePath,
  root: '.',
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
