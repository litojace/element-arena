/**
 * How each small Keeper moves (docs/den-keepers.md, "What each one does"):
 * its parts in groups, the one loop each group runs (den-keepers.css), its
 * habit now and then, and its answer to a tap. Data only: keeper-acts.ts
 * plays it, the same way for every Keeper.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

/** A loop's class in themes/poster/den-keepers.css: `dk-<loop>`. */
export type KeeperLoop =
  "breathe" | "doze" | "float" | "soak" | "sway" | "rise" | "glow" | "twinkle";

/** One short move of some parts, back to where they stood. */
export interface KeeperAct {
  parts: readonly string[];
  frames: Keyframe[];
  ms: number;
}
export interface KeeperHabit {
  /** Its painted parts, back to front; a group moves as one. */
  groups: readonly { parts: readonly string[]; loop?: KeeperLoop }[];
  /** A part with a loop of its own inside its group. */
  loops?: Partial<Record<string, KeeperLoop>>;
  /** Where a part turns (drawing units from the feet); else its middle. */
  pivots?: Partial<Record<string, readonly [number, number]>>;
  /** Closed eyes, laid over the face for a blink. */
  blinks: readonly string[];
  /** What it does now and then. */
  habit: readonly KeeperAct[];
  /** The face it answers a tap with, and its move. */
  faces: readonly string[];
  tap: readonly KeeperAct[];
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
    groups: [{ parts: ["body", "glints", ...SNAIL_HEAD], loop: "breathe" }],
    loops: { glints: "twinkle" },
    pivots: pivot(SNAIL_HEAD, 26, -20),
    blinks: ["blink"],
    habit: [wag(SNAIL_HEAD, -6, 1400)],
    faces: ["tap"],
    tap: [wag(SNAIL_HEAD, -10, 1000), hop(["body"], 0, 520)],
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
