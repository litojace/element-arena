/**
 * How a body goes while its tail is tried: each a small move of the film's own
 * figures, whoever it is. Lengths are in rig units (a champion is 85 tall),
 * times in seconds.
 */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { AnyMood } from "../../../apps/client/src/creature-design";
import { alive, blinks, seated } from "../engine/acting";
import { strides } from "../engine/arm-poses";
import { gaitAt, runOver, type Way } from "../engine/gait";
import { ANKLE_FLAT, HIPS, type LegPose } from "../engine/legs";
import type { Armed } from "../engine/resting";
import type { Placed } from "../engine/stage";
import { bump, clamp, ease } from "../engine/time";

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
/** Every face these bodies make: their rigs load them at the start. */
const MOODS = ["normal", "surprised"] as const satisfies readonly AnyMood[];
export const facesFor = (cast: readonly CharacterId[]) =>
  Object.fromEntries(
    cast.map((id) => [id, MOODS.map((mood) => ({ from: 0, mood }))]),
  );
export type Goes = (t: number) => Body;
/** The ground, where it isn't level: how high it is at some places, straight
 *  between them. */
export type Floor = readonly (readonly [x: number, up: number])[];
export const highAt = (floor: Floor, x: number) => {
  const i = floor.findIndex(([at]) => at > x);
  if (i <= 0) return (i ? floor.at(-1)! : floor[0])[1];
  const [[x0, y0], [x1, y1]] = [floor[i - 1], floor[i]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};

export const breathes: Goes = (t) => ({
  x: 0,
  act(s) {
    alive(s, t, 2.5, 1.2);
    s.shut(blinks(t, [1.3, 3.9]));
  },
});

export const SITS_DOWN = { from: 0.7, to: 1.2 } as const;
export const sitsDown =
  (who: CharacterId): Goes =>
  (t) => {
    const k = ease(t, SITS_DOWN.from, SITS_DOWN.to),
      lands = bump(t, SITS_DOWN.to - 0.05, SITS_DOWN.to + 0.25);
    return {
      ...{ x: 0, limbs: { sits: k } },
      act(s) {
        alive(s, t, 2.5, 1);
        if (k) seated(s, who, k);
        s.squash(1 + 0.06 * lands, 1 - 0.07 * lands);
        s.shut(blinks(t, [2.1, 4.6]));
      },
    };
  };

/** On its way along `way`, seen from the side, its body at `x`. */
function goesAlong(who: Armed, way: Way, x: number, t: number): Body {
  const facing = way.goes > 0 ? "right" : "left",
    gait = gaitAt(way, { x, y: 0, size: 1 }, facing);
  return {
    x,
    limbs: { legs: gait.legs, arms: strides(who, gait.swing) },
    act(s) {
      s.move(0, -gait.rise);
      s.p.head.rotation += 0.025 * gait.swing;
      s.p.ears.rotation += 0.05 * gait.swing;
      s.shut(blinks(t, [1.2, 3.4]));
    },
  };
}

export const WALK = { fast: 46, step: 15, starts: 118 } as const;
const WAY = runOver({
  ...{ from: 220, to: -260, size: 1, step: WALK.step },
  ...{ reach: 8.4, rises: 1.8 },
});
export const walksPast =
  (who: Armed): Goes =>
  (t) =>
    goesAlong(who, WAY, WALK.starts - WALK.fast * t, t);
/** Which way its hips swing as it walks: once there and back in two steps. */
export const hipsSwing = (t: number) =>
  Math.sin((Math.PI * WALK.fast * t) / WALK.step);

/** Toward us or away: its feet go up and down in turn. */
export const walksOn =
  (facing: Facing): Goes =>
  (t) => {
    const swing = hipsSwing(t),
      legs = ([-1, 1] as const).map((side): LegPose => {
        const lifts = 2.8 * Math.max(0, side * swing) ** 0.8;
        return {
          leg: side < 0 === (facing === "down") ? "legL" : "legR",
          hip: { x: side * HIPS.front, y: HIPS.up - 0.2 * lifts },
          foot: { x: side * HIPS.front * 0.94, y: ANKLE_FLAT - lifts },
          ...{ toes: "up", sole: 0, near: true },
        };
      });
    return {
      // (Its weight goes over the foot that stands.)
      x: -1.5 * swing,
      limbs: { legs },
      act(s) {
        s.move(0, -0.9 * Math.abs(swing));
        s.p.body.rotation += 0.02 * swing;
        s.p.head.rotation -= 0.03 * swing;
        s.shut(blinks(t, [1.2, 3.4]));
      },
    };
  };

/** In fast, and to a stop with shorter and shorter steps. */
export const RUN = { fast: 125, slows: 1.35, stands: 2, starts: 165 } as const;
const runsTo =
  RUN.starts - RUN.fast * (RUN.slows + (RUN.stands - RUN.slows) / 2);
const HASTE = runOver({
  ...{ from: 400, to: runsTo, size: 1, step: 18, reach: 6.5, stops: true },
});
const runnerX = (t: number) => {
  const slowing = clamp(t - RUN.slows, 0, RUN.stands - RUN.slows),
    long = RUN.stands - RUN.slows;
  return (
    RUN.starts -
    RUN.fast * (Math.min(t, RUN.slows) + slowing - slowing ** 2 / (2 * long))
  );
};
export const runsAndStops =
  (who: Armed): Goes =>
  (t) => {
    const body = goesAlong(who, HASTE, runnerX(t), t),
      gives = bump(t, RUN.stands - 0.25, RUN.stands + 0.2);
    return {
      ...body,
      act(s) {
        body.act?.(s);
        s.squash(1 + 0.05 * gives, 1 - 0.07 * gives);
      },
    };
  };

/** As high as so long in the air takes it, in rig units a second a second. */
const FALLS = 883;
export const HOPS = [
  { off: 1, on: 1.36 },
  { off: 2.5, on: 2.94 },
] as const;
const highIn = (t: number) =>
  HOPS.reduce((up, { off, on }) => {
    const k = clamp((t - off) / (on - off));
    return up + (FALLS / 2) * (on - off) ** 2 * k * (1 - k);
  }, 0);
const over = (each: (hop: (typeof HOPS)[number]) => number) =>
  HOPS.reduce((sum, hop) => sum + each(hop), 0);
/** Two hops on the spot, the second one glad. */
export const hops: Goes = (t) => ({
  ...{ x: 0, up: highIn(t) },
  mood: t > HOPS[1].off - 0.2 ? "happy" : "normal",
  act(s) {
    alive(s, t, 2.5, 0.8);
    const bends = over(
        ({ off, on }) =>
          bump(t, off - 0.24, off) + 1.1 * bump(t, on - 0.02, on + 0.26),
      ),
      long = over(({ off }) => bump(t, off - 0.02, off + 0.2));
    s.squash(1 + 0.07 * bends - 0.03 * long, 1 - 0.1 * bends + 0.05 * long);
    s.shut(blinks(t, [0.4, 3.5]));
  },
});

/** It starts, shrinks, and trembles for a while. */
export const FRIGHT = { at: 1, calms: 3.4 } as const;
export const isAfraid: Goes = (t) => {
  const small = ease(t, FRIGHT.at + 0.12, FRIGHT.at + 0.5),
    starts = bump(t, FRIGHT.at, FRIGHT.at + 0.26),
    trembles = small * (1 - 0.6 * ease(t, FRIGHT.calms, FRIGHT.calms + 1));
  return {
    x: 0.35 * trembles * Math.sin(t * 2 * Math.PI * 7),
    mood: t > FRIGHT.at ? "surprised" : "normal",
    act(s) {
      alive(s, t, (then) => (then > FRIGHT.at ? 5 : 2.5), 0.8);
      s.squash(
        1 + 0.03 * small - 0.04 * starts,
        1 - 0.06 * small + 0.06 * starts,
      );
      s.p.ears.rotation += 0.12 * small * s.side;
      s.shut(blinks(t, [0.5, 4.2]));
    },
  };
};

/** A door's sill across its way. */
export const SILL: Floor = [
  [-6, 0],
  [-3.5, 5],
  [3.5, 5],
  [6, 0],
];
const OVER_IT = runOver({
  ...{ from: 220, to: -260, size: 1, step: WALK.step },
  ...{ reach: 8.4, rises: 1.8, lifts: 6 },
  ground: (x) => -highAt(SILL, x),
});
export const stepsOver =
  (who: Armed): Goes =>
  (t) => {
    const x = 70 - WALK.fast * 0.8 * t,
      // Its body goes up with the foot that is on it, and down after.
      up = 3.6 * bump(x, -17, 17);
    const body = goesAlong(who, OVER_IT, x, t);
    return {
      ...body,
      act(s) {
        body.act?.(s);
        s.move(0, -up);
      },
    };
  };
