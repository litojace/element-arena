/** Shot 18: what the tail wants, it gets. The box slides off Voltkit's head, it
 *  grabs it, turns away and digs its heels in, and slides all the same; the
 *  bell comes off the wall past it; its feet leave the floor: THUNK. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import type { ArmPose } from "../../../engine/arms";
import { HIPS, type LegPose } from "../../../engine/legs";
import { swung, tailThrough } from "../../../engine/tail-moves";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows, earsBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import type { HeldBox } from "../cast/the-box";
import { FIRST_PULL } from "../plan/moments";
import { coilBetween } from "../props/coil-moves";
import { tailHolding, type CoilTail } from "../props/coil-tail";
import { CALLS, BELL_ON_IT, heldOn, HOLDS } from "../props/pulling-tail";
import type { RoofThings } from "../props/roof-things";
import { skidMarks } from "../props/skid-marks";
import { spotOnTail } from "../props/spot-on-tail";
import { spinning } from "../props/tail-spin";
import { DOORBELL, HOUSE } from "../roof-map";
import { upright } from "../roof/placed-art";
import { HANGS_ON_TAIL, Y } from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import { HEAD_TURNS } from "../../../props/on-crown";
import { BOX, GRIPS, HITCHED, hangingBy, onThePost } from "./hangs-by-the-coat";
import { stuckBeside } from "./stuck";
import { swungTail, together, weighs, type Swing } from "./swinging";

const { slides: SLIDES, lifts: LIFTS, thunk: THUNK } = FIRST_PULL,
  { leaves: LEAVES, clinks: CLINKS } = FIRST_PULL.bell;
/** The box topples off its head toward the tail, into its arms; it turns its back
 *  to the tail, past us, and hauls the box with it. */
const TOPPLES = 0.08,
  /** Its ears are up again, the box gone from between them. */
  EARS_UP = 0.2,
  TURNS = 0.24,
  TURNED = 0.31,
  HAULED = 0.5;
/** What came to the tail's one side goes round to the other with its spin. */
const GO_ROUND = [0.05, 0.42] as const;
/** Along the roof: so far away from the tail it gets, and where its heels have
 *  slid to when they leave the floor. */
const GETS_TO = 7.3,
  SLID_TO = 7.62;
/** Its back is turned over against the pull, in degrees. */
const LEANS = -13;
const SPINS_A_SECOND = 3.4;

/** From the floor to where it sticks, in heights of its swing on the tail. */
function voltkitAt(t: number, stuckX: number) {
  const steps = ease(t, TURNS, SLIDES),
    // (It gives way in jerks, faster and faster.)
    k = clamp((t - SLIDES) / (LIFTS - SLIDES)),
    slides = k ** 1.7 + 0.05 * Math.sin(k * Math.PI * 4) * (1 - k),
    flies = clamp((t - LIFTS) / (THUNK - LIFTS)),
    from = mix(7.5, GETS_TO, steps);
  return {
    flies,
    x: mix(mix(from, SLID_TO, slides), stuckX, flies ** 1.3),
  };
}
/** What the tail does under all that comes to it: each pulls it down a little
 *  deeper, and it springs back. */
const tailSwings = (t: number): Swing => {
  const bell = swings(t, CLINKS, 13, 5),
    hit = swings(t, THUNK, 11, 2.9);
  return together(
    { right: 0.03 * bell, up: -0.03 * bell, turn: 0 },
    { right: 0.15 * hit, up: -0.05 * hit, turn: 9 * hit },
  );
};
function tailAt(t: number): CoilTail {
  const holds = ease(t, THUNK, THUNK + 0.4);
  return spinning(
    swungTail(coilBetween(CALLS, HOLDS, holds), tailSwings(t)),
    SPINS_A_SECOND * Math.min(t, THUNK + 0.1),
    1 - ease(t, THUNK - 0.05, THUNK + 0.25),
  );
}

/** Heels dug in toward the tail, one slipping after the other. */
const braced = (t: number): LegPose[] =>
  ([true, false] as const).map((near) => {
    const slips =
      Math.max(
        0,
        Math.sin(2 * Math.PI * (3 * (t - SLIDES) + (near ? 0 : 0.5))),
      ) *
      ease(t, SLIDES, SLIDES + 0.1) *
      (1 - ease(t, LIFTS - 0.05, LIFTS));
    return {
      leg: near ? "legL" : "legR",
      hip: { x: near ? 0 : 1 - HIPS.side, y: HIPS.up },
      foot: { x: (near ? 6.5 : 2.5) + 1.6 * slips, y: -0.9 * slips },
      toes: -1,
      near,
    };
  });
/** In its arms, in cm and degrees. */
const CAUGHT = { up: 12, tip: 4 } as const,
  SLID = { slides: 15, tip: 9 } as const,
  /** Where it leaves its head, in cm. */
  CROWN = { x: -4, up: 82 } as const;
/** Off its head toward the tail: out past its face first, and only then down. */
function topplesAt(t: number): HeldBox {
  const k = clamp((t - TOPPLES) / (TURNS - TOPPLES)),
    out = Math.sqrt(k),
    from = CROWN.x + SLID.slides;
  return {
    x: mix(from, -BOX.x, out) + 9 * Math.sin(out * Math.PI),
    up: mix(CROWN.up, CAUGHT.up, k * k),
    tip: mix(SLID.tip, CAUGHT.tip, k),
    view: { ...BOX.view, turn: mix(HEAD_TURNS.right, -BOX.view.turn, k) },
  };
}
/** Before it as it turns past us. */
const acrossAt = (t: number): HeldBox => ({
  x: mix(16, -16, clamp((t - TURNS) / (TURNED - TURNS))),
  ...{ up: CAUGHT.up, tip: 0, view: { ...BOX.view, turn: 0 } },
});
/** Hauled along, and down to where it holds it from then on. */
function boxAt(t: number): HeldBox {
  const k = ease(t, TURNED, HAULED),
    sinks = ease(t, LIFTS, THUNK);
  return {
    ...BOX,
    x: mix(-28, BOX.x, k),
    up: mix(CAUGHT.up, HITCHED.up, sinks) + 1.6 * swings(t, THUNK, 15, 5),
    tip: mix(-CAUGHT.tip, HITCHED.tip, sinks) - 5 * swings(t, THUNK, 13, 4.5),
  };
}
/** Up to what comes off its head; and round the box before its belly. */
const REACHES_UP = { upper: 108, fore: 140 } as const,
  HUGS = { upper: 52, fore: -30 } as const;
const over = (arms: ArmPose[]): ArmPose[] =>
  arms.map((it) => ({ ...it, layer: "over" }));
const gripping = (): ArmPose[] => [
  arm("armL", GRIPS),
  { ...arm("armR", GRIPS), layer: "over" },
];
/** Still on its head, and then falling into its mitts. */
function losesTheBox(still: Actor, t: number): Actor {
  const slides = ease(t, 0, TOPPLES),
    falls = t >= TOPPLES,
    caught = ease(t, TOPPLES, TURNS);
  return {
    ...{ ...still, facing: "right", mood: "normal" },
    ...{ mouth: "agape", legs: undefined },
    box: falls
      ? topplesAt(t)
      : {
          ...{ onHead: true, tip: SLID.tip * slides },
          slides: SLID.slides * slides,
        },
    earsAside: falls ? 1 - ease(t, TOPPLES, EARS_UP) : undefined,
    arms: falls
      ? turning(both(REACHES_UP), gripping(), caught).map((it) => ({
          ...it,
          layer: it.arm === "armR" ? "over" : undefined,
        }))
      : turning(both(SIDE.farHangs, SIDE.hangs), both(REACHES_UP), slides),
    act: (s) => alive(s, t, 3.2, 0.5),
  };
}
/** Round past us, the box hugged to its belly. */
const turnsPastUs = (still: Actor, t: number): Actor => ({
  ...{ ...still, facing: "down", mood: "determined", mouth: "strained" },
  ...{ legs: undefined, box: acrossAt(t), arms: over(both(HUGS)) },
  act: (s) => alive(s, t, 3.2, 0.5),
});

function voltkit(still: Actor, post: Actor["at"], t: number): Actor {
  const swing = tailSwings(t),
    stuck = onThePost(post, {
      ...{ swing, box: boxAt(t) },
      legs: hangingBy(tailSwings, t, bump(t, THUNK, THUNK + 0.25)),
      goggles: 0.13 * ease(t, THUNK + 0.06, THUNK + 0.2),
    }),
    hit = bump(t, THUNK - 0.03, THUNK + 0.2),
    wide = { ...still, says: undefined, tail: undefined };
  if (t >= THUNK)
    return {
      ...{ ...stuck, mood: "worried", mouth: "agape" },
      act(s) {
        bows(s, 4 - 7 * hit);
        earsBack(s, -0.5 * hit);
        weighs(s, swing);
        s.squash(1 - 0.13 * hit, 1 + 0.08 * hit);
        s.shut(ease(t, THUNK - 0.03, THUNK + 0.02) * (1 - ease(t, 1.7, 1.84)));
      },
    };
  if (t < TURNS) return losesTheBox(wide, t);
  if (t < TURNED) return turnsPastUs(wide, t);
  const { x, flies } = voltkitAt(t, stuck.at.x),
    digs = ease(t, TURNED, SLIDES);
  return {
    ...wide,
    at: {
      ...{ x, y: Y },
      up: mix(0, stuck.at.up, flies) + 0.07 * Math.sin(Math.PI * flies),
    },
    tilt: mix(LEANS * digs, 9, flies),
    legs: flies > 0 ? trailing(flies) : braced(t),
    box: boxAt(t),
    arms: gripping(),
    tail: tailThrough(
      [
        { at: 0, pose: TAILS.rests },
        { at: SLIDES, pose: TAILS.streams },
      ],
      t,
    ),
    act(s) {
      alive(s, t, 5, 0.4);
      bows(s, 5 * digs * (1 - flies));
      earsBack(s, 0.3 * digs);
      s.shut(blinks(t, [0.5], 0.5));
    },
  };
}
/** Pulled by the back, its feet come last. */
const trailing = (flies: number): LegPose[] =>
  ([true, false] as const).map((near) => ({
    leg: near ? "legL" : "legR",
    hip: { x: near ? 0 : 1 - HIPS.side, y: HIPS.up },
    foot: {
      x: mix(near ? 6.5 : 2.5, near ? -7 : -11, ease(flies, 0, 0.5)),
      y: mix(0, near ? 0 : -3, flies),
    },
    toes: -1,
    near,
  }));

/** The bell: on its wall, trembling, on its way, and then on the tail. */
function bellBefore(
  metal: RoofThings["metal"],
  owner: Actor["at"],
  tail: CoilTail,
  t: number,
) {
  const wall = { x: DOORBELL.x, y: HOUSE.front + 0.03, up: DOORBELL.up },
    end = spotOnTail(owner, tail, BELL_ON_IT.along, BELL_ON_IT.off),
    k = clamp((t - LEAVES) / (CLINKS - LEAVES)) ** 1.6,
    shakes = t < LEAVES ? ease(t, 0.15, LEAVES) : 0;
  return (lens: Parameters<typeof upright>[0]) => [
    upright(lens, metal.bell, {
      at: {
        x: mix(wall.x, end.x, k) + 0.07 * Math.sin(Math.PI * k),
        y: mix(wall.y, end.y - 0.02, k),
        up: mix(wall.up, end.up, k),
      },
      turn:
        5 * shakes * Math.sin(2 * Math.PI * 8 * t) +
        (360 + BELL_ON_IT.turn) * k,
      moves: true,
    }),
  ];
}

export const FIRST_PULL_CLIP: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 18),
  seconds: 2.4,
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: TURNS, mood: "worried" },
      { from: TURNS, mood: "determined" },
    ],
  },
  moves(t, { who: [coilemur, still, pyranda] }, { metal }) {
    const tail = tailAt(t),
      joy = bump(t, THUNK, THUNK + 0.35),
      heels = voltkitAt(t, SLID_TO).x + 0.07,
      gone = ease(t, LIFTS, THUNK + 0.6);
    return {
      things: [
        ...(t < CLINKS ? [bellBefore(metal, coilemur.at, tail, t)] : []),
        ...(t > SLIDES ? [skidMarks(GETS_TO + 0.07, heels, Y, 1 - gone)] : []),
      ],
      who: [
        {
          ...coilemur,
          behind: tailHolding(
            tail,
            heldOn(metal, { bell: t >= CLINKS, round: ease(t, ...GO_ROUND) }),
          ),
          arms: turning(
            both(FRONT.shows),
            both(FRONT.up),
            ease(t, THUNK, THUNK + 0.25),
          ),
          act(s) {
            alive(s, t, 2.1, 0.8);
            s.squash(1 - 0.03 * joy, 1 + 0.05 * joy);
          },
        },
        voltkit(
          { ...still, mood: t < LIFTS ? "determined" : "worried" },
          stuckBeside(coilemur.at),
          t,
        ),
        {
          ...pyranda,
          at: {
            ...pyranda.at,
            x: pyranda.at.x - 0.2 * ease(t, 0.1, 0.36),
            up: 0.05 * bump(t, LIFTS, LIFTS + 0.26),
          },
          arms: turning(
            both(SIDE.farHangs, SIDE.hangs),
            both(SIDE.farReaches, SIDE.reaches),
            ease(t, LIFTS, LIFTS + 0.2),
          ),
          tail: {
            ...swung(TAILS.stiff, 4 * swings(t, LIFTS, 16, 5)),
            fire: 1.5,
          },
          act: (s) => alive(s, t, 5, 1),
        },
      ],
    };
  },
};
