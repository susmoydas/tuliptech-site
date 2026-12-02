import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const page = (name) => resolve(__dirname, `${name}.html`);

// Multi-page build: home plus the inner pages.
// Only scan the site pages for dependencies. scripts/render3d/index.html is an
// offline render helper that imports `three` and is not part of this app.
export default defineConfig({
  optimizeDeps: {
    entries: ['index.html', 'about.html', 'services.html', 'contact.html', 'privacy.html', 'terms.html'],
  },
  build: {
    rollupOptions: {
      input: {
        main: page('index'),
        about: page('about'),
        services: page('services'),
        contact: page('contact'),
        privacy: page('privacy'),
        terms: page('terms'),
      },
    },
  },
});
