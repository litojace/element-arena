/** The slow night: Voltkit paces the table, Pyranda hides behind the
 *  chestnuts, Mossloth sits and says nothing. */
import type { CharacterId } from "@arena/shared";
import {
  alive,
  blinks,
  effort,
  onItsWay,
  seated,
  type Speaks,
} from "../../engine/acting";
import { FRONT, SIDE } from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { between, type Bones } from "../../engine/skeleton";
import { gaitAt, STANDING, stepsOver, type Gait } from "../../engine/gait";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { TABLE } from "../../props/furniture";
import { SLOW } from "./slow-day";

const FEET = 612;
/** Voltkit's size there, and one of its steps. */
const VOLTKIT_SIZE = tallAt(592) / RIG_TALL,
  STEP = STANDING * VOLTKIT_SIZE;
/** Its way along the table: two steps, two back, and one more. */
const START_X = 562;
const PACES = [
  { from: 0, to: 1, x: START_X + 2 * STEP },
  { from: 1.15, to: 2.2, x: START_X },
  { from: 2.35, to: 3.2, x: START_X + STEP },
].map((pace, i, all) => ({
  ...pace,
  way: stepsOver({
    ...{ from: all[i - 1]?.x ?? START_X, to: pace.x, size: VOLTKIT_SIZE },
  }),
}));
function paceAt(t: number): {
  x: number;
  facing: "left" | "right" | "down";
  gait?: Gait;
} {
  let x: number = START_X;
  for (const p of PACES) {
    if (t < p.from) break;
    const k = clamp((t - p.from) / (p.to - p.from));
    if (k < 1) {
      const at = mix(x, p.x, k),
        facing = p.x > x ? "right" : "left";
      const here = { x: at, y: TABLE.top + 5, size: VOLTKIT_SIZE };
      return { x: at, facing, gait: gaitAt(p.way, here, facing) };
    }
    x = p.x;
  }
  return { x, facing: "down" };
}

/** Behind the table's right end: standing there, and down behind the bag but
 *  for its ears and the tip of its tail. */
const PYRANDA = {
  x: 702,
  hides: 642,
  stands: 574,
  sunk: 682,
  startled: 690,
} as const;
/** The bag's middle, once it stands on the table. */
const BAG = { x: 650, y: 551 } as const;
/** The cut in on the paw: from here on it is down there, and Voltkit has
 *  gone a step back from it. */
const isDown = (t: number) => t >= SLOW.toNut;
const VOLTKIT_BACK = { near: 524, wide: 570 } as const;
/** Mossloth, on the table's left, its nose clear of whoever paces there. */
const MOSSLOTH_X = 436;
/** How far it has edged along behind the table, to be hidden whole. */
const sidles = (t: number) => ease(t, SLOW.sinks - 0.25, SLOW.sinks + 0.2);
/** One hop sideways, and how high it is off the floor, in rig units. */
const hops = (t: number) => 26 * sidles(t) * (1 - sidles(t));
/** How far Pyranda has sunk behind the bag, 0 to 1. */
const sunk = (t: number) => ease(t, SLOW.sinks + 0.1, SLOW.sinks + 0.68);
/** All three stop breathing at the knock. */
const held = (t: number) => ease(t, SLOW.knock, SLOW.knock + 0.2);

/** Its shoulder when it is down behind the bag: the paper hides it. */
const CROUCHED = { x: 645, y: 551 } as const;
/** One paw out to the bag, the other on its belly; later, out from behind the
 *  bag, with one chestnut for Voltkit. */
function pyrandasArm(t: number): ArmPose[] {
  const asks = asking(t);
  if (isPyrandas(t))
    return [
      { arm: "armL", bones: between(FRONT.belly, FRONT.out, asks) },
      { arm: "armR", bones: FRONT.belly },
    ];
  // (Gone on the cut: at the knock nothing of it is out.)
  const up = ease(t, SLOW.offers, SLOW.offers + 0.45);
  if (up < 0.02 || t >= SLOW.knock) return [];
  const shakes = 0.7 * Math.sin(t * 31) + 0.4 * Math.sin(t * 19);
  return [
    {
      arm: "armR",
      from: CROUCHED,
      paw: {
        x: mix(CROUCHED.x, 620, up) + shakes * 0.6,
        y: mix(CROUCHED.y, 547, up) + shakes * 0.3,
      },
      layer: "round",
      nut: { big: 1, sunk: 0.18 },
    },
  ];
}

/** Voltkit's arms, folded over its belly: each paw past the middle. */
const folds = (t: number) =>
  ease(t, SLOW.stops, SLOW.stops + 0.35) * (1 - held(t));
const both = (bones: Bones): ArmPose[] =>
  (["armL", "armR"] as const).map((arm) => ({ arm, bones }));
function voltkitsArms(t: number): ArmPose[] {
  const { gait } = paceAt(t);
  if (!gait) return both(between(FRONT.hangs, FRONT.belly, folds(t)));
  // The near arm goes with the far leg, and the other way round.
  const swung = (behind: Bones, ahead: Bones, k: number) =>
    between(behind, ahead, 0.5 + 0.5 * k);
  return [
    { arm: "armL", bones: swung(SIDE.farBehind, SIDE.farAhead, gait.swing) },
    { arm: "armR", bones: swung(SIDE.behind, SIDE.ahead, -gait.swing) },
  ];
}

/** Which of them the picture is in on: the others are out of it. */
const isPyrandas = (t: number) => t >= SLOW.toPyranda && t < SLOW.toVoltkit;
const isVoltkits = (t: number) => t >= SLOW.toVoltkit && t < SLOW.toBoth;
/** Pyranda, a step from the bag in its own picture: its paw clear of it. */
const CLEAR_X = PYRANDA.x + 32;
/** A step back from the bag; in the wide picture, clear of Mossloth too. */
function voltkitsX(t: number) {
  if (!isDown(t)) return paceAt(t).x;
  return t < SLOW.knock ? VOLTKIT_BACK.near : VOLTKIT_BACK.wide;
}

const inOn = (t: number, id: CharacterId) => {
  if (t < SLOW.toPyranda || t >= SLOW.knock) return true;
  if (isPyrandas(t)) return id === "pyranda";
  return isVoltkits(t) ? id === "voltkit" : id !== "mossloth";
};
const placedAt = (t: number) => allAt(t).filter((p) => inOn(t, p.id));
const allAt = (t: number): Placed[] => [
  {
    id: "voltkit",
    x: voltkitsX(t),
    y: TABLE.top + 5,
    tall: tallAt(592),
    before: true,
    shadow: true,
    arms: voltkitsArms(t),
    legs: isDown(t) ? undefined : paceAt(t).gait?.legs,
  },
  {
    id: "mossloth",
    x: MOSSLOTH_X,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
    sits: 1,
  },
  {
    id: "pyranda",
    x: isPyrandas(t) ? CLEAR_X : mix(PYRANDA.x, PYRANDA.hides, sidles(t)),
    y:
      mix(PYRANDA.stands, PYRANDA.sunk, sunk(t)) +
      (PYRANDA.startled - PYRANDA.sunk) * held(t),
    tall: tallAt(590),
    rise: hops(t),
    hiddenBelow: sunk(t) > 0 ? TABLE.top : undefined,
    holds: {
      ...{ what: "chestnuts", x: 0, y: 9 },
      rests: BAG,
      squeezed: 0.05 * bump(t, SLOW.thunder, SLOW.thunder + 1.2),
      hugged: sidles(t) <= 0 && !isPyrandas(t),
    },
    arms: pyrandasArm(t),
  },
];

function voltkit(t: number, speaks: Speaks): Acting {
  const { facing, gait } = paceAt(t);
  return {
    facing,
    mouth: speaks(t, "voltkit") ?? "shut",
    act(s) {
      alive(s, t, 3.1, 1 - held(t));
      const says = effort(speaks, t, "voltkit");
      s.p.head.y -= 1.2 * says;
      if (gait) {
        onItsWay(s, gait);
        s.p.tail.rotation = gait.swing * 0.12;
      } else {
        s.p.tail.rotation = Math.sin(t * 3.6) * 0.12 * (1 - held(t));
      }
      // It comes round to Pyranda as slowly as it can.
      const turns = ease(t, 8.4, 9.5) * (1 - ease(t, 14.9, 15.1));
      s.p.head.rotation += 0.1 * turns;
      s.spin(0.03 * turns);
      // Half shut, and one twitch.
      const dead = ease(t, 8.6, 9.3) * (1 - ease(t, 12.6, 12.9));
      const twitch = bump(t, 9.36, 9.48) + bump(t, 11.62, 11.74);
      s.shut(Math.max(0.42 * dead + 0.22 * twitch, blinks(t, [1.2, 5.4, 7])));
      const start = jolt(t, SLOW.knock, 30, 7);
      s.move(0, -7 * Math.max(0, start));
      s.squash(1 - 0.06 * start, 1 + 0.09 * start);
      s.p.ears.rotation += 0.12 * held(t);
    },
  };
}
/** Where the arms and the chin go to leave room for the bag: in rig units,
 *  and how far the arms open, in radians. */
const HUG = { out: 1.6, open: 0.34, down: 1, chin: 3 } as const;
/** One paw up beside its cheek, like a pupil who isn't sure. */
const asking = (t: number) =>
  ease(t, SLOW.asks, SLOW.asks + 0.35) * (1 - ease(t, 8.7, 9.1));
/** Two ears over the bag, low with shame and shaking a little, and the lit
 *  tip of a tail it could not find room for. */
const hidden = (t: number): Acting => ({
  facing: "down",
  mouth: "shut",
  only: ["head", "ears", "earFar", "tail"],
  act(s) {
    s.p.ears.rotation = 0.05 * Math.sin(t * 2) + 0.02 * Math.sin(t * 31);
    s.p.tail.x -= 8;
    s.p.tail.y -= 26 + 0.6 * Math.sin(t * 2.6);
    s.p.tail.rotation = 0.05 * Math.sin(t * 1.9);
  },
});
function pyranda(t: number, speaks: Speaks): Acting {
  const asks = asking(t);
  if (isDown(t)) return hidden(t);
  return {
    facing: "down",
    mouth: speaks(t, "pyranda") ?? "shut",
    empty: isPyrandas(t),
    act(s) {
      alive(s, t, 2.7, 0.9 * (1 - held(t)));
      // An arm down each side of the bag, a paw round each of its edges.
      s.p.armL.x -= HUG.out;
      s.p.armR.x += HUG.out;
      s.p.armL.rotation = HUG.open;
      s.p.armR.rotation = -HUG.open;
      s.p.armL.y += HUG.down;
      s.p.armR.y += HUG.down;
      // Its chin is up, over the nuts.
      s.p.head.y -= HUG.chin;
      // It pulls its tail in first, then it goes.
      const tucked = ease(t, SLOW.sinks - 0.35, SLOW.sinks);
      s.p.tail.rotation = -0.5 * tucked + 0.04 * Math.sin(t * 2.2);
      s.p.tail.y -= 9 * tucked;
      const caught = ease(t, 9.9, 10.5);
      s.p.head.rotation += -0.05 * asks + 0.05 * caught;
      s.p.head.y += 2.4 * caught;
      // Flat down: at far thunder, and when it is found out.
      const thunder = bump(t, SLOW.thunder, SLOW.thunder + 0.9);
      s.p.ears.rotation =
        0.04 * Math.sin(t * 2) + 0.24 * Math.max(thunder, caught);
      const start = jolt(t, SLOW.thunder, 30, 6);
      s.move(0, -4 * Math.max(0, start) - hops(t));
      s.squash(1 - 0.04 * start, 1 + 0.06 * start);
      s.shut(blinks(t, [1.9, 6.2, 8.1, 10.9]));
    },
  };
}
function mossloth(t: number): Acting {
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      seated(s, "mossloth");
      alive(s, t, 1.3, 1 - held(t));
      // Follows the pacing with its head, half a second late.
      s.p.head.rotation += ((paceAt(t - 0.5).x - 570) / 100) * 0.05;
      // One slow blink, long after the knock.
      s.shut(blinks(t, [2.7, 6.4, 10.2, SLOW.knock + 0.75], 0.55));
    },
  };
}
/** The knock shakes the lamp: it dips twice, softly, and steadies. */
const lampAt = (t: number) => ({
  power:
    1 -
    0.04 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9)) -
    0.42 * bump(t, SLOW.knock + 0.1, SLOW.knock + 0.8) -
    0.34 * bump(t, SLOW.knock + 1, SLOW.knock + 1.7),
  swing:
    0.025 * Math.sin(t * 1.5) +
    0.05 *
      (t > SLOW.knock ? Math.exp(-(t - SLOW.knock) * 0.7) : 0) *
      Math.sin((t - SLOW.knock) * 4),
});
/** One end of its chain gives: it hangs more crooked than before. */
const signAt = (t: number) => {
  const shaken = t - SLOW.knock;
  return {
    shaken,
    tilt:
      shaken < 0
        ? 0
        : 0.1 * (1 - Math.exp(-shaken * 5) * Math.cos(shaken * 11)),
  };
};

export const slowDayFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => undefined,
      lampAt,
      signAt,
    }),
});
