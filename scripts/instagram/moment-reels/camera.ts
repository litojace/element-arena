/**
 * A moment Reel's camera (README.md here): both fighters always in the
 * picture, clear of the words at its top and of Instagram's own at its foot,
 * from wide to steadily closer over the film. It knows the whole take, so it
 * moves before the fight does.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import type { Shot } from "../../app-store/preview/director";
import { holds } from "../../pvp-video/moments/portrait";
import { FPS, PICTURE } from "./plan";

/** The part of the picture they stay in: its middle, px down. */
const FREE_MIDDLE = 1040;
/** The painted world, top and foot, in world units (arena-courts.ts): past it
 * there is nothing to see. */
const WORLD = { top: -280, bottom: 1180 };
/** Seconds looked ahead and behind, and averaged over each way. */
const LOOK = 0.6;
const SMOOTH = 0.8;

const near = (list: number[], i: number, n: number) =>
  list.slice(Math.max(0, i - n), i + n + 1);

/** A cosine-weighted average over `seconds` each way. */
function smooth(list: number[], seconds: number) {
  const n = Math.round(seconds * FPS);
  return list.map((_, i) => {
    let sum = 0,
      weight = 0;
    for (let k = -n; k <= n; k++) {
      const w = 1 + Math.cos((Math.PI * k) / (n + 1));
      sum += w * list[Math.max(0, Math.min(list.length - 1, i + k))];
      weight += w;
    }
    return sum / weight;
  });
}

/**
 * The camera over `where`, a frame each; `z` is against a view as wide as
 * `whole` world units.
 */
export function track(
  where: Spot[][],
  { wide, close }: { wide: number; close: number },
  whole: number,
): Shot[] {
  const raw = where.map(holds);
  const look = Math.round(LOOK * FPS);
  const least = raw.map((r) => r.wide);
  const widths = smooth(
    raw.map((_, i) =>
      Math.max(
        wide + (close - wide) * (i / Math.max(1, raw.length - 1)),
        ...near(least, i, look),
      ),
    ),
    SMOOTH,
  );
  const x = smooth(
    raw.map((r) => r.x),
    SMOOTH,
  );
  const y = smooth(
    raw.map((r) => r.y),
    SMOOTH,
  );
  return widths.map((w, i) => {
    const scale = w / PICTURE.width;
    const half = (PICTURE.height * scale) / 2;
    const middle = y[i] - (FREE_MIDDLE - PICTURE.height / 2) * scale;
    return {
      x: x[i],
      y: Math.max(WORLD.top + half, Math.min(WORLD.bottom - half, middle)),
      z: whole / w,
    };
  });
}

/** Where a spot of the court is in the picture (px). */
export function inPicture(
  spot: { x: number; y: number },
  shot: Shot,
  whole: number,
) {
  const scale = (PICTURE.width * shot.z) / whole;
  return {
    x: PICTURE.width / 2 + (spot.x - shot.x) * scale,
    y: PICTURE.height / 2 + (spot.y - shot.y) * scale,
  };
}
