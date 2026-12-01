import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss(), {
    name: 'portfolio-development-entry',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace('./assets/build/portfolio.js', '/ui/main.jsx')
        .replace('<link rel="stylesheet" href="assets/build/main.css">', '');
    }
  }],
  publicDir: false,
  build: {
    outDir: 'assets/build',
    assetsDir: '',
    emptyOutDir: true,
    rollupOptions: {
      input: 'ui/main.jsx',
      output: { entryFileNames: 'portfolio.js', assetFileNames: '[name][extname]' }
    }
  }
});
