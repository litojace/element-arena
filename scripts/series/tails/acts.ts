/**
 * What the bodies do while their tails are tried: small acts with the film's
 * own figures. Lengths are in rig units (a champion is 85 tall), times in
 * seconds. An act says how its owner WANTS to hold the tail; what the tail then
 * does is the soft chain's (soft_tail.py).
 */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { AnyMood } from "../../../apps/client/src/creature-design";
import { alive, blinks, seated } from "../engine/acting";
import { strides } from "../engine/arm-poses";
import { gaitAt, runOver } from "../engine/gait";
import type { Placed } from "../engine/stage";
import type { TailMove } from "../engine/tail-moves";
import { bump, clamp, ease, mix } from "../engine/time";

/** One moment of a body. */
export interface Body {
  /** Where it is along the ground, and how far off it. */
  x: number;
  up?: number;
  mood?: AnyMood;
  /** What the film is told of its limbs. */
  limbs?: Pick<Placed, "legs" | "arms" | "sits">;
  act?: (s: MoveStage) => void;
}
export interface Act {
  who: CharacterId;
  facing: Facing;
  seconds: number;
  body: (t: number) => Body;
  /** The tail as its owner wants it. */
  wants: readonly TailMove[];
  /** How far its tip goes up and down with its mood, in degrees, all by itself. */
  plays?: (t: number) => number;
  /** How much of its weight hangs, 0 to 1, where it isn't the usual share. */
  hangs?: (t: number) => number;
  /** The same act told in episode 2's way (engine/tail-moves.ts), to compare. */
  before: { moves: readonly TailMove[]; sway: (t: number) => number };
}

const AT_EASE = { bends: [-16, 2, 26, 60, 84] },
  ON_THE_FLOOR = { bends: [-12, -4, 0, 16, 66] },
  LOW_BEHIND = { bends: [-14, 4, 22, 46, 72] };
/** A breath, and slower than it the tip's own idling: never the same twice. */
const idles = (t: number, far: number) =>
  far * (0.6 * Math.sin(t * 2.5) + 0.4 * Math.sin(t * 1.13 + 1));

const SITS_DOWN = { from: 0.7, to: 1.2 } as const;
const sits = (facing: Facing): Act => ({
  ...{ who: "pyranda", facing, seconds: 6 },
  body(t) {
    const k = ease(t, SITS_DOWN.from, SITS_DOWN.to);
    return {
      ...{ x: 0, limbs: { sits: k } },
      act(s) {
        alive(s, t, 2.5, 1);
        if (k) seated(s, "pyranda", k);
        s.squash(
          1 + 0.06 * bump(t, SITS_DOWN.to - 0.05, SITS_DOWN.to + 0.25),
          1 - 0.07 * bump(t, SITS_DOWN.to - 0.05, SITS_DOWN.to + 0.25),
        );
        s.shut(blinks(t, [2.1, 4.6]));
      },
    };
  },
  wants: [
    { at: 0, pose: AT_EASE },
    { at: SITS_DOWN.to, pose: ON_THE_FLOOR, over: 0.7 },
  ],
  plays: (t) => idles(t, 8) + 24 * bump(t, 3.2, 3.6) + 16 * bump(t, 3.65, 4),
  hangs: (t) => mix(0.3, 0.55, ease(t, SITS_DOWN.to, SITS_DOWN.to + 0.8)),
  before: {
    moves: [
      { at: 0, pose: AT_EASE },
      { at: SITS_DOWN.to, pose: ON_THE_FLOOR, over: 0.7 },
    ],
    sway: (t) => 5 * Math.sin(t * 1.7),
  },
});

const WALK = { fast: 46, step: 15 } as const;
const walks: Act = {
  ...{ who: "pyranda", facing: "left", seconds: 5 },
  body(t) {
    const x = 118 - WALK.fast * t,
      way = runOver({
        ...{ from: 220, to: -260, size: 1, step: WALK.step },
        ...{ reach: 8.4, rises: 1.8 },
      }),
      gait = gaitAt(way, { x, y: 0, size: 1 }, "left");
    return {
      x,
      limbs: { legs: gait.legs, arms: strides("pyranda", gait.swing) },
      act(s) {
        s.move(0, -gait.rise);
        s.p.head.rotation += 0.025 * gait.swing;
        s.p.ears.rotation += 0.05 * gait.swing;
        s.shut(blinks(t, [1.2, 3.4]));
      },
    };
  },
  wants: [{ at: -9, pose: LOW_BEHIND }],
  // (Its hips swing it, once for both its steps.)
  plays: (t) =>
    14 * Math.sin((Math.PI * WALK.fast * t) / WALK.step + 0.6) + idles(t, 3),
  before: {
    moves: [{ at: -9, pose: LOW_BEHIND }],
    sway: (t) => 10 * Math.sin((Math.PI * WALK.fast * t) / WALK.step),
  },
};

/** Down, up and on its feet again: as high as so long in the air takes it. */
const HOPS = [
  { off: 1, on: 1.36 },
  { off: 2.5, on: 2.94 },
] as const;
const FALLS = 883;
const hopsHigh = (t: number) =>
  HOPS.reduce((up, { off, on }) => {
    const k = clamp((t - off) / (on - off));
    return up + (FALLS / 2) * (on - off) ** 2 * k * (1 - k);
  }, 0);
const hops = (facing: Facing): Act => ({
  ...{ who: "pyranda", facing, seconds: 4.2 },
  body: (t) => ({
    ...{ x: 0, up: hopsHigh(t) },
    mood: t > HOPS[1].off - 0.2 ? "happy" : "normal",
    act(s) {
      alive(s, t, 2.5, 0.8);
      const bends = HOPS.reduce(
          (k, { off, on }) =>
            k + bump(t, off - 0.24, off) + 1.1 * bump(t, on - 0.02, on + 0.26),
          0,
        ),
        long = HOPS.reduce(
          (k, { off }) => k + bump(t, off - 0.02, off + 0.2),
          0,
        );
      s.squash(1 + 0.07 * bends - 0.03 * long, 1 - 0.1 * bends + 0.05 * long);
      s.shut(blinks(t, [0.4, 3.5]));
    },
  }),
  wants: [
    { at: 0, pose: AT_EASE },
    { at: HOPS[1].on, pose: { bends: [-14, 6, 34, 72, 98] }, over: 0.4 },
  ],
  plays: (t) => idles(t, 6),
  before: {
    moves: [{ at: 0, pose: AT_EASE }],
    sway: (t) => 5 * Math.sin(t * 1.7),
  },
});

export const ACTS = {
  "pyranda-sits-side": sits("left"),
  "pyranda-sits-front": sits("down"),
  "pyranda-walks-side": walks,
  "pyranda-hops-front": hops("down"),
  "pyranda-hops-side": hops("left"),
} as const satisfies Record<string, Act>;
export type ActName = keyof typeof ACTS;
