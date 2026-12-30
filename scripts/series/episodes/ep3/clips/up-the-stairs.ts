/** Shots 3, 4, 6 and 8: out of the stairs. Voltkit bounces, Pyranda crawls. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { raisedHead } from "../props/raised-head";
import { BAG, FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

/** One small jump: when, how long, how high in champion's heights. */
type Hop = readonly [from: number, long: number, high: number];
const hops = (t: number, all: readonly Hop[]) =>
  all.reduce(
    (sum, [from, long, high]) => sum + high * bump(t, from, from + long),
    0,
  );
/** In the air its legs hang; on the floor they are its own. */
const legsAt = (up: number): Pick<Actor, "legs"> => ({
  legs: up > 0.015 ? hangingLegs(1, 3) : undefined,
});

const BANGS_AT = 0.1;
const BURSTS_OUT: Clip = {
  shot: shotOf(FORTY_FLOORS, 3),
  seconds: 1.9,
  moves(t, { who: [voltkit] }) {
    const out = ease(t, BANGS_AT + 0.05, 0.6),
      up = hops(t, [
        [BANGS_AT + 0.05, 0.5, 0.24],
        [0.72, 0.36, 0.12],
        [1.22, 0.36, 0.14],
      ]);
    return {
      // Flung open: to its stop, and back off it.
      state: {
        stairsDoor:
          mix(0.12, 1, ease(t, 0, BANGS_AT + 0.1)) -
          0.12 * bump(t, BANGS_AT + 0.1, BANGS_AT + 0.4),
      },
      // (Nobody is seen through a shut door.)
      who: (t < BANGS_AT + 0.05 ? [] : [voltkit]).map((it): Actor => ({
        ...{ ...it, ...legsAt(up) },
        at: { ...it.at, y: mix(-2.2, it.at.y, out), up },
        act(s) {
          alive(s, t, 6, 0.7);
          const lands = bump(t, 0.58, 0.72) + bump(t, 1.06, 1.2);
          s.squash(1 + 0.05 * lands, 1 - 0.07 * lands);
          tilts(s, 4 * Math.sin(t * 5));
        },
      })),
    };
  },
};

const FORTY_FLOORS_LINE = lineIn(4, "ep3-02-pyranda");
/** Four pulls on its belly, and how far each brings it. */
const PULLS = [0.15, 0.95, 1.75, 2.9] as const,
  PULL = { long: 0.55, far: 0.035 } as const;
/** The first two bring it out of the dark. */
const IN_THE_DARK = { bag: -5.2, back: -2.8 } as const;
/** Voltkit hops aside for it, from where shot 3 left it. */
const ASIDE = { from: { x: -4.75, y: -1.75 }, until: 0.4, high: 0.2 } as const;
const CRAWLS_OUT: Clip = {
  shot: shotOf(FORTY_FLOORS, 4),
  seconds: 5,
  moves(t, { who: [pyranda, voltkit] }, { bagOnFloor }) {
    const sumOf = (each: (at: number) => number) =>
        PULLS.reduce((sum, at) => sum + each(at), 0),
      pulled = sumOf((at) => ease(t, at, at + PULL.long)),
      left = PULL.far * (PULLS.length - pulled),
      reaches = sumOf((at) => bump(t, at - 0.35, at + PULL.long * 0.7)),
      // After its last word it lies down for good.
      done = ease(t, 4.55, 4.9),
      inside =
        1 -
        0.6 * ease(t, 0.1, PULLS[0] + PULL.long) -
        0.4 * ease(t, PULLS[1], PULLS[1] + PULL.long),
      outOf = (at: number) => mix(at, IN_THE_DARK.back, inside),
      aside = ease(t, 0, ASIDE.until),
      still = t < ASIDE.until / 2,
      beat = (t * 1.9) % 1,
      up =
        t < ASIDE.until
          ? ASIDE.high * bump(t, -0.12, ASIDE.until)
          : 0.15 * bump(beat, 0, 0.72);
    return {
      things: [
        bagOnFloor(
          {
            ...{ x: mix(BAG.x, IN_THE_DARK.bag, inside) - left },
            ...{ y: outOf(BAG.y), up: 0 },
          },
          -12 + 5 * Math.sin(pulled * Math.PI),
        ),
      ],
      who: [
        {
          ...{ ...pyranda, says: undefined },
          at: {
            x: pyranda.at.x - left,
            y: outOf(pyranda.at.y),
            up: pyranda.at.up,
          },
          mouth: saying(FORTY_FLOORS_LINE, t, "small" as const, "hurt"),
          arms: [
            arm("armL", { upper: 96 + 10 * reaches, fore: 128 + 14 * reaches }),
            arm("armR", { upper: 60 - 14 * reaches, fore: 100 - 10 * reaches }),
          ],
          before: [raisedHead(-62 + 9 * done - 5 * reaches, 4 * done)],
          act(s) {
            const breath = Math.sin(t * 8);
            s.squash(1 - 0.01 * breath, 1 + 0.018 * breath);
          },
        },
        {
          ...{ ...voltkit, ...legsAt(up) },
          ...(still
            ? { facing: "down" as const, arms: both(FRONT.balances) }
            : {}),
          at: {
            x: mix(ASIDE.from.x, voltkit.at.x, aside),
            y: mix(ASIDE.from.y, voltkit.at.y, aside),
            up,
          },
          act(s) {
            alive(s, t, 5, 0.6);
            const lands = bump(beat, 0.7, 0.98);
            s.squash(1 + 0.045 * lands, 1 - 0.06 * lands);
            bows(s, 6);
          },
        },
      ],
    };
  },
};

const NOBODY_CLIMBS = lineIn(6, "ep3-n2-voltkit-forty"),
  NOBODY_AT = 2.2,
  /** "Up", and each "forty". */
  BEATS_AT = [0.6, 0.98, 3.4] as const;
const NEVER_LOOKS_ROUND: Clip = {
  shot: shotOf(FORTY_FLOORS, 6),
  seconds: 4.7,
  moves(t, { who: [pyranda, voltkit] }) {
    const waves = ease(t, NOBODY_AT - 0.1, NOBODY_AT + 0.25),
      beats = BEATS_AT.reduce(
        (sum, at) => sum + bump(t, at - 0.08, at + 0.26),
        0,
      );
    return {
      who: [
        {
          ...pyranda,
          act(s) {
            alive(s, t, 7, 0.9);
            // Up at Voltkit; it droops at "nobody"; up again.
            bows(s, -8 + 9 * bump(t, 1.5, 2.8));
            s.shut(blinks(t, [1.45, 3.7]));
          },
        },
        {
          ...{ ...voltkit, says: undefined },
          mouth: saying(NOBODY_CLIMBS, t, "open" as const, "happy"),
          tail: swaying(TAILS.pleased, t * 2.2, 8),
          arms: turning(
            both(FRONT.up, FRONT.hip),
            both(FRONT.shows, FRONT.hip),
            waves,
          ),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, -4 * bump(t, 0.4, 1.7) + 5 * waves);
            s.move(0, -2.4 * beats);
            s.squash(1 - 0.015 * beats, 1 + 0.02 * beats);
          },
        },
      ],
    };
  },
};

/** The grin stays; the hip goes. */
const HIP_AT = 0.5,
  /** To where the last door is. */
  LOOK_AT = 0.9;
const HIP_SHUTS_IT: Clip = {
  shot: shotOf(FORTY_FLOORS, 8),
  seconds: 1.1,
  moves(t, { who: [voltkit, pyranda] }) {
    const bumps = bump(t, HIP_AT - 0.16, HIP_AT + 0.3),
      looks = t >= LOOK_AT;
    return {
      // (Open as it was, brought round by its back, and shut by the hip.)
      state: {
        stairsDoor:
          mix(1, 0.4, ease(t, 0.05, HIP_AT - 0.1)) *
          (1 - clamp((t - HIP_AT + 0.06) / 0.12)),
      },
      who: [
        {
          ...voltkit,
          ...(looks
            ? {
                facing: "right" as const,
                arms: both(SIDE.farHangs, SIDE.hangs),
              }
            : {}),
          act(s) {
            leansBack(s, 5 * bumps);
            s.move(-5 * bumps, 0);
            tilts(s, 7 * bumps + 2 * Math.sin(t * 7));
          },
        },
        {
          ...pyranda,
          facing: looks ? "right" : pyranda.facing,
          act(s) {
            alive(s, t, 6, 0.8);
            bows(s, -4);
            // The click makes it jump.
            s.move(0, -3.5 * bump(t, HIP_AT + 0.08, HIP_AT + 0.32));
            s.shut(blinks(t, [HIP_AT + 0.06]));
          },
        },
      ],
    };
  },
};

export const UP_THE_STAIRS: readonly Clip[] = [
  BURSTS_OUT,
  CRAWLS_OUT,
  NEVER_LOOKS_ROUND,
  HIP_SHUTS_IT,
];
