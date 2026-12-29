// The save board: take the save along to another address or device, or bring one in. As a link, as a file, or as text to
// copy by hand. Every save that is brought in puts the one that was here aside, and one press brings it back. A page
// element and not a picture, since a text field needs the phone's own keyboard and its Copy.
import app from '../../data/app.json';
import { hasAside, moveLink, putSave, readMoved, swapAside } from './move.ts';

export function openSavePanel(o: { save: string; slug: string; storage: Storage; note: (line: string) => void }): void {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', wide = false): HTMLElementTagNameMap[K] => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (wide) el.classList.add('wide');
    sheet.append(el);
    return el;
  };
  const press = (text: string, onTap: () => void, wide = false): HTMLButtonElement => {
    const b = add('button', text, wide);
    b.onclick = onTap;
    return b;
  };
  add('h2', 'Your save');
  const line = add('p', 'It lies on this device, under this address. Take it along to play on elsewhere.');
  const say = (text: string): void => {
    line.textContent = text;
  };
  const box = add('textarea');
  box.spellcheck = false;
  box.placeholder = 'Paste a save or its link here';

  // To the game online when this is the home link (data/app.json, online_address), otherwise a link to this very address.
  const online = app.online_address && !location.href.startsWith(app.online_address) ? app.online_address : '';
  const link = moveLink(online || location.href, o.save);
  void link.then((l) => (box.value = l));
  if (online) press('Move it to the game online', () => void link.then((l) => location.assign(l)), true);
  press('Copy the link', () => {
    void link.then(async (l) => {
      box.value = l;
      box.select();
      try {
        // Only on https or localhost; on the home link the text stands there marked, for the phone's own Copy.
        await navigator.clipboard.writeText(l);
        say('Copied. Open it where you want to play on.');
      } catch {
        say(document.execCommand('copy') ? 'Copied. Open it where you want to play on.' : 'Hold the text and choose Copy.');
      }
    });
  });
  press('Save as a file', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([o.save], { type: 'application/json' }));
    a.download = `${o.slug}-save-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    o.note('save given out as a file');
  });

  const bringIn = async (text: string): Promise<void> => {
    const save = await readMoved(text);
    if (save === 'newer') return say('That save is from a newer version of the game. Get the newest version here first.');
    if (save === 'broken') return say('That is not a save of this game. Nothing was changed.');
    putSave(o.storage, JSON.stringify(save));
    location.reload();
  };
  press('Open a file', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json,text/plain';
    input.onchange = () => void input.files?.[0]?.text().then(bringIn);
    input.click();
  });
  press('Use the text above', () => void bringIn(box.value));
  press('Bring back the one before', () => {
    swapAside(o.storage);
    location.reload();
  }).disabled = !hasAside(o.storage);
  press('Close', () => sheet.remove());
  document.body.append(sheet);
}
