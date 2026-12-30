/**
 * Checks that no word, count or logo lies over a fighter, its name or its
 * health bar (README.md here), from where both stand and the film's camera.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import type { Box } from "../../tiktok/safe-zone";
import { inPicture } from "./camera";
import type { Filmed } from "./overlay";
import { PICTURE } from "./plan";

/** A fighter with its name and bar, in world units round its feet. */
const BODY = { side: 38, top: 88, foot: 12 };

export function bodyIn(
  spot: Spot,
  shot: Filmed["shots"][number],
  whole: number,
) {
  const at = inPicture(spot, shot, whole);
  const k = (PICTURE.width * shot.z) / whole;
  return {
    x: at.x - BODY.side * k,
    y: at.y - BODY.top * k,
    width: 2 * BODY.side * k,
    height: (BODY.top + BODY.foot) * k,
  };
}

export const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;
