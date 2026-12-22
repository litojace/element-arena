/**
 * How each small Keeper moves (docs/den-keepers.md, "What each one does"):
 * its parts in groups, the one loop each group runs (den-keepers.css), its
 * habit now and then, and its answer to a tap. Data only: acts.ts
 * plays it, the same way for every Keeper.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import type { View } from "./views";

/** A loop's class in themes/poster/den-keepers.css: `dk-<loop>`. */
export type KeeperLoop =
  "breathe" | "doze" | "float" | "soak" | "sway" | "rise" | "glow" | "twinkle";

/** One short move of some parts, back to where they stood. */
export interface KeeperAct {
  parts: readonly string[];
  frames: Keyframe[];
  ms: number;
}
/** Its moments in one view: a blink, a habit, the answer to a tap. */
export interface KeeperMoments {
  /** Closed eyes, laid over the face for a blink. */
  blinks: readonly string[];
  /** What it does now and then. */
  habit: readonly KeeperAct[];
  /** The face it answers a tap with, and its move. */
  faces: readonly string[];
  tap: readonly KeeperAct[];
  /** With a friend's light in it. */
  lit?: readonly KeeperAct[];
}
export interface KeeperHabit extends KeeperMoments {
  /** Its painted parts, back to front; a group moves as one. */
  groups: readonly { parts: readonly string[]; loop?: KeeperLoop }[];
  /** A part with a loop of its own inside its group. */
  loops?: Partial<Record<string, KeeperLoop>>;
  /** Where a part turns (drawing units from the feet); else its middle. */
  pivots?: Partial<Record<string, readonly [number, number]>>;
}

/** Down and up again: a stamp or a hop of a whole group. */
const hop = (parts: readonly string[], up: number, ms = 520): KeeperAct => ({
  parts,
  ms,
  frames: [
    { transform: "translateY(0) scale(1)" },
    { transform: "translateY(0) scale(1.06, 0.92)", offset: 0.18 },
    { transform: `translateY(${-up}px) scale(0.97, 1.04)`, offset: 0.48 },
    { transform: "translateY(0) scale(1.05, 0.94)", offset: 0.78 },
    { transform: "translateY(0) scale(1)" },
  ],
});
/** Turn to one side and back, `times` times. */
const wag = (
  parts: readonly string[],
  deg: number,
  ms: number,
  times = 1,
): KeeperAct => ({
  parts,
  ms,
  frames: [
    { transform: "rotate(0)" },
    ...Array.from({ length: times }, (_, i) => [
      { transform: `rotate(${deg}deg)`, offset: (i + 0.3) / times },
      { transform: `rotate(${-deg * 0.4}deg)`, offset: (i + 0.75) / times },
    ]).flat(),
    { transform: "rotate(0)" },
  ],
});

const RAM_HEAD = ["head", "blink", "tap"],
  LOTL = ["gills", "body", "blink", "tap"],
  INK = ["body", "blink", "tap", "tail", "paw"],
  BAKU_HEAD = ["head", "tap"],
  SNAIL_HEAD = ["head", "blink", "tap"],
  LANTERN = ["wick", "arms", "body", "blink", "tap"],
  FIZZ = ["fizz-body", "fizz-blink", "fizz-tap"],
  CRACKLE = ["crackle-body", "crackle-blink", "crackle-tap"];

/** One point for several parts that turn together. */
const pivot = (parts: readonly string[], x: number, y: number) =>
  Object.fromEntries(parts.map((p) => [p, [x, y] as const]));

/** Colours come up in a shell and go, slowly. */
const rainbow = (part: string): KeeperAct => ({
  parts: [part],
  ms: 4200,
  frames: [
    { opacity: 0 },
    { opacity: 0.95, offset: 0.25 },
    { opacity: 0.6, offset: 0.5 },
    { opacity: 0.95, offset: 0.72 },
    { opacity: 0 },
  ],
});

export const HABITS: Record<RaidBossId, KeeperHabit> = {
  // Snorts and shakes its horns; tapped, it stamps.
  grumblecrag: {
    groups: [{ parts: ["body", ...RAM_HEAD], loop: "breathe" }],
    pivots: {
      ...pivot(RAM_HEAD, 22, -52),
      body: [0, 0],
    },
    blinks: ["blink"],
    habit: [wag(RAM_HEAD, 5, 1100, 2)],
    faces: ["tap"],
    tap: [hop(["body"], 0, 420), wag(RAM_HEAD, 9, 620, 2)],
  },
  // Soaks in its tub; tapped, it rises and points: a royal order.
  tidewyrm: {
    groups: [
      { parts: ["back"] },
      { parts: LOTL, loop: "soak" },
      { parts: ["front"] },
      { parts: ["paw"] },
    ],
    pivots: { ...pivot(LOTL, 0, -30), paw: [26, -26] },
    blinks: ["blink"],
    habit: [wag(LOTL, 4, 1500, 2)],
    faces: ["tap"],
    tap: [hop(LOTL, 9, 640), wag(["paw"], -34, 900, 2)],
  },
  // Sways its moon tail, melts low and pops back.
  gloomshade: {
    groups: [{ parts: ["puddle"] }, { parts: INK, loop: "breathe" }],
    loops: { tail: "sway" },
    pivots: { ...pivot(INK, 0, 0), tail: [-28, -14] },
    blinks: ["blink"],
    habit: [
      {
        parts: ["body", "blink", "tap", "paw"],
        ms: 1500,
        frames: [
          { transform: "scale(1)" },
          { transform: "scale(1.16, 0.72)", offset: 0.35 },
          { transform: "scale(1.16, 0.72)", offset: 0.55 },
          { transform: "scale(0.94, 1.08)", offset: 0.78 },
          { transform: "scale(1)" },
        ],
      },
    ],
    faces: ["tap"],
    tap: [hop(["body", "blink", "tap", "paw"], 12)],
  },
  // Asleep on its cloud; tapped, one sleepy look, and back to its dream.
  somnara: {
    groups: [
      { parts: ["back", "body", "front", ...BAKU_HEAD], loop: "float" },
      { parts: ["zz"] },
    ],
    loops: { zz: "rise" },
    pivots: pivot(BAKU_HEAD, 6, -34),
    blinks: [],
    habit: [wag(BAKU_HEAD, 4, 2600)],
    faces: ["tap"],
    tap: [wag(BAKU_HEAD, -6, 1600)],
  },
  // Sparkles; tapped, it strikes a pose.
  prismatail: {
    groups: [
      { parts: ["body", "rainbow", "glints", ...SNAIL_HEAD], loop: "breathe" },
    ],
    loops: { glints: "twinkle" },
    pivots: pivot(SNAIL_HEAD, 26, -20),
    blinks: ["blink"],
    habit: [wag(SNAIL_HEAD, -6, 1400)],
    faces: ["tap"],
    tap: [wag(SNAIL_HEAD, -10, 1000), hop(["body"], 0, 520)],
    lit: [rainbow("rainbow")],
  },
  // Floats, its ribbons waving; tapped, it bounces up out of reach.
  emberwing: {
    groups: [{ parts: ["halo", ...LANTERN], loop: "float" }],
    loops: { halo: "glow", arms: "sway" },
    pivots: { ...pivot(LANTERN, 0, -20), arms: [-24, -24] },
    blinks: ["blink"],
    habit: [
      wag(
        LANTERN.filter((p) => p !== "arms"),
        6,
        1600,
        2,
      ),
    ],
    faces: ["tap"],
    tap: [hop(LANTERN, 14, 620)],
  },
  // Bob one after the other; tapped, Fizz jumps and Crackle sighs.
  "storm-twins": {
    groups: [
      { parts: CRACKLE, loop: "float" },
      { parts: FIZZ, loop: "float" },
    ],
    pivots: { ...pivot(CRACKLE, 29, -50), ...pivot(FIZZ, -29, -36) },
    blinks: ["crackle-blink", "fizz-blink"],
    habit: [wag(FIZZ, 9, 900, 2)],
    faces: ["fizz-tap", "crackle-tap"],
    tap: [hop(FIZZ, 12, 480), wag(CRACKLE, -6, 1200)],
  },
};

/** A stain shivers; a snail's stalks look about, or fold in. */
const shiver: KeeperAct = {
  parts: ["wall-stain"],
  ms: 700,
  frames: [
    { transform: "scale(1)" },
    { transform: "scale(1.07, 0.95)", offset: 0.3 },
    { transform: "scale(0.96, 1.05)", offset: 0.65 },
    { transform: "scale(1)" },
  ],
};
const about = (deg: number, ms: number): KeeperAct[] => [
  wag(["wall-stalk-l"], deg, ms),
  wag(["wall-stalk-r"], -deg * 0.7, ms * 1.2),
];
const BUBBLE = ["bubble", "bubble-blink", "bubble-tap"];
const inBubble: KeeperMoments = {
  blinks: ["bubble-blink"],
  habit: [wag(BUBBLE, 4, 1500)],
  faces: ["bubble-tap"],
  tap: [hop(BUBBLE, 10, 640)],
};
/** Behind its curtain in a wink, and out again to see. */
const duck: KeeperAct = {
  parts: ["body", "blink", "tap"],
  ms: 1500,
  frames: [
    { transform: "translateX(0)" },
    { transform: "translateX(-52px)", offset: 0.16 },
    { transform: "translateX(-52px)", offset: 0.5 },
    { transform: "translateX(4px)", offset: 0.85 },
    { transform: "translateX(0)" },
  ],
};

/** Where a Keeper isn't in its resting picture, its moments are others. */
const ELSEWHERE: Partial<
  Record<RaidBossId, Partial<Record<View, KeeperMoments>>>
> = {
  gloomshade: {
    wall: {
      blinks: ["wall-blink"],
      habit: [shiver],
      faces: ["wall-blink"],
      tap: [shiver],
    },
    peek: {
      blinks: ["blink"],
      habit: [wag(["body", "blink", "tap"], 5, 1400)],
      faces: ["tap"],
      tap: [duck],
    },
  },
  prismatail: {
    wall: {
      blinks: [],
      habit: about(14, 1600),
      lit: [rainbow("wall-rainbow")],
      faces: [],
      tap: [
        ...["wall-stalk-l", "wall-stalk-r"].map((part) => ({
          parts: [part],
          ms: 1300,
          frames: [
            { transform: "scaleY(1)" },
            { transform: "scaleY(0.35)", offset: 0.2 },
            { transform: "scaleY(0.35)", offset: 0.6 },
            { transform: "scaleY(1)" },
          ],
        })),
      ],
    },
  },
  tidewyrm: { bubble: inBubble },
};
const NOTHING: KeeperMoments = { blinks: [], habit: [], faces: [], tap: [] };

/** Its moments as it looks now: none while it is on its way in a strip. */
export const momentsOf = (id: RaidBossId, view: string): KeeperMoments =>
  view === "rest" ? HABITS[id] : (ELSEWHERE[id]?.[view as View] ?? NOTHING);
