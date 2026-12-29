/**
 * Whether what lies on something touches it in the picture: measured on what
 * is drawn, not on the numbers that place it. For checks; any episode can ask
 * (episodes/ep3/clips/check-rests.mts does for episode 3).
 */
import { lay } from "../engine/lay-parts";
import { newCanvas } from "../engine/paint";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import type { Draw } from "../engine/within";
import { atJoint } from "./ears-by-box";

/** A spot this opaque, of 255, has something in it. */
const SEEN = 128;
/** Looked at about the middle of what lies there, so much of its width to each
 *  side: its round or tilted ends may stand clear. */
const ABOUT_MIDDLE = 0.08;

/** The first and the last row with something in it, by column. */
function rowsOf(draw: Draw, width: number, height: number) {
  const { canvas, c } = newCanvas(width, height);
  draw(c);
  const { data } = c.getImageData(0, 0, canvas.width, canvas.height),
    seen = (x: number, y: number) => data[(y * width + x) * 4 + 3] >= SEEN;
  return Array.from({ length: width }, (_, x) => {
    let [top, foot] = [0, height - 1];
    while (top < height && !seen(x, top)) top++;
    if (top === height) return undefined;
    while (!seen(x, foot)) foot--;
    return { top, foot };
  });
}
/** How far the foot of `over` reaches into the top of `under`, in pixels of a
 *  sheet that large, where that is least: below 0 there is air between them. */
export function overlap(
  { over, under }: { over: Draw; under: Draw },
  { width, height }: { width: number; height: number },
): number {
  const above = rowsOf(over, width, height),
    below = rowsOf(under, width, height),
    from = above.findIndex((it) => it),
    to = above.findLastIndex((it) => it);
  if (from < 0) throw new Error("Nothing lies there: `over` drew nothing");
  const middle = (from + to) / 2,
    half = Math.max(1, (to - from) * ABOUT_MIDDLE);
  let least = Infinity;
  for (let x = Math.ceil(middle - half); x <= middle + half; x++) {
    const [lies, wears] = [above[x], below[x]];
    if (lies && wears) least = Math.min(least, lies.foot - wears.top);
  }
  // (Its head is not under its middle at all.)
  return least === Infinity ? -Infinity : least;
}
/** The sheet its wearer is looked at on: so many pixels a rig unit however far
 *  off they are, and where their feet are on it. */
const LOOKED_AT = { width: 1000, height: 1200, unit: 6, feet: 1100 } as const;
/** The same for what lies on somebody's head, in rig units: a champion is 85
 *  high. `drawIt` puts it in the picture its wearer is in. */
export function restsOnHead(studio: Studio, p: Placed, drawIt: Draw) {
  const { width, unit, feet } = LOOKED_AT,
    zoom = unit / studio.sizeOf(p);
  const closeUp =
    (draw: Draw): Draw =>
    (c) => {
      c.translate(width / 2, feet);
      c.scale(zoom, zoom);
      c.translate(-p.x, -p.y);
      draw(c);
    };
  return (
    overlap(
      {
        over: closeUp(drawIt),
        under: closeUp((c) =>
          atJoint({ ...studio, c }, p, "head", () =>
            lay({ ...studio, c }, p, ["head"], "head"),
          ),
        ),
      },
      LOOKED_AT,
    ) / unit
  );
}
