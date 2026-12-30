/** By the ember: one eye out of the tail, one ear on the box. */
import { BOX_AT } from "../../props/furniture";
import { onTable } from "./box-views";
import type { TailPose } from "../../engine/tail-chain";
import { swaying } from "../../engine/tail-poses";
import type { Part } from "../../../../apps/client/src/animation/assets";
import { arm, posesOf } from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { between } from "../../engine/skeleton";
import { ALL_PARTS, OUT_OF_THE_BALL } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { LISTENS, POST_AT } from "../../props/lid-poses";
import type { OverTheLid } from "../../props/over-the-lid";
import { bagBeside } from "./dropped-bag";
import { MOSSLOTH } from "./first-knock-stage";
import { PEEK } from "./peeking";

const FEET = 612;
/** The nut's way over the table: a paw starts it, and it slides on alone to
 *  the foot of the box. */
const NUT = {
  from: { x: 710, y: 567 },
  pushed: { x: 703, y: 568 },
  to: { x: 663, y: 574 },
} as const;
/** Wound up right by the table, so that a paw gets over it; and as it sits
 *  there, once it is out of its tail. */
const PYRANDA_X = { wound: 764, sits: 776 } as const;
/** How far it has come out of the ball. */
const unrolls = (t: number) => ease(t, ...PEEK.unrolls);
const isOut = (t: number) => t >= PEEK.unrolls[1];
const pyrandaX = (t: number) =>
  mix(PYRANDA_X.wound, PYRANDA_X.sits, unrolls(t));
/** Its flame, never quite still. */
const flickers = (t: number) =>
  1.06 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7);
/** All that is on the table is so much nearer to where the last scene had it than
 *  he first listened (lid-poses.ts). */
const ALONG = 15;
/** One ear down on the lid, its chin beside it. */
function overLid(t: number): OverTheLid {
  const stops = bump(t, 8, 8.6);
  return {
    ...LISTENS,
    box: LISTENS.box + ALONG,
    body: {
      ...LISTENS.body,
      soles: { ...LISTENS.body.soles, x: LISTENS.body.soles.x + ALONG },
    },
    neck: {
      ...LISTENS.neck,
      x: LISTENS.neck.x + ALONG,
      y: LISTENS.neck.y + 0.4 * Math.sin(t * 2.6) + 1.5 * stops,
      turn: LISTENS.neck.turn + 0.02 * stops,
    },
    // It twitches at what it hears.
    pricked:
      0.07 * Math.sin(t * 1.7) +
      0.16 * (bump(t, 6.5, 6.8) + bump(t, 9, 9.3) + bump(t, 11.4, 11.7)),
    tail: swaying(LISTENS.tail, t),
  };
}
/** Voltkit on his way down, past the picture's edge: only his tail is in it,
 *  between that edge and Pyranda, half behind the ball, and goes with him. */
const DOWN = {
  from: { x: 985, y: 480 },
  by: { x: 893, y: 560 },
  to: { x: 985, y: 650 },
} as const;
const TAIL_OUT: TailPose = { bends: [-6, -4, 4, 26, 62] };
const isOnHisWay = (t: number) =>
  t >= PEEK.comesDown[0] && t < PEEK.comesDown[1];
function comingDown(t: number): Placed {
  const [from, to] = PEEK.comesDown,
    k = clamp((t - from) / (to - from)),
    // (By `by` on the way.)
    on = (axis: "x" | "y") =>
      (1 - k) ** 2 * DOWN.from[axis] +
      2 * k * (1 - k) * DOWN.by[axis] +
      k * k * DOWN.to[axis];
  return {
    id: "voltkit",
    ...{ x: on("x"), y: on("y") },
    tall: tallAt(FEET),
    shadow: false,
    tail: TAIL_OUT,
  };
}
function placedAt(t: number): Placed[] {
  const found: Placed = {
    id: "voltkit",
    x: 600 + ALONG,
    y: 578,
    tall: tallAt(578),
    shadow: false,
    fluff: 0.85,
    overLid: overLid(t),
  };
  return [
    ...(t >= PEEK.toEar ? [found] : isOnHisWay(t) ? [comingDown(t)] : []),
    {
      id: "mossloth",
      ...MOSSLOTH,
      x: MOSSLOTH.x - ALONG,
      before: false,
      shadow: true,
      arms: [arm("armL", posesOf("mossloth").side.farHangs)],
    },
    {
      id: "pyranda",
      x: pyrandaX(t),
      y: FEET,
      tall: tallAt(FEET),
      before: true,
      shadow: true,
      holds: BAG,
      ...(isOut(t)
        ? { curled: true, sits: 1, arms: ON_ITS_TAIL }
        : {
            wound: true,
            opens: unrolls(t),
            ballAside: mix(11, -14, unrolls(t)),
            ...(t < PEEK.unrolls[0]
              ? { arms: pushingArm(t), turned: { ears: hearsHim(t) } }
              : { sits: 1, arms: ON_ITS_TAIL }),
          }),
    },
  ];
}
/** It stays where he let go of it. */
const BAG = bagBeside(PYRANDA_X.wound);
/** The ear on that side goes round to where he has come down; the eye stays on
 *  the box. */
const hearsHim = (t: number) => {
  const round = ease(t, PEEK.pats, PEEK.pats + 0.16);
  return {
    // (And the other up, off Voltkit's cheek.)
    left: { by: 0.3 * round },
    right: { by: 0.42 * round, narrower: 0.3 * round },
  };
};
const PUSHED = 0.45;
function nutAt(t: number) {
  const [from, to] = PEEK.slides,
    k = clamp((t - from) / (to - from));
  const pushed = ease(k, 0, PUSHED),
    slides = 1 - (1 - clamp((k - PUSHED * 0.8) / (1 - PUSHED * 0.8))) ** 2;
  const along = (axis: "x" | "y") =>
    mix(
      mix(NUT.from[axis], NUT.pushed[axis], pushed),
      NUT.to[axis],
      slides * slides,
    );
  return { x: along("x"), y: along("y") };
}
/** Pyranda's paw gives the nut a push, and goes home. The arm is on its own
 *  shoulder inside the fur; only the paw is long enough to get out. */
function pushingArm(t: number): ArmPose[] {
  const out = ease(t, 0, 0.3) * (1 - ease(t, ...PEEK.leaves)),
    pushed = ease(t, PEEK.slides[0], mix(...PEEK.slides, PUSHED));
  return [
    {
      ...arm("armL", between(AT_HOME, between(AT_NUT, PUSHES, pushed), out)),
      layer: "behind",
    },
  ];
}
/** All of it in the fur; the paw at the nut, the elbow still bent; then the
 *  whole arm out. */
const AT_HOME = { upper: 12, fore: -40 },
  AT_NUT = { upper: 56, fore: 104 },
  PUSHES = { upper: 80, fore: 86 };
/** Its near arm on its tail, as on a blanket. */
const ON_ITS_TAIL: ArmPose[] = [
  arm("armL", { upper: 10, fore: 66 }),
  arm("armR", { upper: -4, fore: 58 }),
];
/** Its face; where it all is, `overLid` says. */
const voltkit = (t: number, speaks: Speaks): Acting => ({
  // (Coming down, he looks away from the picture.)
  facing: t < PEEK.toEar ? "right" : "down",
  mouth: speaks(t, "voltkit") ?? "flat",
  act(s) {
    s.shut(blinks(t, [7.1, 9.2, 10.9]));
  },
});
/** (Its tail: laid-tail.ts.) */
const BUT_ITS_TAIL: readonly Part[] = ALL_PARTS.filter(
  (part) => part !== "tail",
);
const pyranda = (t: number, speaks: Speaks): Acting => {
  const says = effort(speaks, t, "pyranda");
  if (t < PEEK.unrolls[0])
    return {
      facing: "down",
      mouth: "own",
      only: OUT_OF_THE_BALL,
      act(s) {
        s.p.ears.rotation = Math.sin(t * 2.2) * 0.05 + 0.08 * says;
        s.p.head.y = -1 - 1.4 * says;
      },
    };
  return {
    facing: "left",
    mouth: speaks(t, "pyranda") ?? "flat",
    only: BUT_ITS_TAIL,
    act(s) {
      s.p.head.y = -2 * bump(t, 9.65, 10) - 0.8 * says;
      s.p.head.rotation = 0.03 * Math.sin(t * 1.4);
      s.p.ears.rotation = 0.14;
      // Up out of the ball, a little past its height, and down again.
      const low = 1 - ease(t, PEEK.unrolls[0], PEEK.unrolls[1] - 0.03),
        past = bump(t, PEEK.unrolls[1] - 0.06, PEEK.unrolls[1] + 0.2);
      s.move(9 * low, 0);
      s.squash(1 + 0.08 * low - 0.03 * past, 1 - 0.36 * low + 0.05 * past);
      s.shut(blinks(t, [11.7]));
    },
  };
};
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    alive(s, t, 1.3, 1.1);
  },
});

const BOX_SEEN = onTable({ x: LISTENS.box + ALONG, y: BOX_AT.y }, 0);

export const peekingFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({
        hop: 0,
        tip: 0,
        lid: 0,
        x: LISTENS.box + ALONG,
        view: BOX_SEEN,
      }),
      lampAt: (t) => ({ power: 0, swing: 0.02 * Math.sin(t * 1.5) }),
      emberAt: flickers,
      peekAt: (t) =>
        1 - ease(t, PEEK.unrolls[0] - 0.13, PEEK.unrolls[0] - 0.02),
      nutAt,
      // (Just past the edge of the first picture, not a sliver of them in it.)
      postAt: (t) =>
        t < PEEK.toEar ? undefined : { ...POST_AT, x: POST_AT.x + ALONG },
      snapsAt: (t) =>
        t < PEEK.toEar
          ? []
          : [{ x: LISTENS.neck.x + ALONG - 78, y: LISTENS.neck.y - 42 }],
    }),
});
