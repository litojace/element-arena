/*
 * The raid's callout (the line under the boss bar that says what to do now)
 * and the fighters' plates that pass behind it: such a plate fades, so no
 * name runs through the line. Where the line is comes from a ResizeObserver,
 * which tells it right after the page's own layout: nothing here makes the
 * browser lay the page out, and no frame measures anything.
 */

/** The line's box, in the arena frame's CSS pixels (as the plates are). */
export interface CalloutBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
/** A plate: the middle of its foot, and its size (PlateBox). */
interface Plate {
  x: number;
  bottom: number;
  w: number;
  h: number;
}

/** A plate behind the line keeps this much of itself. */
const BEHIND = "0.25";

let box: CalloutBox | null = null;
/** Where the line is now, or null with no line on the arena. */
export const calloutBox = () => box;

let sizes: ResizeObserver | undefined;
/** Follow a raid HUD's line, called when the HUD is built (raid-ui.ts). */
export function watchCallout(hud: HTMLElement) {
  sizes?.disconnect();
  box = null;
  if (typeof ResizeObserver === "undefined") return;
  const line = hud.querySelector<HTMLElement>(".raid-callout");
  const frame = document.getElementById("game")?.parentElement;
  if (!line || !frame) return;
  sizes = new ResizeObserver(() => {
    const r = line.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    box =
      r.width && r.height
        ? {
            left: r.left - f.left,
            right: r.right - f.left,
            top: r.top - f.top,
            bottom: r.bottom - f.top,
          }
        : null;
  });
  // Its words change its width; a turned phone or a resized window changes
  // the HUD's or the frame's.
  for (const el of [line, hud, frame]) sizes.observe(el);
}

/** Whether a plate meets the line. */
export const behindCallout = (line: CalloutBox | null, plate: Plate) =>
  !!line &&
  plate.w > 0 &&
  plate.x + plate.w / 2 > line.left &&
  plate.x - plate.w / 2 < line.right &&
  plate.bottom > line.top &&
  plate.bottom - plate.h < line.bottom;

/** How much of a plate shows: a fallen fighter's is dim, one behind the
 * line fades (the fade itself is the theme's, battle-hud.css). `shown`: how
 * much a story's own words over the court leave of it, 0 to 1. `seen`: how
 * much its own skin's scene does, which may stand where it is. */
export function plateOpacity(
  alive: boolean,
  behind: boolean,
  shown = 1,
  seen = 1,
) {
  const whole = seen < 1 ? seen : behind ? Number(BEHIND) : alive ? 1 : 0.4;
  // (In hundredths: a plate fading in or out is written only as it changes.)
  return String(Math.round(whole * shown * 100) / 100);
}
