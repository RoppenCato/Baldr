// The newest build on open. An installed game answers from its own copy, so after a publish it would run the old build once
// more; and once the new copy takes over behind its back, the old build asks for files that are gone, and the host answers
// a missing file with the page and "200": pictures stay empty (Zite, on Robin's phone, 2026-11-23). So:
//   before the game starts, ask for a newer build, wait for it, reload into it once;
//   the new copy never takes over by itself (vite.config.ts, registerType 'prompt'): until this file says so, the old
//   build keeps every file it has. Whatever goes wrong, he plays a whole game, old or new.
// Proved by `npm run installed` (tools/dev/installed.mjs).

/** How long to wait for the site's answer, for the new build to come down, and for it to take over. */
const ASK_MS = 4000;
const FETCH_MS = 20000;
const TAKE_MS = 5000;
/** Never two reloads within this time, whatever a host answers. */
const AGAIN_MS = 60000;
/** A game that lay in the background this long asks again when it is brought to the front. */
const AWAY_MS = 10 * 60000;
const RELOADED = 'newgame.reloadedAt';

/** What the promise gives, or undefined when it takes longer than `ms`. */
function within<T>(p: Promise<T>, ms: number): Promise<T | undefined> {
  return Promise.race([p, new Promise<undefined>((done) => setTimeout(() => done(undefined), ms))]);
}

function justReloaded(): boolean {
  try {
    return Date.now() - Number(sessionStorage.getItem(RELOADED) ?? 0) < AGAIN_MS;
  } catch {
    // No memory of it: rather an old build than a page that reloads for ever.
    return true;
  }
}

/** Has this new copy come down whole? False when a file of it did not (a host in the middle of a publish). */
function downloaded(worker: ServiceWorker): Promise<boolean> {
  return new Promise((done) => {
    const look = (): void => {
      if (worker.state === 'redundant') done(false);
      else if (worker.state !== 'installing') done(true);
    };
    worker.addEventListener('statechange', look);
    look();
  });
}

/** Let the waiting copy take over, and reload into it. False when it would not. */
async function take(worker: ServiceWorker): Promise<boolean> {
  const taken = new Promise<true>((done) => navigator.serviceWorker.addEventListener('controllerchange', () => done(true), { once: true }));
  worker.postMessage({ type: 'SKIP_WAITING' });
  if (!(await within(taken, TAKE_MS))) return false;
  sessionStorage.setItem(RELOADED, String(Date.now()));
  location.reload();
  return true;
}

/**
 * Before the game starts. True: the page is reloading into a newer build, start nothing. `tell` shows a line while he waits
 * and gives a promise that is kept when he would rather play the build he has.
 */
export async function newerBuild(tell: (text: string) => Promise<void>): Promise<boolean> {
  // No copy at work here (the first visit, the home link, the dev server): the page came from the network and is new.
  const sw = navigator.serviceWorker as ServiceWorkerContainer | undefined;
  if (!sw?.controller || justReloaded()) return false;
  try {
    const reg = await within(sw.getRegistration(), ASK_MS);
    if (!reg) return false;
    // No network: update() says no at once, or never answers. One that came down last time is still taken.
    await within(reg.update(), ASK_MS).catch((e: unknown) => console.log('[build] no answer from the site:', String(e)));
    const coming = reg.installing ?? reg.waiting;
    if (!coming) return false;
    const sooner = tell('Getting the new version…').then(() => false);
    if (await within(Promise.race([downloaded(coming), sooner]), FETCH_MS)) return await take(coming);
    console.log('[build] the new version is not here yet: playing the one there is');
  } catch (e) {
    console.warn('[build] could not ask for a newer build', e);
  }
  return false;
}

/** Once the game stands: keep a copy of it on this device, so that it opens with no network. */
export async function keepCopy(log: (text: string) => void): Promise<void> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    const first = reg.installing;
    if (first && !reg.active) log((await downloaded(first)) ? `${__OFFLINE__ ? 'the game' : 'the first page'} is kept on this device` : 'the copy for playing with no network did not come whole');
    // Asks the browser not to throw the copy and the save away when the phone is full. Chrome decides by itself, no question.
    await navigator.storage?.persist?.();
  } catch (e) {
    log(`no copy kept: ${String(e)}`);
  }
}

/** A newer build that came while he plays: `ready` is called with what takes it. Never by itself: he may be in the middle of something. */
export function watchForNewer(ready: (take: () => void) => void): void {
  if (!navigator.serviceWorker?.controller) return;
  let away = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') away = Date.now();
    else if (Date.now() - away > AWAY_MS) void look();
  });
  const look = async (): Promise<void> => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg?.update().catch(() => undefined);
    const coming = reg?.installing ?? reg?.waiting;
    if (coming && (await downloaded(coming))) ready(() => void take(coming));
  };
}
