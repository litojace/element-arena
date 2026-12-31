/** Episode 1's tails: what each does, shot by shot, in its scene's seconds.
 *  They bend (engine/tails.ts); the scenes add the sway of a gait. */
import type { TailMove } from "../../engine/tail-moves";
import { tailOf } from "../../engine/tail-poses";
import { OFF_THE_LETTERS } from "../../props/lid-poses";
import { AT_DOOR } from "./at-the-door";
import { COLD } from "./cold-open";
import { BEATS } from "./first-knock";
import { NINE } from "./nine";
import { ROAD, TURNS } from "./on-the-road";
import { SLOTH } from "./sloth-time";
import { SLOW } from "./slow-day";
import { EYE } from "./the-eye";
import { STEP } from "./second-step";

type Moves = readonly TailMove[];
const volt = (name: Parameters<typeof tailOf>[1]) => tailOf("voltkit", name);
/** Fright: bolt upright, close by its own back, in nobody's way. */
const BOLT_UPRIGHT = { bends: [2, 34, 70, 92, 100] } as const;
/** The same where its bead is to be seen in the dark: past his own ear. */
const BEAD_CLEAR = { bends: [-8, 8, 38, 66, 84] } as const;
/** Voltkit, over in the air on his way up to the pole: it trails and hangs from
 *  him, its bead where it is once he hangs there (props/cling.ts). */
const TRAILS_THE_LEAP = { bends: [-167, -169, -166, -174, -139] } as const;
/** Pyranda's: as high as its flame can go and be clear of his own head. */
const FLAME_UP = { bends: [2, 20, 46, 70, 88] } as const;
/** The same where the picture ends close behind him. */
const FLAME_IN = { bends: [2, 27, 58, 81, 94] } as const;
const pyra = (name: Parameters<typeof tailOf>[1]) => tailOf("pyranda", name);

/** Voltkit's at the door: its bead whole between his cheek and the post. */
const BY_THE_POST = { bends: [2, 30, 58, 82, 95] } as const;

export const COLD_OPEN_TAILS = {
  /** Thrown up, he leaves it behind: it is drawn out after him, then whips
   *  round past him. */
  voltkit: [
    { at: 0, pose: OFF_THE_LETTERS },
    { at: COLD.knock, pose: { bends: [-20, -34, -44, -40, -26] }, over: 0.12 },
    { at: COLD.knock + 0.16, pose: volt("streams"), over: 0.4, whips: 14 },
  ],
} as const satisfies Record<string, Moves>;

export const SLOW_DAY_TAILS = {
  /** Cross, its tip lashes as he waits for an answer. */
  voltkit: [
    { at: 0, pose: volt("rests") },
    // (With Pyranda beside him: clear of that face.)
    {
      at: SLOW.toPyranda,
      pose: { bends: [2, 32, 66, 92, 106] },
      over: 0,
    },
    { at: SLOW.knock, pose: BOLT_UPRIGHT, over: 0.16, whips: 14 },
  ],
  /** Lower the more he owns up; pulled in behind his back before he ducks. */
  pyranda: [
    { at: 0, pose: pyra("rests") },
    { at: SLOW.thunder, pose: FLAME_UP, over: 0.18, whips: 12 },
    { at: SLOW.asks + 0.4, pose: { bends: [-18, -4, 14, 46, 80] }, over: 0.7 },
    {
      at: SLOW.sinks - 0.35,
      pose: { bends: [30, 62, 92, 112, 120] },
      over: 0.35,
    },
  ],
} as const satisfies Record<string, Moves>;

export const DOOR_TAILS = {
  /** Up from behind the box for joy. */
  voltkit: [
    { at: 0, pose: volt("rests") },
    { at: AT_DOOR.toLabel, pose: BY_THE_POST, over: 0 },
    // (Alone, his head leans over to that side.)
    { at: AT_DOOR.toVoltkit, pose: volt("rests"), over: 0 },
    { at: AT_DOOR.toTen, pose: BY_THE_POST, over: 0 },
  ],
  /** He comes up to it with it low, and at what he reads it is stiff. */
  pyranda: [
    { at: 0, pose: { bends: [-4, 19, 50, 78, 95] } },
    { at: AT_DOOR.toLabel + 0.1, pose: FLAME_IN, over: 0.6, whips: 6 },
    {
      at: AT_DOOR.toTen,
      pose: { bends: [-10, 5, 26, 59, 85] },
      over: 0,
    },
    // (Its flame up clear of the bag.)
    { at: AT_DOOR.toLift, pose: { bends: [-5, 17, 47, 74, 90] }, over: 0 },
  ],
} as const satisfies Record<string, Moves>;

export const FIRST_KNOCK_TAILS = {
  voltkit: [
    { at: 0, pose: volt("rests") },
    { at: BEATS.knock, pose: BEAD_CLEAR, over: 0.2, whips: 16 },
    { at: BEATS.leaps, pose: TRAILS_THE_LEAP, over: 0.68 },
  ],
  /** Lower with every word; at the knock it is up. */
  pyranda: [
    { at: -2, pose: { bends: [-10, 13, 43, 75, 95] } },
    { at: 7.7, pose: { bends: [-16, 0, 28, 74, 106] }, over: 1 },
    { at: BEATS.knock + 0.03, pose: FLAME_UP, over: 0.2, whips: 8 },
  ],
} as const satisfies Record<string, Moves>;

/** With the box on his head, out behind him as counterweight. */
export const SETTING_OUT_TAILS = {
  voltkit: [{ at: 0, pose: volt("counters") }],
  pyranda: [{ at: 0, pose: pyra("rests") }],
} as const satisfies Record<string, Moves>;

export const ON_THE_ROAD_TAILS = {
  /** It streams behind him; backwards, and with Pyranda close behind him, it
   *  is up. When he trips it comes after the rest of him, down last. */
  voltkit: [
    { at: 0, pose: volt("streams") },
    // (Close by his back until it has come round behind him: Pyranda's face is
    // right there.)
    { at: ROAD.backwards, pose: BOLT_UPRIGHT, over: 0 },
    {
      at: TURNS.back.to - 0.1,
      pose: { bends: [2, 14, 34, 60, 84] },
      over: 0.3,
    },
    // (Up as it goes over to that side: he is there again.)
    {
      at: TURNS.on.from + 0.05,
      pose: { bends: [4, 26, 62, 84, 96] },
      whips: 10,
    },
    { at: ROAD.trip, pose: { bends: [16, 40, 66, 84, 96] }, over: 0.14 },
    { at: ROAD.flies + 0.3, pose: volt("streams"), over: 0.25 },
    { at: ROAD.flies + 0.7, pose: volt("rests"), over: 0.3, whips: 26 },
  ],
  /** When he stops dead it goes on, up; then it is down. */
  pyranda: (stops: number, seeks: number): Moves => [
    { at: 0, pose: pyra("streams") },
    { at: ROAD.sees, pose: pyra("counters") },
    { at: stops - 0.1, pose: FLAME_UP, over: 0.18, whips: 20 },
    { at: seeks, pose: pyra("low"), over: 0.8 },
  ],
} as const;

export const SLOTH_TIME_TAILS = {
  /** Running it streams; it goes on past him as he skids; he is proud. */
  voltkit: (skids: number): Moves => [
    { at: 0, pose: volt("streams") },
    {
      at: skids,
      pose: { bends: [14, 48, 80, 98, 106] },
      over: 0.2,
      whips: 16,
    },
    { at: SLOTH.here + 0.5, pose: volt("rests"), over: 0.6 },
    { at: SLOTH.knock, pose: BOLT_UPRIGHT, over: 0.2, whips: 14 },
    { at: SLOTH.boasts - 0.3, pose: volt("rests"), over: 0.5, whips: 8 },
  ],
  /** Up as he bends down with the bag; low on the road while he kneels. */
  pyranda: (puts: number, kneels: number): Moves => [
    { at: 0, pose: pyra("streams") },
    { at: puts, pose: { bends: [6, 22, 42, 66, 86] }, over: 0.3, whips: 10 },
    { at: kneels, pose: pyra("low"), over: 0.5 },
    { at: SLOTH.knock + 0.03, pose: FLAME_UP, over: 0.2, whips: 16 },
    { at: SLOTH.relief + 0.1, pose: pyra("rests"), over: 0.9 },
  ],
} as const;

export const SECOND_STEP_TAILS = {
  /** Straight out behind him, a counterweight to the box on his head: its bead
   *  goes behind the one who walks there, never cut by a chin. Up a little as
   *  he is proud; asleep it is down. */
  voltkit: [
    { at: 0, pose: { bends: [-14, -4, 2, 2, 2] } },
    {
      at: STEP.praises - 0.1,
      pose: { bends: [-10, 0, 6, 6, 4] },
      ...{ over: 0.5, whips: 10 },
    },
    { at: STEP.night, pose: volt("low"), over: 0 },
  ],
  /** Off the number behind him; as it gets dark he holds his flame out behind
   *  him, a lamp for all three. */
  pyranda: [
    { at: 0, pose: { bends: [34, 64, 84, 95, 104] } },
    {
      at: STEP.dusk[0] + 0.3,
      pose: { bends: [16, 34, 56, 76, 92] },
      over: 1.2,
    },
  ],
} as const satisfies Record<string, Moves>;

export const NINE_TAILS = {
  /** Asleep it is down; its tip wakes last, and comes up close behind him, whole
   *  in the picture; then the fright, then it sinks. */
  voltkit: [
    { at: 0, pose: volt("low") },
    {
      at: NINE.wakes + 0.25,
      pose: { bends: [2, 28, 61, 84, 92] },
      over: 0.9,
    },
    { at: NINE.turns, pose: BOLT_UPRIGHT, over: 0 },
    { at: NINE.sinks, pose: volt("rests"), over: 1 },
  ],
  /** It goes up as he hops back. */
  pyranda: [
    { at: 0, pose: pyra("rests") },
    { at: NINE.wakes + 0.1, pose: FLAME_UP, over: 0.25, whips: 12 },
    { at: NINE.answers, pose: pyra("rests"), over: 0.9 },
  ],
} as const satisfies Record<string, Moves>;

export const THE_EYE_TAILS = {
  voltkit: [
    { at: 0, pose: volt("rests") },
    // (Its light sinks once the ink is heard.)
    { at: EYE.heard + 0.35, pose: { ...volt("rests"), lit: 0.42 }, over: 0.9 },
  ],
} as const satisfies Record<string, Moves>;

/** Where a tail's tip is behind something, so that its own light can't be seen
 *  (check-lights.mts), in the film's seconds: he has ducked behind the stump. */
export const TIPS_COVERED = [
  { who: "pyranda", from: 23.4, to: 23.7 },
  // The house comes out of the black, and they with it.
  { who: "pyranda", from: 6.9, to: 7.05 },
  { who: "voltkit", from: 6.9, to: 7.05 },
] as const;
/** Where the picture's edge stays in one: as he asks what number, his tail runs
 *  out of the picture on the left, and its bead comes half into it. (Let stand
 *  by the coordinator: a tail, and no more of anybody, may run out there.) */
export const TIPS_AT_EDGE = [
  { who: "voltkit", from: 142.9, to: 144.6 },
] as const;
