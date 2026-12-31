/** Shots 42 to 46: Mossloth sits down, the box knocks, and one after another
 *  they stay. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { between } from "../../../engine/skeleton";
import { RIG_TALL } from "../../../engine/studio";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import type { Place } from "../../ep2/kitchen/lens";
import { bows, tilts } from "../../ep2/cast/leaning";
import { stridesClear } from "../cast/clawed";
import type { Actor } from "../cast/roof-actors";
import {
  AROUND_THE_FLAME,
  boxBetween,
  CAMP,
  HELD_OUT,
  HOLDS_OUT,
  PAIR,
  quiltUnder,
} from "../shots/by-the-flame";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { byFlame } from "./flickers";
import { lineIn, saying } from "./lines";
import { KNOCKS } from "../plan/moments";

/** Voltkit makes room: up, and a step to the left. Behind its back Mossloth is
 *  up too: it comes round before it, slowly, turns to us and sits. */
const MAKES_ROOM = { from: 0.05, until: 0.55 } as const,
  WALKS = { from: 0.3, until: 1.25 } as const,
  SITS = [1.4, 1.85] as const;
/** Coilemur makes room: it pushes the box from before itself to its side, and
 *  moves up with its quilt. */
const PUSHING = { upper: 48, fore: -40 } as const;
const PUSHES = { from: 0.05, until: 0.42, far: 0.42 } as const;
const onItsWay = (a: Place, b: Place, k: number): Place => ({
  ...{ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), up: mix(a.up, b.up, k) },
});
const SITS_DOWN: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 42),
  seconds: 2,
  moves(t, { who, lights }) {
    const placeOf = (id: Actor["id"]) => who.find((it) => it.id === id)!.at,
      to = placeOf("mossloth"),
      size = 1 / RIG_TALL,
      way = stepsOver({ from: CAMP.mossloth.x, to: to.x, size }),
      gone = clamp((t - WALKS.from) / (WALKS.until - WALKS.from)),
      walking = gone > 0 && gone < 1,
      at = {
        ...to,
        x: mix(CAMP.mossloth.x, to.x, gone),
        // (Before Voltkit, and back into the row.)
        y: mix(CAMP.mossloth.y, to.y, gone) + 0.3 * bump(gone, 0, 1),
      },
      gait = gaitAt(way, { x: at.x, y: 0, size }, "right"),
      down = ease(t, ...SITS),
      room = ease(t, MAKES_ROOM.from, MAKES_ROOM.until),
      pushed = ease(t, PUSHES.from, PUSHES.until),
      leansTo = pushed * (1 - ease(t, 0.5, 0.85)),
      coilemurAt = placeOf("coilemur"),
      seat = mix(CAMP.coilemur.x, coilemurAt.x, pushed);
    return {
      box: boxBetween(0, PUSHES.far * (1 - pushed)),
      things: [quiltUnder(seat)],
      lights: byFlame(lights, t),
      who: changed(who, {
        mossloth: {
          ...{ facing: gone < 1 ? "right" : "down", at },
          ...(down < 0.35 && { sits: 0, legs: undefined }),
          // Behind Voltkit until that has gone, then before it.
          layer: room < 0.5 ? -1 : 2,
          ...(walking
            ? { legs: gait.legs, arms: stridesClear("mossloth", gait.swing) }
            : {}),
          act(s) {
            alive(s, t, 1.1, 0.9);
            if (walking) s.move(0, -gait.rise);
            const lands = bump(t, SITS[1] - 0.12, SITS[1] + 0.16);
            s.squash(1 + 0.025 * lands, 1 - 0.03 * lands);
          },
        },
        voltkit: {
          at: {
            ...onItsWay(CAMP.voltkit, placeOf("voltkit"), room),
            up: 0.1 * bump(t, MAKES_ROOM.from, MAKES_ROOM.until),
          },
          sits: 1 - ease(t, 0, 0.2),
          layer: room < 0.5 ? 0 : -1,
          act: (s) => alive(s, t, 3.2, 0.7),
        },
        coilemur: {
          at: { ...coilemurAt, x: seat },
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

/** The biggest one, out of its coat's pocket, hugged, looked at, and then held out. */
const POCKET = { upper: -14, fore: 62 } as const,
  REACHES_IN = [0.3, 0.52] as const,
  /** From the first of these on it is in its paw. */
  TAKES_OUT = [0.6, 0.86] as const,
  HUGS = { upper: 22, fore: 112 } as const,
  GIVES = [1.45, 1.8] as const,
  SEES_NUT = 1.6,
  LOOKS_AT_BOX = 0.3,
  SCOOTS = [0.2, 0.55] as const;
const LONG_GOODBYE: readonly FaceMark[] = [
  // The box has just knocked beside it; it comes all the same.
  { from: 0, mood: "worried", gaze: "down-left" },
  { from: LOOKS_AT_BOX, mood: "worried", gaze: "down" },
  { from: GIVES[0], mood: "gentle" },
];
/** Coilemur's eyes go down to the chestnut as it is held out, and stay on it. */
const IS_GIVEN: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "right" },
  { from: SEES_NUT, mood: "normal", gaze: "down-right" },
];
const nutArm = (t: number, gives: number) =>
  between(
    between(
      between(SIDE.hangs, POCKET, ease(t, ...REACHES_IN)),
      HUGS,
      ease(t, ...TAKES_OUT),
    ),
    HOLDS_OUT.near,
    gives,
  );
const HOLDS_OUT_NUT: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 45),
  seconds: 2.2,
  faces: { pyranda: LONG_GOODBYE, coilemur: IS_GIVEN },
  moves(t, { who, lights }) {
    const { face, shut } = faceAt(t, LONG_GOODBYE),
      gives = ease(t, ...GIVES),
      { at } = who.find(({ id }) => id === "pyranda")!;
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        coilemur: {
          gaze: faceAt(t, IS_GIVEN).face.gaze,
          act(s) {
            alive(s, t, 2, 0.7);
            tilts(s, 8 * ease(t, SEES_NUT - 0.05, SEES_NUT + 0.25));
            s.shut(blinks(t, [0.5, SEES_NUT - 0.02]));
          },
        },
        pyranda: {
          at: {
            ...at,
            x: mix(PAIR.pyranda, at.x, ease(t, ...SCOOTS)),
          },
          ...{ mood: face.mood, gaze: face.gaze },
          tail: swaying(TAILS.pleased, t, 5),
          arms: [
            arm("armL", between(SIDE.farHangs, HOLDS_OUT.far, gives)),
            {
              ...arm("armR", nutArm(t, gives)),
              ...(t >= TAKES_OUT[0] ? { nut: HELD_OUT } : {}),
              layer: "over",
            },
          ],
          act(s) {
            alive(s, t, 4, 0.7);
            s.move(0, -2 * bump(t, ...SCOOTS));
            // It shrinks from that a little.
            s.squash(1, 1 - 0.03 * bump(t, 0, SCOOTS[1]));
            // Its head on it once more before it goes.
            bows(s, 7 * bump(t, 0.8, 1.45) - 9 * gives);
            s.shut(
              Math.max(shut, ease(t, 0.92, 1.02) * (1 - ease(t, 1.25, 1.36))),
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
