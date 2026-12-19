import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths let the built site run from any host or sub-folder.
  base: './',
  server: { port: 5178, strictPort: false },
  preview: { port: 4178, strictPort: false },
  build: {
    // The map library (about 1 MB) is its own chunk, loaded only as the Visit section nears.
    chunkSizeWarningLimit: 1200,
    // Three pages: the hospital's website, a page for each centre, and the patient services side.
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        centre: resolve(import.meta.dirname, 'centre.html'),
        owner: resolve(import.meta.dirname, 'owner.html'),
      },
    },
  },
});
