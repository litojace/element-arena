/** Shot 16: one of them has seen it. Pyranda looks at the bucket, at Coilemur, at
 *  the bucket, takes a step back into Mossloth, and swallows. */
import { alive, blinks } from "../../../engine/acting";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { tailThrough } from "../../../engine/tail-moves";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { SWALLOWS_AT } from "../plan/moments";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { shotOf, type Clip } from "./clip";
import { DRAWN_IN } from "./drawn-in";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";

const WHY = lineIn(16, "ep3-07-pyranda");
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "worried", gaze: "right" },
  { from: 0.3, mood: "worried", gaze: "up-right" },
  { from: 0.62, mood: "worried", gaze: "right" },
  { from: 2.5, mood: "worried" },
];
/** One foot back, and the other after it, until it stands against Mossloth. */
const STEP = { far: 0.27, first: [0.8, 1], second: [1, 1.18] } as const,
  MEETS = STEP.second[1] - 0.05;

export const WHY_NOBODY_STAYS: Clip = {
  shot: shotOf(TOO_FRIENDLY, 16),
  seconds: 3.5,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda, voltkit, mossloth] }) {
    const { face, shut } = faceAt(t, LOOKS),
      gulp = bump(t, SWALLOWS_AT, SWALLOWS_AT + 0.34),
      back = (ease(t, ...STEP.first) + ease(t, ...STEP.second)) / 2,
      meets = hop(t, MEETS, MEETS + 0.34);
    return {
      who: [
        {
          ...{ ...pyranda, says: undefined, mood: face.mood, gaze: face.gaze },
          at: { ...pyranda.at, x: pyranda.at.x - STEP.far * back },
          mouth: saying(WHY, t, "small" as const, "worried"),
          tail: {
            ...tailThrough(
              [
                { at: 0, pose: swaying(TAILS.rests, t, 4) },
                { at: STEP.first[0], pose: DRAWN_IN, over: 0.3 },
              ],
              t,
            ),
            fire: 0.4 + 0.06 * Math.sin(t * 11),
          },
          turned: { ears: 0.4 + 0.18 * gulp },
          act(s) {
            alive(s, t, 4, 0.8);
            s.p.legL.y -= 2.6 * bump(t, ...STEP.first);
            s.p.legR.y -= 2.6 * bump(t, ...STEP.second);
            // (Leaning away from what it has seen.)
            tilts(s, -5 * back * (1 - 0.6 * ease(t, 2.3, 2.8)));
            s.p.head.y += 2.4 * gulp;
            s.squash(1 + 0.02 * gulp, 1 - 0.03 * gulp);
            s.shut(Math.max(shut, blinks(t, [SWALLOWS_AT + 0.04], 0.26)));
          },
        },
        {
          ...voltkit,
          tail: swaying(TAILS.pleased, t * 1.6, 7),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, 3 * Math.sin(t * 3.6));
          },
        },
        {
          ...mossloth,
          act(s) {
            alive(s, t, 1.1, 1);
            tilts(s, -5 * meets);
          },
        },
      ],
    };
  },
};
