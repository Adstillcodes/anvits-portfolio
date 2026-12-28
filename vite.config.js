import { defineConfig } from 'vite';
export default defineConfig({
  build: { modulePreload: { polyfill: false }, rollupOptions: { input: { home: 'index.html', freelance: 'freelance.html' } } },
});
