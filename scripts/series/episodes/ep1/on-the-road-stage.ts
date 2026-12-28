/** On the road: who steps, who glides, who runs, and who trips. */
import {
  alive,
  blinks,
  effort,
  onItsWay,
  seated,
  type Speaks,
} from "../../engine/acting";
import type { ArmPose } from "../../engine/arms";
import { cameraAt } from "../../engine/camera";
import {
  gaitAt,
  pushesOf,
  runOver,
  stepsOver,
  type Gait,
  type Way,
} from "../../engine/gait";
import {
  hangingLegs,
  legsBetween,
  sittingLegs,
  tuckedLegs,
  type LegPose,
} from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL, type BoxPose } from "../../engine/studio";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openWoods, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawStaticTrail } from "../../props/skills";
import { drawPuffs, PUFF_LASTS } from "../../props/step-dust";
import { balancing, balancingToUs } from "./balancing";
import { AT_TURN, ON_THE_ROAD, ROAD } from "./on-the-road";
import { rootOver } from "./road-things";
import { MOSSLOTH_AT, ROAD_Y, ROOT_X } from "./the-road";

type Shot = "steps" | "glides" | "both";
const shotAt = (t: number): Shot =>
  t < ROAD.glides ? "steps" : t < ROAD.backwards ? "glides" : "both";
const TALL = tallAt(ROAD_Y);
const cameraX = (t: number) => cameraAt(t, ON_THE_ROAD.camera).x;

/** Past Mossloth it goes by on the near side of the road. */
const NEAR_SIDE = ROAD_Y + 26;
/** Where Voltkit's feet are when a toe goes in under the root. */
const CAUGHT_X = ROOT_X - 20;
/** Where Voltkit's feet are while it glides, in the shot that shows it. */
function gliderAt(t: number, shot = shotAt(t)) {
  if (shot === "steps")
    return {
      x: MOSSLOTH_AT.then - 330 + 1000 * (t - ROAD.whoosh + 0.05),
      y: NEAR_SIDE,
    };
  if (shot === "glides")
    return { x: cameraX(t) - 24 + 18 * Math.sin(t * 1.1), y: ROAD_Y };
  if (t < ROAD.turns) return { x: besideAt(t), y: ROAD_Y };
  // The toe meets the root on the beat.
  const from = besideAt(ROAD.turns);
  return {
    x: coasts(from, CAUGHT_X, clamp((t - ROAD.turns) / TO_ROOT_S), TO_ROOT_S),
    y: ROAD_Y,
  };
}
/** Backwards, a little ahead of the camera. */
const besideAt = (t: number) => cameraX(t) + 58 + 5 * Math.sin(t * 1.6);
const TO_ROOT_S = ROAD.trip - ROAD.turns;
/** On from the speed the two of them go at, over `seconds`, to that spot. */
function coasts(from: number, to: number, k: number, seconds: number) {
  const slows = (ROAD.speed * seconds) / (to - from) - 1;
  return mix(from, to, k * (1 + slows * (1 - k)));
}
/** Where it sits down after its somersault. */
const SEAT_X = ROOT_X + 118;
const TUMBLES_S = 0.66;
const tumble = (t: number) => clamp((t - ROAD.flies) / TUMBLES_S);
/** How far down on its seat it is. */
const lands = (t: number) => ease(t, ROAD.flies + 0.52, ROAD.flies + 0.72);
/** Which way Voltkit faces: back at the others while it runs backwards, and
 *  the way it came once it has turned over. */
const facesLeft = (t: number) =>
  t < ROAD.trip
    ? shotAt(t) === "both" && t < ROAD.turned
    : tumble(t) >= TWISTS.to;
/** On its way round it is toward us. */
const turnsRound = (t: number) => t >= ROAD.turns && t < ROAD.turned;
/** On its head it twists round: from here to there it is toward us. */
const TWISTS = { from: 0.38, to: 0.56 } as const;
const twists = (t: number) =>
  t >= ROAD.trip && tumble(t) >= TWISTS.from && !facesLeft(t);
/** Those legs under a body that is so high up. */
const raised = (legs: readonly LegPose[], up: number) =>
  legs.map((leg) => ({
    ...leg,
    hip: { ...leg.hip, y: leg.hip.y - up },
    foot: { ...leg.foot, y: leg.foot.y - up },
  }));
/** Caught by the toe, it goes on without its foot: so far over, radians. */
const TIPS = 0.5;
const tips = (t: number) =>
  TIPS * clamp((t - ROAD.trip) / (ROAD.flies - ROAD.trip)) ** 1.6;
/** Turned about its foot, not its middle: where that puts it. */
const aboutItsFoot = (x: number, y: number, tall: number, turn: number) => ({
  x: x + (Math.sin(turn) * tall) / 2,
  y: y + ((1 - Math.cos(turn)) * tall) / 2,
  turn,
});
/** Pyranda, on its last steps before the two of them stop dead. */
const STOPS = { at: ROAD.trip + 0.5, x: ROOT_X - 178 } as const;
/** It turns round to the box over it by way of us. */
const ROUND = { from: STOPS.at + 0.08, to: STOPS.at + 0.2 } as const;
const SLOWS_S = STOPS.at - ROAD.turns;
const stillRuns = (t: number) => clamp((STOPS.at - t) / SLOWS_S);
const behindAt = (t: number) => cameraX(t) - 143 + 4 * Math.sin(t * 1.3);
const runnerX = (t: number) =>
  t < ROAD.turns
    ? behindAt(t)
    : coasts(behindAt(ROAD.turns), STOPS.x, 1 - stillRuns(t), SLOWS_S);

const SIZE = TALL / RIG_TALL;
/** Voltkit on its static: long bounds, off one foot and on to the other, and
 *  how far such a foot is down, in rig units. */
const BOUNDS = { size: SIZE, step: 27, reach: 8.6, rises: 3.2 } as const;
/** Past Mossloth it hardly touches the road. */
const PAST = runOver({
  ...{ from: MOSSLOTH_AT.then - 700, to: MOSSLOTH_AT.then + 900 },
  ...{ ...BOUNDS, size: tallAt(NEAR_SIDE) / RIG_TALL, step: 110 },
});
const ALONG = runOver({ from: 1000, to: 2000, ...BOUNDS });
/** Backwards; and from its last push that way it goes round in the air, comes
 *  down on one foot, and puts the other under the root. */
const TURNS_X = besideAt(ROAD.turns),
  REACH = BOUNDS.reach * SIZE;
const BACKWARDS = runOver({
  ...{ ...BOUNDS, from: AT_TURN - 600, backwards: true },
  to: TURNS_X - (2 * BOUNDS.reach + BOUNDS.step) * SIZE,
});
const TO_THE_ROOT: Way = {
  ...{ goes: 1, reach: REACH, rises: 5, lifts: 3 },
  prints: [
    { at: TURNS_X - REACH - 40, far: true },
    { at: TURNS_X - REACH, far: false },
    { at: CAUGHT_X - REACH, far: false },
    { at: CAUGHT_X + REACH, far: true },
  ],
};
/** The way Voltkit is on. */
function wayAt(t: number, shot = shotAt(t)): Way {
  if (shot === "steps") return PAST;
  if (shot === "glides") return ALONG;
  return t < ROAD.turns ? BACKWARDS : TO_THE_ROOT;
}
const gliderGait = (t: number): Gait => {
  const { x, y } = gliderAt(t);
  return gaitAt(
    wayAt(t),
    { x, y, size: tallAt(y) / RIG_TALL },
    t < ROAD.trip && facesLeft(t) ? "left" : "right",
  );
};
/** Pyranda after it: short legs, quick steps, shorter and shorter at the end. */
const AFTER_IT = runOver({
  ...{ from: AT_TURN - 800, to: STOPS.x, stops: true },
  ...{ size: SIZE, step: 18, reach: 6.5 },
});
const runnerGait = (t: number) =>
  gaitAt(AFTER_IT, { x: runnerX(t), y: ROAD_Y - 1, size: SIZE }, "right");
/** Mossloth's one step takes it on by just that. */
const ONE_STEP = stepsOver({
  ...{ from: MOSSLOTH_AT.first, to: MOSSLOTH_AT.then },
  ...{ size: SIZE, lifts: 4 },
});
const mosslothX = (t: number) =>
  mix(MOSSLOTH_AT.first, MOSSLOTH_AT.then, ease(t, ROAD.lifts, ROAD.steps));
const mosslothGait = (t: number) =>
  gaitAt(ONE_STEP, { x: mosslothX(t), y: ROAD_Y, size: SIZE }, "right");

function placedAt(t: number): Placed[] {
  const shot = shotAt(t);
  const glider = gliderAt(t),
    { legs, rise, swing } = gliderGait(t);
  const voltkit: Placed = {
    id: "voltkit",
    ...glider,
    tall: tallAt(glider.y),
    shadow: true,
    // (It turns round in the air.)
    legs: turnsRound(t) ? raised(hangingLegs(0, 1), rise) : legs,
    rise,
    arms: turnsRound(t)
      ? balancingToUs()
      : balancing(swing, facesLeft(t) ? -1 : 1, {
          wave: waves(t),
          waved: Math.sin(t * 13),
          down: lands(t),
        }),
  };
  if (shot === "steps")
    return [
      {
        id: "mossloth",
        x: mosslothX(t),
        y: ROAD_Y,
        tall: TALL,
        shadow: true,
        legs: mosslothGait(t).legs,
      },
      ...(t > ROAD.whoosh - 0.3 ? [voltkit] : []),
    ];
  if (shot === "glides") return [voltkit];
  const runs = runnerGait(t);
  const pyranda: Placed = {
    id: "pyranda",
    x: runnerX(t),
    y: ROAD_Y - 1,
    tall: TALL,
    shadow: true,
    holds: {
      // Under the near arm: the other is free to point.
      what: "chestnuts",
      x: 6 - points(t),
      y: 8 + 1.6 * points(t),
      turn: 0.06 - 0.1 * points(t),
      squeezed: 0.05 + 0.07 * points(t),
      hugged: true,
    },
    arms: pointingArm(t),
    // (Once it has stopped, the rig's own two stand.)
    ...(stillRuns(t) > 0 && { legs: runs.legs, rise: runs.rise }),
  };
  if (t < ROAD.trip) return [pyranda, voltkit];
  // By the toe; then off its feet, over, and down on its seat.
  const falls = tumble(t),
    leaves = aboutItsFoot(CAUGHT_X, ROAD_Y, TALL, tips(t));
  return [
    pyranda,
    {
      ...voltkit,
      x: mix(leaves.x, SEAT_X, ease(falls, 0, 1)),
      y: mix(leaves.y, ROAD_Y, falls) - 62 * Math.sin(Math.PI * falls),
      turn: mix(leaves.turn, Math.PI * 2, ease(falls, 0, 1)),
      shadow: falls === 0 || falls === 1,
      legs:
        falls === 0
          ? legs
          : twists(t)
            ? hangingLegs(0, 1)
            : legsBetween(
                tuckedLegs(facesLeft(t) ? "left" : "right"),
                sittingLegs("left", 1),
                lands(t),
              ),
      depth: ROAD_Y,
    },
  ];
}

/** It shows off: a wave, and one eye shut. */
const WAVE = { from: 5.45, to: 7 } as const;
const waves = (t: number) =>
  ease(t, WAVE.from, WAVE.from + 0.2) * (1 - ease(t, WAVE.to - 0.2, WAVE.to));
/** Pyranda's free paw goes out at what is on the ground behind that heel,
 *  under its chin; the other holds the bag lower. All of it leans after. */
const points = (t: number) =>
  ease(t, ROAD.sees, ROAD.sees + 0.18) *
  (1 - ease(t, ROAD.trip + 0.1, STOPS.at + 0.1));
function pointingArm(t: number): ArmPose[] {
  const point = points(t);
  if (point < 0.02) return [];
  return [
    {
      arm: "armL",
      paw: { turn: mix(0.6, 1.5, point) + 0.1 * Math.sin(t * 24) * point },
      elbow: 1,
    },
  ];
}

function voltkit(t: number, speaks: Speaks): Acting {
  const shot = shotAt(t);
  const says = effort(speaks, t, "voltkit"),
    { rise, swing } = gliderGait(t);
  if (t < ROAD.trip)
    return {
      facing: turnsRound(t) ? "down" : facesLeft(t) ? "left" : "right",
      mouth:
        speaks(t, "voltkit") ??
        (t >= ROAD.looksBack ? "eek" : shot === "steps" ? "open" : "own"),
      act(s) {
        alive(s, t, 4, 0.3);
        s.spin(turnsRound(t) ? 0.03 : 0.13);
        s.p.tail.rotation = 0.25 + swing * 0.12;
        s.move(0, -rise);
        s.p.head.y -= says;
        // (Seen from the side, one eye shut is a wink.)
        if (shot === "both") s.shut(bump(t, 5.95, 6.45));
      },
    };
  return {
    // (It turns round while it is over its own head.)
    facing: twists(t) ? "down" : facesLeft(t) ? "left" : "right",
    mouth: "agape",
    act(s) {
      // The box goes on; so would it, but for one toe.
      if (t < ROAD.flies) return;
      const down = lands(t);
      seated(s, "voltkit", down);
      alive(s, t, 3, 0.8 * down);
      // Its head goes after the box.
      s.p.head.rotation += 0.24 * down;
      s.p.ears.rotation -= 0.1 * down;
      s.shut(blinks(t, [11.1]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const runs = stillRuns(t),
    gait = runnerGait(t);
  const turned = t >= ROUND.to;
  const says = effort(speaks, t, "pyranda");
  return {
    // Stops dead, and round after what flies back over it.
    facing: turned ? "left" : t >= ROUND.from ? "down" : "right",
    mouth:
      speaks(t, "pyranda") ??
      (t >= ROAD.trip ? "agape" : t >= ROAD.sees ? "eek" : "small"),
    act(s) {
      if (runs > 0) {
        onItsWay(s, gait, 0.12 + 0.66 * runs);
        s.spin(
          0.12 * runs -
            0.1 * bump(t, STOPS.at - 0.4, STOPS.at) +
            0.12 * points(t),
        );
      } else alive(s, t, 4, 1.1);
      if (turned) s.p.head.rotation += 0.24 * ease(t, STOPS.at, STOPS.at + 0.4);
      // Hugs the bag as it goes.
      s.p.armR.rotation = turned ? 0.6 : -0.7 + 0.75 * points(t);
      s.p.armL.rotation = turned ? 0.7 : -0.6;
      s.p.ears.rotation = -0.14 * runs + 0.08 * gait.swing * runs;
      s.p.tail.rotation = 0.16 + 0.16 * gait.swing * runs;
      s.p.head.y -= 0.8 * says;
      s.shut(blinks(t, [6.1, 11.3]));
    },
  };
}
function mossloth(t: number): Acting {
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      alive(s, t, 1.3, 1.1);
      // One step. It takes its time.
      const lifts =
        ease(t, ROAD.lifts, 1.05) * (1 - ease(t, 1.2, ROAD.steps - 0.2));
      s.move(0, -mosslothGait(t).rise);
      s.p.armL.rotation += 0.24 * lifts;
      s.p.armR.rotation -= 0.24 * lifts;
      s.spin(0.05 * lifts);
      // What goes by takes the leaf on its head along a little.
      const blown = bump(t, ROAD.whoosh + 0.02, ROAD.whoosh + 0.65);
      s.p.flame.rotation = 0.35 * blown;
      s.spin(0.03 * blown);
      s.shut(blinks(t, [2.3], 0.42));
    },
  };
}

/** On a head, and then not. */
function boxAt(
  t: number,
): (BoxPose & { x: number; y: number; depth?: number }) | undefined {
  const still = { hop: 0, tip: 0, lid: 0 };
  const shot = shotAt(t);
  if (shot === "steps" && t < ROAD.whoosh - 0.3) return undefined;
  if (t < ROAD.trip) {
    const { x, y } = gliderAt(t),
      { rise, swing } = gliderGait(t),
      side = facesLeft(t)
        ? mix(-1, 1, clamp((t - ROAD.turns) / (ROAD.turned - ROAD.turns)))
        : 1;
    return {
      ...still,
      x: x + side * TALL * 0.12,
      y: y - tallAt(y) * 0.86 - (rise * tallAt(y)) / RIG_TALL,
      depth: y + 1,
      tip: side * (0.1 + 0.05 * swing),
      // (It hops a little as each foot takes the weight.)
      lid: 1.1 * Math.max(0, -rise / BOUNDS.rises),
    };
  }
  // Up, over, and back where they came from.
  const k = t - ROAD.trip;
  if (k > 1.3) return undefined;
  return {
    ...still,
    x: CAUGHT_X + 27 - 250 * k,
    y: ROAD_Y - TALL * 0.86 - 330 * k + 95 * k * k,
    depth: 2000,
    turn: -0.1 - 4.6 * k,
  };
}

export const onTheRoadFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const { c } = studio;
    const root = await rootOver(c);
    const things = (t: number): Thing[] => {
      const shot = shotAt(t);
      return [
        ...(shot === "both" ? root : []),
        {
          y: 0,
          draw: () =>
            drawStaticTrail(c, t, (at) =>
              at < ROAD.whoosh - 0.3 || at > ROAD.trip || shotAt(at) !== shot
                ? undefined
                : { ...gliderAt(at, shot), from: gliderGait(at).behind },
            ),
        },
        ...(shot === "both"
          ? [
              {
                y: ROAD_Y - 2,
                draw: () =>
                  drawPuffs(
                    c,
                    pushesOf(AFTER_IT, t, PUFF_LASTS, (at) =>
                      at > ROAD.backwards ? runnerX(at) : undefined,
                    ).map((it) => ({ ...it, y: ROAD_Y })),
                  ),
              },
            ]
          : []),
      ];
    };
    return openWoods(studio, script, {
      boxNumber: () => 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      things,
      lightAt: () => ({ night: [1, 0.975, 0.92], lights: [] }),
    });
  },
});
