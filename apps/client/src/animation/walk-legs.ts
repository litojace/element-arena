/**
 * What walk.ts works out, put on a rig (the battle's and the Plaza's): each
 * champion's own gait, and how a leg is set for its sole to be where its foot
 * is.
 */
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { HOVERING } from "../creature-design";
import type { Foot, Gait, Stride } from "./walk";

const LIGHT: Gait = {
  reach: 8.6,
  quick: { walk: 4.2, run: 6 },
  rises: { walk: 1, run: 2.2 },
  lifts: { walk: 2.6, run: 4.6 },
};
/** A heavy one goes lower and slower, and puts its feet down hard. */
const HEAVY: Gait = {
  reach: 8.6,
  quick: { walk: 3.2, run: 4.6 },
  rises: { walk: 0.8, run: 1.5 },
  lifts: { walk: 2.2, run: 3.6 },
};
const OWN: Partial<Record<CharacterId, Gait>> = {
  terradon: HEAVY,
  wombolder: HEAVY,
  // Short legs, short steps.
  sunbara: { ...LIGHT, reach: 7.4, lifts: { walk: 2.2, run: 3.8 } },
};
export const gaitOf = (id: CharacterId): Gait =>
  HOVERING.includes(id) ? { ...LIGHT, glides: true } : (OWN[id] ?? LIGHT);

/** So much of a foot's way its hip goes along with it, and so far at most: a
 *  longer stride would have the leg's top out from under the belly. */
const HIPS_GO = 0.45;
const HIPS_MOST = 5.6;
/** How far a stub of a leg turns at most (its sine). */
const TURNS_MOST = 0.55;
/** A sole that tips stands on its heel or toes, so far from its middle. */
const SOLE = 4.2;
/** How far the heel comes up behind a foot in the air (radians a unit). */
const TUCKS = 0.055;

/** Drawn from the side or the front, a step toward us or away is
 *  foreshortened, and mostly under the body: more of it down the picture would
 *  have the leg's top out from under the belly. */
const DEPTH = { shows: 0.4, up: 1.3 };

/** Where a leg `long` units from its hip to its sole goes from where it hangs,
 *  and how it turns, for its sole to be at `foot`: on the ground however high
 *  the body is over it. */
export function legAt(
  foot: Foot,
  { rise, toX, toY, going }: Stride,
  long: number,
) {
  const x = Math.max(-HIPS_MOST, Math.min(HIPS_MOST, foot.x * HIPS_GO)),
    out = (foot.x - x) / long,
    turn =
      -Math.asin(Math.max(-TURNS_MOST, Math.min(TURNS_MOST, out))) +
      toX * foot.up * TUCKS,
    deep = foot.y * DEPTH.shows - Math.abs(toY) * going * DEPTH.up,
    tips = Math.abs(Math.sin(turn)) * SOLE;
  return {
    x,
    y: long * (1 - Math.cos(turn)) + rise + deep - foot.up - tips,
    turn,
  };
}

/** One leg's picture, hung at (`x`, `y`), set on its foot as far as the walk
 *  has it. Returns how far that turns it from the pose it had. */
export function placeLeg(
  leg: Phaser.GameObjects.Image,
  { x, y }: { x: number; y: number },
  foot: Foot,
  stride: Stride,
): number {
  const at = legAt(foot, stride, leg.displayHeight * (1 - leg.originY)),
    { share } = stride,
    was = leg.rotation;
  leg.setPosition(
    leg.x + (x + at.x - leg.x) * share,
    leg.y + (y + at.y - leg.y) * share,
  );
  leg.rotation = was + (at.turn - was) * share;
  return leg.rotation - was;
}
