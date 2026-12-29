/** Shots 30 to 34: hot coals, the live rail, a hat, one bolt. (Shots 35 and
 *  36: lights-out.ts.) */
import { FRAME } from "../../../engine/camera";
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { hotCoals } from "../props/hot-coals";
import { hatOn } from "../props/hat-on";
import { lanceArc } from "../props/lance-arc";
import { liveWire, wireLight } from "../props/live-wire";
import { furBall, furSnaps } from "../props/puffball";
import { railHum } from "../props/rail-hum";
import { RAIL_TALL } from "../roof/things";
import { NEON_NIGHT } from "../roof/night";
import {
  BOLT_ENDS,
  COALS,
  COALS_GLOW,
  RAIL_LIGHT,
  SHORT_CIRCUIT,
  TIED,
} from "../shots/short-circuit";
import { shotOf, type Clip } from "./clip";
import { gallop } from "./gallop";
import { lineIn, saying } from "./lines";

const BEST_NIGHT_EVER = lineIn(30, "ep3-15-coilemur");
/** From foot to foot, so many hops a second; it is off the ground between. */
const HOPS = { pace: 1.7, high: 0.17, aside: 0.045 } as const;
const HOT_FEET: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 30),
  seconds: 6.4,
  moves(t, { who: [coilemur, ghost, pyranda] }) {
    const hop = t * HOPS.pace,
      up = HOPS.high * Math.abs(Math.sin(Math.PI * hop)),
      side = Math.cos(Math.PI * hop),
      x = coilemur.at.x + HOPS.aside * side,
      wire = [
        { ...TIED[0], x: TIED[0].x + HOPS.aside * side, up: TIED[0].up + up },
        TIED[1],
      ] as const,
      stamps = bump(t, 0.1, 0.45) + bump(t, 2.9, 3.25);
    return {
      things: [hotCoals(COALS), liveWire(wire[0], wire[1], 2, t)],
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
        {
          ...ghost,
          // Tied to that, it is pulled along a little with every hop.
          tilt: 3 * Math.sin(Math.PI * hop - 0.6),
          act: (s) => alive(s, t, 2, 0.8),
        },
        {
          ...pyranda,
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
const LOOKS_DOWN = 0.82;
/** Along the rail, a skid, and a look at what hums under its feet. */
const SKIDS = [0.42, 0.86] as const,
  /** (It stands where shot 32 finds it.) */
  RUNS = { from: -0.12, skids: -0.68, stands: -0.95 } as const;
const ON_THE_RAIL: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 31),
  seconds: 1.3,
  faces: {
    voltkit: [
      { from: 0, mood: "determined" },
      { from: 0, mood: "surprised", gaze: "down-left", plain: true },
    ],
  },
  moves(t, { who: [voltkit], lights = [] }) {
    const runs = t < SKIDS[0],
      { legs, arms, up } = gallop(2.6 * t),
      skid = ease(t, ...SKIDS),
      looks = ease(t, LOOKS_DOWN - 0.06, LOOKS_DOWN + 0.14),
      hums = mix(HUM.from, 1, ease(t, ...HUM.swells));
    return {
      things: [railHum(hums)],
      lights: lights.map((it) => ({
        ...it,
        power: it.power * (1 + 1.4 * hums),
      })),
      state: {
        night: { ...NEON_NIGHT, rail: 0.35 + 0.65 * ease(t, 0.1, 0.8) },
      },
      who: [
        {
          ...voltkit,
          at: {
            ...voltkit.at,
            x: runs
              ? mix(RUNS.from, RUNS.skids, t / SKIDS[0])
              : mix(RUNS.skids, RUNS.stands, skid),
            up: voltkit.at.up + (runs ? up : 0),
          },
          ...(runs
            ? {
                legs,
                arms,
                tail: TAILS.streams,
                mood: "determined" as const,
                plain: false,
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
      swell = bump(t, ZAP[0], 0.9);
    return {
      things: [railHum(mix(1, HUM.stays, ease(t, ZAP[1], 1.1)))],
      who: [
        {
          ...puffball,
          at: { ...puffball.at, up: RAIL_TALL + up },
          legs: hangingLegs(0.6 * Math.sin(t * 12), 5),
          behind: [furBall(0.2 + t * 0.5, full)],
          before: full > 0.5 ? [furSnaps(0.2 + t)] : [],
          arms: turning(both(FRONT.hangs), both(FRONT.startled), full),
        },
      ],
      box: box && {
        ...box,
        x: mix(puffball.at.x, 1.55, flies),
        up: mix(1.03, 0.4, flies) + 0.45 * Math.sin(Math.PI * flies * 0.8),
        tilt: 46 * flies,
        seen: { view: { turn: -16, tilt: -30 * flies, above: 2 } },
        layer: 4,
      },
      lights: [{ ...RAIL_LIGHT, power: 0.9 + 1.1 * swell, reach: 1.8 }],
    };
  },
};

const BOX_CLUNKS = 0.24,
  BALL_COMES = [0.34, 0.66] as const,
  HAT_ON = [0.84, 1.12] as const;
/** The hat on its way, `left` of that still to go: tossed from Coilemur's paw,
 *  over the box, in rig units about where it sits. */
const tossed = (hat: Parameters<typeof hatOn>[0], left: number) =>
  hatOn(hat, {
    x: 1 + 72 * left,
    up: 25.5 + 6 * left + 26 * Math.sin(Math.PI * left),
    turn: 8 + 150 * left,
  });
const A_HAT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 33),
  seconds: 1.4,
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
  moves(t, { who: [coilemur, puffball], lights = [] }) {
    const strong = ease(t, ...BOLT.comes) * (1 - ease(t, ...BOLT.goes)),
      white =
        WHITE.most * ease(t, ...WHITE.swells) * (1 - ease(t, ...WHITE.fades)),
      aims = ease(t, 0.05, 0.35);
    return {
      state: { night: { ...NEON_NIGHT, cat: 1 + 0.6 * strong } },
      things: strong > 0.02 ? [lanceArc(...BOLT_ENDS, 0.7, strong)] : [],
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
