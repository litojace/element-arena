/** Shot 59: Coilemur looks at the arm. One beat. At the eye. Two. Then the
 *  same smile as in shot 17, and both arms up. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { clamp, ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";

const LINE = lineIn(59, "ep3-26-coilemur");
/** The smile comes a little before its words. */
const SMILES_AT = 1.02;
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "down-left" },
  { from: 0.5, mood: "normal", gaze: "up-left" },
  { from: SMILES_AT, mood: "happy" },
];

/** After its line it hops off past us, on our right: round the tank. */
const OFF = { from: 2.84, until: 3.3, to: { x: 2.45, y: -2.95 } } as const;
function hopsOff(at: Actor["at"], t: number): Actor["at"] {
  const k = clamp((t - OFF.from) / (OFF.until - OFF.from));
  return {
    x: mix(at.x, OFF.to.x, k ** 1.2),
    y: mix(at.y, OFF.to.y, k ** 0.8),
    up: 0.16 * Math.abs(Math.sin(k * Math.PI * 2)),
  };
}

export const A_VISITOR: Clip = {
  shot: shotOf(SECOND_VISITOR, 59),
  seconds: 3.3,
  faces: { coilemur: LOOKS },
  moves(t, { who }) {
    const { face, shut } = faceAt(t, LOOKS),
      joy = ease(t, SMILES_AT + 0.16, SMILES_AT + 0.42),
      ducks = hop(t, SMILES_AT, SMILES_AT + 0.24),
      hops =
        hop(t, SMILES_AT + 0.2, SMILES_AT + 0.52) +
        0.7 * hop(t, 2.1, 2.38) +
        0.5 * hop(t, 2.42, 2.68);
    return {
      who: [
        {
          ...{ ...who[0], says: undefined },
          at: hopsOff(who[0].at, t),
          ...{ mood: face.mood, gaze: face.gaze },
          mouth: saying(LINE, t, t < SMILES_AT ? "small" : "shut", "happy"),
          arms: turning(both(FRONT.hangs), both(FRONT.up), joy),
          act(s) {
            alive(s, t, 2.4, 0.8 + 0.4 * joy);
            tilts(s, -5 * ease(t, 0.2, 0.6) * (1 - joy) - 4 * joy);
            const long = 0.05 * hops - 0.06 * ducks;
            s.squash(1 - 0.7 * long, 1 + long);
            s.move(0, -6 * hops * (1 - ease(t, OFF.from, OFF.from + 0.1)));
            s.shut(Math.max(shut, blinks(t, [0.78], 0.2)));
          },
        },
      ],
    };
  },
};
