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
  reach: { walk: 10, run: 8.6 },
  quick: { walk: 4.2, run: 6 },
  rises: { walk: 1.5, run: 2.2 },
  lifts: { walk: 3.6, run: 4.6 },
};
/** A heavy one goes lower and slower, and puts its feet down hard. */
const HEAVY: Gait = {
  reach: { walk: 10, run: 8.6 },
  quick: { walk: 3.2, run: 4.6 },
  rises: { walk: 1.2, run: 1.5 },
  lifts: { walk: 3.2, run: 3.6 },
};
const OWN: Partial<Record<CharacterId, Gait>> = {
  terradon: HEAVY,
  wombolder: HEAVY,
  // Short legs, short steps; and thin ones that reach less far.
  sunbara: {
    ...LIGHT,
    reach: { walk: 8.6, run: 7.4 },
    lifts: { walk: 3, run: 3.8 },
  },
  shadopus: { ...LIGHT, reach: { walk: 8.4, run: 8.6 } },
  // A bird's quick little steps: only its toes show, close under its belly.
  halcyra: {
    reach: { walk: 7, run: 6.4 },
    quick: { walk: 5.2, run: 6.4 },
    rises: { walk: 0.7, run: 1.2 },
    lifts: { walk: 2.4, run: 3 },
  },
};
export const gaitOf = (id: CharacterId): Gait =>
  HOVERING.includes(id) ? { ...LIGHT, glides: true } : (OWN[id] ?? LIGHT);

/** A champion's own leg, in rig units. */
export interface Leg {
  /** From its hip to its sole: its bare leg's, as assets.ts hangs it. (Never
   *  its picture's: a costume's has room round it.) */
  long: number;
  /** How much of a step toward us or away is seen, as a way down or up the
   *  picture. It is foreshortened, and mostly under the body: with more, the
   *  leg's top would be out from under the belly. */
  shows: number;
}
const LEG: Leg = { long: 12.1, shows: 0.4 };
const OWN_LEG: Partial<Record<CharacterId, Leg>> = {
  sunbara: { ...LEG, long: 10.4 },
  shadopus: { ...LEG, long: 15.6 },
  mystowl: { ...LEG, long: 12.5 },
  // (Drawn as toes alone: any lower and they'd be off the body.)
  halcyra: { long: 12.5, shows: 0.1 },
};
export const legOf = (id: CharacterId) => OWN_LEG[id] ?? LEG;

/** So much of a foot's way along its line its hip goes with it, and so far at
 *  most: a longer stride would have the leg's top out from under the belly. */
const HIPS_GO = 0.45;
const HIPS_MOST = 5.6;
/** How far a stub of a leg turns at most (its sine). */
const TURNS_MOST = 0.55;
/** A sole that tips stands on its heel or toes, so far from its middle. */
const SOLE = 4.2;
/** How far the heel comes up behind a foot in the air (radians a unit). */
const TUCKS = 0.055;

/** How much closer under the body both feet are, going toward us or away. */
const TUCKED = 1.3;

/** Where a leg goes from where it hangs, and how it turns, for its sole to be at `foot`: on the ground however high
 *  the body is over it. */
export function legAt(
  foot: Foot,
  { rise, toX, toY, going }: Stride,
  { long, shows }: Leg,
) {
  const ahead = (foot.x - foot.line) * HIPS_GO,
    x = foot.line + Math.max(-HIPS_MOST, Math.min(HIPS_MOST, ahead)),
    out = (foot.x - x) / long,
    turn =
      -Math.asin(Math.max(-TURNS_MOST, Math.min(TURNS_MOST, out))) +
      toX * foot.up * TUCKS,
    deep = foot.y * shows - Math.abs(toY) * going * TUCKED,
    tips = Math.abs(Math.sin(turn)) * SOLE;
  return {
    x,
    y: long * (1 - Math.cos(turn)) + rise + deep - foot.up - tips,
    turn,
  };
}

/** One leg's picture, hung at (`x`, `y`), set on
 *  its foot as far as the walk has it. Returns how far that turns it from the pose it had. */
export function placeLeg(
  leg: Phaser.GameObjects.Image,
  { x, y }: { x: number; y: number },
  foot: Foot,
  stride: Stride,
  own: Leg,
): number {
  const at = legAt(foot, stride, own),
    { share } = stride,
    was = leg.rotation;
  leg.setPosition(
    leg.x + (x + at.x - leg.x) * share,
    leg.y + (y + at.y - leg.y) * share,
  );
  leg.rotation = was + (at.turn - was) * share;
  return leg.rotation - was;
}
