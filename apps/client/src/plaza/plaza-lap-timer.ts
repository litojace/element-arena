/**
 * The Dash Track's timer on the HUD: the time, and a small note after it
 * (today's quest run, the quarter you are in, your best). Its digits change
 * every frame of a lap, so its two pieces are made once and only the text
 * that changed is written, in place (hud-dom.ts). Written as markup, each
 * frame parsed it, compared it and patched it in.
 */
import { setHudHidden, setHudText } from "../hud-dom";

/** Its pieces: the time's, then the note's. */
function pieces(timer: HTMLElement): [HTMLElement, HTMLElement] {
  if (timer.childElementCount !== 2)
    timer.replaceChildren(
      document.createElement("span"),
      document.createElement("small"),
    );
  return [
    timer.firstElementChild as HTMLElement,
    timer.lastElementChild as HTMLElement,
  ];
}
/** Show a lap's time in seconds, `note` small after it. */
export function showLapTime(timer: HTMLElement, seconds: number, note: string) {
  const [time, small] = pieces(timer);
  setHudText(time, seconds.toFixed(2));
  setHudText(small, note);
  setHudHidden(timer, false);
}
export const hideLapTime = (timer: HTMLElement) => setHudHidden(timer, true);
