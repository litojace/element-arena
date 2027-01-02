/** What is heard in each shot beside the voices, behind them, and what is
 *  played: ../sound/script.ts lays it on the film's clock. */
import { gallopLands, RUNS } from "./gallop-lands";
import {
  ARRIVES,
  BAG_LATE,
  PULLS,
  DRIPS_AT,
  STUCK,
  BADGE_CLINKS_AT,
  DOOR_OPENS,
  FIRST_PULL,
  IRON_TELLS,
  PUSHES_OFF,
  SWALLOWS_AT,
  TIP_TURNS,
  TO_THE_TAIL,
  THICK_DROP,
  FOOT_TAPS,
  BOX_SET_DOWN,
  BACK_AGAIN,
  LANDS_RUNNING,
  POPS_OFF,
  WINDS_IN,
  hotHopLands,
  POPS_OFF_AGAIN,
  KEYS_FLY,
  HEAP_FOLLOWS,
  HEAP_CLASPS,
  HAT_SLIPS,
  GOES_OUT,
  KNOCKS,
  LANDINGS,
  RUNS_OFF,
  ROWS_COME_BACK,
  CAT_COMES_BACK,
  BREATHS,
  BUBBLE_POPS,
  PLOPS,
  TAIL_SHAKES,
  STAIR_STEPS,
  ROCKS,
  SLAMS,
  MOSSLOTH_STEPS,
} from "./moments";

/** Against a voice, in dB. */
export const LEVELS = {
  front: 0,
  beside: -6,
  under: -12,
  far: -18,
  barely: -24,
} as const;
export type Level = keyof typeof LEVELS | number;
export const dbOf = (level: Level) =>
  typeof level === "number" ? level : LEVELS[level];

export interface Heard {
  /** Its name in ../../../sound/foley.ts. */
  kind: string;
  /** In seconds of its shot. */
  at: number;
  level: Level;
  /** What goes on: how long. */
  for?: number;
  /** Steps: when each foot comes down, from `at` on. */
  lands?: readonly number[];
}
type More = Pick<Heard, "for" | "lands">;
const one = (
  kind: string,
  at: number,
  level: Level,
  more: More = {},
): Heard => ({ kind, at, level, ...more });
/** The same again at other times. */
const all = (kind: string, times: readonly number[], level: Level) =>
  times.map((at) => one(kind, at, level));

/** A row of the city that is `far` from us: the further the softer. */
const clack = (far: number, at: number) =>
  one(`clack-${far}`, at, -7 - 2.5 * far);

/** By shot. One that isn't here has only voices and what is behind them. */
export const SOUNDS: Readonly<Record<string, readonly Heard[]>> = {
  "1": [
    one("wire-climbs", 0, "beside", { for: 0.42 }),
    one("swish", 0.05, "beside", { for: 0.4 }),
    one("thunk-in-fur", STUCK.thunk, "front"),
    one("bell-clinks", STUCK.clicks, "under"),
    one("twang", STUCK.back - 0.08, "under"),
    one("thunk-in-fur", STUCK.back, "under"),
  ],
  "2": [one("stamp", 0.1, "front")],
  "2b": [
    ...STAIR_STEPS.flatMap((steps, floor) =>
      steps.map((at, n) =>
        // (Heavier with every floor.)
        one(n % 2 ? "stair-step-right" : "stair-step-left", at, floor * 2 - 9),
      ),
    ),
    ...BREATHS.map(({ from, until }, n) =>
      // (The second is only what was left.)
      one("tired-breath", from, n ? "under" : "beside", { for: until - from }),
    ),
  ],
  "3": [
    one("door-bangs", ARRIVES.bangs, "front"),
    one("pats", ARRIVES.lands, "beside"),
    one("wood-ticks", ARRIVES.lands + 0.19, "under"),
  ],
  "4": PULLS.map(({ at, long }) =>
    one("cloth-drags", at + BAG_LATE, -14, { for: long }),
  ),
  "5": [
    one("shaft-air", 0, "far", { for: 3.9 }),
    one("deep-drip", DRIPS_AT, "beside"),
  ],
  "6": ROCKS.map(({ lands }) => one("pats", lands, "far")),
  "8": [one("swish", 0.36, "far"), one("door-clicks", SLAMS, "beside")],
  "9": [one("squeak", 0.12, "far", { for: 0.16 })],
  "10": [
    one("elevator-bell", 0.12, "beside"),
    one("elevator-doors", 0.2, "under", { for: 0.55 }),
    one("startled", 0.15, "under"),
    one("slow-step", MOSSLOTH_STEPS.first[1], "far"),
    one("slow-step", MOSSLOTH_STEPS.second[1], "beside"),
  ],
  "12": [one("wood-ticks", 0.35, "far")],
  "13": [
    one("bell-clinks", DOOR_OPENS.bell, "beside"),
    one("clatter", DOOR_OPENS.crash, "under", { for: 0.5 }),
    one("iron-swings", DOOR_OPENS.opens - 0.02, "beside"),
    one("jump", DOOR_OPENS.leaps, "under"),
    one("pats", DOOR_OPENS.lands, "under"),
  ],
  "15": Object.entries(TO_THE_TAIL).map(([what, { clinks }]) =>
    one(`${what}-clinks`, clinks, "beside"),
  ),
  "16": [one("plop", SWALLOWS_AT + 0.04, "far")],
  "17": [
    one("tail-hums", TIP_TURNS.from, "under", { for: 3.1 - TIP_TURNS.from }),
  ],
  "18a": [
    one("tail-spins", 0, "under", { for: 1.2 }),
    one("nails-rattle", IRON_TELLS.nails[0], "beside", { for: 0.5 }),
  ],
  "18": [
    one("tail-spins", 0, "beside", { for: FIRST_PULL.thunk }),
    one("bell-clinks", FIRST_PULL.bell.clinks, "beside"),
    one("cloth-drags", FIRST_PULL.slides, "under", {
      for: FIRST_PULL.lifts - FIRST_PULL.slides,
    }),
    one("swish", FIRST_PULL.lifts, "under", { for: 0.3 }),
    one("thunk-in-fur", FIRST_PULL.thunk, "front"),
    one("bucket-clinks", FIRST_PULL.thunk + 0.08, "far"),
  ],
  "19": [
    one("thunk-in-fur", PUSHES_OFF.back, "under"),
    one("bucket-clinks", PUSHES_OFF.back + 0.1, "far"),
    one("spoon-clinks", PUSHES_OFF.back + 0.22, "far"),
  ],
  "21": [one("slow-creak", 0.05, "under", { for: 0.5 })],
  "24": [one("rustle", 0.15, "far", { for: 0.4 })],
  "25": [
    one("tiny-pop", POPS_OFF, "beside"),
    one("steps", LANDS_RUNNING, "under", {
      lands: gallopLands(RUNS.along, 1.66 - LANDS_RUNNING),
    }),
    one("wire-pays-out", POPS_OFF, "under", { for: 1.5 }),
  ],
  "26": [
    one("wire-climbs", 0, "beside", { for: 1.18 }),
    one("steps", 0, "under", { lands: gallopLands(RUNS.onTheSpot, 1.15) }),
    // (Coilemur, not yet seen.)
    one("steps", 0.6, "far", {
      lands: gallopLands(RUNS.coilemurTrots, 0.55),
    }),
  ],
  "26b": [one("tail-spins", WINDS_IN.turns, "beside", { for: 0.74 })],
  "27": [
    one("tail-spins", 0, "under", { for: BACK_AGAIN.thunk }),
    one("thunk-in-fur", BACK_AGAIN.thunk, "front"),
    one("bucket-clinks", BACK_AGAIN.thunk + 0.1, "far"),
    one("rustle", BACK_AGAIN.towel - 0.08, "under", { for: 0.3 }),
    ...all("pats", BACK_AGAIN.rubs, "under"),
  ],
  "30": [
    one("hot-coals", 0, "far", { for: 6.1 }),
    ...all("pats", hotHopLands(RUNS_OFF.from), "far"),
    one("steps", RUNS_OFF.from, "under", {
      lands: gallopLands(RUNS.offTheCoals, RUNS_OFF.until - RUNS_OFF.from),
    }),
    one("rustle", POPS_OFF_AGAIN.pops, "under", { for: 0.28 }),
  ],
  "31": [
    one("steps", 0, "under", { lands: gallopLands(RUNS.rail, 0.48) }),
    one("squeak", 0.5, "beside", { for: 0.4 }),
    one("rail-hums", 0.1, "under", { for: 1.2 }),
  ],
  "32": [
    one("sign-zap", 0.08, "front", { for: 0.45 }),
    one("puff", 0.34, "beside", { for: 0.5 }),
  ],
  "33": [
    one("tail-spins", 0, "beside", { for: 0.3 }),
    one("box-down", 0.24, "beside"),
    one("twang", 0.36, "beside"),
    one("soft-thud", 0.66, "beside"),
    one("elastic", 1.1, "beside"),
  ],
  "34": [
    one("spark", 0.05, "under", { for: 0.45 }),
    one("one-bolt", 0.4, "front", { for: 0.75 }),
    one("hum-swells", 0.45, "beside", { for: 1.05 }),
  ],
  "35": [
    one("hum-dies", GOES_OUT.cat, "beside", { for: 0.95 }),
    one("bulb-tick", GOES_OUT.cat, "under"),
    one("bulb-tick", GOES_OUT.ramen, "under"),
    one("bulb-tick", GOES_OUT.open, -14),
    one("bulb-tick", GOES_OUT.lamps, -16),
    ...GOES_OUT.rows.map((at, far) => clack(far, at)),
  ],
  "36": [
    one("box-down", BOX_SET_DOWN[1], "far"),
    one("rustle", HAT_SLIPS[0], "far", {
      for: HAT_SLIPS[1] - HAT_SLIPS[0],
    }),
  ],
  "37": [one("fire-swells", 0.1, "far", { for: 1.1 })],
  "39": [
    one("ink-creeps", 0, "under", { for: 0.55 }),
    one("ink", THICK_DROP.lands, "beside"),
  ],
  "42": [
    one("rustle", 0.05, "far", { for: 0.6 }),
    ...all("slow-step", [0.72, 1.1], "under"),
    one("box-down", 2.1, "far"),
  ],
  "43": [
    one("box-knock", KNOCKS[0], 3),
    one("box-knock", KNOCKS[1], 1),
    one("box-knock", KNOCKS[2], 2),
  ],
  "44": [one("pats", 3.1, "far")],
  // (Into its coat's pocket.)
  "45": [one("rustle", 0.1, "far", { for: 0.38 })],
  "46": all("pats", FOOT_TAPS, "under"),
  "47": [
    one("sleep-breath", 0, "under", { for: 2.1 }),
    ...all("drip", [0.55, 1.7], "far"),
  ],
  // (The two nearest rows are not in that picture.)
  "47b": [
    ...ROWS_COME_BACK.map((at, far) => clack(far + 2, at)),
    one("bulb-tick", CAT_COMES_BACK, "under"),
  ],
  "49": [
    one("tiny-pop", BUBBLE_POPS, "beside"),
    one("rustle", 2.08, "under", { for: 0.4 }),
  ],
  "50": [
    one("drip", 3.3, "far"),
    one("wood-ticks", 3.5, "far"),
    // The quilt is shaken out, over the cut.
    one("wet-flap", 5.75, "beside"),
  ],
  "51": [
    one("sniff", 0.02, "far", { for: 0.36 }),
    one("rustle", TAIL_SHAKES, "under", { for: 0.3 }),
    ...Object.entries(LANDINGS).map(([what, at]) =>
      one(`${what}-clinks`, at, "beside"),
    ),
    one("thunk-in-fur", PLOPS, "beside"),
  ],
  "53": [one("elastic", 2.4, "under")],
  "54": [
    one("zip", 0.1, "under"),
    one("bright-note", 0.34, "beside"),
    one("elevator-bell", 1, "beside"),
  ],
  "55": [
    one("elevator-doors", 0.05, "under", { for: 0.45 }),
    one("motor", 1.3, "under", { for: 1 }),
  ],
  "56": [one("spoon-clinks", BADGE_CLINKS_AT, "front")],
  "57": [one("ink-creeps", 0, "under", { for: 1.5 })],
  "58": [
    one("eye-string", 0.1, "beside"),
    one("ink-creeps", 0.6, "far", { for: 0.7 }),
    one("spoon-clinks", 0.9, "beside"),
    one("ink-creeps", 1.55, "far", { for: 0.5 }),
    one("arm-down", 2.1, "under"),
    ...all("drip", [5.3, 5.7], "far"),
  ],
  "59": [one("wood-ticks", 0.48, "far")],
  "60": [
    one("tail-spins", 0, "beside", { for: 0.7 }),
    one("keys-fly", KEYS_FLY[0], "under", { for: 0.3 }),
    one("ink-creeps", HEAP_FOLLOWS[0], "under", { for: 0.45 }),
    ...Array.from({ length: 8 }, (_, i) =>
      one("wet-slap", HEAP_CLASPS[0] + 0.02 + i * 0.066, "beside"),
    ),
    one("slow-creak", HEAP_CLASPS[1] + 0.05, "under", { for: 0.7 }),
  ],
  "61": [one("motor", 0, "under", { for: 1.2 })],
};

/** From one shot to another, both included. */
interface Span {
  from: string;
  to: string;
}
export interface Behind extends Span {
  /** A bed of ../../../sound/beds.ts. */
  kind: string;
  level: Level;
}
/** A stretch of the same bed that follows another goes on from it, as loud as
 *  it then is. */
export const BEHIND: readonly Behind[] = [
  { kind: "trace-of-air", from: "1", to: "62", level: "barely" },
  { kind: "rain", from: "1", to: "34", level: "far" },
  // With the hum gone it is nearer.
  { kind: "rain", from: "35", to: "37", level: -15 },
  { kind: "rain", from: "38", to: "39", level: -19 },
  { kind: "rain", from: "40", to: "43", level: "far" },
  { kind: "rain", from: "44", to: "46", level: -20 },
  { kind: "rain", from: "47", to: "47", level: -23 },
  { kind: "rain", from: "47b", to: "47b", level: -30 },
  // The neon hums on the tune's last note, until it dies.
  { kind: "lamp-hum", from: "1", to: "1", level: "barely" },
  { kind: "lamp-hum", from: "2b", to: "34", level: "barely" },
];

/** A moment of the film: so many seconds into a shot. */
export type Moment = readonly [shot: string, seconds: number];
export interface Played {
  /** Its name in ../../../sound/music.ts. */
  piece: string;
  starts: Moment;
  ends: Moment;
  level: Level;
  /** It rings out before its end; the others are cut off. */
  ringsOut?: true;
}
export const MUSIC: readonly Played[] = [
  // The drip far down the stairs cuts it.
  {
    piece: "walks-tired",
    ...{ starts: ["3", 0.5], ends: ["5", 3.5], level: -13 },
  },
  { piece: "on-tiptoe", starts: ["9", 0], ends: ["10", 0.12], level: -13 },
  // From the open door until the box hits the tail.
  {
    piece: "toy-piano",
    ...{ starts: ["13", 0.92], ends: ["18", 1.45], level: -13 },
  },
  // On FOREVER, until "Run."
  { piece: "toy-stuck", starts: ["23", 3.26], ends: ["24", 0.82], level: -13 },
  { piece: "kitchen-chase", starts: ["25", 0], ends: ["26", 0], level: -8 },
  {
    piece: "kitchen-chase-high",
    ...{ starts: ["31", 0], ends: ["32", 0.08], level: -8 },
  },
  // It stops where what slides along the pipe stops.
  {
    piece: "ink-under-rain",
    ...{ starts: ["37", 0], ends: ["39", 0.55], level: -13 },
  },
  {
    piece: "warm-plucks",
    ...{ starts: ["45", 0.15], ends: ["46", 0.95], level: -10 },
    ringsOut: true,
  },
  { piece: "music-box", starts: ["47", 0], ends: ["49", 0.5], level: -10 },
  {
    piece: "warm-plucks",
    ...{ starts: ["52", 0.05], ends: ["52", 3.05], level: -14 },
    ringsOut: true,
  },
  // The badge's clink ends it.
  {
    piece: "goodbye",
    ...{ starts: ["55", 0.45], ends: ["56", BADGE_CLINKS_AT], level: -9 },
  },
  { piece: "ink-whole", starts: ["57", 0], ends: ["58", 1.3], level: -9 },
  // Much too loud, until its tail spins.
  { piece: "toy-piano", starts: ["59", 1.42], ends: ["60", 0], level: -8 },
  { piece: "dark-note", starts: ["62", 0], ends: ["62", 0.9], level: -12 },
];

/** Where nothing is played or heard on purpose, and why. */
export const SILENCE: Readonly<Record<string, string>> = {
  "7": "nothing but rain before …We did.",
  "11": "no music under the elevator: the joke stands bare",
  "20": "half a second of nothing after the line",
  "23": "two beats of rain before its face lights up",
  "35": "a whole second of rain alone after the last row",
  "36": "rain alone",
  "38": "no accent on the fifth shadow",
  "39": "0.4 s of nothing before the drop",
  "40": "bare rain",
  "43": "half a second of nothing before the knocks, and nothing after",
  "44": "no music: it is still wondering",
  "58": "from the open palm on, only drips",
  "59": "two beats before the smile",
  "62": "after the dark note nothing but the three words' own hits",
};
