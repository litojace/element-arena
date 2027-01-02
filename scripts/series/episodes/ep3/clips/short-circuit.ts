/** Shots 31 and 32: the live rail. (Shot 30: hot-feet.ts; 33 and 34:
 *  birthday.ts; 35 and 36: lights-out.ts.) */
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import { RUNS, strideAt } from "../plan/gallop-lands";
import { furBall, furSnaps } from "../props/puffball";
import { railHum } from "../props/rail-hum";
import { NEON_NIGHT } from "../roof/night";
import { RAIL_TALL } from "../roof/things";
import { RAIL_LIGHT, SHORT_CIRCUIT, withWire } from "../shots/short-circuit";
import { shotOf, type Clip } from "./clip";
import { gallop } from "./gallop";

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

export const SHORT_CIRCUIT_CLIPS: readonly Clip[] = [ON_THE_RAIL, ZAPPED];
