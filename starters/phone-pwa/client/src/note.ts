// What the page says itself, outside the game's canvas: the name while the game loads, "Getting the new version…", "This
// game needs the net", "Your game was moved here". The whole screen before the game stands, a strip at the top after.

const box = document.getElementById('note')!;

/** Say it. With a button: the promise is kept when he presses it, and the note goes away. */
export function tell(text: string, button?: string): Promise<void> {
  const words = document.createElement('span');
  words.textContent = text;
  box.replaceChildren(words);
  box.hidden = false;
  return new Promise((done) => {
    if (!button) return;
    const b = document.createElement('button');
    b.textContent = button;
    b.onclick = () => {
      box.hidden = true;
      done();
    };
    box.append(b);
  });
}

let stands: () => void;
/** Kept when the game's pictures are in and its first scene begins. */
export const standing = new Promise<void>((done) => (stands = done));

/** The game stands: the name goes away, and what is said from now on is a strip at the top. */
export function gameStands(): void {
  box.hidden = true;
  box.classList.add('strip');
  stands();
}
