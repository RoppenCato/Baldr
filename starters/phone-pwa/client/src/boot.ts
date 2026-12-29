// The page's first step, small and before everything else: a newer build is fetched first (update.ts), then a save that
// came in the address is laid in its place (move.ts), then the game starts. In that order: a save moved from a newer
// build must meet the newer build.
import { hasMove, receiveMove, savedByNewer } from './move.ts';
import { standing, tell } from './note.ts';
import { storageOrNull } from './settings.ts';
import { newerBuild } from './update.ts';

async function boot(): Promise<void> {
  console.log('[build]', __BUILT__);
  if (await newerBuild((text) => tell(text, 'Play the one I have'))) return;
  const storage = storageOrNull();
  const line = await receiveMove(storage);
  if (savedByNewer(storage)) {
    await tell('Your game was saved by a newer version of this game. It is safe. Close the game fully and open it again with the net on.', 'Try again');
    location.reload();
    return;
  }
  try {
    await import('./main.ts');
  } catch (e) {
    // Online only (data/app.json) and no net; or a host that has not got the whole build yet.
    console.error('[build] the game did not come', e);
    await tell(__OFFLINE__ ? 'The game could not be fetched.' : 'This game needs the net, and there is none just now.', 'Try again');
    location.reload();
    return;
  }
  await standing;
  if (line) void tell(line, 'Good');
}

// A link with a save in it, opened while the game is already up at the same address: only the part after # changes.
window.addEventListener('hashchange', () => hasMove(location.hash) && location.reload());
void boot();
