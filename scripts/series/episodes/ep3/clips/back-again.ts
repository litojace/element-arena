/** Shot 27: as in the cold open, only shorter: the wire brings Voltkit home and
 *  it sticks. Coilemur is there with a towel, and rubs its head dry with both
 *  mitts; then it turns to its door and hops off, its guest on its tail. */
import { alive } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import type { ArmPose } from "../../../engine/arms";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows, earsBack, leansBack } from "../../ep2/cast/leaning";
import { onSheet } from "../cast/figure-sheet";
import type { Actor } from "../cast/roof-actors";
import { BACK_AGAIN } from "../plan/moments";
import { liveWire, wireLight } from "../props/live-wire";
import { forearmsOver } from "../props/near-arm-over";
import { HOLDS } from "../props/pulling-tail";
import type { RoofThings } from "../props/roof-things";
import { slippedGoggles } from "../props/slipped-goggles";
import { spotOnTail } from "../props/spot-on-tail";
import { LONG_END, towelOnHead, type Rubbed } from "../props/towel";
import { towelInMitts } from "../props/towel-in-mitts";
import { towelSlipsOff } from "../props/towel-let-go";
import { COILEMUR, lensAt } from "../shots/flies-backward";
import { COILEMUR_AT, STUCK_AT } from "../shots/before-coilemur";
import { coilemurPulls, HANGS_ON_TAIL } from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import { onThePost } from "./hangs-by-the-coat";
import { lineIn, saying } from "./lines";
import { backOf, flownAt, gives, jolted, trailingLegs } from "./pulled-home";
import { stuck, stuckBeside } from "./stuck";
import { turnsThrough } from "./turns-round";
import {
  comesUp,
  swungTail,
  toAndFro,
  together,
  weighs,
  type Swing,
} from "./swinging";

const YOURE_BACK = lineIn(27, "ep3-01-coilemur"),
  { thunk: THUNK, towel: TOWEL, rubs: RUBS, hops: HOPS } = BACK_AGAIN;
/** Coilemur comes up to it on one hop; and at the end goes off to its door on
 *  the first of many. */
const COMES_UP = { at: [0.42, TOWEL], far: 0.1, high: 0.16 } as const,
  GOES_OFF = { far: 0.24, high: 0.12, late: 0.09 } as const;
/** When each hop home begins. */
const HOMEWARD = [HOPS + 0.04, HOPS + 0.36] as const,
  ONE_HOP = 0.24;
const RUB = 0.3,
  /** The towel's ends come after the mitts. */
  ENDS_LATE = 0.07;
/** And then its flat face, until the first hop. */
const RUBBED = RUBS[RUBS.length - 1] + RUB,
  EYES_OPEN = [RUBBED, RUBBED + 0.16] as const;
/** To the one side and then to the other, and how hard. */
const sentAt = (t: number) =>
    RUBS.reduce(
      (sum, at, i) => sum + (i % 2 ? -1 : 1) * bump(t, at, at + RUB) ** 2,
      0,
    ),
  pressedAt = (t: number) =>
    0.35 * ease(t, TOWEL, TOWEL + 0.1) * (1 - ease(t, HOPS - 0.16, HOPS)) +
    0.5 * bump(t, TOWEL - 0.02, TOWEL + 0.2) +
    0.5 * RUBS.reduce((sum, at) => sum + bump(t, at, at + RUB), 0);
/** Its long end is where the mitts have it, until they let go. */
const drawnAt = (t: number) => {
  const held = 1 - ease(t, HOPS - 0.04, HOPS + 0.16),
    pull = sentAt(t) * held;
  return [0, 1].map(
    (i) =>
      mix(
        LONG_END[i],
        mix(END_DRAWN.from[i], END_DRAWN.at[i], ease(t, ...PAWS_DOWN)),
        held,
      ) +
      END_DRAWN.pulls[i] * pull,
  ) as [number, number];
};
export const rubbedAt = (t: number): Rubbed => ({
  pressed: pressedAt(t),
  aside: 2.4 * sentAt(t),
  ends: -1.5 * sentAt(t - ENDS_LATE),
  drawn: drawnAt(t),
  // (Drawn back from the face; and down over it again as it slides off.)
  overFace:
    1 -
    ease(t, TOWEL + 0.03, TOWEL + 0.2) +
    ease(t, SLIPS_OFF - 0.14, SLIPS_OFF),
});
/** So many hops away from where it stood. */
const hopsGone = (t: number) =>
    HOMEWARD.reduce((sum, at) => sum + ease(t, at, at + ONE_HOP), 0),
  hopping = (t: number, late = 0) =>
    HOMEWARD.reduce(
      (sum, at) => sum + bump(t, at + late, at + late + ONE_HOP),
      0,
    ),
  wentOff = (t: number) => Math.min(1, hopsGone(t));
/** How much nearer than in the cold open Coilemur is to what it holds. */
const nearerAt = (t: number) =>
  COMES_UP.far * ease(t, ...COMES_UP.at) - GOES_OFF.far * hopsGone(t);
const ownerAt = (t: number): Actor["at"] => ({
  ...COILEMUR,
  x: COILEMUR.x - nearerAt(t),
  up: COMES_UP.high * bump(t, ...COMES_UP.at) + GOES_OFF.high * hopping(t),
});
const swingAt = (t: number): Swing =>
  together(
    gives(t, THUNK),
    toAndFro(t, { far: 0.01, high: 0.004, turn: 1.4, pace: 0.5 }),
    {
      // (Down under the two mitts, and along with them.)
      right: 0.012 * sentAt(t - 0.03) + 0.05 * swings(t, HOPS + 0.2, 12, 4),
      up:
        -0.22 * ease(t, TOWEL - 0.04, TOWEL + 0.14) * (1 - wentOff(t)) -
        0.03 * pressedAt(t) +
        0.06 * hopping(t, GOES_OFF.late),
      turn: 2.2 * sentAt(t - 0.03) + 5 * swings(t, HOPS + 0.1, 12, 4),
    },
  );
const voltkitAt = (t: number) => (t < THUNK ? flownAt(t, THUNK) : swingAt(t));

/** By its back, as it came. */
function comesHome(metal: RoofThings["metal"], t: number): Actor[] {
  const hit = bump(t, THUNK - 0.03, THUNK + 0.2),
    swing = voltkitAt(t);
  return [
    coilemurPulls(
      metal,
      coilemur(t),
      swungTail(comesUp(HOLDS, nearerAt(t)), t < THUNK ? swungNot : swing),
    ),
    {
      ...onThePost(stuckBeside(COILEMUR), {
        ...{ swing, legs: trailingLegs(voltkitAt, t, THUNK) },
        ...{ box: jolted(t, THUNK), goggles: 0.13 },
      }),
      ...{ mood: "worried", mouth: t < THUNK ? "agape" : "flat" },
      act(s) {
        bows(s, 4 - 7 * hit);
        earsBack(s, -0.5 * hit);
        if (t >= THUNK) weighs(s, swing);
        s.squash(1 - 0.13 * hit, 1 + 0.08 * hit);
        s.shut(ease(t, THUNK - 0.03, THUNK + 0.02) * (1 - ease(t, 0.52, 0.62)));
      },
    },
  ];
}
const swungNot: Swing = { right: 0, up: 0, turn: 0 };

/** Both mitts up with the towel. */
const BRINGS = both({ upper: 84, fore: 118 }, { upper: 66, fore: 104 }),
  /** As high as they go, and out to it. */
  FLINGS = both({ upper: 104, fore: 132 }, { upper: 96, fore: 128 }),
  /** They keep two of its corners and fling the rest over the wet head, in
   *  this time, turned so far. */
  THROWS = { at: [TOWEL - 0.24, TOWEL - 0.09] as const, turn: 30, spread: 2.1 },
  /** Then it flies, flat again, and lands over the whole face. */
  FLIES = { at: [TOWEL - 0.12, TOWEL] as const, far: 1 },
  /** And then they have its long end, in heights from its owner's feet. */
  ON_CLOTH = {
    armL: { left: 0.42, up: 0.36 },
    armR: { left: 0.37, up: 0.29 },
  } as const,
  /** Pulled and let go: how far they go with it. */
  PULLS = { left: 0.02, up: 0.05 } as const,
  /** That end's own way there, in rig units on its wearer's head; and where it
   *  is first, as they come down with it. */
  END_DRAWN = { from: [9, 12], at: [8, 27], pulls: [1, 4.2] } as const,
  PAWS_DOWN = [TOWEL - 0.01, TOWEL + 0.07] as const;
const pulling = (t: number) =>
  turning(BRINGS, FLINGS, ease(t, ...THROWS.at)).map((pose): ArmPose => {
    const { left, up } = ON_CLOTH[pose.arm as keyof typeof ON_CLOTH],
      pull = sentAt(t);
    return {
      ...pose,
      rests: {
        on: onSheet({
          x: -left + PULLS.left * pull,
          up: up - PULLS.up * pull,
        }),
        much: ease(t, ...PAWS_DOWN),
        gives: 0.45,
      },
    };
  });
const towelAt = (t: number) => {
  const k = ease(t, ...THROWS.at),
    flies = clamp((t - FLIES.at[0]) / (FLIES.at[1] - FLIES.at[0])),
    turn = mix(THROWS.turn, 0, flies);
  return towelInMitts(mix(-16 * bump(t, ...COMES_UP.at), turn, k), {
    thrown: k + FLIES.far * flies,
    spread: mix(1, THROWS.spread, k),
  });
};
/** It goes off through its front, not from its one side to its other. */
const ARMS = {
  before: undefined,
  front: both(FRONT.hangs),
  after: both(SIDE.farReaches, SIDE.hangs),
};
function coilemur(t: number): Partial<Actor> {
  const rub = sentAt(t),
    press = pressedAt(t),
    turn = turnsThrough(t, HOPS + 0.03, 1),
    goes = turn.shows !== "before",
    on = t >= TOWEL;
  return {
    facing: turn.facing,
    ...{ at: ownerAt(t), before: turn.before },
    ...{ gaze: undefined, mood: "happy" },
    mouth: saying(YOURE_BACK, t, "open" as const),
    arms: ARMS[turn.shows] ?? pulling(t),
    ...(on
      ? goes
        ? {}
        : { nearer: { layer: 4, itself: true, draws: [forearmsOver] } }
      : {
          nearer: {
            layer: 4,
            draws: [towelAt(t), forearmsOver],
          },
        }),
    act(s) {
      alive(s, t, 2.1, 0.8);
      leansBack(s, goes ? -4 : -2 * press - 9 * ease(t, 0.5, TOWEL));
      const lands = bump(t, TOWEL - 0.02, TOWEL + 0.16);
      s.squash(
        1 + 0.04 * lands - 0.02 * Math.abs(rub),
        1 - 0.05 * lands + 0.03 * Math.abs(rub),
      );
      turn.act(s);
    },
  };
}
/** With the first hop the towel slides off its head, and stays there. */
export const SLIPS_OFF = HOMEWARD[0] + 0.1,
  TOWEL_LIES = -0.72;
const guestAt = (t: number) => ownerAt(t).x + STUCK_AT - COILEMUR_AT;
function dropsTowel(t: number) {
  const { right, up } = swingAt(SLIPS_OFF);
  return towelSlipsOff(
    { ...COILEMUR, x: guestAt(SLIPS_OFF) + right, up: 0.34 + up },
    TOWEL_LIES,
    t - SLIPS_OFF,
    6 * (1 - ease(t, SLIPS_OFF, SLIPS_OFF + 0.34)),
  );
}
/** Turned to us, under the towel. */
function dried(metal: RoofThings["metal"], t: number): Actor[] {
  const pressed = pressedAt(t),
    rubbed = rubbedAt(t);
  return stuck(metal, t, {
    swingAt,
    tailAt: (at) => comesUp(HOLDS, nearerAt(at)),
    kicks: 0.3 * Math.sin(t * 5) + 0.5 * swings(t, HOPS + 0.2, 12, 4),
    coilemur: coilemur(t),
    voltkit: {
      // (Where the tail holds it when its owner stands there.)
      at: {
        ...COILEMUR,
        x: guestAt(t),
        up: 0.34,
      },
      ...{ mood: "normal", mouth: "flat", gaze: undefined },
      before: [
        slippedGoggles(0.34),
        ...(t < SLIPS_OFF ? [towelOnHead(rubbed)] : []),
      ],
      act(s) {
        // (The ears bend under the mitts.)
        s.p.ears.y += 3.2 * pressed;
        s.p.ears.rotation += 0.05 * sentAt(t);
        s.p.head.rotation +=
          0.06 * sentAt(t - 0.03) + 0.1 * ease(t, TOWEL, TOWEL + 0.2);
        s.squash(1 + 0.03 * pressed, 1 - 0.045 * pressed);
        s.shut(
          // (Shut as long as it is rubbed; then open, and flat.)
          0.9 * ease(t, TOWEL, TOWEL + 0.12) * (1 - ease(t, ...EYES_OPEN)),
        );
      },
    },
  });
}

export const BACK_AGAIN_CLIP: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 27),
  seconds: 3.5,
  faces: { voltkit: [{ from: 0, mood: "worried" }] },
  moves(t, _, { metal }) {
    const who = t < TOWEL ? comesHome(metal, t) : dried(metal, t),
      wire = [spotOnTail(COILEMUR, HOLDS, 1), backOf(who[1])] as const,
      pulls = t < THUNK;
    return {
      lens: lensAt(mix(0.55, 1, ease(t, THUNK, 1))),
      things: [
        ...(pulls ? [liveWire(...wire, 1, t)] : []),
        ...(t >= SLIPS_OFF ? [dropsTowel(t)] : []),
      ],
      lights: pulls ? [wireLight(...wire)] : [],
      who,
    };
  },
};
