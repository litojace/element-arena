/** The walk that is one step long, the sunset over it, and the night. */
import { CAMPS_VIEW, onHead } from "./box-views";
import { movedTail } from "../../engine/tail-moves";
import { SECOND_STEP_TAILS } from "./tails";
import {
  alive,
  asleep,
  blinks,
  onItsWay,
  type Speaks,
} from "../../engine/acting";
import { atRest, both, SIDE, strides, turning } from "../../engine/arm-poses";
import { HUGGED } from "../../engine/holding";
import type { Point } from "../../engine/arms";
import { gaitAt, runOver } from "../../engine/gait";
import type { Light, Rgb } from "../../engine/light";
import { HIPS, legsBetween, type LegPose } from "../../engine/legs";
import { ALL_PARTS } from "../../engine/parts-shown";
import { FRAME } from "../../engine/camera";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { clamp, ease, mix } from "../../engine/time";
import { SUN } from "../../places/brook-ground";
import { openWoods } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { onCrown } from "../../props/on-crown";
import { curledEmberOf } from "../../props/laid-tail";
import { balancing } from "./balancing";
import { stumpBy } from "./road-things";
import { drawFolkInBrook } from "../../places/brook-folk";
import { ROLLS, SECOND_STEP, STEP, walkedOn, type Walker } from "./second-step";
import { CAMP, CAMPS_PLACE, MOSSLOTH_AT, ROAD_Y } from "./the-road";
import { dozes } from "./voltkit-asleep";

const isNight = (t: number) => t >= STEP.night;
const duskAt = (t: number) =>
  isNight(t) ? 0 : clamp((t - STEP.dusk[0]) / (STEP.dusk[1] - STEP.dusk[0]));
/** The step all three take together, at the pace of the slowest: 1 is where
 *  the foot comes down. */
const stepped = (t: number) => ease(t, STEP.lifts, STEP.down - 0.1);
/** Mossloth's own: all of it goes over the foot that stays down, and there the
 *  other one hangs; then the rest of the way. */
const HANGS = { from: 0.72, to: 0.8 } as const,
  HANGS_BY = STEP.lifts + 0.65;
/** (It comes down off its tallest first: a leg so short doesn't reach the
 *  ground far behind it.) */
const goesOn = (t: number) => ease(t, STEP.hangs + 0.2, STEP.down);
const slowlyStepped = (t: number) =>
  mix(
    mix(0, HANGS.from, ease(t, STEP.lifts, HANGS_BY)),
    1,
    ((HANGS.to - HANGS.from) / (1 - HANGS.from)) *
      ease(t, HANGS_BY, STEP.hangs) *
      (1 - goesOn(t)) +
      goesOn(t),
  );
const lifted = (t: number) =>
  ease(t, STEP.lifts, STEP.lifts + 0.5) *
  (1 - ease(t, STEP.hangs, STEP.down - 0.2));

/** How far it has stretched on the leg that bears it: not before it is over
 *  that foot, or a leg so short lifts it off the ground. */
const taller = (t: number) =>
  ease(t, HANGS_BY - 0.3, HANGS_BY + 0.15) *
  (1 - ease(t, STEP.hangs, STEP.down - 0.2));

/** Pyranda, a little ahead: there is a box to carry behind it. */
const AHEAD_X = CAMP.pyranda.x + 48;
/** By day it walks clear of the head behind it, ears and all. */
const VOLTKIT_X = CAMP.voltkit.x + 18;
/** A long step for legs so short, in rig units, and how far ahead of its body
 *  a foot comes down: out from under the belly, where it is seen. */
const STRIDE = { step: 18, reach: 11 } as const;
/** Two more than they are seen to take (two: the near foot has its turn at
 *  `to` still). */
const MORE = 2;
/** One such step each, down with its near foot when it is at `to`; and on. */
const stepTo = (to: number, y: number) => {
  const size = tallAt(y) / RIG_TALL,
    step = STRIDE.step * size,
    from = to - step,
    last = to + MORE * step;
  return {
    ...{ y, size, from, step },
    way: runOver({
      ...{ ...STRIDE, from, to: last, size },
      ...{ lifts: 3.6, rises: 0.7 },
    }),
  };
};
const WALKS = {
  voltkit: stepTo(VOLTKIT_X, CAMP.voltkit.y),
  pyranda: stepTo(AHEAD_X, CAMP.pyranda.y),
  mossloth: stepTo(MOSSLOTH_AT.second, ROAD_Y),
} as const;
const stepsOf = (id: Walker, t: number) =>
  isNight(t)
    ? 1 + ROLLS
    : (id === "mossloth" ? slowlyStepped(t) : stepped(t)) + walkedOn(id, t);
const walkerX = (id: Walker, t: number) =>
  WALKS[id].from + WALKS[id].step * stepsOf(id, t);
const gaitOf = (id: Walker, t: number) => {
  const { way, y, size } = WALKS[id];
  return gaitAt(way, { x: walkerX(id, t), y, size }, "right");
};
/** Its legs on that step; at night it sits on them. */
const stepping = (id: Walker, t: number) =>
  isNight(t) ? { sits: 1 } : { legs: gaitOf(id, t).legs };
/** Curled up in its own tail, cheek on it: the flame at its tip is the only
 *  light there is. */
const SLEEPER: Placed = {
  id: "pyranda",
  ...{ x: AHEAD_X, y: CAMP.pyranda.y },
  tall: tallAt(CAMP.pyranda.y),
  sits: 1,
  curled: true,
  shadow: true,
  holds: {
    ...{ what: "chestnuts", x: 0, y: 0 },
    rests: { x: CAMP.bag.x, y: CAMP.bag.y - 20 },
  },
};
/** Its near leg then, in rig units: the thigh forward from the hip, the knee
 *  drawn up, the shin down from it, and the foot off the road before it. */
const UP_AHEAD = {
  hip: { x: 5, y: HIPS.up },
  foot: { x: 10.4, y: -5.4 },
  ...({ knee: -1, bends: 1 } as const),
} as const;
const TOES_UP = -0.16;
/** The other one bears it, its foot where it stands; its hip, on the body. */
const BEARING_HIP = -2.5;
/** So much taller it stands on that one leg, in rig units: straight, with its
 *  foot seen under the belly, toes and all. */
const TALLER = 3;
/** The hip over the leg that bears it hangs that much lower (at most
 *  build-rules.ts HIPS_APART): any higher and the short leg is off the road. */
const LOWER_HIP = 0.78;
const mosslothsLegs = (t: number): LegPose[] => {
  const { legs } = gaitOf("mossloth", t);
  const k = lifted(t),
    up = legs.map((leg) =>
      leg.near
        ? { ...leg, ...UP_AHEAD, sole: mix(leg.sole ?? 0, TOES_UP, k) }
        : { ...leg, hip: { x: BEARING_HIP, y: UP_AHEAD.hip.y + LOWER_HIP } },
    );
  const higher = TALLER * taller(t),
    raised = ({ x, y }: Point) => ({ x, y: y - higher });
  return legsBetween(legs, up, k).map((leg) => ({
    ...leg,
    hip: raised(leg.hip),
    foot: leg.near ? raised(leg.foot) : leg.foot,
  }));
};
/** On one foot, Mossloth has one arm out ahead and one back, both clear of the
 *  foot that is up. */
const BACK = { upper: -78, fore: -40 } as const;
/** Its near arm stays back as the foot under it comes down ahead: clear of
 *  both feet, claws and all. */
const SWUNG_BACK = { upper: -58, fore: -20 } as const;
const swings = (t: number) =>
  turning(
    atRest("mossloth", { fromUs: false }),
    both(SIDE.farAhead, SWUNG_BACK),
    ease(t, STEP.lifts, STEP.hangs),
  );
const balances = (t: number) =>
  turning(
    turning(swings(t), both(SIDE.farReaches, BACK), lifted(t)),
    strides("mossloth", gaitOf("mossloth", t).swing),
    ease(t, ...WALKS_AGAIN),
  );
/** From when to when its arms take up the walk. */
const WALKS_AGAIN = [STEP.dusk[0], STEP.dusk[0] + 0.7] as const;
const placedAt = (t: number): Placed[] => [
  {
    id: "mossloth",
    x: walkerX("mossloth", t),
    y: ROAD_Y,
    tall: tallAt(ROAD_Y),
    shadow: true,
    ...(isNight(t)
      ? { sits: 1 }
      : { legs: mosslothsLegs(t), arms: balances(t) }),
  },
  {
    id: "voltkit",
    // (Sat down a little further back.)
    x: walkerX("voltkit", t) - (isNight(t) ? 4 : 0),
    y: CAMP.voltkit.y,
    tall: tallAt(CAMP.voltkit.y),
    shadow: true,
    ...stepping("voltkit", t),
    arms: isNight(t) ? [] : balancing(gaitOf("voltkit", t).swing),
    crowned: !isNight(t),
    tail: movedTail(SECOND_STEP_TAILS.voltkit, t, {
      sway: (then) =>
        isNight(then)
          ? 2 * Math.sin(then * 1.5)
          : 6 * gaitOf("voltkit", then).swing + 3 * Math.sin(then * 2.2),
      cuts: SECOND_STEP.cuts,
    }),
  },
  isNight(t)
    ? SLEEPER
    : {
        id: "pyranda",
        x: walkerX("pyranda", t),
        y: CAMP.pyranda.y,
        tall: tallAt(CAMP.pyranda.y),
        shadow: true,
        ...stepping("pyranda", t),
        tail: movedTail(SECOND_STEP_TAILS.pyranda, t, {
          sway: (then) =>
            6 * gaitOf("pyranda", then).swing + 3 * Math.sin(then * 2.4),
          stands: (then) => ({
            x: walkerX("pyranda", then),
            y: CAMP.pyranda.y,
          }),
        }),
        holds: {
          // (High enough for the foot ahead to be seen under it.)
          ...{ what: "chestnuts", ...HUGGED.side, y: HUGGED.side.y - 3 },
          squeezed: 0.05,
          hugged: true,
        },
      },
];

/** On Voltkit's head by day; at night, on the road. */
function boxAt(t: number) {
  const still = { hop: 0, tip: 0, lid: 0 };
  if (isNight(t)) return { ...still, ...CAMP.box, view: CAMPS_VIEW };
  const { size, y } = WALKS.voltkit,
    { rise, swing } = gaitOf("voltkit", t);
  const box = onCrown({
    x: walkerX("voltkit", t),
    y: y - rise * size,
    tall: tallAt(y),
  });
  return {
    ...still,
    ...box,
    view: onHead(box),
    // (Before all of its carrier.)
    depth: y + 1,
    // (Forward, as the skull slopes.)
    tip: 0.08 + 0.02 * swing,
  };
}

function voltkit(t: number, speaks: Speaks): Acting {
  if (isNight(t))
    return {
      facing: "right",
      mouth: "small",
      act: (s) => dozes(s, t),
    };
  return {
    facing: "right",
    mouth: speaks(t, "voltkit") ?? "own",
    act(s) {
      // (Its head keeps still: the box is on it.)
      onItsWay(s, gaitOf("voltkit", t));
      s.p.ears.rotation +=
        0.1 * ease(t, STEP.praises - 0.1, STEP.praises + 0.2);
      s.shut(blinks(t, [1.6, 3.2, 4.75]));
    },
  };
}
function pyranda(t: number): Acting {
  if (isNight(t))
    return {
      facing: "down",
      mouth: "own",
      // (Its tail: laid-tail.ts.)
      only: ALL_PARTS.filter((part) => part !== "tail"),
      act(s) {
        asleep(s, "pyranda", t, 1.5);
        // All of it leans over to its tail's end, cheek down on it.
        s.spin(-0.1);
        s.p.head.rotation -= 0.26;
      },
    };
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      alive(s, t, 2.7, 0.9);
      s.move(0, -gaitOf("pyranda", t).rise);
      s.shut(blinks(t, [2.4, 4.45]));
    },
  };
}
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    if (isNight(t)) return asleep(s, "mossloth", t, 0.9);
    alive(s, t, 1.3, 1.1);
    // The second one today.
    const lifts = lifted(t);
    s.move(0, -gaitOf("mossloth", t).rise - TALLER * taller(t));
    s.spin(0.05 * lifts);
    s.shut(blinks(t, [2.6, 4.1], 0.42));
  },
});

const EVENING: Rgb = [0.94, 0.79, 0.74],
  LOW_SUN: Light = {
    ...{ x: SUN.x, y: SUN.y },
    ...{ reach: 520, color: [1, 0.86, 0.62], power: 0.42 },
  },
  DUSK: Rgb = [0.5, 0.45, 0.62],
  NIGHT: Rgb = [0.15, 0.18, 0.36];
const between = (a: Rgb, b: Rgb, k: number): Rgb => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
];
/** The evening's light goes, over a violet hour, into the night's. */
const hourAt = (gone: number) =>
  between(
    between(EVENING, DUSK, ease(gone, 0, 0.6)),
    NIGHT,
    ease(gone, 0.35, 1),
  );
/** How strong it is while it is carried along. */
const CARRIED = 0.7;
/** What Pyranda's flame lights as they go: the first lamp of the night. */
const LAMP = {
  ...{ reach: 330, flat: 0.85 },
  color: [1, 0.7, 0.38],
} as const;

export const secondStepFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const { c } = studio;
    const stump = await stumpBy(c);
    const fireAt = (t: number): Light => ({
      ...curledEmberOf(studio, SLEEPER),
      ...LAMP,
      power:
        mix(CARRIED, 0.95, ease(t, STEP.night, STEP.settles)) *
        mix(1, 0.53, ease(t, STEP.dims, STEP.black)) *
        (0.97 + 0.03 * Math.sin(t * 5.1)),
    });
    const carriedAt = (t: number): Light => {
      const p = placedAt(t).find(({ id }) => id === "pyranda");
      if (!p?.tail || !studio.tails)
        throw new Error(`${script.name}: no tail to shine at ${t} s`);
      const { at } = studio.tails.tipAt(studio, p, p.tail);
      return { ...at, ...LAMP, power: CARRIED * ease(duskAt(t), 0.4, 1) };
    };
    return openWoods(studio, script, {
      duskAt,
      boxNumber: () => 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      // (Another place by day, plainly: they do get on. The owner, 28 Dec.)
      where: (t) => (isNight(t) ? CAMPS_PLACE : "brookside"),
      things: (t) =>
        isNight(t)
          ? [
              stump,
              {
                y: CAMP.box.y - 0.5,
                draw: () =>
                  studio.boxShadow(
                    CAMP.box.x,
                    CAMP.box.y,
                    undefined,
                    undefined,
                    CAMPS_VIEW,
                  ),
              },
            ]
          : [
              {
                // (Over the water, under all that stands before it.)
                y: 0,
                draw: () => drawFolkInBrook(c, t, placedAt(t)),
              },
            ],
      sprigAt: () => ({ who: "mossloth", view: "right", shown: 1 }),
      lightAt: (t) =>
        isNight(t)
          ? { night: NIGHT, lights: [fireAt(t)] }
          : {
              night: hourAt(duskAt(t)),
              lights: [
                {
                  ...LOW_SUN,
                  power: LOW_SUN.power * (1 - ease(duskAt(t), 0, 0.75)),
                },
                carriedAt(t),
              ],
            },
      over(c, t) {
        const black = ease(t, STEP.black, STEP.seconds - 0.1);
        if (black <= 0) return;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = `rgba(6,6,14,${black})`;
        c.fillRect(0, 0, FRAME.width, FRAME.height);
      },
    });
  },
});
