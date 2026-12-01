import { defineConfig } from 'vite';

// Only scan the site entry for dependencies. scripts/render3d/index.html is an
// offline render helper that imports `three`, which is not part of this app;
// letting Vite crawl it makes the dependency scan fail on every dev start.
export default defineConfig({
  optimizeDeps: {
    entries: ['index.html'],
  },
});
