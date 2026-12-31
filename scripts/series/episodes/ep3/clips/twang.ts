/** Shots 18 and 27: what the tail wants, it gets. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import type { HeldBox } from "../cast/the-box";
import { slippedGoggles } from "../props/slipped-goggles";
import { towelOnHead } from "../props/towel";
import { STUCK_AT } from "../shots/before-coilemur";
import { HUGGED } from "../shots/flies-backward";
import { HANGS_ON_TAIL } from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { stuck } from "./stuck";
import { toAndFro, together } from "./swinging";

/** Its feet hold for a moment while it takes the box down into its arms; then
 *  it goes by the back, and sticks. */
const TAKES_DOWN = [0.12, 0.36] as const,
  LIFTS_AT = 0.45,
  CLUNK_AT = 1.12;
/** The box, from the crown to where it is hugged, a little out on the way. */
const ON_ITS_HEAD = { x: 2, up: 84 } as const;
const takenDown = (k: number): HeldBox => ({
  ...HUGGED,
  x: mix(ON_ITS_HEAD.x, HUGGED.x, k) - 8 * Math.sin(k * Math.PI),
  up: mix(ON_ITS_HEAD.up, HUGGED.up, k),
});
const TAKEN_BY_THE_TAIL: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 18),
  seconds: 1.8,
  moves(t, { who: [coilemur, voltkit, pyranda, mossloth] }) {
    const slides = ease(t, 0.05, LIFTS_AT),
      takes = ease(t, ...TAKES_DOWN),
      flies = ease(t, LIFTS_AT, CLUNK_AT),
      flung = t > LIFTS_AT,
      sticks = 0.05 * swings(t, CLUNK_AT, 14, 4),
      joy = ease(t, CLUNK_AT - 0.1, CLUNK_AT + 0.15);
    return {
      who: [
        {
          ...coilemur,
          act(s) {
            alive(s, t, 2.1, 0.8);
            s.move(0, -4 * joy * bump(t, CLUNK_AT, CLUNK_AT + 0.35));
          },
        },
        {
          ...voltkit,
          at: {
            ...voltkit.at,
            x: mix(voltkit.at.x + 0.06 * slides, STUCK_AT, flies) + sticks,
            up: 0.3 * flies + 0.4 * bump(t, LIFTS_AT, CLUNK_AT + 0.1),
          },
          tilt: 14 * flies + 120 * sticks,
          box: t < TAKES_DOWN[0] ? { onHead: true } : takenDown(takes),
          arms: turning(
            both(FRONT.up),
            [arm("armL", SIDE.farHolds), arm("armR", SIDE.points)],
            takes,
          ).map((it) => ({
            ...it,
            layer: it.arm === "armR" ? "over" : it.layer,
          })),
          legs: flung ? voltkit.legs : undefined,
          act: (s) => leansBack(s, 9 * slides * (1 - flies)),
        },
        ...[pyranda, mossloth].map((it, i): Actor => ({
          ...it,
          act(s) {
            alive(s, t, i ? 1.1 : 5, 1);
            if (!i) s.move(0, -3.5 * bump(t, LIFTS_AT, LIFTS_AT + 0.3));
          },
        })),
      ],
    };
  },
};

const THUNK_AT = 0.3,
  /** Its take is short: a pat, the line, three pats. */
  YOURE_BACK = lineIn(27, "ep3-01-coilemur"),
  PATS_AT = [0.62, 1.3, 1.62, 1.94] as const,
  PAT = 0.26;
/** How far down a pat is, and what each does to the towel: pressed, sent to one
 *  side and then the other, its ends after it. */
const patsAt = (t: number) =>
    PATS_AT.reduce((sum, at) => sum + bump(t, at, at + PAT), 0),
  sentAt = (t: number) =>
    PATS_AT.reduce(
      (sum, at, i) => sum + (i % 2 ? -1 : 1) * bump(t, at, at + PAT * 1.3),
      0,
    ),
  ENDS_LATE = 0.09,
  rubbedAt = (t: number) => ({
    pressed: patsAt(t),
    aside: 2.2 * sentAt(t),
    ends: 3.4 * sentAt(t - ENDS_LATE),
  });
const DRIED: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 27),
  seconds: 2.6,
  moves(t, { who }, { metal }) {
    const [coilemur, voltkit] = who,
      pats = patsAt(t),
      swingAt = (at: number) => {
        const comes = 1 - ease(at, 0, THUNK_AT),
          past = swings(at, THUNK_AT, 13, 4);
        return together(
          toAndFro(at, { far: 0.012, high: 0.005, turn: 1.6, pace: 0.5 }),
          {
            right: -0.24 * comes + 0.07 * past,
            up: 0.1 * comes + 0.02 * past,
            turn: 12 * comes + 9 * past,
          },
        );
      };
    const hanging = stuck(metal, t, {
      swingAt,
      kicks: 0.3 * Math.sin(t * 5),
      coilemur: {
        ...{ facing: "left", at: coilemur.at, gaze: undefined },
        mouth: saying(YOURE_BACK, t, "shut" as const),
        arms: [
          arm("armL", SIDE.farReaches),
          arm("armR", { upper: 88 - 20 * pats, fore: 112 - 12 * pats }),
        ],
        act(s) {
          alive(s, t, 2.1, 0.8);
          leansBack(s, -3 * pats);
          s.shut(blinks(t, [2]));
        },
      },
      voltkit: {
        ...{ at: voltkit.at, mood: "normal", mouth: "flat" },
        ...{ gaze: undefined, plain: true, tail: voltkit.tail },
        before: [slippedGoggles(0.34), towelOnHead(rubbedAt(t))],
        act(s) {
          // Pressed down a little by each pat, and as flat in the face.
          bows(s, 5);
          s.squash(1 + 0.03 * pats, 1 - 0.045 * pats);
          s.shut(blinks(t, [0.4, 1.35], 0.2));
        },
      },
    });
    return { who: hanging };
  },
};

export const TWANG_CLIPS: readonly Clip[] = [TAKEN_BY_THE_TAIL, DRIED];
