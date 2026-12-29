/** By the ember: one eye out of the tail, one ear on the box. */
import { BOX_AT } from "../../props/furniture";
import { onTable } from "./box-views";
import { swaying } from "../../engine/tail-poses";
import type { Part } from "../../../../apps/client/src/animation/assets";
import { arm } from "../../engine/arm-poses";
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
import { PEEK } from "./peeking";

const FEET = 612;
/** The nut's way over the table: a paw starts it, and it slides on alone to
 *  the foot of the box. */
const NUT = {
  from: { x: 700, y: 567 },
  pushed: { x: 694, y: 568 },
  to: { x: 663, y: 574 },
} as const;
/** Wound up right by the table, so that a paw gets over it; a little back from
 *  it with both in the picture; and out of those that are of the other one. */
const PYRANDA_X = { pushes: 754, both: 776, away: 856 } as const;
function pyrandaX(t: number) {
  if (t < PEEK.toEar) return PYRANDA_X.pushes;
  return t >= PEEK.toBoth && t < PEEK.toPupils
    ? PYRANDA_X.both
    : PYRANDA_X.away;
}
/** Its flame, never quite still. */
const flickers = (t: number) =>
  1.06 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7);
/** In the pictures of the other one it sits right by their edge: warm from that
 *  side, and less than with it in the picture. */
const BESIDE = {
  ear: { x: 755, y: 540, power: 0.34 },
  pupils: { x: 745, y: 540, power: 0.15 },
} as const;
function besideAt(t: number) {
  if (t < PEEK.toEar || (t >= PEEK.toBoth && t < PEEK.toPupils)) return;
  const light = t < PEEK.toBoth ? BESIDE.ear : BESIDE.pupils;
  return { ...light, power: light.power * flickers(t) };
}

/** One ear down on the lid, its chin beside it. */
function overLid(t: number): OverTheLid {
  const stops = bump(t, 9.6, 10.2);
  return {
    ...LISTENS,
    neck: {
      ...LISTENS.neck,
      y: LISTENS.neck.y + 0.4 * Math.sin(t * 2.6) + 1.5 * stops,
      turn: LISTENS.neck.turn + 0.02 * stops,
    },
    // It twitches at what it hears.
    pricked:
      0.07 * Math.sin(t * 1.7) +
      0.16 * (bump(t, 8.1, 8.4) + bump(t, 10.6, 10.9) + bump(t, 13.6, 13.9)),
    tail: swaying(LISTENS.tail, t),
  };
}
function placedAt(t: number): Placed[] {
  const found: Placed = {
    id: "voltkit",
    x: 600,
    y: 578,
    tall: tallAt(578),
    shadow: false,
    fluff: 0.85,
    overLid: overLid(t),
  };
  return [
    // (Out of the first picture, and nobody says where it is.)
    ...(t >= PEEK.toEar ? [found] : []),
    {
      id: "mossloth",
      // (By the table still, but past the edge of these pictures.)
      x: 368,
      y: FEET,
      tall: tallAt(FEET),
      before: true,
      shadow: true,
    },
    {
      id: "pyranda",
      x: pyrandaX(t),
      y: FEET,
      tall: tallAt(FEET),
      before: true,
      shadow: true,
      ...(t < PEEK.toBoth
        ? {
            wound: true,
            ballAside: t < PEEK.toEar ? 11 : 0,
            arms: pushingArm(t),
          }
        : { curled: true, sits: 1, arms: ON_ITS_TAIL }),
    },
  ];
}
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
  const out = ease(t, 0, 0.5) * (1 - ease(t, ...PEEK.leaves)),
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
  facing: "down",
  mouth: speaks(t, "voltkit") ?? "flat",
  act(s) {
    s.shut(blinks(t, [8.9, 11.2, 13.1]));
  },
});
/** (Its tail: laid-tail.ts.) */
const BUT_ITS_TAIL: readonly Part[] = ALL_PARTS.filter(
  (part) => part !== "tail",
);
const pyranda = (t: number, speaks: Speaks): Acting => {
  const says = effort(speaks, t, "pyranda");
  if (t < PEEK.toBoth)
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
      s.p.head.y = -2 * bump(t, 11.95, 12.3) - 0.8 * says;
      s.p.head.rotation = 0.03 * Math.sin(t * 1.4);
      s.p.ears.rotation = 0.14;
      s.shut(blinks(t, [14.2]));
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

const BOX_SEEN = onTable({ x: LISTENS.box, y: BOX_AT.y }, 0);

export const peekingFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ hop: 0, tip: 0, lid: 0, x: LISTENS.box, view: BOX_SEEN }),
      lampAt: (t) => ({ power: 0, swing: 0.02 * Math.sin(t * 1.5) }),
      emberAt: flickers,
      besideAt,
      peekAt: (t) => (t < PEEK.toBoth ? 1 : 0),
      nutAt,
      postAt: POST_AT,
      snapsAt: (t) =>
        t < PEEK.toEar
          ? []
          : [{ x: LISTENS.neck.x - 78, y: LISTENS.neck.y - 42 }],
    }),
});
