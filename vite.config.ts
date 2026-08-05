import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function sitesWorker(): Plugin {
  return {
    name: 'solitaire-sites-worker',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'server/index.js',
        source: `export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const acceptsHtml = (request.headers.get('accept') || '').includes('text/html');
    if (response.status === 404 && request.method === 'GET' && acceptsHtml) {
      const fallback = new URL('/index.html', request.url);
      return env.ASSETS.fetch(new Request(fallback, request));
    }
    return response;
  }
};
`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), sitesWorker()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
    },
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
