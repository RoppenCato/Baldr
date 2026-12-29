import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// The page is index.html at the root; the towns' data files live in public/towns and are fetched at play time.
export default defineConfig({
  // Relative, as the manifest's own addresses below: the game then runs, and installs, from any folder of any site
  // (GitHub Pages puts it under /<repo>/, where '/' would be somebody else's page).
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    // Three.js is about 650 kB of script (170 kB gzipped); the starter is about 790 kB. Warn above the budget
    // (test/budget.test.js holds the same number).
    chunkSizeWarningLimit: 900,
  },
  // host: true puts the server on the LAN too, so a phone on the same Wi-Fi can open the address Vite prints.
  // The setup script gives a game its own port when another game on the PC holds this one (--port).
  server: { port: 5173, strictPort: true, host: true },
  preview: { port: 4173, strictPort: true, host: true },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: '{{GAME}}',
        short_name: '{{GAME}}',
        description: 'Drive around town.',
        lang: 'en',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'portrait',
        background_color: '#1b1f2a',
        theme_color: '#1b1f2a',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The town files are JSON and the recorded sounds OGG: cached too, so an installed game plays with no network.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,json,ogg}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
      // Off in dev: the browser pane and hot reload stay simple. `npm run build && npm run preview` has the real thing.
      devOptions: { enabled: false },
    }),
  ],
});
