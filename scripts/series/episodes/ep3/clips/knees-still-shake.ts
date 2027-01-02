/** Shot 7: what Pyranda says once it has heard how many floors they climbed. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { swung } from "../../../engine/tail-moves";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix, unsure } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { FORTY_FLOORS, SWAPPED } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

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
const TREMBLES = { from: 0.66, until: 1.84, pace: 6 } as const,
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
/** Then the two change places: Pyranda hops off to the right, and Voltkit goes
 *  behind it into the doorway. The camera draws back for them, to shot 8's. */
const CHANGE = [1.8, 2.26] as const,
  LENSES = {
    x: [-5.05, -4.42],
    wide: [1.9, 2.6],
    horizon: [480, 560],
  } as const;
const lensAt = (k: number) => {
  const between = ([a, b]: readonly [number, number]) => mix(a, b, k);
  return facing(between(LENSES.x), between(LENSES.wide), {
    ...{ y: SWAPPED.pyranda.y, horizon: between(LENSES.horizon) },
    eyeUp: FACING_EYE.up,
  });
};
export const KNEES_STILL_SHAKE: Clip = {
  shot: shotOf(FORTY_FLOORS, 7),
  seconds: 2.3,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda, voltkit] }) {
    const { face, shut } = faceAt(t, LOOKS),
      sinks = ease(t, 1.38, 1.74),
      holds = ease(t, ...HOLDS),
      knees = {
        held: trembleOf(t, 0) * (1 - 0.9 * holds),
        free: trembleOf(t, 0.04),
      },
      change = ease(t, ...CHANGE),
      hop = bump(t, ...CHANGE),
      goes = (from: number, to: number) => mix(from, to, change);
    return {
      lens: lensAt(ease(t, CHANGE[0] - 0.25, CHANGE[1])),
      who: [
        {
          ...pyranda,
          ...{ says: undefined, mood: face.mood, gaze: face.gaze },
          mouth: saying(WE_DID, t, "small" as const, "worried"),
          arms: turning(both(FRONT.lap), both(ON_ITS_KNEE, FRONT.lap), holds),
          tail: {
            ...swung(swaying(TAILS.low, t, 4), 7 * knees.free),
            fire: 0.6 + 0.9 * bump(t, ...PUFFS),
          },
          at: {
            ...pyranda.at,
            x: goes(pyranda.at.x, SWAPPED.pyranda.x),
            up: 0.13 * hop,
          },
          act(s) {
            alive(s, t, 7, 0.9);
            tilts(s, -4 + 6 * bump(t, 0.25, 0.7) + 2 * sinks);
            // (Its knees are still weak: it gives a little, slowly.)
            s.move(0.9 * unsure(t) * (1 - 0.6 * sinks), 0);
            s.p.head.y += 1.6 * sinks;
            s.p.legL.rotation += 0.07 * knees.held;
            s.p.legR.rotation += 0.07 * knees.free;
            s.shut(Math.max(shut, blinks(t, [1.6], 0.2)));
          },
        },
        {
          ...voltkit,
          at: {
            x: goes(voltkit.at.x, SWAPPED.voltkit.x),
            y: goes(voltkit.at.y, SWAPPED.voltkit.y),
            up: 0.05 * Math.abs(Math.sin(change * Math.PI * 2)),
          },
          act: (s) => alive(s, t, 3.2, 0.8),
        },
      ],
    };
  },
};
