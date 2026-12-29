import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const json = (file: string) => JSON.parse(readFileSync(join(import.meta.dirname, file), 'utf8'));
/** The name, the line and the colours: the idea's file (C:/dev/Baldr/concepts/examples/README.md). */
const game: { name: string; line?: string; look?: { sky?: string } } = json('data/game.json');
/**
 * data/app.json. `offline`: true, the whole game is kept on the phone and opens with no network, and the build fails when it
 * weighs more than `offline_limit_mb`. False: only the first page is kept, and it says that the game needs the net.
 */
const app: { offline: boolean; offline_limit_mb: number } = json('data/app.json');
const offline = process.env.OFFLINE ? process.env.OFFLINE !== '0' : app.offline;
const MB = 1024 * 1024;
const sky = game.look?.sky || '#1f5f7a';

/** The page's name and colours, and what the offline copy needs to know of the build. */
let outDir = '';
const firstStep = new Set(['index.html', 'manifest.webmanifest', 'pwa-192x192.png']);
function page(): Plugin {
  return {
    name: 'page',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
      if (/^([A-Za-z]:|[\\/])/.test(config.build.outDir)) outDir = config.build.outDir;
    },
    configureServer(server) {
      // With hmr off Vite does not notice a new file: files.ts would go on without it until the server is started again.
      const assets = join(import.meta.dirname, 'assets');
      server.watcher.add(assets);
      const look = (file: string): void => {
        if (!file.startsWith(assets)) return;
        const files = server.moduleGraph.getModulesByFile(join(import.meta.dirname, 'client/src/files.ts').replaceAll('\\', '/'));
        for (const m of files ?? []) server.moduleGraph.invalidateModule(m);
      };
      server.watcher.on('add', look).on('unlink', look);
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(sky.slice(i, i + 2), 16)) as [number, number, number];
        const ink = r * 0.3 + g * 0.59 + b * 0.11 > 150 ? '#1c2a22' : '#f8f4e8';
        return html.replaceAll('%GAME_NAME%', game.name.replace(/[&<>]/g, '')).replaceAll('%GAME_SKY%', sky).replaceAll('%GAME_INK%', ink);
      },
    },
    generateBundle(_options, bundle) {
      // The page's own script and what it needs before the game itself: all that an online-only game keeps.
      const add = (name: string): void => {
        const chunk = bundle[name];
        if (chunk?.type !== 'chunk' || firstStep.has(name)) return;
        firstStep.add(name);
        chunk.imports.forEach(add);
      };
      for (const chunk of Object.values(bundle)) if (chunk.type === 'chunk' && chunk.isEntry) add(chunk.fileName);
    },
  };
}

// The client lives in client/; rules/ sits beside it and is imported straight from source, with no build of its own.
export default defineConfig({
  root: 'client',
  publicDir: 'public',
  // Every path relative: the same build runs at the root of a domain and in a folder (GitHub Pages, itch.io).
  base: './',
  define: { __BUILT__: JSON.stringify(new Date().toISOString()), __OFFLINE__: JSON.stringify(offline) },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2022',
    // Every picture and sound a file of its own with a name of its own, none written into the script.
    assetsInlineLimit: 0,
    // Phaser alone is about 1.4 MB of script (360 kB gzipped); warn only above that.
    chunkSizeWarningLimit: 1500,
  },
  // host: true puts the server on the LAN too, so a phone on the same Wi-Fi can open the address Vite prints.
  // hmr: false: the page he plays on is never restarted by a file being saved here (Drok, Robin's rule). A page has the
  // new code when it is opened again.
  server: { port: 5173, strictPort: true, host: true, hmr: false },
  preview: { port: 4173, strictPort: true, host: true },
  plugins: [
    page(),
    VitePWA({
      // 'prompt' and no script of its own: a new copy waits until src/update.ts, before the game starts, lets it in.
      // With 'autoUpdate' it takes over under a running old build, whose files are then gone (Zite, 2026-11-23).
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: game.name,
        short_name: game.name,
        description: game.line ?? 'A game for the phone.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: sky,
        theme_color: sky,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      includeManifestIcons: false,
      workbox: {
        // Whatever the build holds, of any kind: a list of kinds is a list that forgets one (json at Drok; jpg and ogg at Zite).
        globPatterns: ['**/*'],
        // Notes that travel with a drop, and files that are the host's own (_headers, _worker.js) and no player's.
        globIgnores: ['**/*.md', '**/*.map', '_*'],
        // The limit is counted below, for all of it together, with words of our own.
        maximumFileSizeToCacheInBytes: Number.MAX_SAFE_INTEGER,
        inlineWorkboxRuntime: true,
        manifestTransforms: [
          (entries) => {
            const kept = offline ? entries : entries.filter((e) => firstStep.has(e.url));
            const mb = kept.reduce((sum, e) => sum + e.size, 0) / MB;
            if (mb > app.offline_limit_mb) {
              const big = [...kept].sort((a, b) => b.size - a.size).slice(0, 5).map((e) => `${e.url} ${(e.size / MB).toFixed(1)} MB`);
              throw new Error(`The offline copy is ${mb.toFixed(1)} MB, over the ${app.offline_limit_mb} of data/app.json. The largest: ${big.join(', ')}. Make them smaller, raise the limit, or set "offline": false.`);
            }
            console.log(`offline copy: ${kept.length} files, ${mb.toFixed(1)} MB of ${app.offline_limit_mb}${offline ? '' : ' (online only: the first page alone)'}`);
            // Each file with its fingerprint: a host in the middle of a publish answers a file it has not got yet with the
            // page and "200", and without this the page would be kept as a picture. So the whole new copy is refused, the
            // old one plays on, and the next opening asks again.
            return { manifest: kept.map((e) => ({ ...e, integrity: `sha256-${createHash('sha256').update(readFileSync(join(outDir, e.url))).digest('base64')}` })) };
          },
        ],
      },
      // Off in dev: the browser pane stays simple. `npm run build && npm run preview` has the real thing.
      devOptions: { enabled: false },
    }),
  ],
});
