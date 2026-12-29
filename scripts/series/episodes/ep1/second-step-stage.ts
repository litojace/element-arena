/** The walk that is one step long, and the night on the same spot. */
import { movedTail } from "../../engine/tail-moves";
import { SECOND_STEP_TAILS } from "./tails";
import { alive, asleep, blinks, type Speaks } from "../../engine/acting";
import { arm, atRest, both, SIDE, turning } from "../../engine/arm-poses";
import { HUGGED } from "../../engine/holding";
import { gaitAt, STANDING, stepsOver } from "../../engine/gait";
import type { ArmPose } from "../../engine/arms";
import type { Light, Rgb } from "../../engine/light";
import { HIPS, legsBetween, type LegPose } from "../../engine/legs";
import { ALL_PARTS } from "../../engine/parts-shown";
import { FRAME } from "../../engine/camera";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { ease, mix } from "../../engine/time";
import { SUN } from "../../places/brook-ground";
import { openWoods } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { BOX } from "../../props/box";
import { curledEmberOf } from "../../props/laid-tail";
import { brookLight, stumpBy } from "./road-things";
import { SECOND_STEP, STEP } from "./second-step";
import { CAMP, MOSSLOTH_AT, ROAD_Y } from "./the-road";
import { dozes } from "./voltkit-asleep";

const isNight = (t: number) => t >= STEP.night;
/** The step all three take together, at the pace of the slowest. */
const stepped = (t: number) => ease(t, STEP.lifts, STEP.down - 0.1);
/** Mossloth's own: up, and there the foot hangs; then the rest of the way. */
const HANGS = { from: 0.42, to: 0.54 } as const;
const slowlyStepped = (t: number) =>
  mix(
    mix(0, HANGS.from, ease(t, STEP.lifts, STEP.lifts + 0.55)),
    1,
    ((HANGS.to - HANGS.from) / (1 - HANGS.from)) *
      ease(t, STEP.lifts + 0.55, STEP.hangs) *
      (1 - ease(t, STEP.hangs, STEP.down)) +
      ease(t, STEP.hangs, STEP.down),
  );
const lifted = (t: number) =>
  ease(t, STEP.lifts, STEP.lifts + 0.5) *
  (1 - ease(t, STEP.down - 0.65, STEP.down - 0.15));

/** Pyranda, a little ahead: there is a box to carry behind it. */
const AHEAD_X = CAMP.pyranda.x + 48;
/** One step each, and it takes them on by just that. */
const stepTo = (to: number, y: number) => {
  const size = tallAt(y) / RIG_TALL;
  return {
    ...{ y, size, from: to - STANDING * size, to },
    way: stepsOver({ from: to - STANDING * size, to, size, lifts: 3.6 }),
  };
};
const WALKS = {
  voltkit: stepTo(CAMP.voltkit.x, CAMP.voltkit.y),
  pyranda: stepTo(AHEAD_X, CAMP.pyranda.y),
  mossloth: stepTo(MOSSLOTH_AT.second, ROAD_Y),
} as const;
type Walker = keyof typeof WALKS;
const walkerX = (id: Walker, t: number) =>
  mix(
    WALKS[id].from,
    WALKS[id].to,
    id === "mossloth" ? slowlyStepped(t) : stepped(t),
  );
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
/** The other one bears it: right under it, so that both are seen, apart. */
const UNDER_IT = { x: -3.5 } as const;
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
        ? {
            ...{ ...leg, ...UP_AHEAD },
            hip: { ...UP_AHEAD.hip, y: UP_AHEAD.hip.y - TALLER },
            foot: { ...UP_AHEAD.foot, y: UP_AHEAD.foot.y - TALLER },
            sole: mix(leg.sole ?? 0, TOES_UP, k),
          }
        : {
            ...leg,
            hip: { x: UNDER_IT.x + 1, y: UP_AHEAD.hip.y - TALLER + LOWER_HIP },
            foot: { ...leg.foot, ...UNDER_IT },
          },
    );
  return legsBetween(legs, up, k);
};
/** On one foot, Mossloth has one arm out ahead and one back, both clear of the
 *  foot that is up. */
const BACK = { upper: -78, fore: -40 } as const;
const balances = (t: number) =>
  turning(
    atRest("mossloth", { fromUs: false }),
    both(SIDE.farReaches, BACK),
    lifted(t),
  );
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
    // (Sat down clear of the nose behind it.)
    x: walkerX("voltkit", t) + (isNight(t) ? 14 : 0),
    y: CAMP.voltkit.y,
    tall: tallAt(CAMP.voltkit.y),
    shadow: true,
    ...stepping("voltkit", t),
    arms: roundTheBox(t),
    armsAt: CAMP.voltkit.y + 2,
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
        }),
        holds: {
          ...{ what: "chestnuts", ...HUGGED.side },
          squeezed: 0.05,
          hugged: true,
        },
      },
];

const BOX_AHEAD = 66;
/** Carried in both arms, well away from any root; at night, on the road. */
function boxAt(t: number) {
  const still = { hop: 0, tip: 0, lid: 0 };
  if (isNight(t)) return { ...still, ...CAMP.box };
  const { x, y } = carrier(t);
  // (Before all of its carrier, however high that lifts a foot.)
  const depth = CAMP.voltkit.y + 1;
  return { ...still, x: x + BOX_AHEAD, y, depth, tip: -0.03 };
}
const carrier = (t: number) => ({
  x: walkerX("voltkit", t),
  y: CAMP.voltkit.y - gaitOf("voltkit", t).rise * WALKS.voltkit.size,
});
/** Held close: one arm round its front, the other behind it. */
function roundTheBox(t: number): ArmPose[] {
  if (isNight(t)) return [];
  return [
    arm("armL", SIDE.farHolds),
    {
      ...{ ...arm("armR", SIDE.holds), layer: "over" },
      overAhead: carrier(t).x + BOX_AHEAD - BOX.half - 2.4,
    },
  ];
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
      alive(s, t, 2.2, 0.8);
      // Chin up: that is today done.
      const proud = ease(t, STEP.praises - 0.1, STEP.praises + 0.2);
      s.p.head.rotation -= 0.05 + 0.13 * proud;
      // (Over the lid, for its words to be seen.)
      s.p.head.y -= 3 * proud;
      s.p.ears.rotation += 0.1 * proud;
      s.move(0, -gaitOf("voltkit", t).rise);
      s.shut(blinks(t, [1.6, 3.2]));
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
      s.shut(blinks(t, [2.4]));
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
    s.move(0, -gaitOf("mossloth", t).rise - TALLER * lifts);
    s.spin(0.05 * lifts);
    s.shut(blinks(t, [2.6], 0.42));
  },
});

const EVENING: Rgb = [0.94, 0.79, 0.74],
  LOW_SUN: Light = {
    ...{ x: SUN.x, y: SUN.y },
    ...{ reach: 520, color: [1, 0.86, 0.62], power: 0.42 },
  },
  NIGHT: Rgb = [0.15, 0.18, 0.36];

export const secondStepFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const { c } = studio;
    const stump = await stumpBy(c);
    const fireAt = (t: number): Light => ({
      ...curledEmberOf(studio, SLEEPER),
      reach: 330,
      flat: 0.85,
      color: [1, 0.7, 0.38],
      power:
        mix(0.95, 0.5, ease(t, STEP.dims, STEP.black)) *
        (0.97 + 0.03 * Math.sin(t * 5.1)),
    });
    return openWoods(studio, script, {
      boxNumber: () => 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      // (Another place by day, plainly: they do get on. The owner, 28 Dec.)
      where: (t) => (isNight(t) ? "bend" : "brookside"),
      things: (t) =>
        isNight(t)
          ? [
              stump,
              {
                y: CAMP.box.y - 0.5,
                draw: () => studio.boxShadow(CAMP.box.x, CAMP.box.y),
              },
            ]
          : [brookLight(c, t)],
      sprigAt: () => ({ who: "mossloth", view: "right", shown: 1 }),
      lightAt: (t) =>
        isNight(t)
          ? { night: NIGHT, lights: [fireAt(t)] }
          : { night: EVENING, lights: [LOW_SUN] },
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
