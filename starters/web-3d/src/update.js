// The newest build on open. An installed game answers from its own copy, so after a publish it would run the old build once more; and once the new copy takes over behind its back, the
// old build asks for files that are gone, and the host answers a missing file with the page and "200" (Zite, on Robin's phone, 2026-11-23). So: before the game starts, ask for a newer
// build, wait for it, reload into it once; the new copy never takes over by itself (vite.config.js, registerType 'prompt'). Whatever goes wrong, he plays a whole game, old or new.
// The same cure as in starters/phone-pwa/client/src/update.ts, where `npm run installed` proves it.
const ASK = 4000, FETCH = 20000, TAKE = 5000, AGAIN = 60000, RELOADED = 'game.reloadedAt';
const within = (p, ms) => Promise.race([p, new Promise((done) => setTimeout(() => done(undefined), ms))]);
const justReloaded = () => { try { return Date.now() - Number(sessionStorage.getItem(RELOADED) ?? 0) < AGAIN; } catch { return true; } };      // no memory of it: rather an old build than a page that reloads for ever
/** Has this new copy come down whole? False when a file of it did not (a host in the middle of a publish). */
const downloaded = (w) => new Promise((done) => { const look = () => { if (w.state === 'redundant') done(false); else if (w.state !== 'installing') done(true); }; w.addEventListener('statechange', look); look(); });
async function take(w) { const taken = new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', () => done(true), { once: true })); w.postMessage({ type: 'SKIP_WAITING' }); if (!(await within(taken, TAKE))) return false; sessionStorage.setItem(RELOADED, String(Date.now())); location.reload(); return true; }

/** Before the game starts. True: the page is reloading into a newer build, start nothing. */
export async function newerBuild(tell) {
  const sw = navigator.serviceWorker; if (!sw?.controller || justReloaded()) return false;
  try {
    const reg = await within(sw.getRegistration(), ASK); if (!reg) return false; await within(reg.update(), ASK).catch(() => {});
    const coming = reg.installing ?? reg.waiting; if (!coming) return false; tell('Getting the new version'); if (await within(downloaded(coming), FETCH)) return await take(coming);
  } catch (e) { console.warn('could not ask for a newer build', e); }
  return false;
}
/** Once the game stands: keep a copy of it on this device, so that it opens with no network. */
export async function keepCopy() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !isSecureContext) return;
  try { await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }); await navigator.storage?.persist?.(); } catch (e) { console.info('no copy is kept:', String(e)); }
}
