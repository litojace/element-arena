/**
 * A small Keeper's other faces (docs/den-keepers.md, "What each one does"):
 * closed eyes and tap faces wait unseen over the one at rest, and are worn
 * for a while. Put on and taken off by a short fade (den-keepers.css
 * `.dk-face`), so a face held for a second or two is no running animation.
 */

/** The fade in den-keepers.css, on or off, ms. */
const FADE_MS = 90;

interface Wearing {
  timers: ReturnType<typeof setTimeout>[];
  faces: readonly HTMLElement[];
  /** Until when, by performance.now(). */
  until: number;
}
const wearing = new WeakMap<HTMLElement, Wearing>();

/** Back to its face at rest, whatever it had on or was about to. */
export function bareFace(keeper: HTMLElement) {
  const now = wearing.get(keeper);
  if (!now) return;
  now.timers.forEach(clearTimeout);
  for (const el of now.faces) el.classList.remove("is-worn");
  wearing.delete(keeper);
}

/** These faces for `ms`, fades and all, `at` ms from now; no others. */
export function wearFace(
  keeper: HTMLElement,
  faces: readonly HTMLElement[],
  ms: number,
  at = 0,
) {
  bareFace(keeper);
  const on = () => {
    for (const el of faces) el.classList.add("is-worn");
  };
  const off = setTimeout(() => bareFace(keeper), at + ms - FADE_MS),
    timers = [off];
  if (at) timers.push(setTimeout(on, at));
  else on();
  wearing.set(keeper, { timers, faces, until: performance.now() + at + ms });
}

/** It has another face on, or is about to. */
export const wearsFace = (keeper: HTMLElement) =>
  performance.now() < (wearing.get(keeper)?.until ?? 0);
