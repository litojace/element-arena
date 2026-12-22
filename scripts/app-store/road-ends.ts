/**
 * The gold road's hidden ends (docs/app-store-screenshots.md, "The road"):
 * an end that is not loose lies whole behind one sign, so no tip peeks out
 * from under it (22 Dec: the iPad's first shot, under "7 giant bosses").
 */
import type { Ctx } from "./compose";
import { ROAD_WIDTH, hiddenEnds } from "./road";

/**
 * A sign the road can end behind, in this shot's px: its middle, its size at
 * the least (what it covers for sure) and its tilt in degrees.
 */
export type Sign = {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  /** How far its solid shadow reaches past its right and bottom edges. */
  drop?: { x: number; y: number };
};

/** The signs of the shot being laid out. */
let signs: Sign[] = [];
export function clearSigns() {
  signs = [];
}
export function addSign(sign: Sign) {
  signs.push(sign);
}

/** Whether a round tip of radius r at (x, y) lies whole inside the sign. */
function hides(s: Sign, x: number, y: number, r: number) {
  const a = (-s.rot * Math.PI) / 180;
  const [dx, dy] = [x - s.x, y - s.y];
  const along = dx * Math.cos(a) - dy * Math.sin(a);
  const across = dx * Math.sin(a) + dy * Math.cos(a);
  const drop = s.drop ?? { x: 0, y: 0 };
  return (
    along - r >= -s.w / 2 &&
    along + r <= s.w / 2 + drop.x &&
    across - r >= -s.h / 2 &&
    across + r <= s.h / 2 + drop.y
  );
}

/** Once a shot is laid out: throws when a hidden end of the road shows. */
export function checkRoadEnds(c: Ctx) {
  const r = (ROAD_WIDTH.ink / 2) * c.u;
  for (const end of hiddenEnds(c)) {
    const x = end.x - c.index * c.width;
    if (x < 0 || x > c.width) continue;
    if (!signs.some((s) => hides(s, x, end.y, r)))
      throw new Error(
        `app store shot ${c.index + 1} (${c.width}x${c.height}): the road's end at x ${(x / c.width).toFixed(3)}, y ${(end.y / c.height).toFixed(3)} shows; keep it whole behind a sign (${signs.map((s) => s.name).join(", ") || "none here"})`,
      );
  }
}
