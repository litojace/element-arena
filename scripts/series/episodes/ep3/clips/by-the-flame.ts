/** Shots 37 and 39 to 41: the one flame comes back, something drips, and
 *  Coilemur has seen this before. (38, the wall: scenery/five-shadows.ts.) */
import { alive, blinks } from "../../../engine/acting";
import { arm, FRONT } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { THICK_DROP } from "../plan/moments";
import { hatOn } from "../props/hat-on";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import { scaled } from "../props/scaled";
import { upright } from "../roof/placed-art";
import {
  AROUND_THE_FLAME,
  DARK,
  DROPS_AT,
  DROP_SHINES,
} from "../shots/by-the-flame";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { byFlame, flameLow } from "./flickers";
import { lineIn, saying } from "./lines";

/** How high it burns on Pyranda's tail: it goes down as it leans. */
const flameHigh = (t: number) => 1 - 0.3 * flameLow(t);
/** From a bead, which is all that shot 36 left, back to a flame. */
const BEAD = 0.2;
const FLAME_COMES_BACK: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 37),
  seconds: 1.9,
  moves(t, { who, lights }) {
    const grows = ease(t, 0, 0.8),
      flame = mix(BEAD, 1, grows);
    return {
      state: { night: { ...DARK, flame: DARK.flame * flame } },
      lights: byFlame(lights, t, flame),
      who: changed(who, {
        mossloth: { act: (s) => alive(s, t, 1.1, 0.9) },
        voltkit: {
          act(s) {
            alive(s, t, 3.2, 0.7);
            s.shut(blinks(t, [0.9]));
          },
        },
        coilemur: {
          act: (s) => alive(s, t, 2, 0.5),
        },
        pyranda: {
          glows: flame,
          tail: { ...swaying(TAILS.pleased, t, 5), fire: flameHigh(t) * flame },
          act: (s) => alive(s, t, 4, 0.8),
        },
      }),
    };
  },
};

/** What slides along the pipe stops; then nothing; then one drop, that has
 *  been gathering there. */
const SLID_UNTIL = 0.55,
  GATHERS = [0.56, 0.8] as const;
/** They wait for what comes after it, and look up where it came from. */
const TO_THE_PIPE = [THICK_DROP.lands + 0.06, THICK_DROP.lands + 0.22] as const;
const LOOKS_UP: Partial<Record<Actor["id"], number>> = {
  coilemur: 0.38,
  voltkit: 0.5,
  pyranda: 0.6,
};
/** Its head goes back about its neck, up and to the left, further than the rig
 *  lets it: `far` degrees, clockwise from the front and from its left side, and
 *  so many cm up. */
const headBack = (
  far: number,
  looksUp: number,
  { bowed = 0, rises = 5 } = {},
) => raisedHead(far * looksUp, bowed - rises * looksUp);
const ONE_THICK_DROP: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 39),
  seconds: 1.7,
  faces: {
    voltkit: [{ from: 0, mood: "worried" }],
    coilemur: [{ from: 0, mood: "normal" }],
    pyranda: [{ from: 0, mood: "normal" }],
  },
  moves(t, { who, things = [], lights }, { drop }) {
    const [quilt] = things,
      grown = ease(t, ...GATHERS),
      fallen =
        Math.max(0, t - THICK_DROP.falls) /
        (THICK_DROP.lands - THICK_DROP.falls),
      up = DROPS_AT.up * (1 - fallen ** 2),
      looksUp = ease(t, ...TO_THE_PIPE),
      afraid = bump(t, THICK_DROP.lands - 0.04, THICK_DROP.lands + 0.4),
      burns = 1 - 0.5 * afraid;
    const looks = (id: keyof typeof LOOKS_UP, pace: number) => {
      const at = LOOKS_UP[id]!;
      return {
        ...(t < at ? { gaze: undefined, mouth: "shut" as const } : {}),
        act(s) {
          alive(s, t, pace, 0.6);
          s.shut(blinks(t, [at - 0.08]));
          // They start, a little, as it lands.
          s.move(0, -1.4 * bump(t, THICK_DROP.lands, THICK_DROP.lands + 0.2));
        },
      } satisfies Partial<Actor>;
    };
    return {
      lights: byFlame(lights, t, burns),
      who: changed(who, {
        mossloth: { act: (s) => alive(s, t, 1.1, 0.9) },
        voltkit: {
          ...looks("voltkit", 3.2),
          act(s) {
            looks("voltkit", 3.2).act(s);
            tilts(s, 14 * looksUp);
          },
        },
        coilemur: {
          ...looks("coilemur", 2),
          before: [headBack(15, looksUp, { bowed: 4, rises: 3 })],
        },
        pyranda: {
          ...looks("pyranda", 4),
          glows: burns,
          tail: { ...TAILS.low, fire: flameHigh(t) * burns },
          ...(looksUp > 0
            ? {
                ...{ facing: "left" as const, legs: undefined },
                ...{ without: HEAD_PARTS, before: [headBack(30, looksUp)] },
              }
            : {}),
        },
      }),
      things: [
        quilt,
        (lens) =>
          t < SLID_UNTIL || up < 0
            ? []
            : [
                upright(lens, scaled(drop, 0.2 + 0.8 * grown), {
                  ...{ at: { ...DROPS_AT, up }, own: DROP_SHINES },
                }),
              ],
      ],
    };
  },
};
const GONNA_LEAVE = lineIn(40, "ep3-17-coilemur");
const EVERYBODY_DOES: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 40),
  seconds: 3.8,
  moves(t, { who, lights }) {
    // Its chin sinks on to the lid with it, a little more at "everybody does".
    const sinks = 0.6 * ease(t, 0.45, 1.35) + 0.4 * ease(t, 2.25, 2.85);
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        coilemur: {
          mouth: saying(GONNA_LEAVE, t, "small" as const, "sad"),
          act(s) {
            alive(s, t, 1.8, 0.5);
            s.p.head.y += 1.6 * sinks;
            s.shut(blinks(t, [1.7, 3.3], 0.3));
          },
        },
        pyranda: {
          // (It leans toward Coilemur, low and steady.)
          tail: { ...TAILS.pleased, fire: 0.8 * flameHigh(t) },
          act(s) {
            alive(s, t, 4, 0.7);
            s.shut(blinks(t, [1.1]));
          },
        },
      }),
    };
  },
};

const AWKWARD: readonly FaceMark[] = [
  { from: 0, mood: "ashamed" },
  { from: 0.3, mood: "ashamed", gaze: "left" },
];
const SCRATCHES: Clip = {
  shot: shotOf(AROUND_THE_FLAME, 41),
  seconds: 1.1,
  faces: { voltkit: AWKWARD },
  moves(t, { who, lights }, { hat }) {
    const { face, shut } = faceAt(t, AWKWARD),
      scratch = Math.sin(t * 24) * ease(t, 0.05, 0.2);
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        voltkit: {
          gaze: face.gaze,
          arms: [
            arm("armL", FRONT.lap),
            arm("armR", { ...FRONT.up, fore: FRONT.up.fore + 7 * scratch }),
          ],
          before: [hatOn(hat, 2 * scratch)],
          act(s) {
            alive(s, t, 3.2, 0.6);
            tilts(s, 1.2 * scratch);
            s.shut(shut);
          },
        },
        pyranda: {
          tail: swaying(TAILS.pleased, t, 5),
          act(s) {
            alive(s, t, 4, 0.8);
            s.shut(blinks(t, [0.6]));
          },
        },
      }),
    };
  },
};

export const BY_THE_FLAME_CLIPS: readonly Clip[] = [
  FLAME_COMES_BACK,
  ONE_THICK_DROP,
  EVERYBODY_DOES,
  SCRATCHES,
];
