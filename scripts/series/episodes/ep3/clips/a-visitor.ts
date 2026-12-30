/** Shot 59: Coilemur looks at the arm. One beat. At the eye. Two. Then the
 *  same smile as in shot 17, and both arms up. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { ease } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";

const LINE = lineIn(59, "ep3-26-coilemur");
/** The smile comes a little before its words. */
const SMILES_AT = 1.02;
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "down" },
  { from: 0.5, mood: "normal", gaze: "up-left" },
  { from: SMILES_AT, mood: "happy" },
];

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
          ...{ mood: face.mood, gaze: face.gaze },
          mouth: saying(LINE, t, t < SMILES_AT ? "small" : "shut", "happy"),
          arms: turning(both(FRONT.hangs), both(FRONT.up), joy),
          act(s) {
            alive(s, t, 2.4, 0.8 + 0.4 * joy);
            tilts(s, -5 * ease(t, 0.2, 0.6) * (1 - joy) - 4 * joy);
            const long = 0.05 * hops - 0.06 * ducks;
            s.squash(1 - 0.7 * long, 1 + long);
            s.move(0, -6 * hops);
            s.shut(Math.max(shut, blinks(t, [0.78], 0.2)));
          },
        },
      ],
    };
  },
};
