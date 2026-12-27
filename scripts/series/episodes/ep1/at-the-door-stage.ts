/** At the door: nobody, then the three of them round the box. */
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { openDoorway, tallAt } from "../../places/doorway";
import type { Reach } from "../../props/reach";
import { AT_DOOR } from "./at-the-door";

const BOX = { x: 630, y: 567, half: 50 } as const;
const FEET = 628;
/** Whether the shot from `from` to `to` is on. */
const during = (t: number, from: number, to: number) => t >= from && t < to;
const atTheTen = (t: number) => during(t, AT_DOOR.toTen, AT_DOOR.toStep);
const lifts = (t: number) => t >= AT_DOOR.toLift;

/** The shots that leave the other two out. */
const alone = (t: number) => during(t, AT_DOOR.toTag, AT_DOOR.toTen);

/** Pyranda creeps in from the left; for the ten, right up to the box. */
function pyrandaAt(t: number): Placed {
  const comes = 1 - ease(t, 8.7, 10.1);
  const x = atTheTen(t)
    ? 530
    : lifts(t)
      ? 496
      : t >= AT_DOOR.toMossloth
        ? 380
        : 506 - 130 * comes;
  return {
    id: "pyranda",
    x,
    y: FEET,
    tall: tallAt(622),
    before: true,
    shadow: true,
    holds: {
      what: "chestnuts",
      x: 11,
      y: 8,
      turn: 0.12,
      squeezed: 0.06,
      under: ["armL"],
    },
  };
}
/** Mossloth, the last to come, from the right. */
function mosslothAt(t: number): Placed {
  const comes = 1 - ease(t, 9.2, 12.6);
  const away = atTheTen(t) ? 160 : lifts(t) ? 54 : 0;
  return {
    id: "mossloth",
    x: 752 + 120 * comes + away,
    y: FEET,
    tall: tallAt(622),
    before: true,
    shadow: true,
  };
}
/** Voltkit, up from behind the box; at the end, at its right corner. */
function voltkitAt(t: number): Placed {
  if (lifts(t))
    return {
      id: "voltkit",
      x: 717,
      y: 592,
      tall: tallAt(596),
      before: true,
      shadow: true,
    };
  const up = ease(t, AT_DOOR.together, AT_DOOR.together + 0.22);
  return {
    id: "voltkit",
    x: 631,
    y: mix(620, 541, up),
    tall: tallAt(592),
    hiddenBelow: BOX.y,
  };
}
function placedAt(t: number): Placed[] {
  if (t < AT_DOOR.together || during(t, AT_DOOR.toStep, AT_DOOR.toMossloth))
    return [];
  if (alone(t)) return [voltkitAt(t)];
  return [voltkitAt(t), mosslothAt(t), pyrandaAt(t)];
}

/** Voltkit, for joy, on the spot: 0 to 1, and how high. */
const HOP = 9;
const hopAt = (t: number) =>
  Math.abs(Math.sin((t - AT_DOOR.together) * 6.4)) * (1 - ease(t, 10.3, 11));
function voltkit(t: number, speaks: Speaks): Acting {
  if (lifts(t)) return liftsCorner(t, speaks);
  const joy = 1 - ease(t, 10.3, 11);
  const glances = during(t, AT_DOOR.toVoltkit, 14.55) ? 1 : 0;
  const points = ease(t, 15.4, 15.65);
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? "shut",
    act(s) {
      alive(s, t, 3.3, 1);
      // Fluffed up with joy: bouncing on the spot. (The arms
      // that show are reachesAt's; its own rest behind the box.)
      const hop = hopAt(t);
      s.move(0, (-HOP * hop * 85) / voltkitAt(t).tall);
      s.squash(1 + 0.05 * joy - 0.03 * hop, 1 + 0.04 * hop);
      s.p.ears.rotation = Math.sin(t * 8) * 0.06 * joy;
      s.p.tail.rotation = Math.sin(t * 7) * 0.2 * joy;
      s.p.head.y += 2.2 * glances;
      s.p.head.rotation += -0.09 * glances + 0.11 * points;
      s.spin(0.05 * points);
      s.shut(blinks(t, [11.6, 12.7, 15.4, 17]));
    },
  };
}
/** Arms round the box's corner, legs shaking, and a toss of its head. */
function liftsCorner(t: number, speaks: Speaks): Acting {
  const strains = ease(t, AT_DOOR.toLift, AT_DOOR.toLift + 0.3);
  return {
    facing: "left",
    mouth: speaks(t, "voltkit") ?? "shut",
    act(s) {
      alive(s, t, 3.3, 0.6);
      const shakes = Math.sin(t * 37) * 0.05 * strains;
      s.spin(0.1);
      s.p.legL.rotation = 0.22 + shakes;
      s.p.legR.rotation = -0.22 + shakes;
      s.p.armL.rotation = 1.25;
      s.p.armR.rotation = 1.1;
      // "Come on": twice, over its shoulder.
      const toss = bump(t, 25.4, 25.8) + bump(t, 25.95, 26.35);
      s.p.head.rotation += 0.05 + 0.2 * toss;
      s.p.tail.rotation = Math.sin(t * 8) * 0.12;
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const walks = during(t, 8.7, 10.1);
  const reads = ease(t, 10.1, 10.6) * (1 - ease(t, 12.8, 13));
  const reaches = atTheTen(t) ? ease(t, 17.85, 18.5) : 0;
  return {
    facing: "right",
    mouth: speaks(t, "pyranda") ?? "own",
    act(s) {
      alive(s, t, 3, 0.9);
      const creeps = walks ? Math.sin(t * Math.PI * 3.4) * 0.3 : 0;
      s.p.legL.rotation = creeps;
      s.p.legR.rotation = -creeps;
      s.spin(0.09 * reads + 0.1 * reaches);
      s.p.head.y += 1.6 * reads;
      // Ears back, tail stiff and shaking.
      s.p.ears.rotation = -0.2 + 0.04 * Math.sin(t * 2.2);
      s.p.tail.rotation = -0.12 + Math.sin(t * 27) * 0.025;
      // Both paws on the bag; it goes out with them at the label.
      const nudges = bump(t, 11.2, 11.7) + bump(t, 11.9, 12.4);
      s.p.armL.rotation = -0.75 - 0.35 * nudges;
      s.p.armR.rotation = -0.6;
      s.shut(blinks(t, [11, 12.6, 19.4, 24.9, 26.3]));
    },
  };
}
function mossloth(t: number, speaks: Speaks): Acting {
  const walks = during(t, 9.2, 12.6);
  // Out at the step; then, as slowly, down to the box.
  const looksOut = 1 - ease(t, 22.25, 22.65);
  return {
    facing: "left",
    mouth: speaks(t, "mossloth") ?? "own",
    act(s) {
      alive(s, t, 1.35, 1.1);
      const step = walks ? Math.sin(t * Math.PI * 1.1) * 0.22 : 0;
      s.p.legL.rotation = step;
      s.p.legR.rotation = -step;
      if (t >= AT_DOOR.toMossloth) {
        s.p.head.rotation += 0.12 * looksOut - 0.1 * (1 - looksOut);
        s.p.head.y += 1.6 * (1 - looksOut);
      }
      s.p.head.y += 0.9 * effort(speaks, t, "mossloth");
      s.shut(blinks(t, [11.2, 22.45, 25.6], 0.42));
    },
  };
}
/** Pyranda's other paw goes out to the ten, shaking, and stops short. */
function pyrandaReaches(t: number): Reach {
  const out = ease(t, 17.85, 18.6),
    shakes = Math.sin(t * 29) * 0.9 + Math.sin(t * 17) * 0.6;
  return {
    who: "pyranda",
    arm: {
      from: { x: 548, y: 578 },
      bend: { x: mix(556, 606, out), y: 598 },
      to: { x: mix(570, 645, out) + shakes, y: mix(590, 567, out) },
    },
    turn: mix(1.6, 0.75, out),
    before: true,
  };
}
/** Voltkit's arms, from its shoulders (`side` -1 is the left of the picture):
 *  `up` over its head, from where they rest on the lid's end. */
function voltkitArm(t: number, side: 1 | -1, up: number, wave = 0): Reach {
  const { y } = voltkitAt(t),
    hop = hopAt(t) * HOP;
  const to = {
    x: BOX.x + side * (mix(40, 66, up) + 7 * wave),
    y: y - hop - mix(42, 96, up),
  };
  return {
    who: "voltkit",
    arm: {
      from: { x: BOX.x + side * 14, y: y - hop - 44 },
      bend: { x: BOX.x + side * 50, y: y - hop - 38 },
      to,
    },
    turn: side * mix(0.9, 0.16, up) + 0.3 * wave,
  };
}
function reachesAt(t: number): Reach[] {
  if (atTheTen(t)) return [pyrandaReaches(t)];
  if (during(t, AT_DOOR.together, AT_DOOR.toTag)) {
    const cheers = 1 - ease(t, 10.3, 10.8);
    if (cheers < 0.02) return [];
    const pumps = 0.12 * Math.sin((t - AT_DOOR.together) * 12.8);
    return ([1, -1] as const).map((side) =>
      voltkitArm(t, side, cheers * (1 + pumps)),
    );
  }
  // Waves the tag off, then points out at the road.
  const up = ease(t, 14.65, 14.9);
  if (during(t, AT_DOOR.toVoltkit, AT_DOOR.toTen) && up > 0.02)
    return [
      voltkitArm(
        t,
        1,
        up * (1 + 0.1 * ease(t, 15.4, 15.6)),
        Math.sin((t - 14.7) * 17) * bump(t, 14.75, 15.5),
      ),
    ];
  return [];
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
  const tip = -0.055 * heave;
  return { ...BOX, hop: Math.sin(-tip) * BOX.half, tip, lid: 0 };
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
      reachesAt,
      dustAt: (t) => t - AT_DOOR.knock,
      lampAt: (t) =>
        (during(t, AT_DOOR.down[1], AT_DOOR.together) ? 0.5 : 0.92) -
        0.42 * (ease(t, ...AT_DOOR.down) * (t < AT_DOOR.down[1] ? 1 : 0)) -
        0.05 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9)),
      lightningAt,
    }),
});
