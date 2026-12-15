import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss(), {
    name: 'portfolio-development-entry',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace(/\.\/assets\/build\/portfolio\.js(?:\?v=[\w-]+)?/, '/ui/main.jsx')
        .replace(/<link rel="stylesheet" href="assets\/build\/main\.css(?:\?v=[\w-]+)?">/, '');
    }
  }],
  // Pages serves the entry under assets/build with a cache-busting query.
  // Resolve preloads beside it and keep lazy chunks from re-importing the entry.
  base: './',
  publicDir: false,
  build: {
    outDir: 'assets/build',
    assetsDir: '',
    emptyOutDir: true,
    rollupOptions: {
      input: 'ui/main.jsx',
      output: {
        entryFileNames: 'portfolio.js',
        assetFileNames: asset => asset.names.includes('main.css') ? '[name][extname]' : '[name]-[hash][extname]',
        manualChunks: id => {
          if (id.endsWith('/ui/useModal.js')) return 'modal';
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id) || id.includes('commonjsHelpers')) return 'react';
        }
      }
    }
  }
});
