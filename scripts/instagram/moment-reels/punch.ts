/**
 * A camera punch (README.md here): on a blow the picture jumps a little closer
 * between the two fighters and eases back, over running play. The game's own
 * camera moves (record.spec.ts), so names, numbers and overlays follow.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import type { Shot } from "../../app-store/preview/director";
import { eased } from "./camera";
import { FPS } from "./plan";

/** How much closer, the frames in and the seconds back out. */
const CLOSER = 0.08;
const IN = 4;
const BACK_OUT = 0.5;
/** A fighter's middle above its feet, in world units. */
const MIDDLE = 38;

/** How far in a punch landing on frame 0 is on frame `f`, 0 to 1. */
export const punchAt = (f: number) =>
  f < 0
    ? 0
    : f < IN
      ? Math.sin(((f + 1) / IN) * (Math.PI / 2))
      : 1 - eased((f - IN + 1) / (BACK_OUT * FPS));

/** The same camera with a punch on each of the frames `on`. */
export const punched = (shots: Shot[], where: Spot[][], on: number[]) =>
  shots.map((shot, f): Shot => {
    const k = Math.max(0, ...on.map((at) => punchAt(f - at)));
    if (!k) return shot;
    const scale = 1 + CLOSER * k;
    const spots = where[f];
    const mean = (of: (s: Spot) => number) =>
      spots.reduce((sum, s) => sum + of(s), 0) / spots.length;
    // What is between the two stays where it is in the picture.
    const at = { x: mean((s) => s.x), y: mean((s) => s.y) - MIDDLE };
    return {
      x: at.x + (shot.x - at.x) / scale,
      y: at.y + (shot.y - at.y) / scale,
      z: shot.z * scale,
    };
  });
