import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { reports } from './report-server.js';

// The name, the line and the colours of the page come from the idea's own file.
const game = JSON.parse(readFileSync(new URL('./data/game.json', import.meta.url), 'utf8')), name = /\{\{/.test(game.name) ? 'The green valley' : game.name, sky = /^#[0-9a-f]{6}$/i.test(game.look?.sky || '') ? game.look.sky : '#4f93d6', clean = (s) => String(s || '').replace(/[&<>"]/g, '');
const page = { name: 'page', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%GAME_NAME%', clean(name)).replaceAll('%GAME_LINE%', clean(game.line)).replaceAll('%GAME_SKY%', sky) } };

const MB = 1024 * 1024, KEPT_MB = 8;      // more than this is not laid on a phone without a thought

export default defineConfig({
  base: './',      // every path relative: the same build runs at the root of a site and in a folder of one (GitHub Pages)
  define: { __BUILT__: JSON.stringify(process.env.BUILT || new Date().toISOString()) },
  build: { target: 'es2022', chunkSizeWarningLimit: 1100, assetsInlineLimit: 0 },      // three.js is about 700 kB of script, 180 packed; the game 280 more, 100 packed
  // host: true lets a phone on the same Wi-Fi open the address Vite prints. A port of its own: tools/concept.mjs of Baldr writes another here.
  server: { port: 5190, strictPort: true, host: true, hmr: false },      // hmr off: the page he plays on is never begun anew because a file was saved; open it again for the new code
  preview: { port: 4190, strictPort: true, host: true },
  test: { include: ['test/**/*.test.js'], testTimeout: 60000 },
  plugins: [
    page, reports(),
    VitePWA({
      registerType: 'prompt', injectRegister: false,      // a new copy waits until src/update.js, before the game starts, lets it in: with 'autoUpdate' it takes over under a running old build, whose files are then gone
      manifest: {
        name, short_name: name, description: game.line || 'A game.', lang: 'en', start_url: './', scope: './', display: 'fullscreen', orientation: 'any', background_color: sky, theme_color: sky,
        icons: [{ src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' }, { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' }, { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
      },
      // Everything but the music is kept on the device; the music comes from the net, and is kept once heard.
      workbox: {
        globPatterns: ['**/*'], globIgnores: ['**/*.md', '**/*.map', '_*', '**/music_*.mp3'], maximumFileSizeToCacheInBytes: 6 * MB, inlineWorkboxRuntime: true,
        // Each file with its fingerprint: a host in the middle of a publish answers a file it has not got yet with the page and "200"; so the half copy is refused whole, the old one plays on, and the next opening asks again.
        manifestTransforms: [(entries) => {
          const mb = entries.reduce((sum, e) => sum + e.size, 0) / MB; if (mb > KEPT_MB) throw new Error(`What is kept on the device is ${mb.toFixed(1)} MB, over the ${KEPT_MB} of vite.config.js. The largest: ${[...entries].sort((a, b) => b.size - a.size).slice(0, 5).map((e) => `${e.url} ${(e.size / MB).toFixed(1)}`).join(', ')}`);
          console.log(`kept on the device: ${entries.length} files, ${mb.toFixed(1)} MB`); return { manifest: entries.map((e) => ({ ...e, integrity: `sha256-${createHash('sha256').update(readFileSync(new URL(`./dist/${e.url}`, import.meta.url))).digest('base64')}` })) };
        }],
      },
      includeManifestIcons: false,
      devOptions: { enabled: false },
    }),
  ],
});
