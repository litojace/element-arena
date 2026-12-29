/** At the door: nobody, then the three of them round the box. */
import { onStep } from "./box-views";
import { PAWS_ON_LID, pawsOnLid, type OffLid } from "./paws-on-lid";
import { movedTail } from "../../engine/tail-moves";
import { DOOR_TAILS } from "./tails";
import { arm, both, FRONT, SIDE } from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { between, type Bones } from "../../engine/skeleton";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { gaitAt, STANDING, stepsOver, type Gait } from "../../engine/gait";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { HUGGED } from "../../engine/holding";
import { openDoorway, tallAt } from "../../places/doorway";
import { AT_DOOR, AT_THE_DOOR } from "./at-the-door";

const BOX = { x: 630, y: 562, half: 50 } as const;
/** How it stands there, and Voltkit's paws on it. */
const BOX_SEEN = onStep(BOX),
  onTheLid = pawsOnLid(BOX, BOX_SEEN, PAWS_ON_LID.door);
const FEET = 628;
const points = (t: number) => ease(t, 17.7, 18.35);
/** Pyranda's far paw goes out to the ten, shaking, and stops short of it. */
function toTheTen(t: number): ArmPose {
  const { upper, fore } = between(SIDE.farHangs, SIDE.points, points(t));
  const shakes = 3 * Math.sin(t * 29) + 1.7 * Math.sin(t * 17);
  return arm("armL", { upper, fore: fore + shakes });
}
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
/** Both on the box's corner: one on its side, one low under it. */
const ON_CORNER = both({ upper: 62, fore: 92 }, { upper: 30, fore: 62 });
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

/** The two that come right up to it: from when to when, and where to; Pyranda
 *  in two small steps, Mossloth in one of its own. */
const COMING_SIZE = tallAt(622) / RIG_TALL;
const coming = (from: number, to: number, x: number, start: number) => ({
  ...{ from, to, x, start },
  way: stepsOver({ from: start, to: x, size: COMING_SIZE, lifts: 1.8 }),
});
const COMES = {
  pyranda: coming(8, 10.1, 765, 765 + 2 * STANDING * COMING_SIZE),
  mossloth: coming(8.6, 12.4, 512, 512 - STANDING * COMING_SIZE),
} as const;
type Comer = keyof typeof COMES;
const comerX = (id: Comer, t: number) => {
  const { from, to, x, start } = COMES[id];
  return mix(start, x, ease(t, from, to));
};
/** Its steps while it is on its way. */
function comerGait(id: Comer, t: number): Gait | undefined {
  const { from, to, way } = COMES[id];
  if (!during(t, from, to)) return undefined;
  const at = { x: comerX(id, t), y: FEET, size: COMING_SIZE };
  return gaitAt(way, at, id === "pyranda" ? "left" : "right");
}
/** Voltkit's wags for joy, and shakes with the weight. */
const voltkitsTail = (t: number) =>
  movedTail(DOOR_TAILS.voltkit, t, {
    sway: (then) =>
      lifts(then)
        ? 7 * Math.sin(then * 8)
        : 4 * Math.sin(then * 2.2) +
          13 * Math.sin(then * 7) * (1 - ease(then, 10.3, 11)),
    cuts: AT_THE_DOOR.cuts,
  });
/** Pyranda's trembles, but for his steps. */
const pyrandasTail = (t: number) =>
  movedTail(DOOR_TAILS.pyranda, t, {
    sway: (then) =>
      1.6 * Math.sin(then * 27) + 7 * (comerGait("pyranda", then)?.swing ?? 0),
    cuts: AT_THE_DOOR.cuts,
  });
/** Pyranda creeps up on the right; for the ten, right up beside it. */
function pyrandaAt(t: number): Placed {
  const bag = { what: "chestnuts", ...HUGGED.side } as const;
  if (atTheTen(t))
    return {
      id: "pyranda",
      x: 750,
      y: 588,
      tall: tallAt(588),
      before: true,
      shadow: true,
      // Set down behind it: both paws are free.
      holds: { ...bag, rests: { x: 797, y: 573 } },
      arms: [toTheTen(t)],
      tail: pyrandasTail(t),
    };
  return {
    id: "pyranda",
    x: lifts(t) ? 764 : onMossloth(t) ? 792 : comerX("pyranda", t),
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
  const away = atTheTen(t) ? 190 : onMossloth(t) ? 18 : 0;
  return {
    id: "mossloth",
    x: comerX("mossloth", t) - away,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
    legs: comerGait("mossloth", t)?.legs,
  };
}
/** Behind the box, in every shot: a shoulder at each side between its ropes. */
const BEHIND_BOX = { x: 622, y: 499 } as const;
/** Voltkit, up from behind the box; at the end, at its left corner. */
function voltkitAt(t: number): Placed {
  if (lifts(t))
    return {
      id: "voltkit",
      x: 551,
      y: 592,
      tall: tallAt(596),
      before: true,
      shadow: true,
      arms: ON_CORNER,
      tail: voltkitsTail(t),
    };
  const up = ease(t, AT_DOOR.together, AT_DOOR.together + JUMPS_UP);
  return {
    id: "voltkit",
    x: BEHIND_BOX.x,
    y: mix(620, BEHIND_BOX.y, up),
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
  // At the end the two of them take it: Mossloth is past the picture's edge.
  if (atTheLabel(t) || lifts(t)) return [voltkitAt(t), pyrandaAt(t)];
  return [voltkitAt(t), mosslothAt(t), pyrandaAt(t)];
}

/** Voltkit, for joy, on the spot: 0 to 1, and how high. */
const HOP = 9;
const hopAt = (t: number) =>
  Math.abs(Math.sin((t - AT_DOOR.together) * 6.4)) * (1 - ease(t, 10.3, 11));
/** How far it leans over the lid, in radians. */
const LEANS = 0.11;
function voltkit(t: number, speaks: Speaks): Acting {
  if (lifts(t)) return liftsCorner(t, speaks);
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
/** Arms round the box's corner, legs shaking, and a toss of its head. */
function liftsCorner(t: number, speaks: Speaks): Acting {
  const strains = ease(t, AT_DOOR.toLift, AT_DOOR.toLift + 0.3);
  return {
    facing: "right",
    mouth: speaks(t, "voltkit") ?? (t < AT_DOOR.shines ? "flat" : "shut"),
    act(s) {
      alive(s, t, 3.3, 0.6);
      const shakes = Math.sin(t * 37) * 0.05 * strains;
      // (Back from the label: all its words stay in sight.)
      s.spin(-0.2);
      s.p.legL.rotation = -0.22 + shakes;
      s.p.legR.rotation = 0.22 + shakes;
      // "Come on": twice, over its shoulder.
      const toss = bump(t, 25.4, 25.8) + bump(t, 25.95, 26.35);
      s.p.head.rotation -= 0.05 + 0.2 * toss;
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const reads = ease(t, 10.1, 10.6) * (1 - ease(t, 12.8, 13));
  const reaches = atTheTen(t) ? points(t) : 0;
  return {
    facing: "left",
    mouth: speaks(t, "pyranda") ?? "own",
    act(s) {
      alive(s, t, 3, 0.9);
      s.move(0, -(comerGait("pyranda", t)?.rise ?? 0));
      s.spin(-0.09 * reads - 0.08 * reaches);
      s.p.head.y += 1.6 * reads;
      // Ears back.
      s.p.ears.rotation = 0.2 + 0.04 * Math.sin(t * 2.2);
      s.shut(blinks(t, [11, 12.6, 19.1, 24.9, 26.3]));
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
      s.shut(blinks(t, [11.2, 22.45, 25.6], 0.42));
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
/** The box, one corner up a little at a time in Voltkit's arms. */
function boxAt(t: number) {
  const heave =
    ease(t, AT_DOOR.toLift + 0.1, AT_DOOR.toLift + 0.5) *
    (1 + 0.25 * Math.sin(t * 5) + 0.12 * Math.sin(t * 37));
  const tip = 0.055 * heave;
  return { ...BOX, hop: Math.sin(tip) * BOX.half, tip, lid: 0, view: BOX_SEEN };
}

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
    }),
});
