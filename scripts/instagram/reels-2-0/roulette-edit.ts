/** The 19 Jan Reel, "you don't pick" (roulette-scenes.ts), cut (README.md here). */
import { token } from "../../tiktok/tokens";
import { beatFrames, songFrom } from "./beats";
import { FPS, REEL } from "./plan";
import type { Reel } from "./reel";
import { SPOTS, VIEW } from "./roulette-scenes";

/** The rounds, in beats: each is dealt on one. */
const ROUNDS = [8, 8, 11, 5];
const beats = (n: number) => Math.round(n * beatFrames("pvp"));
const dealt = ROUNDS.map((_, i) =>
  beats(ROUNDS.slice(0, i + 1).reduce((a, b) => a + b)),
);
const perUnit = REEL.height / VIEW.high;
/** How far your fighter reaches above its spot each round, ears and antennae too. */
const TALL = [41, 53, 41, 41];
/** "YOU" right on its head: any higher and it names whoever stands behind. */
const you = (round: number) => ({
  over: Math.round(REEL.width / 2 + (SPOTS.you[0] - VIEW.x) * perUnit),
  top: Math.round(
    REEL.height / 2 + (SPOTS.you[1] - TALL[round] - VIEW.y) * perUnit - 98,
  ),
});
const TOP = 272;
/** Till here in round 3 the mortar has landed (s). */
const LANDED = 2.95;

export const ROULETTE_EDITS: Record<string, Reel> = {
  "roulette-19jan": {
    song: { track: "pvp", from: songFrom("pvp", 16 * 4, 0) },
    hits: [],
    shots: ROUNDS.map((_, i) => ({
      film: `roulette-${i + 1}`,
      from: 0,
      seconds: (dealt[i] - (dealt[i - 1] ?? 0)) / FPS,
      // Nobody fires in the last one.
      ...(i < 3 ? { sound: 0 } : {}),
      ...(i ? { cut: true } : {}),
    })),
    lines: [
      { text: "YOU DON'T PICK.", on: [0, 0], top: TOP, stays: 2 },
      { text: "ROUND 2.", on: [1, 1], top: TOP, stays: 1.3 },
      { text: "ROUND 3.", on: [2, 2], top: TOP, stays: 1.2 },
      { text: "...FINALLY.", on: [2, 2], top: TOP, after: LANDED },
      { text: "ROUND 4.", on: [3, 3], top: TOP },
      ...ROUNDS.map((_, i) => ({
        text: "YOU",
        on: [i, i] as [number, number],
        ...you(i),
        stays: i === 3 ? 1.6 : 0.75,
      })),
    ],
    end: { colour: token("--el-shadow"), seconds: 2.2 },
  },
};
