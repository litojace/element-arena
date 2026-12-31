/**
 * Checks that no word, count or logo lies over a fighter, its name or its
 * health bar (README.md here), from where both stand and the film's camera.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import { RULES } from "../../../packages/shared/src/index";
import type { Box } from "../../tiktok/safe-zone";
import { inPicture } from "./camera";
import type { Filmed } from "./overlay";
import { PICTURE } from "./plan";

/** A fighter with its name and bar, in world units round its feet. */
const BODY = { side: 38, top: 88, foot: 12 };

/** How high a jump lifts a fighter at its top, in world units, as the game
 * draws it (arena-scene.ts). */
const JUMP = 45;

/** Where a fighter stands, and how high over it a jump has it (dump.ts). */
export type Seen = Spot & { up?: number };

/** World units a fighter is off the ground with `airborne` seconds to go. */
export const liftOf = (airborne: number) =>
  airborne <= 0
    ? 0
    : Math.round(
        JUMP *
          Math.sin(Math.PI * (1 - Math.min(1, airborne / RULES.jumpDuration))),
      );

export function bodyIn(
  spot: Seen,
  shot: Filmed["shots"][number],
  whole: number,
) {
  const at = inPicture({ x: spot.x, y: spot.y - (spot.up ?? 0) }, shot, whole);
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
