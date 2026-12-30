/** Shot 7: what Pyranda says once it has heard how many floors they climbed. */
import { alive, blinks } from "../../../engine/acting";
import { faceAt, type FaceMark } from "../../../engine/faces";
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
/** Then the two change places: Pyranda hops off to the right, and Voltkit goes
 *  behind it into the doorway. The camera draws back for them, to shot 8's. */
const CHANGE = [1.88, 2.36] as const,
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
  seconds: 2.4,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda, voltkit] }) {
    const { face, shut } = faceAt(t, LOOKS),
      sinks = ease(t, 1.4, 1.8),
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
          tail: swaying(TAILS.low, t, 4),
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
