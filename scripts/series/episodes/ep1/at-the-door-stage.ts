/** At the door: nobody, then the three of them round the box. */
import { onStep } from "./box-views";
import { LIFTS_BY, PAWS_ON_LID, pawsOnLid, type OffLid } from "./paws-on-lid";
import { tippedUp } from "../../props/box-view";
import { farEdge, spotOnBox } from "../../props/box-panels";
import { heightOn } from "../../engine/edge";
import { movedTail } from "../../engine/tail-moves";
import { DOOR_TAILS } from "./tails";
import {
  arm,
  atRest,
  both,
  FRONT,
  resting,
  SIDE,
  turning,
} from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { between, type Bones } from "../../engine/skeleton";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { gaitAt, STANDING, stepsOver, type Gait } from "../../engine/gait";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { bump, clamp, ease, jolt, mix, unsure } from "../../engine/time";
import { BOX as BOX_SIZE } from "../../props/box-size";
import { HUGGED } from "../../engine/holding";
import { drawStreak, type Dash } from "../../props/streak";
import { openDoorway, tallAt } from "../../places/doorway";
import { AT_DOOR, AT_THE_DOOR } from "./at-the-door";

const BOX = { x: 630, y: 562, half: 50 } as const;
/** How it stands there, and Voltkit's paws on it. */
const BOX_SEEN = onStep(BOX),
  onTheLid = pawsOnLid(BOX, BOX_SEEN, PAWS_ON_LID.door);
const FEET = 628;
const points = (t: number) =>
  ease(t, 17.95, 18.5) * (1 - ease(t, 20.15, 20.45));
/** Pyranda's far paw goes out to the ten, not daring to, and stops short of it. */
function toTheTen(t: number): ArmPose {
  const { upper, fore } = between(SIDE.farHangs, SIDE.points, points(t));
  const hangs = 2.5 * unsure(t);
  return arm("armL", { upper, fore: fore + hangs });
}
/** "Grab a corner.": his paws go to the lid's two back edges, and he lifts. */
const TAKES = { from: 25.75, to: 26.15 },
  LIFTS = { from: 26.15, to: 26.75, degrees: 7 };
const takes = (t: number) => ease(t, TAKES.from, TAKES.to);
/** It is heavy: up, a little back, and up again. */
const lifted = (t: number) =>
  ease(t, LIFTS.from, LIFTS.to) +
  0.16 * bump(t, LIFTS.from + 0.2, LIFTS.to + 0.1) +
  0.05 * unsure(t) * ease(t, LIFTS.to, LIFTS.to + 0.3);
/** One careful paw of Pyranda's to the corner that is nearest to him. */
const HELPS = { from: 26.45, to: 27.05 };
/** He dares no more than that: the rest of him leans back, in radians. */
const LEANS_AWAY = 0.12;
const STRAIGHT_OUT: Bones = { upper: 80, fore: 84 };
const HIS_CORNER = [BOX_SIZE.half, 7, -BOX_SIZE.deep / 2] as const;
/** And Mossloth's only begins to come up. */
const RISES = { from: 26.9, to: 28.6 };
function boxAt(t: number) {
  const { x, y, view } = tippedUp(BOX, BOX_SEEN, LIFTS.degrees * lifted(t));
  return { ...BOX, x, y, view, hop: 0, tip: 0, lid: 0 };
}
/** Both his paws on it, where it is just now. */
function liftsIt(t: number): ArmPose[] {
  const box = boxAt(t),
    k = takes(t),
    way = (side: "left" | "right"): [number, number] => {
      const from = PAWS_ON_LID.door[side],
        to = LIFTS_BY[side];
      return [mix(from[0], to[0], k), mix(from[1], to[1], k)];
    };
  return pawsOnLid(box, box.view, { left: way("left"), right: way("right") })();
}
function helpsLift(t: number): ArmPose[] {
  const box = boxAt(t);
  return [
    resting(
      arm("armL", between(SIDE.farHangs, STRAIGHT_OUT, helps(t))),
      spotOnBox(box, box.view, HIS_CORNER),
      helps(t),
    ),
  ];
}
const helps = (t: number) => ease(t, HELPS.from, HELPS.to);
/** How long Voltkit takes to jump up from behind the box. */
const JUMPS_UP = 0.22;
/** Voltkit's arm up beside its head, and waved out and back. */
const upThere = (wave = 0): Bones => ({
  upper: FRONT.up.upper,
  fore: FRONT.up.fore + 20 * wave,
});
/** Out at the road, over the lid and clear of it. */
const OUT_THERE: Bones = { upper: 92, fore: 118 };
function voltkitsArms(t: number): ArmPose[] {
  if (lifts(t)) return liftsIt(t);
  // On its way up they are behind the box, as all of it is.
  if (t < AT_DOOR.together + JUMPS_UP) return both(FRONT.up);
  if (during(t, AT_DOOR.together, AT_DOOR.toTag)) {
    const cheers = 1 - ease(t, 10.3, 10.8),
      pumps = 0.1 * Math.sin((t - AT_DOOR.together) * 12.8) * cheers,
      up: OffLid = { to: upThere(), much: cheers + pumps };
    return onTheLid(up, up);
  }
  if (!during(t, AT_DOOR.toVoltkit, AT_DOOR.toTen)) return onTheLid();
  // Waves the tag off, then points out at the road; and back to its place.
  const waves = Math.sin((t - 14.9) * 17) * bump(t, 14.95, 15.7);
  return onTheLid(undefined, {
    to: between(upThere(0.6 * waves), OUT_THERE, ease(t, 15.7, 16.1)),
    much: ease(t, 14.85, 15.1) * (1 - ease(t, 16.95, 17.45)),
  });
}
/** Whether the shot from `from` to `to` is on. */
const during = (t: number, from: number, to: number) => t >= from && t < to;
const atTheTen = (t: number) => during(t, AT_DOOR.toTen, AT_DOOR.toStep);
const lifts = (t: number) => t >= AT_DOOR.toLift;

/** The shots that leave the other two out. */
const alone = (t: number) =>
  during(t, AT_DOOR.together, AT_DOOR.toLabel) ||
  during(t, AT_DOOR.toTag, AT_DOOR.toTen) ||
  during(t, AT_DOOR.toStep, AT_DOOR.toMossloth);
/** Mossloth is still on its way: it comes last, as always. */
const atTheLabel = (t: number) => during(t, AT_DOOR.toLabel, AT_DOOR.toTag);

/** Close on Mossloth: Pyranda is further off, out of the picture. */
const onMossloth = (t: number) => during(t, AT_DOOR.toMossloth, AT_DOOR.toLift);

/** The ways the two others go: from when to when, from where and where to. */
const COMING_SIZE = tallAt(622) / RIG_TALL,
  CLOSE_BY = { y: 588, size: tallAt(588) / RIG_TALL } as const;
const going = (
  [from, to]: readonly [number, number],
  [start, x]: readonly [number, number],
  { y, size } = { y: FEET, size: COMING_SIZE },
) => ({
  ...{ from, to, x, start, y, size },
  way: stepsOver({ from: start, to: x, size, lifts: 1.8 }),
});
/** Pyranda up to the label in two small steps; then he keeps his distance: back
 *  out of the picture before it goes nearer without him, and in from there. */
const LABELS = 765,
  TENS = 750,
  TO_LIFT = 732,
  OUT = 860,
  OUT_BACK_THERE = 840;
const GOES = {
  pyranda: [
    going([8, 10.1], [LABELS + 2 * STANDING * COMING_SIZE, LABELS]),
    going(AT_DOOR.backsOff[0], [LABELS, OUT]),
    going(AT_DOOR.leansIn[0], [OUT + 10, TENS], CLOSE_BY),
    going(AT_DOOR.backsOff[1], [TENS, OUT_BACK_THERE], CLOSE_BY),
    going(AT_DOOR.leansIn[1], [OUT_BACK_THERE, TO_LIFT], CLOSE_BY),
  ],
  // In one step of its own.
  mossloth: [going([8.6, 12.4], [512 - STANDING * COMING_SIZE, 512])],
} as const;
type Comer = keyof typeof GOES;
/** The way it is on, or went last. */
const wayOf = (id: Comer, t: number) =>
  GOES[id].findLast(({ from }) => t >= from) ?? GOES[id][0];
const comerX = (id: Comer, t: number) => {
  const { from, to, x, start } = wayOf(id, t);
  return mix(start, x, ease(t, from, to));
};
/** Its steps while it is on its way. */
function comerGait(id: Comer, t: number): Gait | undefined {
  const { from, to, way, y, size } = wayOf(id, t);
  if (!during(t, from, to)) return undefined;
  const at = { x: comerX(id, t), y, size };
  return gaitAt(way, at, id === "pyranda" ? "left" : "right");
}
/** Voltkit's wags for joy, and again once he has his word. */
const voltkitsTail = (t: number) =>
  movedTail(DOOR_TAILS.voltkit, t, {
    sway: (then) =>
      lifts(then)
        ? 7 * Math.sin(then * 5) * (1 - 0.7 * takes(then))
        : 4 * Math.sin(then * 2.2) +
          13 * Math.sin(then * 7) * (1 - ease(then, 10.3, 11)),
    cuts: AT_THE_DOOR.cuts,
  });
/** Pyranda's curls a little, but for his steps. */
const pyrandasTail = (t: number) =>
  movedTail(DOOR_TAILS.pyranda, t, {
    sway: (then) =>
      2.5 * unsure(then) + 7 * (comerGait("pyranda", then)?.swing ?? 0),
    cuts: AT_THE_DOOR.cuts,
    stands: (then) => ({
      x: comerX("pyranda", then),
      y: wayOf("pyranda", then).y,
    }),
  });
/** Nearer to us than he goes by it. */
const BAG_STANDS = { x: 804, y: 596 } as const;
/** Pyranda creeps up on the right; for the ten, right up beside it, and there
 *  he still is when it is to be lifted. */
function pyrandaAt(t: number): Placed {
  const bag = { what: "chestnuts", ...HUGGED.side } as const;
  if (atTheTen(t) || lifts(t))
    return {
      id: "pyranda",
      // (Nearer to lend a paw, and all of him leans away from it.)
      x: comerX("pyranda", t),
      y: CLOSE_BY.y,
      tall: tallAt(CLOSE_BY.y),
      before: true,
      shadow: true,
      // Set down by the wall: both paws are free.
      holds: { ...bag, rests: BAG_STANDS },
      legs: comerGait("pyranda", t)?.legs,
      arms: lifts(t) ? helpsLift(t) : [toTheTen(t)],
      tail: pyrandasTail(t),
    };
  return {
    id: "pyranda",
    x: comerX("pyranda", t),
    y: FEET,
    tall: tallAt(622),
    before: true,
    shadow: true,
    holds: { ...bag, squeezed: 0.06, hugged: true },
    legs: comerGait("pyranda", t)?.legs,
    tail: pyrandasTail(t),
  };
}
/** Mossloth, the last to come right up to it, on the left. */
function mosslothAt(t: number): Placed {
  const away = atTheTen(t) ? 190 : onMossloth(t) || lifts(t) ? 18 : 0;
  return {
    id: "mossloth",
    x: comerX("mossloth", t) - away,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
    legs: comerGait("mossloth", t)?.legs,
    arms: lifts(t)
      ? turning(
          atRest("mossloth", { fromUs: false }),
          both(SIDE.farReaches, SIDE.reaches),
          ease(t, RISES.from, RISES.to),
        )
      : undefined,
  };
}
/** Behind the box, in every shot: a shoulder at each side between its ropes. */
const BEHIND_BOX = { x: 622, y: 499 } as const;
/** He lifts from the knees: as far as its back edge comes up, he does too, or
 *  that edge would cover his chest. */
function risesWithIt(t: number) {
  const { view, ...box } = boxAt(t),
    middle = BEHIND_BOX.x;
  return (
    heightOn(farEdge(BOX, BOX_SEEN), middle) -
    heightOn(farEdge(box, view), middle)
  );
}
/** Voltkit, up from behind the box. */
function voltkitAt(t: number): Placed {
  const up = ease(t, AT_DOOR.together, AT_DOOR.together + JUMPS_UP);
  return {
    id: "voltkit",
    x: BEHIND_BOX.x,
    y: mix(620, BEHIND_BOX.y, up) - (lifts(t) ? risesWithIt(t) : 0),
    tall: tallAt(592),
    hiddenBelow: BOX.y,
    arms: voltkitsArms(t),
    tail: voltkitsTail(t),
  };
}
function placedAt(t: number): Placed[] {
  if (t < AT_DOOR.together) return [];
  // (It stands behind the box in every shot, at the picture's edge or past it.)
  if (alone(t)) return [voltkitAt(t)];
  // (Mossloth is past the picture's edge.)
  if (atTheLabel(t)) return [voltkitAt(t), pyrandaAt(t)];
  return [voltkitAt(t), mosslothAt(t), pyrandaAt(t)];
}

/** Voltkit, for joy, on the spot: 0 to 1, and how high. */
const HOP = 9;
const hopAt = (t: number) =>
  Math.abs(Math.sin((t - AT_DOOR.together) * 6.4)) * (1 - ease(t, 10.3, 11));
/** How far it leans over the lid, in radians. */
const LEANS = 0.11;
function voltkit(t: number, speaks: Speaks): Acting {
  if (lifts(t)) return liftsBack(t, speaks);
  const joy = 1 - ease(t, 10.3, 11);
  const glances = t < AT_DOOR.toVoltkit ? 0 : 1 - ease(t, 15.05, 15.45);
  // (Upright again as that arm comes home, before the next shot.)
  const outAt = ease(t, 15.6, 15.85) * (1 - ease(t, 16.95, 17.5));
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? (t >= AT_DOOR.asked ? "flat" : "shut"),
    act(s) {
      alive(s, t, 3.3, 1);
      // Fluffed up with joy: bouncing on the spot.
      const hop = hopAt(t);
      s.move(0, (-HOP * hop * 85) / voltkitAt(t).tall);
      s.squash(1 + 0.05 * joy - 0.03 * hop, 1 + 0.04 * hop);
      s.p.ears.rotation = Math.sin(t * 8) * 0.06 * joy;
      s.p.head.y += 2.2 * glances;
      // From the hips: over to the tag, then out at the road.
      s.spin(LEANS * (outAt - glances));
      s.p.head.rotation += 0.05 * (outAt - glances);
      s.shut(blinks(t, [11.6, 12.7, 15.6, 17.2]));
    },
  };
}
/** "Cool, cool.": two nods. Then he takes it, and leans back from its weight. */
function liftsBack(t: number, speaks: Speaks): Acting {
  const nods = bump(t, 24.4, 24.75) + bump(t, 24.95, 25.3),
    pulls = lifted(t);
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? (t < AT_DOOR.shines ? "flat" : "shut"),
    act(s) {
      alive(s, t, 3.3, 1 - 0.5 * takes(t));
      s.p.head.y += 1.5 * nods - 1.2 * pulls;
      s.squash(1 + 0.02 * pulls, 1 - 0.025 * pulls);
      s.p.ears.rotation = 0.04 * Math.sin(t * 3);
      s.shut(blinks(t, [25.6]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const reads = ease(t, 10.1, 10.6) * (1 - ease(t, 12.8, 13));
  // Up at Voltkit, and then to the box with him.
  const looksUp = ease(t, 25.85, 26.1) * (1 - ease(t, HELPS.from, HELPS.to));
  const reaches = atTheTen(t) ? points(t) : lifts(t) ? helps(t) : 0;
  return {
    facing: "left",
    mouth: speaks(t, "pyranda") ?? "own",
    act(s) {
      alive(s, t, 3, 0.9);
      s.move(0, -(comerGait("pyranda", t)?.rise ?? 0));
      s.spin(-0.09 * reads - (lifts(t) ? -LEANS_AWAY : 0.08 * reaches));
      s.p.head.y += 1.6 * reads - 0.8 * looksUp;
      s.p.head.rotation += 0.09 * looksUp;
      // Ears back.
      s.p.ears.rotation = 0.2 + 0.04 * Math.sin(t * 2.2);
      s.shut(blinks(t, [11, 12.6, 19.1, 25.2, 26.3]));
    },
  };
}
function mossloth(t: number, speaks: Speaks): Acting {
  // Out at the step; then, as slowly, down to the box.
  const looksOut = 1 - ease(t, 22.25, 22.65);
  return {
    facing: "right",
    mouth: speaks(t, "mossloth") ?? "own",
    act(s) {
      alive(s, t, 1.35, 1.1);
      s.move(0, -(comerGait("mossloth", t)?.rise ?? 0));
      if (t >= AT_DOOR.toMossloth) {
        s.p.head.rotation += -0.12 * looksOut + 0.1 * (1 - looksOut);
        s.p.head.y += 1.6 * (1 - looksOut);
      }
      s.p.head.y += 0.9 * effort(speaks, t, "mossloth");
      s.shut(blinks(t, [11.2, 22.45, 26.6], 0.42));
    },
  };
}
/** One flash: it swells in a tenth of a second and is a second dying. */
const lightningAt = (t: number) => {
  const age = t - AT_DOOR.lightning;
  return age < 0
    ? 0
    : clamp(age / 0.1) * Math.exp(-Math.max(0, age - 0.3) * 2.2);
};
/** How much further the door drifts, as a share of its swing. */
const DRIFTS = 0.12;
/** How the wind shakes the door: a run of knocks in each gust. */
const gustAt = (t: number) =>
  AT_DOOR.gusts.reduce(
    (sum, [from, to]) =>
      sum +
      Math.sin((t - from) * 62) *
        ease(t, from, from + 0.08) *
        (1 - ease(t, to - 0.25, to)),
    0,
  );
/** The latch rides the shaking, higher each time, till it is over the lip
 *  and stands; with the door moving it drops back level. */
function latchAt(t: number) {
  const [[a], [b]] = AT_DOOR.gusts;
  const hops =
    0.05 * bump(t, a + 0.12, a + 0.27) +
    0.07 * bump(t, a + 0.33, a + 0.5) +
    0.09 * bump(t, b + 0.08, b + 0.24) +
    0.115 * bump(t, b + 0.32, b + 0.52);
  const up = ease(t, AT_DOOR.slips, AT_DOOR.slips + 0.12);
  const drops = ease(t, 3.95, 4.15);
  return (
    hops +
    up * (0.52 + 0.1 * jolt(t, AT_DOOR.slips + 0.12, 40, 9)) * (1 - drops) +
    0.08 * bump(t, 4.15, 4.32)
  );
}

/** From the table behind us, over the step and round behind the box. */
const DASH: Dash = {
  from: AT_DOOR.dashes[0],
  to: AT_DOOR.dashes[1],
  by: [
    { x: 688, y: 716 },
    { x: 712, y: 640 },
    { x: 712, y: 560 },
    { x: 672, y: 538 },
  ],
  wide: [28, 13],
  color: "#ffc63a",
  shine: "#fff0a8",
  ink: "#6b3d12",
};

export const atTheDoorFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openDoorway(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      doorAt: (t) => ({
        // It drifts on while the box is looked at: with all three in the
        // picture, no half of a knob is left at its edge.
        open:
          ease(t, ...AT_DOOR.opens) +
          DRIFTS * ease(t, AT_DOOR.down[1], AT_DOOR.together),
        latch: latchAt(t),
        shakes: gustAt(t) + 1.5 * jolt(t, AT_DOOR.knock, 52, 5),
      }),
      dustAt: (t) => t - AT_DOOR.knock,
      lampAt: (t) =>
        (during(t, AT_DOOR.down[1], AT_DOOR.together) ? 0.5 : 0.92) -
        0.42 * (ease(t, ...AT_DOOR.down) * (t < AT_DOOR.down[1] ? 1 : 0)) -
        0.05 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9)),
      lightningAt,
      crossing: (c, t) => drawStreak(c, t, DASH),
    }),
});
