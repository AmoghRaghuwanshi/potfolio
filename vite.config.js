import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { entries } from './src/milestones/entries.js';

// Discover public files at build time and on each dev page load, without
// importing the original photos into JS or asking the host to list directories.
function milestonePhotos() {
  return {
    name: 'milestone-photos',
    transformIndexHtml(html, { path }) {
      if (!path.endsWith('/milestones/index.html')) return;
      const photos = {};
      for (const { id } of entries) {
        photos[id] = readdirSync(`public/milestones/${id}`, { withFileTypes: true })
          .filter(file => file.isFile() && /\.(jpe?g|png|webp|avif)$/i.test(file.name))
          .map(file => file.name)
          .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
          .map(name => `../milestones/${id}/${encodeURIComponent(name)}`);
      }
      return html.replace('<!--photos-->', JSON.stringify(photos));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [milestonePhotos()],
  build: {
    rollupOptions: {
      input: ['index.html', 'milestones/index.html'],
      output: {
        manualChunks: { three: ['three', 'three/addons/geometries/RoundedBoxGeometry.js', 'three/addons/environments/RoomEnvironment.js'] },
      },
    },
  },
});
