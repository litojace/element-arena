/**
 * How much room each small Keeper takes and how it gets about
 * (docs/den-keepers.md, "Who can be where"). In den units at the wall's
 * foot, from its painted sheet: `w` and `h` as painted, `d` the depth of
 * what it stands on.
 */
import type { BodyId } from "../who";
import type { SurfaceKind } from "./types";

export interface KeeperBody {
  /** What touches the surface: width and depth. */
  foot: { w: number; d: number };
  /** Its whole picture, for air and headroom, up from its feet. */
  w: number;
  h: number;
  /** On a wall or glass, seen from above: round its middle, head up. */
  flat?: { w: number; h: number };
  /** Its tail, with the moon on it, so far past `w`: it may touch, not be cut. */
  tail?: number;
  /** A flame burns this wide in its middle. */
  flame?: { w: number };
  /** What it can be on by nature. */
  on: readonly SurfaceKind[];
  /** The highest top it gets onto (units over the floor). */
  climbs: number;
}

const ANY_HEIGHT = Infinity;

export const BODIES: Record<BodyId, KeeperBody> = {
  // Heavy, on four hooves: the floor and deep low tops.
  grumblecrag: {
    foot: { w: 76, d: 50 },
    w: 108,
    h: 95,
    on: ["floor", "top"],
    climbs: 45,
  },
  // Its tub is round, as deep as it is wide, and too heavy to lift.
  tidewyrm: {
    foot: { w: 100, d: 100 },
    w: 104,
    h: 96,
    on: ["floor"],
    climbs: 0,
  },
  // Liquid: melts, flows up a wall as a flat stain, whole again on a top.
  gloomshade: {
    foot: { w: 56, d: 44 },
    w: 76,
    tail: 12,
    h: 83,
    flat: { w: 88, h: 92 },
    on: ["floor", "top", "wall", "glass", "inside"],
    climbs: ANY_HEIGHT,
  },
  // Asleep, on the pillow it brings.
  somnara: {
    foot: { w: 110, d: 70 },
    w: 110,
    h: 104,
    on: ["floor", "top"],
    climbs: 90,
  },
  // A snail on its foot, on the floor and nowhere else (owner, 22 Dec).
  prismatail: {
    foot: { w: 80, d: 36 },
    w: 104,
    h: 97,
    on: ["floor"],
    climbs: 0,
  },
  // Its ribbon streams out behind it, whichever way it looks.
  emberwing: {
    foot: { w: 60, d: 60 },
    w: 124,
    h: 85,
    flame: { w: 60 },
    on: ["air"],
    climbs: ANY_HEIGHT,
  },
  // Each a little wider than it is drawn, so a finger finds the one it means.
  fizz: {
    foot: { w: 60, d: 50 },
    w: 76,
    h: 81,
    on: ["air"],
    climbs: ANY_HEIGHT,
  },
  crackle: {
    foot: { w: 60, d: 50 },
    w: 76,
    h: 81,
    on: ["air"],
    climbs: ANY_HEIGHT,
  },
};
