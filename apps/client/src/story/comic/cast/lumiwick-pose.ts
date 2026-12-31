/**
 * Lumiwick's pose in a comic, from the comic's data instead of a fight:
 * where it hovers or rests, its face, and how its flame burns. Pure:
 * lumiwick-rig.ts draws it.
 */
import type { AnimationState } from "../../../animation/controller";
import type { AnyMood } from "../../../creature-design";
import {
  ACTIONS,
  GROUND_H,
  sampleKeys,
  type Keys,
} from "../../../boss-lumiwick";
import { everydayMood, type EverydayMood } from "./everyday-mood";

/** What it does at one moment of its panel. */
export interface LumiMoment {
  /** Seconds. */
  clock: number;
  /** The pose it holds, the one it held before, and how far between (0–1). */
  held: AnimationState;
  from: AnimationState;
  settled: number;
  /** The move over it, and how far through that is (0–1). */
  move: AnimationState;
  k: number;
  mood: AnyMood | undefined;
  /** How brightly it burns: 0 almost out, 0.5 as ever, 1 blazing. */
  light: number;
}

/** In the air, low enough to fit its cell: its arms trailing. */
const HOVERING: Keys = { ...ACTIONS.idle.keys[0], h: GROUND_H + 34 };
/** Come to rest on its hem, its paper arms let down. */
const RESTING: Keys = {
  ...HOVERING,
  h: GROUND_H,
  sy: 0.94,
  sx: 1.03,
  al: "slump",
  ar: "slump",
};
/** Arms up and wide: a laugh for the whole sky to hear. */
const CROWING: Keys = { ...HOVERING, al: "up", ar: "up", lift: 0.24 };

const heldPose = (held: AnimationState) =>
  held === "sit" ? RESTING : held === "victory" ? CROWING : HOVERING;

const FACES: Record<EverydayMood, Pick<Keys, "expr" | "mouth" | "stars">> = {
  normal: { expr: "idle", mouth: "smirk", stars: 0 },
  happy: { expr: "idle", mouth: "grin", stars: 0 },
  hurt: { expr: "wide", mouth: "wavy", stars: 0 },
  dizzy: { expr: "dizzy", mouth: "wavy", stars: 1 },
  // The grin gone: it means what it says now.
  focus: { expr: "idle", mouth: "flat", stars: 0 },
};

/** Its flame's size when it is all but out. */
const EMBER = 0.3;
/** Under this light its flame gutters, unless it is at rest. */
const LOW = 0.4;

/** Its flame, of its everyday size: `air` is how much of it is flying. */
function flame(light: number, air: number, clock: number) {
  const steady = EMBER + (1 - EMBER) * light * 2;
  const low = Math.max(0, 1 - light / LOW) * air;
  // Two slow waves that never quite agree: unsteady, never a blink.
  const wave =
    0.6 * Math.sin(clock * 2 * Math.PI * 1.7) +
    0.4 * Math.sin(clock * 2 * Math.PI * 1.1 + 1);
  return steady * (1 + 0.45 * low * wave);
}

/** What a move played once adds, `k` through it: nothing at its ends. */
function moving(move: AnimationState, k: number) {
  const swell = Math.sin(k * Math.PI);
  return {
    /** Radians: its swoop goes right over, once, about its middle. */
    turn: move === "dash" ? 2 * Math.PI * k * k * (3 - 2 * k) : 0,
    /** Its flame swells once, gently. */
    swell: move === "skill3" ? swell : 0,
    /** It shakes with laughing. */
    laugh: move === "basic" ? Math.sin(k * Math.PI * 6) * swell : 0,
  };
}

export function lumiwickAt(m: LumiMoment): Partial<Keys> {
  const pose = sampleKeys(
    [
      { ...heldPose(m.from), t: 0 },
      { ...heldPose(m.held), t: 1 },
    ],
    m.settled,
  );
  const air = Math.min(1, (pose.h - GROUND_H) / (HOVERING.h - GROUND_H));
  const { turn, swell, laugh } = moving(m.move, m.k);
  return {
    ...pose,
    ...FACES[everydayMood(m.mood)],
    ...(laugh && { mouth: "grin" }),
    bdy: Math.sin(m.clock * 1.7) * 3.4 * air + laugh * 3,
    brot: Math.sin(m.clock * 1.05) * 0.035 * air + turn,
    sy: pose.sy * (1 + 0.05 * laugh + 0.04 * swell),
    fl: flame(m.light, air, m.clock) * (1 + 0.9 * swell),
    flare: 0.7 * swell,
    heat: 0.6 * swell,
  };
}
