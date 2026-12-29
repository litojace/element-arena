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
import { arm, atRest, SIDE, strides, turning } from "../../engine/arm-poses";
import { HUGGED } from "../../engine/holding";
import { between } from "../../engine/skeleton";
import { onCrown } from "../../props/box-on-head";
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
import {
  lateTail,
  swung,
  tailThrough,
  type TailMove,
} from "../../engine/tail-moves";
import { tailOf } from "../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openWoods, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawStaticTrail } from "../../props/skills";
import { drawPuffs, PUFF_LASTS } from "../../props/step-dust";
import { ASKS, balancing, balancingToUs, flungToUs } from "./balancing";
import { AT_TURN, ON_THE_ROAD, ROAD } from "./on-the-road";
import { puddles, rootOver } from "./road-things";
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
const turnsBack = (t: number) => t >= ROUND.from;
const SLOWS_S = STOPS.at - ROAD.turns;
const stillRuns = (t: number) => clamp((STOPS.at - t) / SLOWS_S);
const behindAt = (t: number) => cameraX(t) - 143 + 4 * Math.sin(t * 1.3);
const runnerX = (t: number) =>
  t < ROAD.turns
    ? behindAt(t)
    : coasts(behindAt(ROAD.turns), STOPS.x, 1 - stillRuns(t), SLOWS_S);

/** How far Voltkit leans the way it goes, in radians. */
const RUNS_LEANING = 0.13;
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

function voltkitsArms(t: number, swing: number): ArmPose[] {
  if (turnsRound(t)) return balancingToUs();
  if (twists(t)) return flungToUs();
  const sits = balancing(swing, {
    wave: waves(t),
    waved: Math.sin(t * 13),
    flung: ease(t, ROAD.trip, ROAD.trip + 0.12),
    down: lands(t),
  });
  return turning(sits, ASKS, ease(t, ROAD.asksWhere, ROAD.asksWhere + 0.2));
}
/** From here on both look for the box. */
const SEEKS = 11.4;
/** Voltkit's tail streams behind him; backwards, and with Pyranda close behind
 *  him, it is up. When he trips it comes after the rest of him, down last. */
const VOLTKITS_TAIL: readonly TailMove[] = [
  { at: 0, pose: tailOf("voltkit", "streams") },
  { at: ROAD.backwards, pose: { bends: [2, 14, 34, 60, 84] }, over: 0 },
  { at: ROAD.turns, pose: { bends: [4, 26, 62, 84, 96] }, whips: 10 },
  { at: ROAD.trip, pose: { bends: [16, 40, 66, 84, 96] }, over: 0.14 },
  { at: ROAD.flies + 0.3, pose: tailOf("voltkit", "streams"), over: 0.25 },
  { at: ROAD.flies + 0.56, pose: tailOf("voltkit", "rests"), whips: 26 },
];
/** Pyranda's too; when he stops dead it goes on, up; then it is down. */
const PYRANDAS_TAIL: readonly TailMove[] = [
  { at: 0, pose: tailOf("pyranda", "streams") },
  { at: ROAD.sees, pose: tailOf("pyranda", "counters") },
  {
    at: STOPS.at - 0.1,
    pose: tailOf("pyranda", "stiff"),
    over: 0.18,
    whips: 20,
  },
  { at: SEEKS, pose: tailOf("pyranda", "low"), over: 0.8 },
];
const voltkitsTail = (t: number) =>
  swung(
    tailThrough(VOLTKITS_TAIL, t),
    t < ROAD.trip ? 9 * gliderGait(t).swing : 5 * lands(t) * Math.sin(t * 2.1),
  );
const pyrandasTail = (t: number) =>
  swung(
    tailThrough(PYRANDAS_TAIL, t),
    mix(4 * Math.sin(t * 2.3), 10 * runnerGait(t).swing, stillRuns(t)),
  );
const late = (told: typeof voltkitsTail, t: number) =>
  lateTail(told, t, ON_THE_ROAD.cuts);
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
    arms: voltkitsArms(t, swing),
    tail: late(voltkitsTail, t),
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
        arms: turning(
          atRest("mossloth", { fromUs: false }),
          strides("mossloth", 1),
          0.6 * lifted(t),
        ),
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
      x: mix(HUGGED.side.x, LOWERED.x, points(t)),
      y: mix(HUGGED.side.y, LOWERED.y, points(t)),
      squeezed: 0.05 + 0.07 * points(t),
      hugged: true,
    },
    arms: turnsBack(t) ? undefined : pyrandasArms(t),
    tail: late(pyrandasTail, t),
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
/** Pyranda's far paw goes out at what is on the ground behind that heel, under
 *  its chin; the near arm holds the bag lower. All of it leans after. */
const points = (t: number) =>
  ease(t, ROAD.sees, ROAD.sees + 0.18) *
  (1 - ease(t, ROAD.trip + 0.1, STOPS.at + 0.1));
/** The bag then, clear of that arm, and the near one round it. */
const LOWERED = { x: 5, y: 17.5 } as const,
  ROUND_LOW = { upper: -14, fore: 52 } as const;
/** Straight out, over the chestnuts. */
const POINTS = { upper: 80, fore: 96 } as const;
function pyrandasArms(t: number): ArmPose[] {
  const point = points(t),
    shakes = 5 * Math.sin(t * 24) * point,
    { upper, fore } = between(SIDE.farHolds, POINTS, point);
  return [
    arm("armL", { upper: upper + shakes, fore: fore + shakes }),
    arm("armR", between(SIDE.holds, ROUND_LOW, point)),
  ];
}

/** Up, and slowly along the sky, each a little after the other. */
const looksFor = (t: number, later: number) =>
  0.24 + 0.1 * Math.sin((t - SEEKS - later) * 3.2);
function voltkit(t: number, speaks: Speaks): Acting {
  const shot = shotAt(t);
  const says = effort(speaks, t, "voltkit"),
    { rise } = gliderGait(t);
  if (t < ROAD.trip)
    return {
      facing: turnsRound(t) ? "down" : facesLeft(t) ? "left" : "right",
      mouth:
        speaks(t, "voltkit") ??
        (t >= ROAD.looksBack ? "eek" : shot === "steps" ? "open" : "own"),
      act(s) {
        alive(s, t, 4, 0.3);
        s.spin(turnsRound(t) ? 0.03 : RUNS_LEANING);
        s.move(0, -rise);
        s.p.head.y -= says;
        // (Seen from the side, one eye shut is a wink.)
        if (shot === "both") s.shut(bump(t, 5.95, 6.45));
      },
    };
  return {
    // (It turns round while it is over its own head.)
    facing: twists(t) ? "down" : facesLeft(t) ? "left" : "right",
    mouth: speaks(t, "voltkit") ?? (t < SEEKS ? "agape" : "eek"),
    act(s) {
      // The box goes on; so would it, but for one toe.
      if (t < ROAD.flies) return;
      const down = lands(t);
      seated(s, "voltkit", down);
      alive(s, t, 3, 0.8 * down);
      // Its head goes after the box; then up and about, where it might be.
      const looks = ease(t, SEEKS, SEEKS + 0.3);
      s.p.head.rotation += 0.24 * down * (1 - looks) + looksFor(t, 0) * looks;
      s.p.head.y -= 1.2 * bump(t, ROAD.asksWhere, ROAD.asksWhere + 0.5);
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
    facing: turned ? "left" : turnsBack(t) ? "down" : "right",
    mouth:
      speaks(t, "pyranda") ??
      // (Shut again for Voltkit's words: only the one who speaks has it open.)
      (t < ROAD.sees || t >= ROAD.ow
        ? "small"
        : t < ROAD.trip
          ? "eek"
          : "agape"),
    act(s) {
      if (runs > 0) {
        onItsWay(s, gait);
        s.spin(
          0.12 * runs -
            0.1 * bump(t, STOPS.at - 0.4, STOPS.at) +
            0.12 * points(t),
        );
      } else alive(s, t, 4, 1.1);
      if (turned)
        s.p.head.rotation += mix(
          0.24 * ease(t, STOPS.at, STOPS.at + 0.4),
          looksFor(t, 0.5),
          ease(t, SEEKS + 0.2, SEEKS + 0.6),
        );
      s.p.ears.rotation = -0.14 * runs + 0.08 * gait.swing * runs;
      s.p.head.y -= 0.8 * says;
      s.shut(blinks(t, [6.1, 11.3]));
    },
  };
}
/** How far Mossloth's foot is up: one step, and it takes its time. */
const lifted = (t: number) =>
  ease(t, ROAD.lifts, 1.05) * (1 - ease(t, 1.2, ROAD.steps - 0.2));
function mossloth(t: number): Acting {
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      alive(s, t, 1.3, 1.1);
      const lifts = lifted(t);
      s.move(0, -mosslothGait(t).rise);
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
      tall = tallAt(y),
      { rise, swing } = gliderGait(t),
      side = facesLeft(t)
        ? mix(-1, 1, clamp((t - ROAD.turns) / (ROAD.turned - ROAD.turns)))
        : 1;
    return {
      ...still,
      ...onCrown(
        { x, y: y - (rise * tall) / RIG_TALL, tall },
        side * RUNS_LEANING,
      ),
      depth: y + 1,
      tip: side * (0.1 + 0.05 * swing),
      // (It hops a little as each foot takes the weight.)
      hop: 1.1 * Math.max(0, -rise / BOUNDS.rises),
    };
  }
  // Up, over, and back where they came from.
  const k = t - ROAD.trip;
  if (k > 1.3) return undefined;
  const leaves = onCrown({ x: CAUGHT_X, y: ROAD_Y, tall: TALL }, RUNS_LEANING);
  return {
    ...still,
    x: leaves.x - 250 * k,
    y: leaves.y - 330 * k + 95 * k * k,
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
        puddles(c, 1),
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
