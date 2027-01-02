/** Shot 59: Coilemur looks at the arm, at the eye; then the same smile as in
 *  shot 17 comes up slowly, and both arms and its tail go up. Its tip begins to
 *  turn. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { ease } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { JOY_SPINS } from "../plan/moments";
import { badgeStuck } from "../props/badge-stuck";
import { spinning } from "../props/tail-spin";
import {
  SECOND_VISITOR,
  UP_WITH_JOY,
  WITH_BADGE,
} from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";
import { tailBetween } from "./tail-between";

const LINE = lineIn(59, "ep3-26-coilemur");
/** The smile comes up before its words. */
const SMILES = [0.5, 1.1] as const,
  SMILES_AT = 0.86;
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "down-left" },
  { from: 0.4, mood: "gentle", gaze: "left" },
  { from: SMILES_AT, mood: "happy" },
];

export const A_VISITOR: Clip = {
  shot: shotOf(SECOND_VISITOR, 59),
  seconds: 3.1,
  faces: { coilemur: LOOKS },
  moves(t, { who }, { staff }) {
    const { face, shut } = faceAt(t, LOOKS),
      joy = ease(t, 1.1, 1.36),
      ducks = hop(t, 0.94, 1.18),
      spins = ease(t, JOY_SPINS, JOY_SPINS + 0.4),
      // (Faster and faster.)
      tail = spinning(
        tailBetween(WITH_BADGE, UP_WITH_JOY, ease(t, 0.9, 1.5)),
        2.6 * Math.max(0, t - JOY_SPINS) * spins,
        spins,
      ),
      hops =
        hop(t, 1.14, 1.46) + 0.7 * hop(t, 1.9, 2.18) + 0.5 * hop(t, 2.22, 2.48);
    return {
      who: [
        {
          ...{ ...who[0], says: undefined },
          behind: badgeStuck(staff.badge, tail),
          ...{ mood: face.mood, gaze: face.gaze },
          mouth: saying(LINE, t, t < SMILES[0] ? "small" : "shut", "happy"),
          arms: turning(both(FRONT.hangs), both(FRONT.up), joy),
          act(s) {
            alive(s, t, 2.4, 0.8 + 0.4 * joy);
            tilts(s, -5 * ease(t, 0.1, 0.45) * (1 - joy) - 4 * joy);
            const long = 0.05 * hops - 0.06 * ducks;
            s.squash(1 - 0.7 * long, 1 + long);
            s.move(0, -6 * hops);
            // (Its ears go up with the smile.)
            s.p.ears.rotation += 0.12 * (1 - ease(t, ...SMILES)) * s.side;
            s.shut(Math.max(shut, blinks(t, [0.36], 0.2)));
          },
        },
      ],
    };
  },
};
