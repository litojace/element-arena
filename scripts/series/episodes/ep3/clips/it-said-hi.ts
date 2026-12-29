/** Shots 42 to 46: Mossloth sits down, the box knocks, and one after another
 *  they stay. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, strides } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { between } from "../../../engine/skeleton";
import { RIG_TALL } from "../../../engine/studio";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { AROUND_THE_FLAME, boxBetween, HELD_OUT } from "../shots/by-the-flame";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { byFlame } from "./flickers";
import { lineIn, saying } from "./lines";
import { KNOCKS } from "../plan/moments";

/** It walks over from the left, slowly, turns its back to us and sits. */
const WALKS = { from: 4.98, until: 0.9 } as const,
  SITS = [1.35, 1.85] as const;
/** Coilemur makes room: it pushes the box from before itself to its side. */
const PUSHING = { upper: 48, fore: -40 } as const;
const PUSHES = { from: 0.05, until: 0.42, far: 0.42 } as const;
const SITS_DOWN: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 42),
  seconds: 2.2,
  moves(t, { who, lights }) {
    const { at } = who.find(({ id }) => id === "mossloth")!,
      way = stepsOver({ from: WALKS.from, to: at.x, size: 1 / RIG_TALL }),
      walking = t < WALKS.until,
      x = mix(WALKS.from, at.x, Math.min(1, t / WALKS.until)),
      gait = gaitAt(way, { ...{ x, y: 0 }, size: 1 / RIG_TALL }, "right"),
      down = ease(t, ...SITS),
      pushed = ease(t, PUSHES.from, PUSHES.until),
      leansTo = pushed * (1 - ease(t, 0.5, 0.85));
    return {
      box: boxBetween(0, PUSHES.far * (1 - pushed)),
      lights: byFlame(lights, t),
      who: changed(who, {
        mossloth: {
          ...{ facing: walking ? "right" : "up", at: { ...at, x } },
          sits: walking ? 0 : 0.6 * down,
          ...(walking
            ? { legs: gait.legs, arms: strides("mossloth", gait.swing) }
            : {}),
          act(s) {
            alive(s, t, 1.1, 0.9);
            if (walking) s.move(0, -gait.rise);
            const lands = bump(t, SITS[1] - 0.12, SITS[1] + 0.16);
            s.squash(1 + 0.025 * lands, 1 - 0.03 * lands);
          },
        },
        voltkit: { act: (s) => alive(s, t, 3.2, 0.7) },
        coilemur: {
          arms: both(
            between(
              PUSHING,
              FRONT.lap,
              ease(t, PUSHES.until + 0.08, PUSHES.until + 0.4),
            ),
          ),
          act(s) {
            alive(s, t, 2, 0.7);
            tilts(s, -9 * leansTo);
            s.shut(blinks(t, [0.35, 1.95]));
          },
        },
        pyranda: {
          tail: swaying(TAILS.pleased, t, 5),
          act: (s) => alive(s, t, 4, 0.8),
        },
      }),
    };
  },
};

const LEANS_IN = -6,
  EAR_TO_IT = -0.14;
const KNOCK: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 43),
  seconds: 1.9,
  faces: { coilemur: [{ from: 0, mood: "sad", gaze: "left" }] },
  moves(t, { who, lights }) {
    const out = Math.max(...KNOCKS.map((at) => bump(t, at - 0.03, at + 0.12))),
      hears = t >= KNOCKS[0] + 0.12;
    return {
      lights: byFlame(lights, t),
      box: boxBetween(1.1 * out),
      who: changed(who, {
        mossloth: {
          act(s) {
            alive(s, t, 1.1, 0.9);
            s.shut(blinks(t, [1.5], 0.3));
          },
        },
        coilemur: {
          mood: hears ? "normal" : "sad",
          mouth: hears ? "small" : "shut",
          turned: { ears: EAR_TO_IT * ease(t, KNOCKS[0], KNOCKS[0] + 0.15) },
          act(s) {
            alive(s, t, 2, 0.6);
            // It starts at the first, and leans in to the other two.
            s.move(0, -2.6 * bump(t, KNOCKS[0] + 0.05, KNOCKS[0] + 0.3));
            tilts(s, LEANS_IN * ease(t, 1.1, 1.5));
          },
        },
      }),
    };
  },
};

const SAY_HI = lineIn(44, "ep3-18-coilemur"),
  IT_DOES = lineIn(44, "ep3-19-mossloth");
const IT_DOES_THAT: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 44),
  seconds: 4.5,
  goesOnAfter: KNOCK.seconds,
  moves(t, { who, lights }) {
    // (Breath and flame go on where shot 43 has them.)
    const on = KNOCK.seconds + t,
      upright = ease(t, 0.15, 0.7),
      settles = ease(t, 2.3, 2.8),
      hi = ease(t, 1.5, 1.8);
    return {
      lights: byFlame(lights, on),
      who: changed(who, {
        mossloth: {
          mouth: saying(IT_DOES, t, "shut" as const, "gentle"),
          act(s) {
            alive(s, on, 1.1, 0.9);
            // A shrug with its eyes: shut slowly, and open again.
            s.shut(blinks(t, [0.9, 2.35, 4.05], 0.34));
            tilts(s, 3 * bump(t, 2.6, 4.2));
          },
        },
        coilemur: {
          mouth: saying(SAY_HI, t, t < 0.35 ? "small" : ("open" as const)),
          arms: both(between(FRONT.lap, FRONT.shows, ease(t, 0.2, 0.5))),
          turned: { ears: EAR_TO_IT * (1 - upright) },
          act(s) {
            alive(s, on, 2, 0.6);
            s.move(0, -2.4 * bump(t, 1.5, 1.85));
            tilts(s, mix(LEANS_IN, -5, upright) + 5 * settles - 2 * hi);
            s.shut(blinks(t, [2.6, 3.9]));
          },
        },
      }),
    };
  },
};

/** The biggest one, hugged, looked at, and then held out. */
const HUGS = { upper: 22, fore: 112 } as const,
  GIVES = [1.15, 1.6] as const,
  LOOKS_AT_BOX = 0.3,
  SCOOTS = [0.2, 0.55] as const;
const LONG_GOODBYE: readonly FaceMark[] = [
  // The box has just knocked beside it; it comes all the same.
  { from: 0, mood: "worried", gaze: "down-left" },
  { from: LOOKS_AT_BOX, mood: "worried", gaze: "down" },
  { from: GIVES[0], mood: "gentle" },
];
const HOLDS_OUT_NUT: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 45),
  seconds: 2.2,
  faces: { pyranda: LONG_GOODBYE },
  moves(t, { who, lights }) {
    const { face, shut } = faceAt(t, LONG_GOODBYE),
      gives = ease(t, ...GIVES),
      { at } = who.find(({ id }) => id === "pyranda")!;
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        coilemur: {
          act(s) {
            alive(s, t, 2, 0.7);
            tilts(s, 5 * ease(t, 1.6, 1.9));
            s.shut(blinks(t, [0.5, 1.75]));
          },
        },
        pyranda: {
          at: {
            ...at,
            x: at.x + 0.09 * (1 - ease(t, ...SCOOTS)) - 0.07 * gives,
          },
          ...{ mood: face.mood, gaze: face.gaze },
          tail: swaying(TAILS.pleased, t, 5),
          arms: [
            arm("armL", between(SIDE.farHangs, SIDE.farReaches, gives)),
            {
              ...arm("armR", between(HUGS, { upper: 56, fore: 84 }, gives)),
              ...{ nut: HELD_OUT, layer: "over" },
            },
          ],
          act(s) {
            alive(s, t, 4, 0.7);
            s.move(0, -2 * bump(t, ...SCOOTS));
            // It shrinks from that a little.
            s.squash(1, 1 - 0.03 * bump(t, 0, SCOOTS[1]));
            // Its head on it once more before it goes.
            bows(s, 7 * bump(t, 0.4, 1.2) - 3 * gives);
            s.shut(
              Math.max(shut, ease(t, 0.5, 0.62) * (1 - ease(t, 0.95, 1.08))),
            );
          },
        },
      }),
    };
  },
};

const FIVE_MINUTES = lineIn(46, "ep3-20-voltkit"),
  TAPS = { pace: 3.4, until: 0.95 } as const;
/** The stairs, the three, a sigh. */
const GIVES_IN: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "left" },
  { from: 0.7, mood: "normal", gaze: "right" },
];
const STAYS: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 46),
  seconds: 3.1,
  faces: {
    voltkit: GIVES_IN,
    coilemur: [{ from: 0, mood: "normal", gaze: "left" }],
  },
  moves(t, { who, lights }) {
    const { face, shut } = faceAt(t, GIVES_IN),
      taps =
        t < TAPS.until ? Math.max(0, Math.sin(t * TAPS.pace * Math.PI * 2)) : 0,
      sighs = bump(t, 0.95, 1.5),
      sits: Partial<Actor> = { act: (s) => alive(s, t, 2, 0.7) };
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        voltkit: {
          gaze: face.gaze,
          mouth: saying(FIVE_MINUTES, t, sighs > 0.2 ? "small" : "flat"),
          tail: swaying(TAILS.low, t, 5),
          act(s) {
            alive(s, t, 3.2, 0.7);
            s.p.legR.y -= 2.2 * taps;
            s.squash(1 + 0.03 * sighs, 1 - 0.045 * sighs);
            s.p.head.y += 1.6 * ease(t, 1.1, 1.5);
            s.shut(
              Math.max(shut, ease(t, 1.0, 1.12) * (1 - ease(t, 1.3, 1.42))),
            );
          },
        },
        mossloth: {
          act(s) {
            alive(s, t, 1.1, 0.9);
            s.shut(blinks(t, [2.4], 0.34));
          },
        },
        coilemur: {
          ...sits,
          mood: t > 2.2 ? "normal" : "worried",
        },
        pyranda: {
          tail: swaying(TAILS.pleased, t, 5),
          act: (s) => alive(s, t, 4, 0.8),
        },
      }),
    };
  },
};

export const IT_SAID_HI: readonly Clip[] = [
  SITS_DOWN,
  KNOCK,
  IT_DOES_THAT,
  HOLDS_OUT_NUT,
  STAYS,
];
