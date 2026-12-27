/**
 * Orb Ball as the pitch's own four bots play it, with nobody else there
 * (owner, 26 Dec: "Làm trận thật giữa 4 bot đi, ko có người chơi"): real
 * stretches found by tools/orb-match-search.ts, played on from the moment
 * they were found at. Nothing in them is placed or nudged.
 */
import { readFileSync } from "node:fs";
import type { MatchState, PlazaScene } from "./plaza-scene";

const found = (seed: number): MatchState =>
  JSON.parse(
    readFileSync(
      new URL(`./orb-matches/seed-${seed}.json`, import.meta.url),
      "utf8",
    ),
  ).open;

const real = (seed: number, seconds: number): PlazaScene => ({
  seconds,
  warm: 2,
  tod: 0.42,
  seed: 3,
  pitch: true,
  match: found(seed),
  look: { over: [2280, 900] },
  people: [],
});

export const ORB_MATCH_SCENES: Record<string, PlazaScene> = {
  "match-101976": real(101976, 23),
  "match-102131": real(102131, 23),
  "match-301506": real(301506, 21),
};
