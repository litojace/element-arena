/** By the ember: one eye out of the tail, one ear on the box. */
import type { Part } from "../../../../apps/client/src/animation/assets";
import type { ArmPose } from "../../engine/arms";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { OUT_OF_THE_BALL } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import type { OverTheLid } from "../../props/over-the-lid";
import { PEEK } from "./peeking";

const FEET = 612;
/** The nut's way over the table: a paw starts it, and it slides on alone to
 *  the foot of the box. */
const NUT = {
  from: { x: 693, y: 570 },
  pushed: { x: 679, y: 572 },
  to: { x: 663, y: 574 },
} as const;
/** Wound up right by the table, so that a paw gets over it. */
const ballX = (t: number) => (t < PEEK.toEar ? 757 : 776);

/** One ear down on the lid, its chin beside it. */
function overLid(t: number): OverTheLid {
  const stops = bump(t, 9.6, 10.2);
  return {
    neck: {
      x: 620,
      y: 474.5 + 0.4 * Math.sin(t * 2.6) + 1.5 * stops,
      turn: -0.26 + 0.02 * stops,
      before: true,
    },
    bent: 1,
    // Hung upside down, they slipped a little.
    askew: 0.12,
    // It twitches at what it hears.
    pricked:
      0.07 * Math.sin(t * 1.7) +
      0.16 * (bump(t, 8.1, 8.4) + bump(t, 10.6, 10.9) + bump(t, 13.6, 13.9)),
    paws: [
      { x: 584, up: 0, before: true },
      { x: 650, up: 0, before: true },
    ],
    tail: { sway: 0.07 * Math.sin(t * 1.9), low: 0 },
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
      x: 400,
      y: FEET,
      tall: tallAt(FEET),
      before: true,
      shadow: true,
    },
    {
      id: "pyranda",
      x: ballX(t),
      y: FEET,
      tall: tallAt(FEET),
      wound: true,
      sunk: ease(t, ...PEEK.out),
      before: true,
      shadow: true,
      arms: pushingArm(t),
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
/** Its shoulder, inside the ball. */
const SHOULDER = { x: 716, y: 578 } as const;
/** Pyranda's paw gives the nut a push, and goes home. */
function pushingArm(t: number): ArmPose[] {
  const out = ease(t, 0, 0.5) * (1 - ease(t, ...PEEK.leaves));
  if (out < 0.02) return [];
  const pushed = ease(t, PEEK.slides[0], mix(...PEEK.slides, PUSHED));
  return [
    {
      arm: "armL",
      from: SHOULDER,
      paw: {
        x: mix(SHOULDER.x, mix(NUT.from.x, NUT.pushed.x, pushed) + 12, out),
        y: mix(SHOULDER.y, mix(NUT.from.y, NUT.pushed.y, pushed) - 5, out),
      },
      elbow: -1,
    },
  ];
}
/** Its face; where it all is, `overLid` says. */
const voltkit = (t: number, speaks: Speaks): Acting => ({
  facing: "down",
  mouth: speaks(t, "voltkit") ?? "flat",
  act(s) {
    s.shut(blinks(t, [8.9, 11.2, 13.1]));
  },
});
const HEAD_OUT: readonly Part[] = [...OUT_OF_THE_BALL, "head", "eyes", "ears"];
const pyranda = (t: number, speaks: Speaks): Acting => {
  const out = ease(t, ...PEEK.out),
    says = effort(speaks, t, "pyranda");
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
    only: HEAD_OUT,
    act(s) {
      s.p.head.y = mix(-8, -27, out) - 3 * bump(t, 11.95, 12.3) - 0.8 * says;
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

export const peekingFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ hop: 0, tip: 0, lid: 0 }),
      lampAt: (t) => ({ power: 0, swing: 0.02 * Math.sin(t * 1.5) }),
      emberAt: (t) =>
        1.06 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7),
      peekAt: (t) => (t < PEEK.toBoth ? 1 : 0),
      nutAt,
      snapsAt: (t) =>
        t < PEEK.toEar
          ? []
          : [
              { x: 560, y: 440 },
              { x: 672, y: 420 },
            ],
    }),
});
