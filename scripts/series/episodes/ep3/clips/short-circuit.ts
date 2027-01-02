/** Shots 30 to 34: hot coals, the live rail, a hat, one bolt. (Shots 35 and
 *  36: lights-out.ts.) */
import { FRAME } from "../../../engine/camera";
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { facingRight } from "../../ep2/cast/strides";
import type { Actor } from "../cast/roof-actors";
import { hotCoals, type Coal } from "../props/hot-coals";
import { sheetInAir } from "../props/ghost-sheet";
import {
  COALS,
  leftByTheDoor,
  mugAt,
  MUG_LIES,
} from "../props/left-by-the-door";
import { HUGGED } from "../shots/flies-backward";
import { wireOn } from "../shots/runs-for-it";
import { hatOn, hatOnItsWay, type Hat } from "../props/hat-on";
import { lanceArc } from "../props/lance-arc";
import { liveWire, wireLight } from "../props/live-wire";
import { furBall, furSnaps } from "../props/puffball";
import { railHum } from "../props/rail-hum";
import { RAIL_TALL } from "../roof/things";
import { NEON_NIGHT } from "../roof/night";
import {
  BOLT_ENDS,
  COALS_GLOW,
  PYRANDA_STOPS,
  RAIL_LIGHT,
  SHORT_CIRCUIT,
  TIED,
  withWire,
} from "../shots/short-circuit";
import { RUNS, strideAt } from "../plan/gallop-lands";
import { HOT_HOPS, RUNS_OFF } from "../plan/moments";
import { shotOf, type Clip } from "./clip";
import { gallop } from "./gallop";
import { lineIn, saying } from "./lines";

const BEST_NIGHT_EVER = lineIn(30, "ep3-15-coilemur");
/** From foot to foot, so many hops a second; it is off the ground between. */
const HOPS = { ...HOT_HOPS, high: 0.17, aside: 0.045 } as const;
/** Pyranda comes running from the front left, past the two, and strews its
 *  coals out of the run. */
const RUNS_IN = { until: 0.35, from: { x: 4.9, y: 0.5 } } as const,
  FALLS_FOR = 0.14;
function comesRunning({ at }: Actor, t: number): Partial<Actor> {
  if (t >= RUNS_IN.until) return {};
  const k = t / RUNS_IN.until,
    { legs, up } = gallop(2.8 * t);
  return {
    ...{ facing: "right", legs: facingRight(legs), tail: TAILS.streams },
    at: {
      x: mix(RUNS_IN.from.x, at.x, k),
      y: mix(RUNS_IN.from.y, at.y, k),
      up,
    },
  };
}
/** Where it is then: past the picture's right edge, on its way to the stairs. */
const RUNS_OFF_TO = { x: 10.4, y: 0.1 } as const;
function runsOff({ at }: Actor, t: number): Partial<Actor> {
  if (t < RUNS_OFF.from) return {};
  const k = (t - RUNS_OFF.from) / (RUNS_OFF.until - RUNS_OFF.from),
    { legs, up } = gallop(strideAt(RUNS.offTheCoals, t - RUNS_OFF.from));
  return {
    ...{ facing: "right", legs: facingRight(legs), tail: TAILS.streams },
    at: {
      x: mix(at.x, RUNS_OFF_TO.x, k ** 1.3),
      y: mix(at.y, RUNS_OFF_TO.y, k),
      up,
    },
  };
}
/** Each one falls as Pyranda goes by over it. */
const strewn = (t: number): Coal[] =>
  COALS.flatMap((it) => {
    const { from, until } = RUNS_IN,
      passed = (until * (it.x - from.x)) / (PYRANDA_STOPS - from.x),
      left = 1 - clamp((t - passed) / FALLS_FOR);
    return left === 1 ? [] : [{ ...it, up: 0.3 * left }];
  });
/** The sheet flies up, the mug comes down, and Voltkit is off to the left with
 *  the box that stood at its side. */
const GETS_AWAY = 5.84,
  OFF = { far: 1.75, seconds: 0.36 } as const;
function getsAway(ghost: Actor, t: number): Actor {
  const k = Math.max(0, t - GETS_AWAY) / OFF.seconds,
    far = OFF.far * k ** 1.4,
    { legs, up } = gallop(2.6 * (t - GETS_AWAY));
  return {
    ...{ id: "voltkit", facing: "left", layer: 3, legs, box: HUGGED },
    at: { ...ghost.at, x: ghost.at.x - far, up },
    ...{ mood: "determined", mouth: "shout", tail: TAILS.streams },
    arms: [
      arm("armL", SIDE.farHolds),
      { ...arm("armR", SIDE.points), layer: "over" },
    ],
    act: (s) => leansBack(s, -9),
  };
}
const HOT_FEET: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 30),
  seconds: 6.2,
  faces: { voltkit: [{ from: 0, mood: "determined" }] },
  moves(t, { who: [coilemur, ghost, pyranda], box }, { mug }) {
    const hop = Math.max(0, t - HOPS.from) * HOPS.pace,
      up = HOPS.high * Math.abs(Math.sin(Math.PI * hop)),
      side = Math.cos(Math.PI * hop),
      x = coilemur.at.x + HOPS.aside * side,
      wire = [
        { ...TIED[0], x: TIED[0].x + HOPS.aside * side, up: TIED[0].up + up },
        TIED[1],
      ] as const,
      stamps = bump(t, 0.4, 0.7) + bump(t, 2.9, 3.25),
      away = getsAway(ghost, t),
      free = t >= GETS_AWAY,
      flown = clamp((t - GETS_AWAY) / OFF.seconds);
    return {
      things: [
        hotCoals(strewn(t)),
        ...(free
          ? [
              ...wireOn(away, 1.6, 0.02).things,
              sheetInAir({
                ...{ ...ghost.at, x: ghost.at.x + 0.3 * flown },
                ...{ up: 1.3 * flown ** 0.8, turn: 16 * flown },
              }),
              mugAt(mug, {
                ...MUG_LIES,
                up: 0.4 * (1 - clamp((t - GETS_AWAY) / 0.16) ** 2),
              }),
            ]
          : [liveWire(wire[0], wire[1], 2, t)]),
      ],
      box: free ? undefined : box,
      who: [
        {
          ...{ ...coilemur, says: undefined },
          at: { ...coilemur.at, x, up },
          tilt: 6 * side,
          mouth: saying(BEST_NIGHT_EVER, t, "open" as const, "happy"),
          legs: up > 0.015 ? hangingLegs(1.6 * side, 6) : undefined,
          act(s) {
            const lands = 1 - up / HOPS.high;
            s.squash(1 + 0.04 * lands, 1 - 0.055 * lands);
            tilts(s, 4 * Math.sin(t * 3));
          },
        },
        free
          ? away
          : {
              ...ghost,
              // Tied to that, it is pulled along a little with every hop.
              tilt: 3 * Math.sin(Math.PI * hop - 0.6),
              act: (s) => alive(s, t, 2, 0.8),
            },
        {
          ...pyranda,
          ...comesRunning(pyranda, t),
          ...runsOff(pyranda, t),
          act(s) {
            alive(s, t, 5, 0.9);
            leansBack(s, -6 * stamps);
            s.move(0, -2.5 * stamps);
            s.shut(blinks(t, [1.6, 4.4]));
          },
        },
      ],
      lights: [COALS_GLOW, wireLight(...wire)],
    };
  },
};

/** It hums louder under a stop, until the cut: how loud when all is well. */
const HUM = { from: 0.12, swells: [0.42, 1.3], stays: 0.55 } as const;
const LOOKS_DOWN = 0.88;
/** Along the rail, a skid, and a look at what hums under its feet. */
const SKIDS = [0.5, 0.9] as const,
  /** (It stands where shot 32 finds it.) */
  RAIL_RUN = { from: 0.75, skids: -0.66, stands: -0.95 } as const;
const ON_THE_RAIL: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 31),
  seconds: 1.3,
  faces: {
    voltkit: [
      { from: 0, mood: "determined" },
      { from: 0, mood: "surprised", gaze: "down-left" },
    ],
  },
  moves(t, { who: [voltkit] }) {
    const runs = t < SKIDS[0],
      { legs, arms, up } = gallop(strideAt(RUNS.rail, t)),
      skid = ease(t, ...SKIDS),
      looks = ease(t, LOOKS_DOWN - 0.06, LOOKS_DOWN + 0.14),
      hums = mix(HUM.from, 1, ease(t, ...HUM.swells));
    const at = {
        ...voltkit.at,
        x: runs
          ? mix(RAIL_RUN.from, RAIL_RUN.skids, t / SKIDS[0])
          : mix(RAIL_RUN.skids, RAIL_RUN.stands, skid),
        up: voltkit.at.up + (runs ? up : 0),
      },
      wire = withWire(at, [
        { ...RAIL_LIGHT, power: RAIL_LIGHT.power * (1 + 1.4 * hums) },
      ]);
    return {
      things: [railHum(hums), ...wire.things],
      lights: wire.lights,
      state: {
        night: { ...NEON_NIGHT, rail: 0.35 + 0.65 * ease(t, 0.1, 0.8) },
      },
      who: [
        {
          ...voltkit,
          at,
          ...(runs
            ? {
                legs,
                arms,
                tail: TAILS.streams,
                mood: "determined" as const,
                mouth: "shout" as const,
              }
            : t >= LOOKS_DOWN
              ? { gaze: "down-left" as const }
              : {}),
          act(s) {
            leansBack(s, runs ? -9 : 9 - 14 * looks);
            bows(s, 24 * looks);
          },
        },
      ],
    };
  },
};

/** One swell of light, no flicker; the ball of fur is there under it. */
const ZAP = [0.1, 0.42] as const;
const ZAPPED: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 32),
  seconds: 1.1,
  moves(t, { who: [puffball], box }) {
    const full = ease(t, ...ZAP),
      up = puffball.at.up * bump(t, ZAP[0], 1.3),
      flies = ease(t, 0.2, 1.05),
      swell = bump(t, ZAP[0], 0.9),
      // The wire goes tight, and takes it with it.
      pulled = ease(t, 0.92, 1.12),
      at = {
        ...puffball.at,
        x: puffball.at.x + 0.25 * pulled,
        up: RAIL_TALL + up + 0.05 * pulled,
      },
      wire = withWire(at, [
        { ...RAIL_LIGHT, power: 0.9 + 1.1 * swell, reach: 1.8 },
      ]);
    return {
      things: [
        railHum(mix(1, HUM.stays, ease(t, ZAP[1], 1.1))),
        ...wire.things,
      ],
      who: [
        {
          ...puffball,
          at,
          legs: hangingLegs(0.6 * Math.sin(t * 12), 5),
          behind: [furBall(0.2 + t * 0.5, full)],
          before: full > 0.5 ? [furSnaps(0.2 + t)] : [],
          arms: turning(both(FRONT.hangs), both(FRONT.startled), full),
        },
      ],
      box: box && {
        ...box,
        x: mix(puffball.at.x, 1.55, flies),
        y: mix(puffball.at.y, box.y, flies),
        up: mix(1.03, 0.4, flies) + 0.45 * Math.sin(Math.PI * flies * 0.8),
        tilt: 46 * flies,
        seen: { view: { turn: -16, tilt: -30 * flies, above: 2 } },
        layer: 4,
      },
      lights: wire.lights,
    };
  },
};

const BOX_CLUNKS = 0.24,
  BALL_COMES = [0.34, 0.66] as const,
  HAT_ON = [0.84, 1.12] as const;
/** The hat on its way, `left` of that still to go: tossed from Coilemur's paw,
 *  over the box, in rig units about where it sits. */
const tossed = (hat: Hat, left: number) =>
  left > 0
    ? hatOnItsWay(hat, {
        right: 72 * left,
        over: 6 * left + 26 * Math.sin(Math.PI * left),
        turn: 150 * left,
      })
    : hatOn(hat);
const YOU_CAME_BACK = lineIn(33, "ep3-14-coilemur");
const A_HAT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 33),
  seconds: 2.8,
  moves(t, { who: [coilemur, puffball], box }, { hat }) {
    const comes = 1 - ease(t, 0, BOX_CLUNKS),
      ball = 1 - ease(t, ...BALL_COMES),
      sways = swings(t, BALL_COMES[1], 13, 4),
      down = 1 - ease(t, ...HAT_ON),
      snaps = bump(t, HAT_ON[1] - 0.04, HAT_ON[1] + 0.2);
    return {
      who: [
        {
          ...coilemur,
          mouth: saying(YOU_CAME_BACK, t, "shut" as const),
          arms: turning(both(FRONT.hangs), both(FRONT.up), ease(t, 0.6, 0.85)),
          act(s) {
            alive(s, t, 2.1, 0.8);
            s.move(-3 * bump(t, 0.8, 1.25), 0);
            tilts(s, -6 * bump(t, 0.8, 1.3));
            s.shut(blinks(t, [0.5]));
          },
        },
        ...(ball < 1
          ? [
              {
                ...puffball,
                at: {
                  ...puffball.at,
                  x: puffball.at.x - 1.5 * ball + 0.03 * sways,
                  up: puffball.at.up + 0.25 * ball,
                },
                tilt: 14 * ball + 6 * sways,
                behind: [furBall(0.2 + t * 0.4)],
                before: [
                  furSnaps(0.2 + t),
                  ...(t > HAT_ON[0] ? [tossed(hat, down)] : []),
                ],
                act(s) {
                  tilts(s, -4);
                  s.squash(1 + 0.03 * snaps, 1 - 0.05 * snaps);
                },
              } satisfies Actor,
            ]
          : []),
      ],
      box: box && {
        ...box,
        x: box.x - 0.75 * comes,
        up: box.up + 0.5 * comes,
        tilt: 8 - 40 * comes + 5 * swings(t, BOX_CLUNKS, 15, 5),
      },
    };
  },
};

/** The bolt grows and fades; the white light swells over it, once. */
const BOLT = { comes: [0.4, 0.55], goes: [0.95, 1.2] } as const,
  WHITE = { swells: [0.5, 0.95], fades: [0.95, 1.45], most: 0.72 } as const;
const ONE_BOLT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 34),
  seconds: 1.5,
  moves(t, { who: [coilemur, puffball], lights = [] }, { mug }) {
    const strong = ease(t, ...BOLT.comes) * (1 - ease(t, ...BOLT.goes)),
      white =
        WHITE.most * ease(t, ...WHITE.swells) * (1 - ease(t, ...WHITE.fades)),
      aims = ease(t, 0.05, 0.35);
    return {
      state: { night: { ...NEON_NIGHT, cat: 1 + 0.6 * strong } },
      things: [
        ...leftByTheDoor(mug),
        ...(strong > 0.02 ? [lanceArc(...BOLT_ENDS, 0.7, strong)] : []),
      ],
      lights: lights.map((it) => ({ ...it, power: it.power * strong })),
      before(c) {
        c.fillStyle = `rgba(238, 249, 255, ${white})`;
        c.fillRect(0, 0, FRAME.width, FRAME.height);
      },
      who: [
        {
          ...coilemur,
          mouth: t < BOLT.comes[0] ? "small" : coilemur.mouth,
          arms: turning(
            both(FRONT.hangs),
            both(FRONT.startled),
            ease(t, BOLT.comes[0], BOLT.comes[1] + 0.05),
          ),
          act: (s) => alive(s, t, 2.1, 0.8),
        },
        {
          ...puffball,
          behind: [furBall(0.2 + t * 0.4)],
          // Down on its feet again, from where the tail had it.
          at: { ...puffball.at, up: 0.16 * (1 - ease(t, 0, 0.2)) },
          arms: turning(
            both(FRONT.hangs),
            [arm("armL", FRONT.hip), arm("armR", FRONT.out)],
            aims,
          ),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, 5 * aims - 6 * bump(t, 0.4, 0.75));
          },
        },
      ],
    };
  },
};

export const SHORT_CIRCUIT_CLIPS: readonly Clip[] = [
  HOT_FEET,
  ON_THE_RAIL,
  ZAPPED,
  A_HAT,
  ONE_BOLT,
];
