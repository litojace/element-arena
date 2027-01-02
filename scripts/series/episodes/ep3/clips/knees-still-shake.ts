/** Shot 7: what Pyranda says once it has heard how many floors they climbed. */
import { offTheLap } from "../cast/off-the-lap";
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, strides, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import { swung } from "../../../engine/tail-moves";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix, unsure } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { FIRST, FORTY_FLOORS, SWAPPED } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { tailRound, turnsRound } from "./turns-round";

const WE_DID = lineIn(7, "ep3-n3-pyranda-we-did");
/** At the stairs behind it, up at Voltkit, down at its own legs, at us. */
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "worried", gaze: "left" },
  { from: 0.3, mood: "worried", gaze: "right" },
  { from: 0.62, mood: "worried", gaze: "down" },
  { from: 1.25, mood: "worried" },
];
/** Both knees tremble, so many times a second, until a mitt holds one still; the
 *  other goes on. */
const TREMBLES = { from: 0.66, until: 1.6, pace: 6 } as const,
  HOLDS = [1.05, 1.3] as const,
  /** Down on its own knee. */
  ON_ITS_KNEE = { upper: 34, fore: -8 } as const;
/** How far a knee is out, -1 to 1: one a little after the other. */
const trembleOf = (t: number, late: number) =>
  ease(t, TREMBLES.from, TREMBLES.from + 0.2) *
  (1 - ease(t, TREMBLES.until - 0.2, TREMBLES.until)) *
  Math.sin(2 * Math.PI * TREMBLES.pace * (t - late));
/** One small puff of its flame, as it looks up at us. */
const PUFFS = [1.24, 1.56] as const;
/** Then Pyranda is in the door's way: it gets up and steps aside to the right,
 *  and Voltkit goes behind it to the outside of the open leaf. The camera draws
 *  back for them, to shot 8's. */
const UP_AT = 1.76,
  /** From its seat to its feet, still turned to us. */
  RISES = [1.53, UP_AT - 0.02] as const,
  CHANGE = [UP_AT + 0.22, 3.1] as const,
  LENSES = {
    x: [-5.05, -4.24],
    wide: [1.9, 2.9],
    horizon: [480, 560],
  } as const;
const SIZE = 1 / RIG_TALL,
  ASIDE = stepsOver({
    ...{ from: FIRST.pyranda.x, to: SWAPPED.pyranda.x, size: SIZE, lifts: 3 },
  });
/** Quick small steps: its arms hardly swing with them, or a paw would be half a
 *  body further in every picture. */
const ARMS = 0.35;
/** On its feet, the knees still soft, to the right. */
function stepsAside(pyranda: Actor, t: number): Actor {
  const k = ease(t, ...CHANGE),
    x = mix(FIRST.pyranda.x, SWAPPED.pyranda.x, k),
    gait = gaitAt(ASIDE, { x, y: 0, size: SIZE }, "right");
  return {
    ...pyranda,
    ...{ facing: "right", sits: undefined, says: undefined, turned: undefined },
    ...{ mood: "worried", gaze: undefined, mouth: "small", legs: gait.legs },
    at: { x, y: mix(FIRST.pyranda.y, SWAPPED.pyranda.y, k), up: 0 },
    arms: strides("pyranda", ARMS * gait.swing),
    tail: tailRound(t, UP_AT, {
      ...{ before: TAILS.low, after: swung(TAILS.low, 8 * gait.swing) },
      fire: 0.7,
    }),
    before: turnsRound(t, UP_AT, 1).before,
    act(s) {
      alive(s, t, 7, 0.5);
      bows(s, 7);
      s.move(0, -gait.rise + 2 * (1 - ease(t, UP_AT, UP_AT + 0.14)));
      turnsRound(t, UP_AT, 1).act(s);
    },
  };
}
const lensAt = (k: number) => {
  const between = ([a, b]: readonly [number, number]) => mix(a, b, k);
  return facing(between(LENSES.x), between(LENSES.wide), {
    ...{ y: SWAPPED.pyranda.y, horizon: between(LENSES.horizon) },
    eyeUp: FACING_EYE.up,
  });
};
export const KNEES_STILL_SHAKE: Clip = {
  shot: shotOf(FORTY_FLOORS, 7),
  seconds: 3.2,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda, voltkit] }) {
    const { face, shut } = faceAt(t, LOOKS),
      sinks = ease(t, 1.34, 1.52),
      up = ease(t, ...RISES),
      holds = ease(t, ...HOLDS),
      knees = {
        held: trembleOf(t, 0) * (1 - 0.9 * holds),
        free: trembleOf(t, 0.04),
      },
      change = ease(t, ...CHANGE),
      goes = (from: number, to: number) => mix(from, to, change);
    return {
      lens: lensAt(ease(t, CHANGE[0] - 0.25, CHANGE[1])),
      who: [
        t >= UP_AT
          ? stepsAside(pyranda, t)
          : {
              ...pyranda,
              ...{ says: undefined, mood: face.mood, gaze: face.gaze },
              sits: 1 - up,
              mouth: saying(WE_DID, t, "small" as const, "worried"),
              arms: offTheLap(
                turning(
                  turning(both(FRONT.lap), both(ON_ITS_KNEE, FRONT.lap), holds),
                  both(FRONT.hangs),
                  up,
                ),
              ),
              tail: tailRound(t, UP_AT, {
                before: swung(swaying(TAILS.low, t, 4), 7 * knees.free),
                after: TAILS.low,
                fire: 0.6 + 0.9 * bump(t, ...PUFFS),
              }),
              before: turnsRound(t, UP_AT, 1).before,
              act(s) {
                alive(s, t, 7, 0.9);
                tilts(s, -4 + 6 * bump(t, 0.25, 0.7) + 2 * sinks);
                // (Its knees are still weak: it gives a little, slowly.)
                s.move(0.9 * unsure(t) * (1 - 0.6 * sinks), 0);
                s.p.head.y += 1.6 * sinks * (1 - up);
                s.p.legL.rotation += 0.07 * knees.held;
                s.p.legR.rotation += 0.07 * knees.free;
                s.shut(Math.max(shut, blinks(t, [1.4], 0.2)));
                turnsRound(t, UP_AT, 1).act(s);
              },
            },
        {
          ...voltkit,
          at: {
            x: goes(voltkit.at.x, SWAPPED.voltkit.x),
            y: goes(voltkit.at.y, SWAPPED.voltkit.y),
            up: 0.05 * Math.abs(Math.sin(change * Math.PI * 4)),
          },
          act: (s) => alive(s, t, 3.2, 0.8),
        },
      ],
    };
  },
};
