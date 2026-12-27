/**
 * The 19 Jan Reel, Roulette (roulette-scenes.ts), cut (README.md here): the
 * rule under the title, then three rounds, each opened by the draw (deal.ts):
 * dealt a sloth and beaten, dealt the one who beat you and you win, and the
 * sloth again.
 */
import { token } from "../../tiktok/tokens";
import { beatFrames, songFrom } from "./beats";
import { DEAL_FRAMES } from "./deal";
import { FPS, REEL } from "./plan";
import { OPENING_FRAMES } from "./openings";
import type { Reel } from "./reel";
import { DRAWN, SPOTS, VIEW } from "./roulette-scenes";

/** Frames the title's opening takes (opening.ts). */
const TITLE = OPENING_FRAMES;
/** Its film and the three rounds, in beats: each is cut in on one. */
const TAKES = [
  {
    film: "roulette-2",
    opens: "roulette-19jan-opening-window",
    for: TITLE,
    beats: 7,
  },
  { film: "roulette-1", opens: "roulette-1-deal", for: DEAL_FRAMES, beats: 11 },
  { film: "roulette-3", opens: "roulette-3-deal", for: DEAL_FRAMES, beats: 12 },
  { film: "roulette-4", opens: "roulette-4-deal", for: DEAL_FRAMES, beats: 8 },
];
const beats = (n: number) => Math.round(n * beatFrames("pvp"));
/** The frame each take ends on. */
const ends = TAKES.map((_, i) =>
  beats(TAKES.slice(0, i + 1).reduce((sum, t) => sum + t.beats, 0)),
);
const perUnit = REEL.height / VIEW.high;
/** How far your fighter reaches above its spot each round, ears and antennae too. */
const TALL = [41, 41, 41];
/** "YOU" right on its head: any higher and it names whoever stands behind. */
const you = (round: number) => ({
  over: Math.round(REEL.width / 2 + (SPOTS.you[0] - VIEW.x) * perUnit),
  top: Math.round(
    REEL.height / 2 + (SPOTS.you[1] - TALL[round] - VIEW.y) * perUnit - 98,
  ),
});
const TOP = 272;
/** Till here in the second round the mortar has landed (s), from the draw's
 *  end; and in the third the sloth has looked at us. */
const LANDED = 2.95 + DRAWN - DEAL_FRAMES / FPS;
const SIGH = 0.35;
/** The shot after each draw: rounds 1 to 3 (shots go two by two). */
const fight = (round: number): [number, number] => [
  2 * round + 3,
  2 * round + 3,
];

export const ROULETTE_EDITS: Record<string, Reel> = {
  "roulette-19jan": {
    song: { track: "pvp", from: songFrom("pvp", 16 * 4, 0) },
    hits: [],
    shots: TAKES.flatMap(({ film, opens, for: frames }, i) => [
      {
        film: opens,
        from: 0,
        seconds: frames / FPS,
        ...(i ? { cut: true } : {}),
      },
      {
        film,
        from: frames / FPS,
        seconds: (ends[i] - (ends[i - 1] ?? 0) - frames) / FPS,
        cut: true,
        // The two rounds somebody falls in.
        ...(i === 1 || i === 2 ? { sound: 0 } : {}),
      },
    ]),
    lines: [
      { text: "MUCH BETTER.", on: fight(1), top: TOP, after: LANDED },
      { text: "...AGAIN?", on: fight(2), top: TOP, after: SIGH },
      ...[0, 1, 2].map((round) => ({
        text: "YOU",
        on: fight(round),
        ...you(round),
        stays: 0.75,
      })),
    ],
    end: { colour: token("--el-shadow"), seconds: 2.2 },
  },
};
