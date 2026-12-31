/** The slow night: Voltkit paces the table, Pyranda hides behind the
 *  chestnuts, Mossloth sits and says nothing. */
import { movedTail } from "../../engine/tail-moves";
import { SLOW_DAY_TAILS } from "./tails";
import {
  alive,
  blinks,
  effort,
  onItsWay,
  seated,
  type Speaks,
} from "../../engine/acting";
import { arm, both, FRONT, OFFERED_NUT, strides } from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { between } from "../../engine/skeleton";
import { gaitAt, STANDING, stepsOver, type Gait } from "../../engine/gait";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { bump, clamp, ease, mix, startle, unsure } from "../../engine/time";
import { lightComesUp } from "../../places/time-card";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { TABLE } from "../../props/furniture";
import { droppedNut, LET_GO_AT } from "./dropped-nut";
import { SLOW, SLOW_DAY } from "./slow-day";

const FEET = 612;
/** Voltkit's size there, and one of its steps. */
const VOLTKIT_SIZE = tallAt(592) / RIG_TALL,
  STEP = STANDING * VOLTKIT_SIZE;
/** Its way along the table: two steps, two back, and a short one more. Neither
 *  end brings its nose near a face; and where it stops there is room for the
 *  one behind the bag. */
const START_X = 555,
  STOP_X = 572;
const PACES = [
  { from: 0, to: 1, x: START_X + 2 * STEP },
  { from: 1.15, to: 2.2, x: START_X },
  { from: 2.35, to: 3.2, x: STOP_X },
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

/** Behind the table's right end: standing there; ducked close behind the bag,
 *  eyes over it, both feet still on the floor, for the table doesn't hide its
 *  right one; and at the knock all the way down, one ear out beside the bag:
 *  past the table's edge it goes on to where it grows. */
const PYRANDA = {
  x: 718,
  hides: 688,
  gone: 654,
  stands: 574,
  ducks: 585,
  startled: 669,
} as const;
/** The bag's middle, where it stands on the table; and where he pulls it, to be
 *  behind it. */
const BAG = { x: 657, pulled: 684, y: 551 } as const;
const bagAt = (t: number) => ({
  x: mix(BAG.x, BAG.pulled, sidles(t)),
  y: BAG.y,
});
/** His paw goes out to it for that, from when he is caught. */
const reaches = (t: number) => ease(t, SLOW.sinks - 0.55, SLOW.sinks - 0.25);
/** From here on he is down there, all of him that would show it behind the bag. */
const isDown = (t: number) => t >= SLOW.isDown;
/** Mossloth, on the table's left, its nose clear of whoever paces there. */
const MOSSLOTH_X = 430;
/** How far it has edged along behind the table, to be behind the bag. */
const sidles = (t: number) => ease(t, SLOW.sinks - 0.25, SLOW.sinks + 0.2);
/** One hop sideways, and how high it is off the floor, in rig units. */
const hops = (t: number) => 26 * sidles(t) * (1 - sidles(t));
/** How far Pyranda has ducked behind the bag, 0 to 1; and how much shorter he
 *  is for it. */
const DUCKED = 0.07;
const sunk = (t: number) => ease(t, SLOW.sinks + 0.1, SLOW.sinks + 0.68);
/** All three stop breathing at the knock. */
const held = (t: number) => ease(t, SLOW.knock, SLOW.knock + 0.2);

/** Pyranda starts, his paw off the nut, and only then is down in one go. */
const dives = (t: number) => ease(t, SLOW.knock + 0.07, SLOW.knock + 0.23);

/** One paw out to the bag, the other on its belly; later, out from behind the
 *  bag, with one chestnut for Voltkit. */
function pyrandasArm(t: number): ArmPose[] {
  if (!isDown(t))
    return both(
      between(
        between(
          between(FRONT.belly, FRONT.out, asking(t)),
          FRONT.offers,
          reaches(t),
        ),
        TUCKED,
        sidles(t),
      ),
      FRONT.belly,
    );
  if (t >= SLOW.knock) return letsGo(t - SLOW.knock);
  const up = ease(t, SLOW.offers, SLOW.offers + 0.38),
    rests = ease(t, SLOW.offers + 0.28, SLOW.offers + 0.54);
  const hangs = 2 * unsure(t),
    { upper, fore } = between(between(TUCKED, OVER_EDGE, up), HELD_UP, rests);
  return [
    {
      ...arm("armL", { upper, fore: fore + hangs }),
      nut: OFFERED_NUT,
      // (Up from behind the table; then over its edge, beside the bag.)
      ...(up > CLEARS_EDGE && { layer: "round" as const }),
    },
    arm("armR", FRONT.belly),
  ];
}

/** At the knock that paw pulls away from under the nut, which falls; it is the
 *  gone behind the table `LETS_GO_S` later, and on his belly after `FOLDED`
 *  times that. */
const LETS_GO_S = 0.14,
  FOLDED = 2.6,
  PULLED = { x: -8, y: 14 } as const,
  SPRUNG = { upper: 44, fore: 146 } as const;
/** It is before its own chest, and all of it behind the table. */
const OVER_NOTHING = [
  [0, 900],
  [1500, 900],
] as const;
function letsGo(since: number): ArmPose[] {
  const pulled = since / LETS_GO_S,
    [x, y] = LET_GO_AT;
  if (pulled >= FOLDED) return both(FRONT.belly);
  return [
    {
      ...arm("armL", between(SPRUNG, FRONT.belly, ease(pulled, 0.8, FOLDED))),
      rests: {
        on: [x + PULLED.x * pulled, y + PULLED.y * pulled ** 1.6],
        much: 1 - ease(pulled, 0.55, 1),
      },
      overEdge: OVER_NOTHING,
    },
    arm("armR", FRONT.belly),
  ];
}
/** That arm before it comes out: on its own belly, all of it behind the bag; up
 *  over the table's edge; and down on this side of it with the nut beside the
 *  bag, clear of that, of its own cheek and of Voltkit's wing. */
const TUCKED = { upper: 20, fore: -60 } as const,
  OVER_EDGE = { upper: 30, fore: 150 } as const,
  HELD_UP = { upper: 20, fore: 108 } as const;
/** So far up, all of its paw is over the table's edge. */
const CLEARS_EDGE = 0.86;

/** Voltkit's arms, folded over its belly: each paw past the middle. */
const folds = (t: number) =>
  ease(t, SLOW.stops, SLOW.stops + 0.35) * (1 - held(t));
function voltkitsArms(t: number): ArmPose[] {
  const { gait } = paceAt(t);
  return gait
    ? strides("voltkit", gait.swing)
    : both(between(FRONT.hangs, FRONT.belly, folds(t)));
}

/** Nothing of him moves but his lids, as he lets that sink in. */
const stares = (t: number) => ease(t, 9.9, 10.3) * (1 - ease(t, 11.3, 11.7));
/** His steps swing it; standing, he is cross. */
function voltkitsSway(t: number) {
  const { gait } = paceAt(t);
  return gait
    ? 9 * gait.swing
    : 9 * Math.sin(t * 3.6) * (1 - held(t)) * (1 - 0.9 * stares(t));
}
/** He sidles up behind the bag. */
const pyrandaAt = (t: number) => ({
  // (On the cut: all of him that is hidden is behind the table.)
  x: t >= SLOW.knock ? PYRANDA.gone : mix(PYRANDA.x, PYRANDA.hides, sidles(t)),
  y:
    mix(PYRANDA.stands, PYRANDA.ducks, sidles(t)) +
    (PYRANDA.startled - PYRANDA.ducks) * dives(t),
});
const placedAt = (t: number): Placed[] => [
  {
    id: "voltkit",
    x: paceAt(t).x,
    y: TABLE.top + 5,
    tall: tallAt(592),
    before: true,
    shadow: true,
    arms: voltkitsArms(t),
    legs: paceAt(t).gait?.legs,
    tail: movedTail(SLOW_DAY_TAILS.voltkit, t, {
      sway: voltkitsSway,
      cuts: SLOW_DAY.cuts,
    }),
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
    ...pyrandaAt(t),
    tall: tallAt(590),
    rise: hops(t),
    hiddenBelow: t >= SLOW.knock ? TABLE.foot - 12 : undefined,
    holds: {
      ...{ what: "chestnuts", x: 0, y: 9 },
      rests: bagAt(t),
      squeezed:
        0.05 * bump(t, SLOW.thunder, SLOW.thunder + 1.2) +
        0.06 * bump(t, SLOW.sinks - 0.3, SLOW.sinks + 0.25),
    },
    arms: pyrandasArm(t),
    tail: movedTail(SLOW_DAY_TAILS.pyranda, t, {
      sway: (then) => 5 * Math.sin(then * 2.2),
      cuts: SLOW_DAY.cuts,
      stands: pyrandaAt,
    }),
  },
];

function voltkit(t: number, speaks: Speaks): Acting {
  const { facing, gait } = paceAt(t);
  return {
    facing,
    // (Not one word in his face, from when he comes round to that.)
    mouth:
      speaks(t, "voltkit") ?? (t < SLOW.comesRound + 0.15 ? "shut" : "flat"),
    act(s) {
      alive(s, t, 3.1, (1 - held(t)) * (1 - 0.8 * stares(t)));
      const says = effort(speaks, t, "voltkit");
      s.p.head.y -= 1.2 * says;
      if (gait) onItsWay(s, gait);
      // It comes round to Pyranda as slowly as it can.
      const turns = ease(t, 8.4, 9.5) * (1 - ease(t, 14.9, 15.1));
      s.p.head.rotation += 0.1 * turns;
      s.spin(0.03 * turns);
      // Half shut; lower once he has said it; and one twitch.
      const dead =
        (0.3 * ease(t, 8.6, 9.3) + 0.2 * ease(t, 10.3, 10.55)) *
        (1 - ease(t, 12.6, 12.9));
      const twitch = bump(t, 9.36, 9.48);
      s.shut(Math.max(dead + 0.16 * twitch, blinks(t, [1.2, 5.4, 7])));
      const start = startle(t, SLOW.knock);
      s.move(0, -7 * Math.max(0, start));
      s.squash(1 - 0.06 * start, 1 + 0.09 * start);
      s.p.ears.rotation += 0.12 * held(t);
    },
  };
}
/** How much lower its ears hang while it owns up. */
const SHAMED = 0.14;
/** How far up its chin is, over the nuts, in rig units. */
const CHIN_UP = 3;
/** One paw up beside its cheek, like a pupil who isn't sure. */
const asking = (t: number) =>
  ease(t, SLOW.asks, SLOW.asks + 0.35) * (1 - ease(t, 8.7, 9.1));
/** Gone at the knock, but for its ears, not quite still. */
const hidden = (t: number): Acting => ({
  facing: "down",
  mouth: "eek",
  // (Both its paws are down behind the table.)
  empty: true,
  act(s) {
    s.p.ears.rotation = 0.05 * Math.sin(t * 2) + 0.015 * unsure(t);
  },
});
function pyranda(t: number, speaks: Speaks): Acting {
  const asks = asking(t);
  if (t >= SLOW.knock) return hidden(t);
  return {
    facing: "down",
    mouth: speaks(t, "pyranda") ?? "shut",
    empty: true,
    act(s) {
      alive(s, t, 2.7, 0.9 * (1 - held(t)));
      // Its chin is up, over the nuts.
      s.p.head.y -= CHIN_UP;
      const caught = ease(t, 9.9, 10.5);
      s.p.head.rotation += -0.05 * asks + 0.05 * caught;
      s.p.head.y += 2.4 * caught;
      // Flat down: at far thunder, and when it is found out.
      const thunder = bump(t, SLOW.thunder, SLOW.thunder + 0.9);
      s.p.ears.rotation =
        0.04 * Math.sin(t * 2) +
        0.24 * Math.max(thunder, caught) +
        SHAMED * ease(t, SLOW.sinks + 0.3, SLOW.isDown);
      const start = startle(t, SLOW.thunder);
      s.move(0, -4 * Math.max(0, start) - hops(t));
      s.squash(
        1 - 0.04 * start + 0.5 * DUCKED * sunk(t),
        1 + 0.06 * start - DUCKED * sunk(t),
      );
      // (And as its eyes go to and from Voltkit: slow-day.ts.)
      s.shut(blinks(t, [1.9, 10.9]));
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
  async open(studio) {
    const scene = await openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => undefined,
      nutAt: (t) => (t >= SLOW.knock ? droppedNut(t - SLOW.knock) : undefined),
      lampAt,
      signAt,
    });
    return {
      ...scene,
      draw(t) {
        scene.draw(t);
        lightComesUp(studio.c, ease(t, SLOW.opens, SLOW.lit));
      },
    };
  },
});
