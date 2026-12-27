/**
 * Orb Ball as the pitch's own four bots play it, with nobody else there
 * (owner, 26 Dec: "Làm trận thật giữa 4 bot đi, ko có người chơi"): real
 * stretches found by tools/orb-match-search.ts, played on from the moment
 * they were found at. Nothing in them is placed or nudged.
 */
import { readFileSync } from "node:fs";
import type { MatchMove } from "./match-camera";
import type { MatchState, PlazaScene } from "./plaza-scene";

const found = (seed: number): { open: MatchState; ball: [number, number][] } =>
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
  const { open, ball } = found(seed);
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
    look: { ball, match, watchedFrom: [2280, 900] },
    people: [],
  };
};

export const ORB_MATCH_SCENES: Record<string, PlazaScene> = {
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
};
