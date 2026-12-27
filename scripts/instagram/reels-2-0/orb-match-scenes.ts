/**
 * Orb Ball as the pitch's own four bots play it, with nobody else there
 * (owner, 26 Dec: "Làm trận thật giữa 4 bot đi, ko có người chơi"): real
 * stretches found by tools/orb-match-search.ts, played on from the moment
 * they were found at. Nothing in them is placed or nudged.
 */
import { readFileSync } from "node:fs";
import type { MatchMove } from "./match-camera";
import type { MatchState, PlazaScene } from "./plaza-scene";

const found = (
  seed: number,
): {
  open: MatchState;
  ball: [number, number][];
  bots?: [number, number][][];
} =>
  JSON.parse(
    readFileSync(
      new URL(`./orb-matches/seed-${seed}.json`, import.meta.url),
      "utf8",
    ),
  );

const real = (
  seed: number,
  seconds: number,
  match: MatchMove[],
): PlazaScene => {
  const { open, ball, bots } = found(seed);
  return {
    seconds,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    clearSky: true,
    teamRings: true,
    match: open,
    // (Whoever watches stands left of the pitch, off the picture.)
    look: { ball, bots, match, watchedFrom: [2280, 900] },
    people: [],
  };
};

export const ORB_MATCH_SCENES: Record<string, PlazaScene> = {
  // 0:0 (owner, 27 Dec: "cho bắt đầu 0-0 đi rồi đá phát cuối vô 1-0 là ok").
  // Tidefin has every chance, and Voltkit scores the match's first goal.
  "match-400884": real(400884, 19.2, [
    { at: 0, top: 560 },
    { at: 2.3 },
    // Up at the top on the left: a little more room, or the score is on them.
    { at: 9.7, top: 573 },
    // ...and there till the long ball is well on its way.
    { at: 11, top: 573, x: 2130 },
    { at: 12.15, top: 573, x: 2290 },
    { at: 12.9 },
    // Voltkit and Tidefin wrestle for it: nearer (14.5 to 16.8).
    { at: 14.3, most: 1.3 },
    { at: 16.6, most: 1.05 },
    // The net, and Voltkit whole as the four walk back (the game's own).
    { at: 17.6, most: 0.95, x: 2438 },
  ]),
  // 2:2. Voltkit misses twice, has two saved, and Tidefin wins it 3.3 s
  // after the last save.
  "match-101976": real(101976, 21.6, [
    // The title's window: a little more room over the heads.
    { at: 0, top: 560 },
    { at: 2.3 },
    // Voltkit runs up to the ball at the top: clear of the score there.
    { at: 9.9, x: 2325 },
    { at: 11.3 },
    // The net and whoever scored.
    { at: 19.7, most: 1.1 },
  ]),
  // The same match's duel, nearer, for the Reel's cover (reel-cover.ts):
  // STILLS=229.
  "match-400884-cover": real(400884, 15.3, [
    { at: 0, least: 1.95, most: 1.95, x: 2326, top: 780 },
  ]),
};
